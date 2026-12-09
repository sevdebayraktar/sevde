import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eraser,
  RotateCcw,
  Save,
  Send,
  Trash2,
  Undo2,
  Volume2,
  XCircle,
} from 'lucide-react';
import type {
  BoardNote,
  BoardTheme,
  CefrLevel,
  LanguageCode,
  VocabCard,
} from '../types/learning';
import { speakText } from '../lib/audioPlayer';

interface WritingBoardModuleProps {
  language: LanguageCode;
  level: CefrLevel;
  boardTheme: BoardTheme;
  cards: VocabCard[];
  savedNotes: BoardNote[];
  onSaveBoardNote: (note: { title: string; content: string; practiceSentence: string }) => Promise<void>;
  onDeleteBoardNote: (noteId: string) => Promise<void>;
}

interface DrawStroke {
  color: string;
  width: number;
  points: Array<{ x: number; y: number }>;
}

export const WritingBoardModule: React.FC<WritingBoardModuleProps> = ({
  language,
  level,
  boardTheme,
  cards,
  savedNotes,
  onSaveBoardNote,
  onDeleteBoardNote,
}) => {
  // Handwriting Canvas State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [strokes, setStrokes] = useState<DrawStroke[]>([]);
  const activeStrokeRef = useRef<DrawStroke | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [penColor, setPenColor] = useState(boardTheme === 'dark' ? '#F8FAFC' : '#0F172A');
  const [practiceIdx, setPracticeIdx] = useState(0);

  // Sentence Builder & AI Check State
  const [userSentence, setUserSentence] = useState('');
  const [noteTitle, setNoteTitle] = useState('Bugünkü Tahta Notum');
  const [noteContent, setNoteContent] = useState('');
  const [checking, setChecking] = useState(false);
  const [checkResult, setCheckResult] = useState<{
    isCorrect: boolean;
    statusLabel: string;
    correctedSentence: string;
    feedbackTr: string;
  } | null>(null);
  const [checkError, setCheckError] = useState<string | null>(null);
  const [savingNote, setSavingNote] = useState(false);

  // Tap-to-Build Scramble State
  const targetCard = cards[practiceIdx % Math.max(1, cards.length)];
  const targetSentence = targetCard?.exampleSentence || '';

  const scrambledTokens = useMemo(() => {
    const clean = targetSentence.replace(/[“”"]/g, '').trim();
    if (!clean) return [];
    const words = clean.split(/\s+/);
    return words
      .map((word, index) => ({ id: `${index}-${word}`, word }))
      .sort((a, b) => {
        // Deterministic pseudo-shuffle based on word length + char code
        const scoreA = a.word.charCodeAt(0) * 7 + a.id.length * 13;
        const scoreB = b.word.charCodeAt(0) * 7 + b.id.length * 13;
        return scoreA - scoreB;
      });
  }, [targetSentence]);

  const [pickedIds, setPickedIds] = useState<string[]>([]);

  useEffect(() => {
    setPickedIds([]);
  }, [targetSentence]);

  const builtSentence = pickedIds
    .map((id) => scrambledTokens.find((t) => t.id === id)?.word || '')
    .join(' ');
  const isScrambleMatch =
    targetSentence.trim().length > 0 &&
    builtSentence.trim().toLowerCase() === targetSentence.trim().toLowerCase();

  // Canvas drawing logic
  const drawGridAndStrokes = (list: DrawStroke[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(dpr, dpr);

    // Subtle ruled smartboard guide lines
    ctx.strokeStyle =
      boardTheme === 'dark' ? 'rgba(148, 163, 184, 0.16)' : 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1;
    for (let y = 44; y < height; y += 44) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const s of list) {
      if (s.points.length === 0) continue;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width;
      ctx.beginPath();
      ctx.moveTo(s.points[0].x, s.points[0].y);
      for (let i = 1; i < s.points.length; i++) {
        ctx.lineTo(s.points[i].x, s.points[i].y);
      }
      if (s.points.length === 1) {
        ctx.lineTo(s.points[0].x + 0.1, s.points[0].y + 0.1);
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
      drawGridAndStrokes(strokes);
    };
    resize();
    const obs = new ResizeObserver(resize);
    if (canvas.parentElement) obs.observe(canvas.parentElement);
    return () => obs.disconnect();
  }, [strokes, boardTheme]);

  const getPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const stroke: DrawStroke = { color: penColor, width: 3.5, points: [getPt(e)] };
    activeStrokeRef.current = stroke;
    setDrawing(true);
    drawGridAndStrokes([...strokes, stroke]);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing || !activeStrokeRef.current) return;
    activeStrokeRef.current.points.push(getPt(e));
    drawGridAndStrokes([...strokes, activeStrokeRef.current]);
  };

  const handleUp = () => {
    if (!drawing || !activeStrokeRef.current) return;
    const done = activeStrokeRef.current;
    activeStrokeRef.current = null;
    setDrawing(false);
    setStrokes((prev) => [...prev, done]);
  };

  const handleCheckSentence = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = userSentence.trim();
    if (!cleaned) return;
    setChecking(true);
    setCheckError(null);
    setCheckResult(null);
    try {
      const res = await fetch('/api/sentence/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          level,
          targetWord: targetCard?.term || '',
          userSentence: cleaned,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Cümle kontrol edilemedi.');
        }
        setCheckResult(data);
      } else {
        // Static HTML / GitHub Pages mode without Express API
        const words = cleaned.split(/\s+/).filter(Boolean);
        const endsWithPunctuation = /[.!?。？！]$/.test(cleaned);
        const startsUpper = /^[A-ZÇĞİÖŞÜ\u3040-\u30ff\u4e00-\u9faf]/.test(cleaned);
        const coreTerm = (targetCard?.term || '').split('(')[0].trim().toLowerCase();
        const usedTarget = coreTerm ? cleaned.toLowerCase().includes(coreTerm.split(' ')[0]) : true;

        const suggestions: string[] = [];
        if (words.length < 3) suggestions.push('Cümleyi en az 3-4 kelimeyle genişletmeyi deneyin.');
        if (!startsUpper) suggestions.push('Cümleye büyük harfle başlayın.');
        if (!endsWithPunctuation) suggestions.push('Cümle sonuna nokta veya soru işareti ekleyin.');
        if (!usedTarget && targetCard?.term) {
          suggestions.push(`"${targetCard.term}" ifadesini cümlenin içinde kullanmaya çalışın.`);
        }

        const polished =
          (startsUpper ? cleaned : cleaned.charAt(0).toUpperCase() + cleaned.slice(1)) +
          (endsWithPunctuation ? '' : '.');

        setCheckResult({
          isCorrect: suggestions.length === 0,
          statusLabel: suggestions.length === 0 ? 'Yapısal Olarak Uygun' : 'Tahta İyileştirme Önerisi',
          correctedSentence: polished,
          feedbackTr:
            suggestions.length === 0
              ? 'Harika! Yazım düzeni ve hedef kelime kullanımı tahta pratiği için uygun görünüyor. Telaffuzu dinleyerek sesli tekrar edin.'
              : suggestions.join(' '),
        });
      }
    } catch (err) {
      setCheckError(err instanceof Error ? err.message : 'Bağlantı hatası oluştu.');
    } finally {
      setChecking(false);
    }
  };

  const handleSaveNote = async () => {
    if (!noteContent.trim() && !userSentence.trim()) return;
    setSavingNote(true);
    try {
      await onSaveBoardNote({
        title: noteTitle.trim() || 'Tahta Notu',
        content: noteContent.trim() || userSentence.trim(),
        practiceSentence: userSentence.trim() || targetSentence,
      });
      setNoteContent('');
    } finally {
      setSavingNote(false);
    }
  };

  const swatches =
    boardTheme === 'dark'
      ? ['#F8FAFC', '#38BDF8', '#34D399', '#FBBF24']
      : ['#0F172A', '#0284C7', '#059669', '#DC2626'];

  return (
    <div className="space-y-8">
      {/* Section 1: Handwriting & Stylus Smartboard Pad */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              El Yazısı ve Kalem Pratiği
            </h2>
            {targetCard && (
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Model kelime:{' '}
                <span className="font-semibold text-slate-900 dark:text-white">
                  {targetCard.term}
                </span>{' '}
                · {targetCard.translation}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {cards.length > 1 && (
              <button
                type="button"
                onClick={() => setPracticeIdx((i) => (i + 1) % cards.length)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 cursor-pointer min-h-[38px]"
              >
                Kelime Değiştir
              </button>
            )}
            <div className="flex items-center gap-1.5 px-2">
              {swatches.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setPenColor(hex)}
                  aria-label="Kalem rengi"
                  className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                    penColor === hex
                      ? 'border-sky-600 scale-110'
                      : 'border-slate-300 dark:border-slate-600'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setStrokes((prev) => prev.slice(0, -1))}
              disabled={strokes.length === 0}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer min-h-[38px]"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Geri Al</span>
            </button>
            <button
              type="button"
              onClick={() => setStrokes([])}
              disabled={strokes.length === 0}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-rose-700 dark:text-rose-400 disabled:opacity-40 cursor-pointer min-h-[38px]"
            >
              <Eraser className="w-3.5 h-3.5" />
              <span>Temizle</span>
            </button>
          </div>
        </div>

        <div className="w-full h-[260px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 overflow-hidden">
          <canvas
            ref={canvasRef}
            onPointerDown={handleDown}
            onPointerMove={handleMove}
            onPointerUp={handleUp}
            onPointerCancel={handleUp}
            className="w-full h-full block cursor-crosshair touch-none"
          />
        </div>
      </div>

      {/* Section 2: Interactive Sentence Scramble */}
      {scrambledTokens.length > 0 && (
        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Dokunarak Cümle Kur
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hedef anlam: {targetCard?.exampleTranslation}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPickedIds([])}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer min-h-[36px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Sıfırla</span>
            </button>
          </div>

          <div className="min-h-[56px] p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex flex-wrap items-center gap-2">
            {pickedIds.length === 0 ? (
              <span className="text-sm text-slate-400 dark:text-slate-500">
                Aşağıdaki kelimelere sırayla dokunarak cümleyi oluşturun...
              </span>
            ) : (
              pickedIds.map((id) => {
                const token = scrambledTokens.find((t) => t.id === id);
                if (!token) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPickedIds((prev) => prev.filter((x) => x !== id))}
                    className="px-3.5 py-2 rounded-lg text-sm font-medium bg-sky-600 text-white hover:bg-sky-700 cursor-pointer min-h-[40px]"
                  >
                    {token.word}
                  </button>
                );
              })
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {scrambledTokens.map((token) => {
              const used = pickedIds.includes(token.id);
              return (
                <button
                  key={token.id}
                  type="button"
                  disabled={used}
                  onClick={() => setPickedIds((prev) => [...prev, token.id])}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer min-h-[42px] ${
                    used
                      ? 'opacity-30 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-sky-500'
                  }`}
                >
                  {token.word}
                </button>
              );
            })}
          </div>

          {pickedIds.length === scrambledTokens.length && (
            <div
              className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border ${
                isScrambleMatch
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-900 dark:text-emerald-300'
                  : 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/40 dark:border-amber-900 dark:text-amber-300'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-medium">
                {isScrambleMatch ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Doğru sıralama! Cümle tam olarak kuruldu.</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 shrink-0" />
                    <span>Sıralamada küçük bir fark var. Doğrusu: {targetSentence}</span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => speakText(targetSentence, language, false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 cursor-pointer shrink-0"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Dinle</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Section 3: AI Sentence Evaluation & Daily Notes */}
      <div className="pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleCheckSentence} className="space-y-3">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Cümle Yaz & Öğretmene Kontrol Ettir
          </h3>
          <textarea
            rows={3}
            value={userSentence}
            onChange={(e) => setUserSentence(e.target.value)}
            maxLength={320}
            placeholder={
              targetCard
                ? `"${targetCard.term}" ifadesini kullanarak kendi cümleni yaz...`
                : 'Hedef dilde bir cümle yaz...'
            }
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <button
            type="submit"
            disabled={checking || !userSentence.trim()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-sky-600 hover:bg-sky-700 text-white transition-colors cursor-pointer min-h-[42px] disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{checking ? 'İnceleniyor...' : 'Cümleyi Kontrol Et'}</span>
          </button>

          {checkError && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{checkError}</p>
          )}

          {checkResult && (
            <div
              className={`p-4 rounded-xl border space-y-2 ${
                checkResult.isCorrect
                  ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-900'
                  : 'bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-900'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {checkResult.statusLabel}
                </span>
                <button
                  type="button"
                  onClick={() => speakText(checkResult.correctedSentence, language, false)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 dark:text-sky-300 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Dinle</span>
                </button>
              </div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                {checkResult.correctedSentence}
              </p>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {checkResult.feedbackTr}
              </p>
            </div>
          )}
        </form>

        <div className="space-y-3">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Günlük Tahta Notu Kaydet
          </h3>
          <input
            type="text"
            value={noteTitle}
            onChange={(e) => setNoteTitle(e.target.value)}
            maxLength={120}
            placeholder="Not başlığı..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <textarea
            rows={2}
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            maxLength={2000}
            placeholder="Bugün öğrendiğin kuralı veya kalıbı tahta notu olarak sakla..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <button
            type="button"
            onClick={handleSaveNote}
            disabled={savingNote || (!noteContent.trim() && !userSentence.trim())}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:hover:bg-white dark:text-slate-900 transition-colors cursor-pointer min-h-[42px] disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{savingNote ? 'Kaydediliyor...' : 'Notu Kaydet'}</span>
          </button>

          {savedNotes.length > 0 && (
            <div className="pt-2 space-y-2 max-h-40 overflow-y-auto">
              {savedNotes.slice(0, 4).map((note) => (
                <div
                  key={note.id}
                  className="flex items-start justify-between gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {note.dateKey} · {note.title}
                    </div>
                    <p className="text-sm text-slate-800 dark:text-slate-200 truncate">
                      {note.content}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteBoardNote(note.id)}
                    aria-label="Notu sil"
                    className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
