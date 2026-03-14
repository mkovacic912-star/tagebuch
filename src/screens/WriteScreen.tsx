import type { Step } from "../engine/questionEngine";

type MoodType = {
  emoji: string;
  label: string;
} | null;

type ModeType = {
  minChars: number;
} | null;

type WriteScreenProps = {
  mode: ModeType;
  modeKey: "child" | "tween" | "open" | null;
  mood: MoodType;
  moodMessage: string;
  entryText: string;
  steps: Step[];
  currentQuestion: string | null;
  currentAnswer: string;
  showTyping: boolean;
  isDone: boolean;
  postItClass: string;
  postItLabel: string;
  accentColor: string;
  onBack: () => void;
  onEntryTextChange: (value: string) => void;
  onAnswerChange: (value: string) => void;
  onStartReflection: () => void;
  onSubmitAnswer: () => void;
  onSaveEntry: () => void;
};

export default function WriteScreen({
  mode,
  mood,
  moodMessage,
  entryText,
  steps,
  currentQuestion,
  currentAnswer,
  showTyping,
  isDone,
  postItClass,
  postItLabel,
  accentColor,
  onBack,
  onEntryTextChange,
  onAnswerChange,
  onStartReflection,
  onSubmitAnswer,
  onSaveEntry,
}: WriteScreenProps) {
  return (
    <div className="max-w">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <button className="btn btn-ghost" onClick={onBack}>
          ← Zurück
        </button>

        {mood && (
          <div style={{ fontWeight: 700 }}>
            {mood.emoji} {mood.label}
          </div>
        )}
      </div>

      {moodMessage && (
        <div className="card" style={{ marginBottom: 14 }}>
          {moodMessage}
        </div>
      )}

      <div className="notebook">
        <div className="notebook-inner">
          <div style={{ fontSize: 13, color: "#7a6857", fontWeight: 700, marginBottom: 10 }}>
            {new Date().toLocaleDateString("de-DE", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </div>

          <textarea
            className="entry-textarea"
            value={entryText}
            onChange={(e) => onEntryTextChange(e.target.value)}
            placeholder="Was ist passiert? Schreib einfach drauflos..."
            rows={6}
          />

          {steps.map((step, index) => (
            <div key={index} className={`post-it ${postItClass}`}>
              <div style={{ fontSize: 12, fontWeight: 700, color: accentColor, marginBottom: 8 }}>
                {postItLabel}
              </div>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>{step.question}</div>
              <div>{step.answer}</div>
            </div>
          ))}

          {showTyping && (
            <div className="typing-box">
              <div className="typing-dots">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}

          {currentQuestion && !showTyping && (
            <div className={`post-it ${postItClass}`}>
              <div style={{ fontSize: 12, fontWeight: 700, color: accentColor, marginBottom: 8 }}>
                {postItLabel}
              </div>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>{currentQuestion}</div>
              <textarea
                value={currentAnswer}
                onChange={(e) => onAnswerChange(e.target.value)}
                placeholder="Deine Antwort..."
                rows={4}
              />
              <div style={{ marginTop: 12 }}>
                <button className="btn btn-secondary" onClick={onSubmitAnswer} disabled={!currentAnswer.trim()}>
                  Weiter
                </button>
              </div>
            </div>
          )}

          {isDone && (
            <div style={{ marginTop: 16, color: "#15803d", fontWeight: 700 }}>
              Reflexion abgeschlossen.
            </div>
          )}

          <div style={{ display: "flex", gap: 12, marginTop: 24, flexWrap: "wrap" }}>
            {!currentQuestion && !showTyping && (
              <button
                className="btn btn-secondary"
                onClick={onStartReflection}
                disabled={entryText.trim().length < (mode?.minChars ?? 8)}
              >
                Reflexion starten
              </button>
            )}

            <button
              className="btn btn-primary"
              onClick={onSaveEntry}
              disabled={!entryText.trim()}
            >
              Speichern
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}