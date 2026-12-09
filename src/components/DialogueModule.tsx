import React, { useState } from 'react';
import { Eye, EyeOff, Gauge, Volume2 } from 'lucide-react';
import {
  LANGUAGE_OPTIONS,
  SCENE_IMAGES,
  type FontScale,
  type LessonDeck,
} from '../types/learning';
import { speakText } from '../lib/audioPlayer';

interface DialogueModuleProps {
  lesson: LessonDeck;
  fontScale: FontScale;
}

export const DialogueModule: React.FC<DialogueModuleProps> = ({ lesson, fontScale }) => {
  const [showTranslations, setShowTranslations] = useState(true);
  const [playingIdx, setPlayingIdx] = useState<number | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  const scene = SCENE_IMAGES[lesson.sceneKey] || SCENE_IMAGES.study;
  const langLabel =
    LANGUAGE_OPTIONS.find((l) => l.code === lesson.language)?.label || lesson.language;

  const lineSizeClass =
    fontScale === 'classroom'
      ? 'text-xl lg:text-2xl'
      : fontScale === 'large'
        ? 'text-lg'
        : 'text-base';

  const handlePlayLine = async (idx: number, text: string, slow = false) => {
    setPlayingIdx(idx);
    try {
      await speakText(text, lesson.language, slow);
    } finally {
      setPlayingIdx(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Scene Header Visual with Measured Scrim & Fallback */}
      <div className="relative h-48 sm:h-56 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
        {!imageFailed ? (
          <img
            src={scene.src}
            alt={scene.alt}
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-200 via-sky-100 to-slate-200 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 flex items-center justify-center">
            <span className="font-display text-lg font-medium text-slate-500 dark:text-slate-400">
              {scene.label}
            </span>
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 p-6 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-200">
              <span>{langLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{lesson.level}</span>
              <span aria-hidden="true">·</span>
              <span>{lesson.topic}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              {lesson.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowTranslations((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white/95 hover:bg-white text-slate-900 transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
          >
            {showTranslations ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showTranslations ? 'Çeviriyi Gizle' : 'Çeviriyi Göster'}</span>
          </button>
        </div>
      </div>

      {/* Interactive Dialogue Turns */}
      <div className="space-y-3">
        {lesson.dialogue.map((turn, idx) => {
          const isPlaying = playingIdx === idx;
          return (
            <div
              key={`${turn.speaker}-${idx}`}
              className="p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                  {turn.speaker}
                </div>
                <p className={`font-medium text-slate-900 dark:text-slate-100 leading-relaxed ${lineSizeClass}`}>
                  {turn.line}
                </p>
                {showTranslations && (
                  <p className="text-sm text-slate-600 dark:text-slate-400">{turn.translation}</p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handlePlayLine(idx, turn.line, false)}
                  disabled={playingIdx !== null}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-sky-600 hover:bg-sky-700 text-white transition-colors cursor-pointer min-h-[40px] disabled:opacity-60 whitespace-nowrap"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{isPlaying ? 'Oynatılıyor' : 'Dinle'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePlayLine(idx, turn.line, true)}
                  disabled={playingIdx !== null}
                  title="Yavaş telaffuz"
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer min-h-[40px] disabled:opacity-60 whitespace-nowrap"
                >
                  <Gauge className="w-3.5 h-3.5" />
                  <span>Yavaş</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Grammar & Usage Notes */}
      {lesson.tips.length > 0 && (
        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Günün Kullanım İpuçları
          </h3>
          <ol className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
            {lesson.tips.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-3 leading-relaxed">
                <span className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-400 pt-0.5 tabular-nums">
                  0{idx + 1}.
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
};
