import type { ScoreMap, AgeMode } from "./triggerEngine";

export type Step = {
  question: string;
  type: string;
  answer: string;
};

const has = (str: string, ...words: string[]) =>
  words.some((w) => (str || "").toLowerCase().includes(w));

const low = (s: string) => (s || "").toLowerCase();

export function extractEntities(text: string): string[] {
  const known = [
    "Emma", "Lena", "Jonas", "Tim", "Ben", "Lisa", "Paul", "Anna", "Noah", "Mia",
    "Leon", "Laura", "Felix", "Hannah", "Max", "Sophie", "Lukas", "Jana",
    "Mama", "Papa", "Oma", "Opa"
  ];

  const found = new Set<string>();

  for (const n of known) {
    if (new RegExp(`\\b${n}\\b`, "i").test(text)) found.add(n);
  }

  return [...found];
}

export function scorePatterns(text: string, mood?: string, answers: string[] = []): ScoreMap {
  const corpus = low([text, text, ...answers].join(" "));
  const scores: ScoreMap = {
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

  if (mood === "😢") scores.sadness += 3;
  if (mood === "😠") scores.anger += 3;
  if (mood === "😄") scores.positive += 3;

  if (has(corpus, "angst", "panik", "sorge")) scores.fear += 3;
  if (has(corpus, "traurig", "allein", "einsam")) scores.sadness += 3;
  if (has(corpus, "gemein", "wütend", "ignoriert", "ärger")) scores.anger += 3;
  if (has(corpus, "nicht gut genug", "wertlos", "dumm")) scores.selfJudgment += 4;
  if (has(corpus, "alle", "immer", "nie", "niemand")) scores.generalization += 2;
  if (has(corpus, "ungerecht", "unfair")) scores.unfairness += 3;
  if (has(corpus, "geschwiegen", "nichts gesagt", "nicht getraut")) scores.withdrawal += 3;
  if (has(corpus, "perfekt", "fehler")) scores.perfectionism += 2;
  if (has(corpus, "peinlich", "schäme")) scores.shame += 3;
  if (has(corpus, "schön", "glücklich", "spaß")) scores.positive += 2;

  return scores;
}

export function getTopPattern(scores: ScoreMap): keyof ScoreMap | null {
  const sorted = Object.entries(scores)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);

  return (sorted[0]?.[0] as keyof ScoreMap) ?? null;
}

export function getTopPatterns(scores: ScoreMap): Array<keyof ScoreMap> {
  return Object.entries(scores)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([k]) => k as keyof ScoreMap);
}

const QUESTION_POOL = {
  clarify: {
    child: [
      "Was genau ist passiert?",
      "Wer war dabei?",
      "Was ist zuerst passiert?"
    ],
    tween: [
      "Was genau ist passiert – von Anfang bis Ende?",
      "Wer war beteiligt und was hat jeder gemacht?"
    ],
    open: [
      "Was genau ist passiert – und was deutest du hinein?",
      "Beschreibst du hier eine Beobachtung oder eine Deutung?"
    ]
  },
  feeling: {
    child: [
      "Wie hat sich das in dir angefühlt?",
      "Was war das stärkste Gefühl?"
    ],
    tween: [
      "Was war das stärkste Gefühl in dem Moment?",
      "Wie hat sich das innerlich verändert?"
    ],
    open: [
      "Welches Gefühl stand im Vordergrund?",
      "Was löst das in dir aus?"
    ]
  },
  supportNeed: {
    child: [
      "Was hätte dir in dem Moment geholfen?",
      "Was hättest du dir gewünscht?"
    ],
    tween: [
      "Was hättest du in diesem Moment gebraucht?",
      "Was hat dir gefehlt?"
    ],
    open: [
      "Welches Bedürfnis blieb in dieser Situation unerfüllt?",
      "Was hättest du gebraucht, das nicht da war?"
    ]
  },
  realityCheck: {
    child: [
      "War das wirklich sicher so oder hat es sich nur so angefühlt?",
      "Waren es wirklich alle oder eher jemand Bestimmtes?"
    ],
    tween: [
      "Woher weißt du, dass das wirklich so war?",
      "Gibt es auch eine andere Erklärung?"
    ],
    open: [
      "Welche Teile davon sind Beobachtung und welche Deutung?",
      "Ist diese Annahme wirklich belastbar?"
    ]
  },
  expression: {
    child: [
      "Was hättest du gern gesagt?",
      "Was hast du zurückgehalten?"
    ],
    tween: [
      "Was hättest du gern gesagt oder getan?",
      "Was hast du zurückgehalten – und warum?"
    ],
    open: [
      "Was wurde innerlich deutlich, aber nicht ausgesprochen?",
      "Was schützt dein Schweigen – und was kostet es?"
    ]
  },
  close: {
    child: [
      "Was wünschst du dir für morgen?",
      "Was würde dir jetzt guttun?"
    ],
    tween: [
      "Was nimmst du aus dieser Situation mit?",
      "Was willst du beim nächsten Mal anders machen?"
    ],
    open: [
      "Was nimmst du aus dieser Reflexion mit?",
      "Was wäre eine weniger harte, aber ehrliche Sicht?"
    ]
  }
} as const;

