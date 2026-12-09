import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Gauge,
  RotateCcw,
  Trash2,
  Volume2,
} from 'lucide-react';
import { LANGUAGE_OPTIONS, type FontScale, type VocabCard } from '../types/learning';
import { speakText } from '../lib/audioPlayer';

interface VocabBoardModuleProps {
  cards: VocabCard[];
  activeIndex: number;
  fontScale: FontScale;
  onSelectIndex: (index: number) => void;
  onRateMastery: (card: VocabCard, delta: number, markMastered?: boolean) => void;
  onDeleteCard: (cardId: string) => void;
}

export const VocabBoardModule: React.FC<VocabBoardModuleProps> = ({
  cards,
  activeIndex,
  fontScale,
  onSelectIndex,
  onRateMastery,
  onDeleteCard,
}) => {
  const [showMeaning, setShowMeaning] = useState(true);
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  if (cards.length === 0) {
    return (
      <div className="py-16 px-6 text-center space-y-4">
        <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Bu dilde henüz kelime kartı bulunmuyor
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
          Sağ taraftaki günlük ders üreticisinden tek tıkla 6 yeni kelime ve diyalog oluşturabilir
          veya kendi kelimenizi ekleyebilirsiniz.
        </p>
      </div>
    );
  }

  const safeIndex = Math.min(Math.max(0, activeIndex), cards.length - 1);
  const card = cards[safeIndex];
  const langLabel =
    LANGUAGE_OPTIONS.find((l) => l.code === card.language)?.label || card.language;

  const termSizeClass =
    fontScale === 'classroom'
      ? 'text-5xl lg:text-6xl'
      : fontScale === 'large'
        ? 'text-4xl lg:text-5xl'
        : 'text-3xl lg:text-4xl';

  const bodySizeClass =
    fontScale === 'classroom'
      ? 'text-xl lg:text-2xl'
      : fontScale === 'large'
        ? 'text-lg lg:text-xl'
        : 'text-base';

  const handlePlay = async (key: string, text: string, slow = false) => {
    setAudioError(null);
    setSpeakingKey(key);
    try {
      await speakText(text, card.language, slow);
    } catch (err) {
      setAudioError(err instanceof Error ? err.message : 'Ses oynatılamadı.');
    } finally {
      setSpeakingKey(null);
    }
  };

  const masteryLabel =
    card.mastery >= 4
      ? 'Öğrenildi'
      : card.mastery >= 2
        ? 'Pekiştiriliyor'
        : 'Yeni Kelime';

  return (
    <div className="space-y-8">
      {/* Unboxed Clean Metadata Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          <span className="font-medium text-slate-700 dark:text-slate-200">{langLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">{card.level}</span>
          <span aria-hidden="true">·</span>
          <span>{card.topic}</span>
          <span aria-hidden="true">·</span>
          <span>{card.partOfSpeech}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            Kart {safeIndex + 1} / {cards.length}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums">
            Hakimiyet: {card.mastery}/5 ({masteryLabel})
          </span>
          <button
            type="button"
            onClick={() => setShowMeaning((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap min-h-[36px]"
          >
            {showMeaning ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showMeaning ? 'Anlamı Gizle' : 'Anlamı Göster'}</span>
          </button>
        </div>
      </div>

      {/* Main Focal Smartboard Term & Pronunciation */}
      <div className="space-y-5">
        <div className="space-y-2">
          <h1
            className={`font-display font-bold tracking-tight text-slate-900 dark:text-white leading-tight ${termSizeClass}`}
          >
            {card.term}
          </h1>
          {card.phonetic && (
            <p className="font-mono text-base lg:text-lg text-slate-500 dark:text-slate-400">
              {card.phonetic}
            </p>
          )}
        </div>

        {/* Pronunciation Action Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => handlePlay('term-normal', card.term, false)}
            disabled={speakingKey !== null}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium bg-sky-600 hover:bg-sky-700 text-white transition-colors cursor-pointer min-h-[44px] disabled:opacity-60 whitespace-nowrap"
          >
            <Volume2 className="w-4 h-4 shrink-0" />
            <span>{speakingKey === 'term-normal' ? 'Seslendiriliyor...' : 'Telaffuzu Dinle'}</span>
          </button>

          <button
            type="button"
            onClick={() => handlePlay('term-slow', card.term, true)}
            disabled={speakingKey !== null}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100 transition-colors cursor-pointer min-h-[44px] disabled:opacity-60 whitespace-nowrap"
          >
            <Gauge className="w-4 h-4 shrink-0 text-sky-600 dark:text-sky-400" />
            <span>{speakingKey === 'term-slow' ? 'Yavaş Oynatılıyor...' : 'Yavaş Dinle'}</span>
          </button>

          {audioError && (
            <span className="text-xs text-rose-600 dark:text-rose-400">{audioError}</span>
          )}
        </div>
      </div>

      {/* Translation & Example Area */}
      <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-6">
        {showMeaning ? (
          <div className="space-y-1">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Türkçe Karşılığı
            </div>
            <div
              className={`font-display font-semibold text-sky-700 dark:text-sky-300 ${
                fontScale === 'classroom'
                  ? 'text-3xl'
                  : fontScale === 'large'
                    ? 'text-2xl'
                    : 'text-xl'
              }`}
            >
              {card.translation}
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowMeaning(true)}
            className="w-full py-5 px-6 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 hover:border-sky-500 hover:text-sky-700 dark:hover:text-sky-300 transition-colors cursor-pointer text-left"
          >
            Kendini test et: Anlamını hatırlamaya çalış, ardından görmek için dokun.
          </button>
        )}

        {card.exampleSentence && (
          <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <p className={`font-medium text-slate-900 dark:text-slate-100 leading-relaxed ${bodySizeClass}`}>
                “{card.exampleSentence}”
              </p>
              <button
                type="button"
                onClick={() => handlePlay('example', card.exampleSentence, false)}
                disabled={speakingKey !== null}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0 min-h-[40px]"
              >
                <Volume2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>{speakingKey === 'example' ? 'Çalıyor' : 'Cümleyi Dinle'}</span>
              </button>
            </div>
            {showMeaning && card.exampleTranslation && (
              <p className="text-sm lg:text-base text-slate-600 dark:text-slate-300">
                {card.exampleTranslation}
              </p>
            )}
          </div>
        )}

        {card.grammarNote && (
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            <span className="font-semibold text-slate-800 dark:text-slate-200">Tahta İpucu: </span>
            {card.grammarNote}
          </p>
        )}
      </div>

      {/* Mastery Assessment & Card Navigation */}
      <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onRateMastery(card, -1)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-950/40 dark:hover:bg-amber-950/70 dark:text-amber-300 dark:border-amber-900 transition-colors cursor-pointer min-h-[44px] whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>Tekrar Et</span>
          </button>

          <button
            type="button"
            onClick={() => onRateMastery(card, 1, true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer min-h-[44px] whitespace-nowrap"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Öğrendim (+1)</span>
          </button>

          {!card.id.startsWith('starter-') && (
            <button
              type="button"
              onClick={() => onDeleteCard(card.id)}
              title="Kartı desteden kaldır"
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 transition-colors cursor-pointer min-h-[44px]"
            >
              <Trash2 className="w-4 h-4" />
              <span>Sil</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectIndex((safeIndex - 1 + cards.length) % cards.length)}
            className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl text-sm font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100 transition-colors cursor-pointer min-h-[44px]"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Önceki</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectIndex((safeIndex + 1) % cards.length)}
            className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl text-sm font-medium bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:hover:bg-white dark:text-slate-900 transition-colors cursor-pointer min-h-[44px]"
          >
            <span>Sonraki</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Jump Word Strip */}
      <div className="pt-2 flex items-center gap-2 overflow-x-auto pb-1">
        {cards.map((item, idx) => {
          const isCurrent = idx === safeIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectIndex(idx)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] border ${
                isCurrent
                  ? 'bg-sky-50 border-sky-300 text-sky-800 dark:bg-sky-950/60 dark:border-sky-700 dark:text-sky-200'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <span className="tabular-nums mr-1.5 opacity-60">{idx + 1}.</span>
              <span>{item.term}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
