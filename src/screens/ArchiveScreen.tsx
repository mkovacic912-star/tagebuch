import type { Entry, ModeKey } from "../hooks/useDiaryStore";

type ModeItem = {
  key: ModeKey;
  label: string;
  color: string;
};

type ArchiveScreenProps = {
  entries: Entry[];
  modes: Record<ModeKey, ModeItem>;
  accentColor: string;
  onBack: () => void;
  onOpenEntry: (entry: Entry) => void;
};

export default function ArchiveScreen({
  entries,
  modes,
  onBack,
  onOpenEntry,
}: ArchiveScreenProps) {
  return (
    <div className="max-w">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <button className="btn btn-ghost" onClick={onBack}>
          ← Zurück
        </button>
        <h2 style={{ margin: 0 }}>Archiv</h2>
      </div>

      {entries.length === 0 ? (
        <div className="card">Noch keine Einträge vorhanden.</div>
      ) : (
        entries.map((entry) => (
          <div key={entry.id} className="archive-card" onClick={() => onOpenEntry(entry)}>
            <div style={{ marginBottom: 8, fontSize: 13, color: "#6b7280" }}>
              {entry.date} · {entry.mood ?? "—"} · {modes[entry.mode]?.label ?? entry.mode}
            </div>
            <div style={{ fontWeight: 700 }}>{entry.text}</div>
          </div>
        ))
      )}
    </div>
  );
}