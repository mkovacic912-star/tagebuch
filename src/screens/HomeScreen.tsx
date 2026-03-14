type HomeScreenProps = {
  userName: string;
  mode: {
    label: string;
    color: string;
  } | null;
  streak: number;
  accentColor: string;
  onNewEntry: () => void;
  onDraw: () => void;
  onArchive: () => void;
  onOpenSettings: () => void;
  onChangeMode: () => void;
  onLock: () => void;
};

export default function HomeScreen({
  userName,
  mode,
  streak,
  onNewEntry,
  onDraw,
  onArchive,
  onOpenSettings,
  onChangeMode,
  onLock,
}: HomeScreenProps) {
  return (
    <div className="max-w" style={{ paddingTop: "7vh", textAlign: "center" }}>
      <div style={{ fontSize: 50, marginBottom: 8 }}>📓</div>
      <h1>{userName ? `Hallo, ${userName}!` : "Tagebuch"}</h1>

      {mode && (
        <div style={{ marginBottom: 16, color: mode.color, fontWeight: 700 }}>
          Modus: {mode.label}
        </div>
      )}

      {streak > 0 && (
        <div style={{ marginBottom: 20, fontWeight: 700, color: "#d97706" }}>
          🔥 {streak} {streak === 1 ? "Tag" : "Tage"} in Folge
        </div>
      )}

      <div className="grid" style={{ maxWidth: 320, margin: "0 auto" }}>
        <button className="btn btn-primary" onClick={onNewEntry}>
          ✍️ Neuer Eintrag
        </button>
        <button className="btn btn-secondary" onClick={onDraw}>
          🖍️ Zeichnen
        </button>
        <button className="btn btn-secondary" onClick={onArchive}>
          📚 Archiv
        </button>
      </div>

      <div
        style={{
          marginTop: 28,
          display: "flex",
          gap: 14,
          justifyContent: "center",
          flexWrap: "wrap",
        }}
      >
        <button className="btn btn-ghost" onClick={onChangeMode}>
          Stil ändern
        </button>
        <button className="btn btn-ghost" onClick={onOpenSettings}>
          Einstellungen
        </button>
        <button className="btn btn-ghost" onClick={onLock}>
          Sperren
        </button>
      </div>
    </div>
  );
}