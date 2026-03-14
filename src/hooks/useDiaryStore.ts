import { useEffect, useState } from "react";
import { getDb, initDatabase } from "../db/sqlite";
import { seedTriggerTermsIfEmpty } from "../db/seedTriggers";
import { detectTriggerHits, mergeScores, scoresFromHits } from "../engine/triggerEngine";
import { extractEntities, getNextQuestion, getTopPatterns, scorePatterns, type Step } from "../engine/questionEngine";

export type ModeKey = "child" | "tween" | "open";

export type Entry = {
  id: string;
  date: string;
  mood?: string;
  mode: ModeKey;
  text: string;
  drawing?: string | null;
  entities: string[];
  patterns: string[];
  createdAt: string;
  steps?: Step[];
};

export function useDiaryStore() {
  const [ready, setReady] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);

  useEffect(() => {
    (async () => {
        try {
      await initDatabase();
      await seedTriggerTermsIfEmpty();
      await loadEntries();
    } catch (err) {
      console.error("db-start fehlgeschlagen:",err);
    } finally {
      setReady(true);
    }
    })();
  }, []);

  async function loadEntries() {
    const db = await getDb();
    const entryRes = await db.query("SELECT * FROM entries ORDER BY createdAt DESC;");
    const reflectionRes = await db.query("SELECT * FROM reflections ORDER BY id ASC;");

    const reflectionsByEntry = new Map<string, Step[]>();

    for (const row of reflectionRes.values ?? []) {
      const entryId = String(row.entryId);
      const prev = reflectionsByEntry.get(entryId) ?? [];
      prev.push({
        question: String(row.question),
        type: String(row.questionType),
        answer: String(row.answer),
      });
      reflectionsByEntry.set(entryId, prev);
    }

    const mapped: Entry[] = (entryRes.values ?? []).map((row: any) => ({
      id: String(row.id),
      date: String(row.date),
      mood: row.mood ? String(row.mood) : undefined,
      mode: String(row.mode) as ModeKey,
      text: String(row.text),
      drawing: row.drawing ? String(row.drawing) : null,
      entities: row.entities ? JSON.parse(String(row.entities)) : [],
      patterns: row.patterns ? JSON.parse(String(row.patterns)) : [],
      createdAt: String(row.createdAt),
      steps: reflectionsByEntry.get(String(row.id)) ?? [],
    }));

    setEntries(mapped);
  }

  async function saveEntry(input: {
    mood?: string;
    mode: ModeKey;
    text: string;
    drawing?: string | null;
    steps: Step[];
  }) {
    const db = await getDb();
    const id = String(Date.now());
    const date = new Date().toISOString().slice(0, 10);
    const createdAt = new Date().toISOString();

    const answers = input.steps.map((s) => s.answer);
    const ruleScores = scorePatterns(input.text, input.mood, answers);
    const triggerHits = await detectTriggerHits([input.text, ...answers].join(" "), input.mode);
    const triggerScores = scoresFromHits(triggerHits);
    const mergedScores = mergeScores(ruleScores, triggerScores);

    const entities = extractEntities([input.text, ...answers].join(" "));
    const patterns = getTopPatterns(mergedScores);

    await db.run(
      `
      INSERT INTO entries
      (id, date, mood, mode, text, drawing, entities, patterns, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        id,
        date,
        input.mood ?? null,
        input.mode,
        input.text,
        input.drawing ?? null,
        JSON.stringify(entities),
        JSON.stringify(patterns),
        createdAt,
      ]
    );

    for (const step of input.steps) {
      await db.run(
        `
        INSERT INTO reflections
        (entryId, question, questionType, answer)
        VALUES (?, ?, ?, ?)
        `,
        [id, step.question, step.type, step.answer]
      );
    }

    await loadEntries();
  }

  async function getNextReflection(params: {
    mood?: string;
    text: string;
    steps: Step[];
    mode: ModeKey;
    name?: string;
  }) {
    const answers = params.steps.map((s) => s.answer);
    const ruleScores = scorePatterns(params.text, params.mood, answers);
    const triggerHits = await detectTriggerHits([params.text, ...answers].join(" "), params.mode);
    const triggerScores = scoresFromHits(triggerHits);
    const mergedScores = mergeScores(ruleScores, triggerScores);

    const relatedEntries = entries.map((e) => ({
      entities: e.entities,
      topPatterns: e.patterns as any,
    }));

    return getNextQuestion({
      mood: params.mood,
      text: params.text,
      steps: params.steps,
      mode: params.mode,
      name: params.name,
      relatedEntries,
      mergedScores,
    });
  }

  return {
    ready,
    entries,
    saveEntry,
    getNextReflection,
    reload: loadEntries,
  };
}