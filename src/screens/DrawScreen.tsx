import type { RefObject } from "react";

type DrawScreenProps = {
  canvas: {
    canvasRef: RefObject<HTMLCanvasElement | null>;
    clear: () => void;
    getImageData: () => string | null;
    color: string;
    setColor: (color: string) => void;
    lineWidth: number;
    setLineWidth: (width: number) => void;
    isEraser: boolean;
    setIsEraser: (value: boolean) => void;
    colors: string[];
  };
  accentColor: string;
  onBack: () => void;
  onSave: () => void | Promise<void>;
};

export default function DrawScreen({ canvas, onBack, onSave }: DrawScreenProps) {
  return (
    <div className="max-w">
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
        <button className="btn btn-ghost" onClick={onBack}>
          ← Zurück
        </button>
        <button className="btn btn-ghost" onClick={canvas.clear}>
          Löschen
        </button>
      </div>

      <div className="card">
        <p style={{ marginTop: 0 }}>
          Male einfach, was du fühlst. Heute darf Kunst auch ohne Erklärung existieren.
        </p>

        <div className="canvas-toolbar">
          {canvas.colors.map((c) => (
            <button
              key={c}
              className={`color-dot ${!canvas.isEraser && canvas.color === c ? "active" : ""}`}
              style={{ background: c }}
              onClick={() => {
                canvas.setColor(c);
                canvas.setIsEraser(false);
              }}
              title={c}
            />
          ))}

          <button
            className={`tool-chip ${canvas.isEraser ? "active" : ""}`}
            onClick={() => canvas.setIsEraser(true)}
          >
            Radierer
          </button>

          <button
            className={`tool-chip ${canvas.lineWidth === 3 && !canvas.isEraser ? "active" : ""}`}
            onClick={() => {
              canvas.setLineWidth(3);
              canvas.setIsEraser(false);
            }}
          >
            Dünn
          </button>

          <button
            className={`tool-chip ${canvas.lineWidth === 6 && !canvas.isEraser ? "active" : ""}`}
            onClick={() => {
              canvas.setLineWidth(6);
              canvas.setIsEraser(false);
            }}
          >
            Mittel
          </button>

          <button
            className={`tool-chip ${canvas.lineWidth === 10 && !canvas.isEraser ? "active" : ""}`}
            onClick={() => {
              canvas.setLineWidth(10);
              canvas.setIsEraser(false);
            }}
          >
            Dick
          </button>
        </div>

        <canvas ref={canvas.canvasRef} width={900} height={520} />

        <div style={{ marginTop: 16 }}>
          <button className="btn btn-primary" onClick={onSave}>
            Zeichnung speichern
          </button>
        </div>
      </div>
    </div>
  );
}