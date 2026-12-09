import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Trash2, Undo2, X } from 'lucide-react';
import type { BoardTheme } from '../types/learning';

interface Stroke {
  color: string;
  width: number;
  points: Array<{ x: number; y: number }>;
}

interface AnnotationOverlayProps {
  active: boolean;
  boardTheme: BoardTheme;
  onHasAnnotationsChange: (has: boolean) => void;
  onClose: () => void;
}

const LIGHT_COLORS = [
  { id: 'ink', label: 'Mürekkep', hex: '#0F172A' },
  { id: 'sky', label: 'Mavi', hex: '#0284C7' },
  { id: 'emerald', label: 'Yeşil', hex: '#059669' },
  { id: 'coral', label: 'Kırmızı', hex: '#DC2626' },
];

const DARK_COLORS = [
  { id: 'chalk', label: 'Tebeşir', hex: '#F8FAFC' },
  { id: 'sky', label: 'Açık Mavi', hex: '#38BDF8' },
  { id: 'emerald', label: 'Yeşil', hex: '#34D399' },
  { id: 'amber', label: 'Sarı', hex: '#FBBF24' },
];

export const AnnotationOverlay: React.FC<AnnotationOverlayProps> = ({
  active,
  boardTheme,
  onHasAnnotationsChange,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const currentStrokeRef = useRef<Stroke | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState<string>(boardTheme === 'dark' ? '#38BDF8' : '#0284C7');
  const [strokeWidth, setStrokeWidth] = useState<number>(4);

  const palette = boardTheme === 'dark' ? DARK_COLORS : LIGHT_COLORS;

  useEffect(() => {
    onHasAnnotationsChange(strokes.length > 0);
  }, [strokes.length, onHasAnnotationsChange]);

  const redraw = (list: Stroke[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const stroke of list) {
      if (stroke.points.length === 0) continue;
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.width;
      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      if (stroke.points.length === 1) {
        ctx.lineTo(stroke.points[0].x + 0.1, stroke.points[0].y + 0.1);
      }
      ctx.stroke();
    }
    ctx.restore();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      redraw(strokes);
    };
    resize();
    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) observer.observe(canvas.parentElement);
    return () => observer.disconnect();
  }, [strokes]);

  const getLocalPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!active) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getLocalPoint(e);
    const nextStroke: Stroke = {
      color,
      width: strokeWidth,
      points: [pt],
    };
    currentStrokeRef.current = nextStroke;
    setIsDrawing(true);
    redraw([...strokes, nextStroke]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!active || !isDrawing || !currentStrokeRef.current) return;
    const pt = getLocalPoint(e);
    currentStrokeRef.current.points.push(pt);
    redraw([...strokes, currentStrokeRef.current]);
  };

  const handlePointerUp = () => {
    if (!isDrawing || !currentStrokeRef.current) return;
    const finished = currentStrokeRef.current;
    currentStrokeRef.current = null;
    setIsDrawing(false);
    setStrokes((prev) => [...prev, finished]);
  };

  const handleUndo = () => {
    setStrokes((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setStrokes([]);
  };

  return (
    <div
      className={`absolute inset-0 z-20 ${active ? 'pointer-events-auto' : 'pointer-events-none'}`}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`w-full h-full block ${active ? 'cursor-crosshair touch-none' : ''}`}
      />

      {active && (
        <div className="absolute top-4 right-4 z-30 flex flex-wrap items-center gap-2 p-2 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm">
          <div className="flex items-center gap-1.5 px-1">
            {palette.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setColor(c.hex)}
                aria-label={c.label}
                title={c.label}
                className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                  color === c.hex
                    ? 'scale-110 border-sky-600 dark:border-sky-400'
                    : 'border-slate-300 dark:border-slate-600'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>

          <div className="h-5 w-px bg-slate-200 dark:bg-slate-700" />

          <button
            type="button"
            onClick={() => setStrokeWidth((w) => (w === 4 ? 8 : 4))}
            className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
          >
            {strokeWidth === 4 ? 'İnce Uç' : 'Kalın Uç'}
          </button>

          <button
            type="button"
            onClick={handleUndo}
            disabled={strokes.length === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
            title="Son çizimi geri al"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Geri Al</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={strokes.length === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-40 cursor-pointer"
            title="Tahta çizimlerini temizle"
          >
            {strokes.length > 0 ? <Trash2 className="w-3.5 h-3.5" /> : <Eraser className="w-3.5 h-3.5" />}
            <span>Temizle</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Bitir</span>
          </button>
        </div>
      )}
    </div>
  );
};
