import { useEffect, useRef, useState } from "react";

const DEFAULT_COLORS = [
  "#2c3e50",
  "#FF6B6B",
  "#4a9edd",
  "#FFD93D",
  "#6BCB77",
  "#9b59b6",
];

export function useCanvas(active: boolean) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const drawing = useRef(false);

  const [color, setColor] = useState(DEFAULT_COLORS[0]);
  const [lineWidth, setLineWidth] = useState(4);
  const [isEraser, setIsEraser] = useState(false);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = color;
    ctxRef.current = ctx;

    const start = (e: MouseEvent | TouchEvent) => {
      drawing.current = true;
      const { x, y } = getPos(e, canvas);

      if (!ctxRef.current) return;

      ctxRef.current.beginPath();
      ctxRef.current.moveTo(x, y);
    };

    const move = (e: MouseEvent | TouchEvent) => {
      if (!drawing.current || !ctxRef.current) return;

      const { x, y } = getPos(e, canvas);

      ctxRef.current.lineTo(x, y);
      ctxRef.current.stroke();
    };

    const end = () => {
      drawing.current = false;
      ctxRef.current?.closePath();
    };

    canvas.addEventListener("mousedown", start);
    canvas.addEventListener("mousemove", move);
    canvas.addEventListener("mouseup", end);
    canvas.addEventListener("mouseleave", end);

    canvas.addEventListener("touchstart", start, { passive: false });
    canvas.addEventListener("touchmove", move, { passive: false });
    canvas.addEventListener("touchend", end);

    return () => {
      canvas.removeEventListener("mousedown", start);
      canvas.removeEventListener("mousemove", move);
      canvas.removeEventListener("mouseup", end);
      canvas.removeEventListener("mouseleave", end);

      canvas.removeEventListener("touchstart", start);
      canvas.removeEventListener("touchmove", move);
      canvas.removeEventListener("touchend", end);
    };
  }, [active, color, lineWidth]);

  useEffect(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;

    if (isEraser) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = Math.max(14, lineWidth * 4);
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
    }
  }, [color, lineWidth, isEraser]);

  function getPos(e: MouseEvent | TouchEvent, canvas: HTMLCanvasElement) {
    const rect = canvas.getBoundingClientRect();

    if ("touches" in e) {
      e.preventDefault();
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }

    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  function clear() {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;

    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  function getImageData() {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return canvas.toDataURL("image/png");
  }

  return {
    canvasRef,
    clear,
    getImageData,
    color,
    setColor,
    lineWidth,
    setLineWidth,
    isEraser,
    setIsEraser,
    colors: DEFAULT_COLORS,
  };
}