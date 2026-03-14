import { useEffect, useRef, useState } from "react";

type RegisterScreenProps = {
  onComplete: (name: string) => void;
  onSkip: () => void;
};

export default function RegisterScreen({ onComplete, onSkip }: RegisterScreenProps) {
  const [name, setName] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const submit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onComplete(trimmed);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: 24,
        background: "#111827",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          background: "#1f2937",
          color: "white",
          borderRadius: 16,
          padding: 24,
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 48, marginBottom: 8 }}>📓</div>
        <h1 style={{ marginTop: 0 }}>Willkommen</h1>
        <p style={{ color: "#d1d5db" }}>Wie darf ich dich nennen?</p>

        <input
          ref={inputRef}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
          }}
          placeholder="Dein Name oder Spitzname"
          maxLength={24}
          style={{
            marginTop: 12,
            background: "#374151",
            color: "white",
            border: "1px solid #4b5563",
          }}
        />

        <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
          <button className="btn btn-primary" onClick={submit} disabled={!name.trim()}>
            Los geht's
          </button>

          <button className="btn btn-ghost" onClick={onSkip} style={{ color: "#cbd5e1" }}>
            Lieber anonym bleiben
          </button>
        </div>
      </div>
    </div>
  );
}