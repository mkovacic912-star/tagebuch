import type { Entry, ModeKey } from "../hooks/useDiaryStore";

type ModeItem = {
  key: ModeKey;
  label: string;
  color: string;
};

type EntryDetailScreenProps = {
  entry: Entry | null;
  modes: Record<ModeKey, ModeItem>;
  onBack: () => void;
};

export default function EntryDetailScreen({
  entry,
  modes,
  onBack,
}: EntryDetailScreenProps) {
  if (!entry) {
    return (
      <div className="max-w">
        <button className="btn btn-ghost" onClick={onBack}>
          ← Zurück
        </button>
        <div className="card" style={{ marginTop: 16 }}>
          Kein Eintrag ausgewählt.
        </div>
      </div>
    );
  }

  return (
    <div className="max-w">
      <button className="btn btn-ghost" onClick={onBack}>
        ← Zurück
      </button>

      <div className="card" style={{ marginTop: 16 }}>
        <div style={{ marginBottom: 12, color: "#6b7280" }}>
          {entry.date} · {entry.mood ?? "—"} · {modes[entry.mode]?.label ?? entry.mode}
        </div>

        <div style={{ whiteSpace: "pre-wrap", marginBottom: 20 }}>{entry.text}</div>

        {entry.drawing && (
          <div style={{ marginBottom: 20 }}>
            <img
              src={entry.drawing}
              alt="Zeichnung"
              style={{ width: "100%", maxHeight: 400, objectFit: "contain", borderRadius: 10 }}
            />
          </div>
        )}

        {entry.steps && entry.steps.length > 0 && (
          <div>
            <h3>Reflexion</h3>
            {entry.steps.map((step, index) => (
              <div
                key={index}
                style={{
                  border: "1px solid #e5e7eb",
                  borderRadius: 10,
                  padding: 12,
                  marginBottom: 10,
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: 6 }}>{step.question}</div>
                <div>{step.answer}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}