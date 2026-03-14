import { getDb } from "../db/sqlite";

export type ScoreMap = {
  fear: number;
  sadness: number;
  anger: number;
  selfJudgment: number;
  generalization: number;
  unfairness: number;
  withdrawal: number;
  perfectionism: number;
  shame: number;
  positive: number;
  generalNegative: number;
};

export type AgeMode = "child" | "tween" | "open";

export function emptyScores(): ScoreMap {
  return {
    fear: 0,
    sadness: 0,
    anger: 0,
    selfJudgment: 0,
    generalization: 0,
    unfairness: 0,
    withdrawal: 0,
    perfectionism: 0,
    shame: 0,
    positive: 0,
    generalNegative: 0,
  };
}

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function detectTriggerHits(text: string, ageGroup: AgeMode) {
  const db = await getDb();

  const result = await db.query(
    `
    SELECT term, category, weight, isPhrase
    FROM trigger_terms
    WHERE language = ?
      AND (ageGroup = 'all' OR ageGroup = ?)
    `,
    ["de", ageGroup]
  );

  const rows = result.values ?? [];
  const lower = text.toLowerCase();
  const hits: Array<{ term: string; category: keyof ScoreMap; weight: number; isPhrase: number }> = [];

  for (const row of rows) {
    const term = String(row.term).toLowerCase();
    const category = row.category as keyof ScoreMap;
    const weight = Number(row.weight ?? 1);
    const isPhrase = Number(row.isPhrase ?? 0);

    if (isPhrase === 1) {
      if (lower.includes(term)) {
        hits.push({ term, category, weight, isPhrase });
      }
    } else {
      const regex = new RegExp(`\\b${escapeRegex(term)}\\b`, "i");
      if (regex.test(text)) {
        hits.push({ term, category, weight, isPhrase });
      }
    }
  }

  return hits;
}

export function scoresFromHits(
  hits: Array<{ category: keyof ScoreMap; weight: number }>
): ScoreMap {
  const scores = emptyScores();

  for (const hit of hits) {
    scores[hit.category] += hit.weight || 1;
  }

  return scores;
}

export function mergeScores(a: ScoreMap, b: ScoreMap): ScoreMap {
  const merged = emptyScores();

  for (const key of Object.keys(merged) as Array<keyof ScoreMap>) {
    merged[key] = (a[key] || 0) + (b[key] || 0);
  }

  return merged;
}