const PATTERN_TO_TYPE: Partial<Record<keyof ScoreMap, keyof typeof QUESTION_POOL>> = {
  anger: "clarify",
  sadness: "feeling",
  fear: "realityCheck",
  selfJudgment: "realityCheck",
  generalization: "realityCheck",
  unfairness: "clarify",
  withdrawal: "expression",
  perfectionism: "realityCheck",
  shame: "feeling",
  positive: "clarify",
};

function pickQuestion(
  type: keyof typeof QUESTION_POOL,
  mode: AgeMode,
  usedQuestions: string[]
): string {
  const pool = QUESTION_POOL[type][mode];
  const unused = pool.filter((q) => !usedQuestions.includes(q));
  return unused[0] ?? pool[0];
}

function detectAnswerFocus(answer: string): "person" | "event" | "feeling" | "thought" | "need" {
  const a = low(answer);

  if (has(a, "eigentlich nur", "nur leon", "nur sie", "nur er", "eine person", "jemand bestimmtes")) {
    return "person";
  }

  if (has(a, "traurig", "wütend", "angst", "enttäuscht", "peinlich", "verletzt", "allein")) {
    return "feeling";
  }

  if (has(a, "ich dachte", "ich glaubte", "bestimmt", "wahrscheinlich", "vielleicht")) {
    return "thought";
  }

  if (has(a, "ich wollte", "ich hätte gebraucht", "ich wünschte", "geholfen", "gebraucht")) {
    return "need";
  }

  return "event";
}

function getNextStepFromLastAnswer(lastStep: Step, mode: AgeMode): { question: string; type: string } | null {
  if (!lastStep?.answer) return null;

  const focus = detectAnswerFocus(lastStep.answer);

  if (focus === "person") {
    return {
      type: "clarify",
      question:
        mode === "child"
          ? "Was hat diese Person genau gemacht?"
          : mode === "tween"
          ? "Was genau hat diese Person getan oder gesagt?"
          : "Was genau war das Verhalten dieser Person, das dich getroffen hat?"
    };
  }

  if (focus === "event") {
    return {
      type: "feeling",
      question:
        mode === "child"
          ? "Wie hat sich das in dir angefühlt?"
          : mode === "tween"
          ? "Was war das stärkste Gefühl in dem Moment?"
          : "Welches Gefühl stand in diesem Moment im Vordergrund?"
    };
  }

  if (focus === "feeling") {
    return {
      type: "supportNeed",
      question:
        mode === "child"
          ? "Was hätte dir in dem Moment geholfen?"
          : mode === "tween"
          ? "Was hättest du in diesem Moment gebraucht?"
          : "Welches Bedürfnis blieb in dieser Situation unerfüllt?"
    };
  }

  if (focus === "thought") {
    return {
      type: "realityCheck",
      question:
        mode === "child"
          ? "War das wirklich sicher so oder hat es sich nur so angefühlt?"
          : mode === "tween"
          ? "Woher weißt du, dass das wirklich so war?"
          : "Welche Teile davon sind Beobachtung und welche Deutung?"
    };
  }

  if (focus === "need") {
    return {
      type: "expression",
      question:
        mode === "child"
          ? "Was hättest du gern gesagt?"
          : mode === "tween"
          ? "Was hättest du gern gesagt oder getan?"
          : "Was wurde innerlich deutlich, aber nicht ausgesprochen?"
    };
  }

  return null;
}

