import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Headphones, RotateCcw, Volume2, XCircle } from 'lucide-react';
import type { FontScale, LanguageCode, VocabCard } from '../types/learning';
import { STARTER_VOCAB } from '../data/seedLessons';
import { speakText } from '../lib/audioPlayer';

interface QuizModuleProps {
  language: LanguageCode;
  cards: VocabCard[];
  fontScale: FontScale;
  onAnswerRecorded: (card: VocabCard, correct: boolean) => void;
}

type QuizMode = 'meaning' | 'listening';

export const QuizModule: React.FC<QuizModuleProps> = ({
  language,
  cards,
  fontScale,
  onAnswerRecorded,
}) => {
  const [mode, setMode] = useState<QuizMode>('meaning');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [playingAudio, setPlayingAudio] = useState(false);

  // Ensure at least 4 distinct choices by supplementing with starter bank if needed
  const pool = useMemo(() => {
    const map = new Map<string, VocabCard>();
    for (const c of cards) map.set(c.term.toLowerCase(), c);
    for (const s of STARTER_VOCAB) {
      if (s.language === language && !map.has(s.term.toLowerCase())) {
        map.set(s.term.toLowerCase(), s);
      }
    }
    if (map.size < 4) {
      for (const s of STARTER_VOCAB) {
        if (!map.has(s.term.toLowerCase())) map.set(s.term.toLowerCase(), s);
        if (map.size >= 6) break;
      }
    }
    return Array.from(map.values());
  }, [cards, language]);

  const activeQuestions = cards.length > 0 ? cards : pool;
  const currentCard = activeQuestions[questionIndex % activeQuestions.length];

  const options = useMemo(() => {
    if (!currentCard) return [];
    const distractors = pool
      .filter((c) => c.id !== currentCard.id && c.translation !== currentCard.translation)
      .slice(0, 3);
    const combined = [currentCard, ...distractors];
    // Deterministic ordering that shifts with questionIndex
    return combined.sort((a, b) => {
      const hashA = (a.term.charCodeAt(0) + questionIndex * 11) % 37;
      const hashB = (b.term.charCodeAt(0) + questionIndex * 11) % 37;
      return hashA - hashB;
    });
  }, [currentCard, pool, questionIndex]);

  useEffect(() => {
    setSelectedId(null);
  }, [language, mode]);

  if (!currentCard) {
    return null;
  }

  const handleSelectOption = (option: VocabCard) => {
    if (selectedId !== null) return;
    setSelectedId(option.id);
    const isCorrect = option.id === currentCard.id;
    setAnsweredCount((n) => n + 1);
    if (isCorrect) setCorrectCount((n) => n + 1);
    onAnswerRecorded(currentCard, isCorrect);
  };

  const handleNext = () => {
    setSelectedId(null);
    setQuestionIndex((i) => (i + 1) % activeQuestions.length);
  };

  const handleResetScore = () => {
    setCorrectCount(0);
    setAnsweredCount(0);
    setSelectedId(null);
    setQuestionIndex(0);
  };

  const handlePlayPrompt = async () => {
    setPlayingAudio(true);
    try {
      await speakText(currentCard.term, currentCard.language, false);
    } finally {
      setPlayingAudio(false);
    }
  };

  const promptHeadingClass =
    fontScale === 'classroom'
      ? 'text-4xl lg:text-5xl'
      : fontScale === 'large'
        ? 'text-3xl lg:text-4xl'
        : 'text-2xl lg:text-3xl';

  return (
    <div className="space-y-8">
      {/* Top Mode & Score Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => setMode('meaning')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer min-h-[38px] whitespace-nowrap ${
              mode === 'meaning'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Anlam Eşleştirme
          </button>
          <button
            type="button"
            onClick={() => setMode('listening')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer min-h-[38px] whitespace-nowrap ${
              mode === 'listening'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Dinleyerek Bul
          </button>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200 tabular-nums">
            Skor: {correctCount} / {answeredCount}
          </span>
          <button
            type="button"
            onClick={handleResetScore}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Sıfırla</span>
          </button>
        </div>
      </div>

      {/* Question Stage */}
      <div className="space-y-4">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {mode === 'meaning'
            ? 'Tahtadaki ifadenin doğru Türkçe karşılığını seçin'
            : 'Sesi dinleyin ve söylenen ifadeyi seçin'}
        </div>

        {mode === 'meaning' ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className={`font-display font-bold text-slate-900 dark:text-white ${promptHeadingClass}`}>
                {currentCard.term}
              </h2>
              {currentCard.phonetic && (
                <p className="font-mono text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {currentCard.phonetic}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handlePlayPrompt}
              disabled={playingAudio}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100 cursor-pointer min-h-[44px]"
            >
              <Volume2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>{playingAudio ? 'Çalıyor...' : 'Telaffuzu Dinle'}</span>
            </button>
          </div>
        ) : (
          <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Headphones className="w-6 h-6 text-sky-600 dark:text-sky-400" />
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  Dinleme Sorusu #{(questionIndex % activeQuestions.length) + 1}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  İpucu anlam: {currentCard.translation}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handlePlayPrompt}
              disabled={playingAudio}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium bg-sky-600 hover:bg-sky-700 text-white cursor-pointer min-h-[44px]"
            >
              <Volume2 className="w-4 h-4" />
              <span>{playingAudio ? 'Seslendiriliyor...' : 'Sesi Çal'}</span>
            </button>
          </div>
        )}
      </div>

      {/* 2x2 Large Touch-Friendly Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {options.map((option, idx) => {
          const isSelected = selectedId === option.id;
          const isAnswer = option.id === currentCard.id;
          const revealed = selectedId !== null;

          let styleClasses =
            'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-sky-500';
          if (revealed) {
            if (isAnswer) {
              styleClasses =
                'bg-emerald-50 border-emerald-500 text-emerald-900 dark:bg-emerald-950/50 dark:border-emerald-500 dark:text-emerald-200';
            } else if (isSelected) {
              styleClasses =
                'bg-rose-50 border-rose-500 text-rose-900 dark:bg-rose-950/50 dark:border-rose-500 dark:text-rose-200';
            } else {
              styleClasses =
                'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500';
            }
          }

          return (
            <button
              key={option.id}
              type="button"
              disabled={revealed}
              onClick={() => handleSelectOption(option)}
              className={`p-5 rounded-xl border text-left transition-colors min-h-[76px] flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${styleClasses}`}
            >
              <div className="space-y-1 min-w-0">
                <span className="font-mono text-xs opacity-60 block">Seçenek {idx + 1}</span>
                <span className="text-base lg:text-lg font-medium block">
                  {mode === 'meaning' ? option.translation : option.term}
                </span>
              </div>
              {revealed && isAnswer && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Doğru</span>
                </span>
              )}
              {revealed && isSelected && !isAnswer && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-300 shrink-0">
                  <XCircle className="w-5 h-5" />
                  <span>Yanlış</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Next Question Bar */}
      {selectedId !== null && (
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm text-slate-700 dark:text-slate-300">
            <span className="font-semibold">{currentCard.term}</span> — {currentCard.translation}
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium bg-sky-600 hover:bg-sky-700 text-white transition-colors cursor-pointer min-h-[44px]"
          >
            <span>Sıradaki Soru</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
