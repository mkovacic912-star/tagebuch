export type ThemeKey = "sunny" | "forest" | "dream" | "calm";

export type Theme = {
  key: ThemeKey;
  label: string;
  bg: string;
  surface: string;
  card: string;
  text: string;
  muted: string;
  accent: string;
  accentSoft: string;
  border: string;
};

export const THEMES: Record<ThemeKey, Theme> = {
  sunny: {
    key: "sunny",
    label: "Sonnig",
    bg: "#fff8dc",
    surface: "#fffdf5",
    card: "#ffffff",
    text: "#3f2f1e",
    muted: "#7a6857",
    accent: "#f59e0b",
    accentSoft: "#fde7b0",
    border: "#f3d38a",
  },
  forest: {
    key: "forest",
    label: "Wald",
    bg: "#eef8ee",
    surface: "#f8fff8",
    card: "#ffffff",
    text: "#203628",
    muted: "#5f7866",
    accent: "#43a047",
    accentSoft: "#d8f0da",
    border: "#b7ddb9",
  },
  dream: {
    key: "dream",
    label: "Traum",
    bg: "#f7efff",
    surface: "#fcf8ff",
    card: "#ffffff",
    text: "#3a2d52",
    muted: "#74658f",
    accent: "#9b59b6",
    accentSoft: "#eadcf4",
    border: "#d9c1e9",
  },
  calm: {
    key: "calm",
    label: "Ruhe",
    bg: "#edf8ff",
    surface: "#f8fcff",
    card: "#ffffff",
    text: "#1f3550",
    muted: "#62788f",
    accent: "#4a9edd",
    accentSoft: "#d9edfb",
    border: "#bfdcf3",
  },
};