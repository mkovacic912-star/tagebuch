import type { ModeKey } from "../hooks/useDiaryStore";

type ModeItem = {
  key: ModeKey;
  label: string;
  color: string;
  maxQuestions: number;
  minChars: number;
};

type OnboardingScreenProps = {
  modes: Record<ModeKey, ModeItem>;
  onSelectMode: (key: ModeKey) => void;
};

export default function OnboardingScreen({ modes, onSelectMode }: OnboardingScreenProps) {
  return (
    <div className="max-w" style={{ paddingTop: "8vh", textAlign: "center" }}>
      <div style={{ fontSize: 52, marginBottom: 12 }}>📓</div>
      <h1>Tagebuch</h1>
      <p>Wähle deinen Stil für die Reflexion.</p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 16,
          marginTop: 24,
        }}
      >
        {Object.values(modes).map((mode) => (
          <div
            key={mode.key}
            className="mode-card"
            style={{ borderColor: mode.color }}
            onClick={() => onSelectMode(mode.key)}
          >
            <h3 style={{ color: mode.color }}>{mode.label}</h3>
            <p style={{ fontSize: 14, color: "#6b7280" }}>
              Max. Fragen: {mode.maxQuestions}
            </p>
            <p style={{ fontSize: 14, color: "#6b7280" }}>
              Mindestzeichen: {mode.minChars}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}