export type TriggerTerm = {
  term: string;
  category:
    | "fear"
    | "sadness"
    | "anger"
    | "selfJudgment"
    | "generalization"
    | "unfairness"
    | "withdrawal"
    | "perfectionism"
    | "shame"
    | "positive"
    | "generalNegative";
  weight: number;
  ageGroup: "all" | "child" | "tween" | "open";
  language: "de";
  source: "custom" | "nrc";
  isPhrase: 0 | 1;
};

export const DEFAULT_TRIGGER_TERMS: TriggerTerm[] = [
  { term: "angst", category: "fear", weight: 3, ageGroup: "all", language: "de", source: "custom", isPhrase: 0 },
  { term: "panik", category: "fear", weight: 4, ageGroup: "all", language: "de", source: "custom", isPhrase: 0 },
  { term: "sorge", category: "fear", weight: 2, ageGroup: "all", language: "de", source: "custom", isPhrase: 0 },

  { term: "traurig", category: "sadness", weight: 3, ageGroup: "all", language: "de", source: "custom", isPhrase: 0 },
  { term: "allein", category: "sadness", weight: 2, ageGroup: "all", language: "de", source: "custom", isPhrase: 0 },
  { term: "einsam", category: "sadness", weight: 3, ageGroup: "all", language: "de", source: "custom", isPhrase: 0 },

  { term: "gemein", category: "anger", weight: 3, ageGroup: "child", language: "de", source: "custom", isPhrase: 0 },
  { term: "wütend", category: "anger", weight: 3, ageGroup: "all", language: "de", source: "custom", isPhrase: 0 },
  { term: "ignoriert", category: "anger", weight: 2, ageGroup: "all", language: "de", source: "custom", isPhrase: 0 },

  { term: "ungerecht", category: "unfairness", weight: 3, ageGroup: "all", language: "de", source: "custom", isPhrase: 0 },
  { term: "unfair", category: "unfairness", weight: 3, ageGroup: "all", language: "de", source: "custom", isPhrase: 0 },

  { term: "peinlich", category: "shame", weight: 3, ageGroup: "all", language: "de", source: "custom", isPhrase: 0 },
  { term: "schäme", category: "shame", weight: 3, ageGroup: "all", language: "de", source: "custom", isPhrase: 0 },

  { term: "nicht gut genug", category: "selfJudgment", weight: 5, ageGroup: "tween", language: "de", source: "custom", isPhrase: 1 },
  { term: "ich bin dumm", category: "selfJudgment", weight: 5, ageGroup: "tween", language: "de", source: "custom", isPhrase: 1 },
  { term: "wertlos", category: "selfJudgment", weight: 5, ageGroup: "open", language: "de", source: "custom", isPhrase: 0 },

  { term: "alle", category: "generalization", weight: 2, ageGroup: "all", language: "de", source: "custom", isPhrase: 0 },
  { term: "immer", category: "generalization", weight: 2, ageGroup: "all", language: "de", source: "custom", isPhrase: 0 },
  { term: "nie", category: "generalization", weight: 2, ageGroup: "all", language: "de", source: "custom", isPhrase: 0 },

  { term: "geschwiegen", category: "withdrawal", weight: 3, ageGroup: "all", language: "de", source: "custom", isPhrase: 0 },
  { term: "nichts gesagt", category: "withdrawal", weight: 3, ageGroup: "all", language: "de", source: "custom", isPhrase: 1 },
  { term: "nicht getraut", category: "withdrawal", weight: 3, ageGroup: "all", language: "de", source: "custom", isPhrase: 1 },

  { term: "perfekt", category: "perfectionism", weight: 3, ageGroup: "all", language: "de", source: "custom", isPhrase: 0 },
  { term: "fehler", category: "perfectionism", weight: 2, ageGroup: "all", language: "de", source: "custom", isPhrase: 0 },

  { term: "schön", category: "positive", weight: 2, ageGroup: "all", language: "de", source: "custom", isPhrase: 0 },
  { term: "glücklich", category: "positive", weight: 3, ageGroup: "all", language: "de", source: "custom", isPhrase: 0 },
  { term: "spaß", category: "positive", weight: 2, ageGroup: "all", language: "de", source: "custom", isPhrase: 0 },
];