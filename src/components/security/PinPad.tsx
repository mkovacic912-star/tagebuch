import { useEffect, useState } from "react";

type PinPadProps = {
  title: string;
  subtitle?: string;
  onComplete: (pin: string) => void;
  showSkip?: boolean;
  onSkip?: () => void;
  error?: string | null;
};

export default function PinPad({
  title,
  subtitle,
  onComplete,
  showSkip = false,
  onSkip,
  error,
}: PinPadProps) {
  const [pin, setPin] = useState("");

  useEffect(() => {
    if (pin.length === 4) {
      onComplete(pin);
    }
  }, [pin, onComplete]);

  useEffect(() => {
    if (error) {
      setPin("");
    }
  }, [error]);

  const press = (digit: string) => {
    if (pin.length >= 4) return;
    setPin((prev) => prev + digit);
  };

  const removeLast = () => {
    setPin((prev) => prev.slice(0, -1));
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: 24,
        background: "#0f172a",
        color: "white",
      }}
    >
      <div style={{ width: "100%", maxWidth: 360, textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 10 }}>🔐</div>
        <h2 style={{ marginBottom: 8 }}>{title}</h2>
        {subtitle && <p style={{ color: "#cbd5e1" }}>{subtitle}</p>}

        <div style={{ display: "flex", justifyContent: "center", gap: 12, margin: "24px 0" }}>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                width: 16,
                height: 16,
                borderRadius: "50%",
                border: "2px solid #cbd5e1",
                background: i < pin.length ? "#cbd5e1" : "transparent",
              }}
            />
          ))}
        </div>

        {error && (
          <div style={{ color: "#fca5a5", marginBottom: 16, fontSize: 14 }}>
            {error}
          </div>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 12,
          }}
        >
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((n) => (
            <button
              key={n}
              className="btn"
              style={{ background: "#1e293b", color: "white" }}
              onClick={() => press(n)}
            >
              {n}
            </button>
          ))}

          {showSkip ? (
            <button
              className="btn"
              style={{ background: "#334155", color: "white", fontSize: 12 }}
              onClick={onSkip}
            >
              Ohne PIN
            </button>
          ) : (
            <div />
          )}

          <button
            className="btn"
            style={{ background: "#1e293b", color: "white" }}
            onClick={() => press("0")}
          >
            0
          </button>

          <button
            className="btn"
            style={{ background: "#7f1d1d", color: "white" }}
            onClick={removeLast}
          >
            ⌫
          </button>
        </div>
      </div>
    </div>
  );
}