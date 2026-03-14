export type ModeKey = "child" | "tween" | "open";

export const MODES: Record<
  ModeKey,
  {
    key: ModeKey;
    label: string;
    color: string;
    maxQuestions: number;
    minChars: number;
  }
> = {
  child: {
    key: "child",
    label: "Sokrates leicht",
    color: "#7cc6ff",
    maxQuestions: 3,
    minChars: 8,
  },
  tween: {
    key: "tween",
    label: "Sokrates klar",
    color: "#a78bfa",
    maxQuestions: 4,
    minChars: 12,
  },
  open: {
    key: "open",
    label: "Open Mind",
    color: "#f59e0b",
    maxQuestions: 5,
    minChars: 20,
  },
};