export function buildMemoryQuestion(
  currentAnalysis: { entities: string[]; topPatterns: Array<keyof ScoreMap> },
  relatedEntries: Array<{ entities?: string[]; topPatterns?: Array<keyof ScoreMap> }>,
  mode: AgeMode,
  name?: string
): string | null {
  if (!relatedEntries.length) return null;

  const prefix = name ? `${name}, ` : "";

  const repeatedPeople = currentAnalysis.entities.filter((person) =>
    relatedEntries.some((e) => e.entities?.includes(person))
  );

  if (repeatedPeople.length > 0) {
    const p = repeatedPeople[0];
    if (mode === "child") return `Du hast schon öfter über ${p} geschrieben. Passiert da öfter etwas Ähnliches?`;
    if (mode === "tween") return `${p} taucht öfter in deinen Einträgen auf. Ist das heute wieder ähnlich?`;
    return `${prefix}${p} taucht in mehreren Einträgen auf. Erkennst du darin ein Muster?`;
  }

  return null;
}

export function getNextQuestion(params: {
  mood?: string;
  text: string;
  steps: Step[];
  mode: AgeMode;
  name?: string;
  relatedEntries?: Array<{ entities?: string[]; topPatterns?: Array<keyof ScoreMap> }>;
  mergedScores: ScoreMap;
}) {
  const { mood, text, steps, mode, name, relatedEntries = [], mergedScores } = params;

  const usedQuestions = steps.map((s) => s.question);
  const answers = steps.map((s) => s.answer);
  const n = steps.length;
  const maxQ = mode === "child" ? 3 : mode === "tween" ? 4 : 5;

  const topPattern = getTopPattern(mergedScores);
  const topPatterns = getTopPatterns(mergedScores);
  const entities = extractEntities([text, ...answers].join(" "));

  if (n === 0) {
    if (mood === "😄" && (!topPattern || (mergedScores.fear < 2 && mergedScores.sadness < 2))) {
      return {
        question: `Was war heute das Schönste${name ? ", " + name : ""}?`,
        type: "clarify",
      };
    }

    const type = topPattern ? PATTERN_TO_TYPE[topPattern] ?? "clarify" : "clarify";
    return {
      question: pickQuestion(type, mode, usedQuestions),
      type,
    };
  }

  const localNext = getNextStepFromLastAnswer(steps[n - 1], mode);
  if (localNext && !usedQuestions.includes(localNext.question) && localNext.type !== steps[n - 1]?.type) {
    return localNext;
  }

  if (n >= 2 && relatedEntries.length >= 2 && mood !== "😄") {
    const mq = buildMemoryQuestion({ entities, topPatterns }, relatedEntries, mode, name);
    if (mq && !usedQuestions.includes(mq)) {
      return { question: mq, type: "memory" };
    }
  }

  if (n >= maxQ - 1) {
    return {
      question: pickQuestion("close", mode, usedQuestions),
      type: "close",
    };
  }

  let nextType = topPattern ? PATTERN_TO_TYPE[topPattern] ?? "clarify" : "clarify";
  const lastType = steps[n - 1]?.type ?? null;

  if (nextType === lastType) {
    const fallbacks: Array<keyof typeof QUESTION_POOL> = [
      "clarify",
      "feeling",
      "supportNeed",
      "realityCheck",
      "expression",
      "close",
    ];
    nextType = fallbacks.find((t) => t !== lastType) ?? "clarify";
  }

  return {
    question: pickQuestion(nextType, mode, usedQuestions),
    type: nextType,
  };
}