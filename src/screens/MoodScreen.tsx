type MoodItem = {
  emoji: string;
  label: string;
};

type MoodScreenProps = {
  moods: MoodItem[];
  onBack: () => void;
  onSelectMood: (mood: MoodItem) => void;
};

export default function MoodScreen({ moods, onBack, onSelectMood }: MoodScreenProps) {
  return (
    <div className="max-w" style={{ paddingTop: "8vh", textAlign: "center" }}>
      <button className="btn btn-ghost" onClick={onBack}>
        ← Zurück
      </button>

      <h2>Wie fühlst du dich heute?</h2>

      <div className="mood-grid" style={{ marginTop: 24 }}>
        {moods.map((mood) => (
          <button key={mood.emoji} className="mood-btn" onClick={() => onSelectMood(mood)}>
            <div style={{ fontSize: 34 }}>{mood.emoji}</div>
            <div style={{ marginTop: 8 }}>{mood.label}</div>
          </button>
        ))}
      </div>
    </div>
  );
}