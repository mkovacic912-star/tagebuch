import { THEMES, type ThemeKey } from "../../data/themes";

type GlobalStylesProps = {
  modeKey: "child" | "tween" | "open" | null;
  themeKey?: ThemeKey;
};

export default function GlobalStyles({
  modeKey,
  themeKey = "dream",
}: GlobalStylesProps) {
  const theme = THEMES[themeKey];

  const modeAccent =
    modeKey === "child"
      ? "#6BCB77"
      : modeKey === "tween"
      ? "#4a9edd"
      : modeKey === "open"
      ? "#9b59b6"
      : theme.accent;

  return (
    <style>{`
      * {
        box-sizing: border-box;
      }

      html, body, #root {
        margin: 0;
        min-height: 100%;
        font-family: "Caveat", "Trebuchet MS", "Segoe UI", sans-serif;
        background: #d8c3a5;
        color: ${theme.text};
      }

      body {
        background:
          linear-gradient(135deg, rgba(255,255,255,0.08), transparent 30%),
          linear-gradient(0deg, rgba(90,60,30,0.05), rgba(90,60,30,0.05)),
          linear-gradient(90deg, #d9c3a0 0%, #d2b48c 50%, #cfa97b 100%);
      }

      .app-container {
        min-height: 100vh;
        padding: 24px;
      }

      .max-w {
        max-width: 980px;
        margin: 0 auto;
      }

      .card {
        background: ${theme.card};
        border-radius: 20px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.10);
        padding: 22px;
        border: 2px solid ${theme.border};
      }

      .notebook {
        position: relative;
        background: #fffdf7;
        border-radius: 10px;
        box-shadow:
          0 14px 30px rgba(0,0,0,0.12),
          inset 0 0 0 1px rgba(0,0,0,0.03);
        overflow: hidden;
      }

      .notebook::before {
        content: "";
        position: absolute;
        inset: 0;
        background:
          repeating-linear-gradient(
            to bottom,
            transparent 0px,
            transparent 33px,
            rgba(74, 158, 221, 0.18) 34px,
            rgba(74, 158, 221, 0.18) 35px
          );
        pointer-events: none;
      }

      .notebook::after {
        content: "";
        position: absolute;
        top: 0;
        bottom: 0;
        left: 62px;
        width: 2px;
        background: rgba(255, 90, 90, 0.45);
        pointer-events: none;
      }

      .notebook-inner {
        position: relative;
        z-index: 1;
        padding: 32px 28px 32px 82px;
      }

      .btn {
        border: none;
        border-radius: 16px;
        padding: 12px 18px;
        font-size: 15px;
        font-weight: 700;
        cursor: pointer;
        transition: transform 0.15s ease, filter 0.15s ease;
      }

      .btn:hover {
        transform: translateY(-1px);
        filter: brightness(1.02);
      }

      .btn-primary {
        background: ${modeAccent};
        color: white;
        box-shadow: 0 6px 16px ${modeAccent}44;
      }

      .btn-secondary {
        background: white;
        color: ${modeAccent};
        border: 2px solid ${modeAccent};
      }

      .btn-ghost {
        background: transparent;
        color: #5f5a53;
        padding: 0;
      }

      .grid {
        display: grid;
        gap: 14px;
      }

      .mood-grid {
        display: flex;
        gap: 14px;
        flex-wrap: wrap;
        justify-content: center;
      }

      .mood-btn {
        background: #fffdf7;
        border: 2px solid ${theme.border};
        border-radius: 18px;
        padding: 16px 12px;
        width: 96px;
        text-align: center;
        cursor: pointer;
        box-shadow: 0 5px 12px rgba(0,0,0,0.05);
        transition: transform 0.15s ease;
      }

      .mood-btn:hover {
        transform: translateY(-2px);
      }

      .mode-card {
        background: #fffdf7;
        border: 3px solid transparent;
        border-radius: 18px;
        padding: 20px;
        cursor: pointer;
        text-align: center;
        box-shadow: 0 8px 20px rgba(0,0,0,0.08);
        transition: transform 0.15s ease;
      }

      .mode-card:hover {
        transform: translateY(-2px);
      }

      .archive-card {
        background: #fffdf7;
        border: 2px solid ${theme.border};
        border-radius: 14px;
        padding: 14px;
        margin-bottom: 12px;
        cursor: pointer;
        box-shadow: 0 4px 10px rgba(0,0,0,0.05);
      }

      input, textarea, select {
       width: 100%;
       border: 2px solid transparent;
       background: transparent;
       color: ${theme.text};
       border-radius: 10px;
       padding: 6px 4px;
       font-size: 17px;
       font-family: "Segoe UI", Arial, sans-serif;
       outline: none;
      }

      textarea {
        resize: vertical;
      }

     .entry-textarea {
      min-height: 180px;
      line-height: 35px;
      font-family: "Caveat", cursive;
      font-size: 24px;
      letter-spacing: 0.3px;
      padding-top: 6px;
 }

      .post-it {
        margin-top: 18px;
        padding: 16px;
        border-radius: 4px 16px 16px 6px;
        box-shadow: 2px 5px 14px rgba(0,0,0,0.12);
        transform: rotate(-1deg);
      }

      .post-it.child {
        background: #fff7a8;
      }

      .post-it.tween {
        background: #dff0ff;
      }

      .post-it.open {
        background: #eddcff;
      }

      .typing-box {
        margin-top: 16px;
        padding: 14px;
        border-radius: 14px;
        background: ${theme.accentSoft};
      }

      .typing-dots span {
        display: inline-block;
        width: 8px;
        height: 8px;
        margin-right: 6px;
        border-radius: 50%;
        background: ${modeAccent};
        animation: bounce 1s infinite;
      }

      .typing-dots span:nth-child(2) {
        animation-delay: 0.15s;
      }

      .typing-dots span:nth-child(3) {
        animation-delay: 0.3s;
      }

      @keyframes bounce {
        0%, 80%, 100% { transform: translateY(0); opacity: 0.5; }
        40% { transform: translateY(-6px); opacity: 1; }
      }

      .canvas-toolbar {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        align-items: center;
        margin-bottom: 14px;
      }

      .color-dot {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: 3px solid transparent;
        cursor: pointer;
      }

      .color-dot.active {
        border-color: ${theme.text};
        transform: scale(1.08);
      }

      .tool-chip {
        border: 2px solid ${theme.border};
        background: white;
        color: ${theme.text};
        border-radius: 999px;
        padding: 8px 12px;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
      }

      .tool-chip.active {
        border-color: ${modeAccent};
        color: ${modeAccent};
      }

      canvas {
        display: block;
        background: white;
        border-radius: 18px;
        border: 2px solid ${theme.border};
        width: 100%;
        max-width: 100%;
        box-shadow: inset 0 0 0 1px rgba(0,0,0,0.02);
        touch-action: none;
      }
    `}</style>
  );
}