import React, { useState } from 'react';
import { BookOpen, Flame, Loader2, Plus, Target } from 'lucide-react';
import type { CefrLevel, LanguageCode, LessonDeck, UserProfile } from '../types/learning';

interface ControlDeckSidebarProps {
  profile: UserProfile;
  lessons: LessonDeck[];
  activeLessonId: string;
  generating: boolean;
  generateError: string | null;
  onUpdateGoal: (newGoal: number) => void;
  onGenerateLesson: (topic: string) => Promise<void>;
  onAddCustomCard: (card: {
    term: string;
    translation: string;
    exampleSentence: string;
  }) => Promise<void>;
  onSelectLesson: (lesson: LessonDeck) => void;
  language: LanguageCode;
  level: CefrLevel;
}

const PRESET_TOPICS = [
  'Kafede Sipariş ve Sohbet',
  'Havaalanı ve Otel Girişi',
  'İş Toplantısı ve Sunum',
  'Günlük Sabah Rutini',
  'Doktorda ve Eczanede',
];

export const ControlDeckSidebar: React.FC<ControlDeckSidebarProps> = ({
  profile,
  lessons,
  activeLessonId,
  generating,
  generateError,
  onUpdateGoal,
  onGenerateLesson,
  onAddCustomCard,
  onSelectLesson,
  language,
  level,
}) => {
  const [topicInput, setTopicInput] = useState('');
  const [termInput, setTermInput] = useState('');
  const [translationInput, setTranslationInput] = useState('');
  const [exampleInput, setExampleInput] = useState('');
  const [addingCard, setAddingCard] = useState(false);

  const progressRatio = Math.min(
    100,
    Math.round((profile.todayCount / Math.max(1, profile.dailyGoal)) * 100)
  );

  const handleGenerateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosen = topicInput.trim() || 'Günlük Pratik İfadeler';
    await onGenerateLesson(chosen);
    setTopicInput('');
  };

  const handleAddCardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!termInput.trim() || !translationInput.trim()) return;
    setAddingCard(true);
    try {
      await onAddCustomCard({
        term: termInput.trim(),
        translation: translationInput.trim(),
        exampleSentence: exampleInput.trim(),
      });
      setTermInput('');
      setTranslationInput('');
      setExampleInput('');
    } finally {
      setAddingCard(false);
    }
  };

  const langLessons = lessons.filter((l) => l.language === language);

  return (
    <aside className="space-y-6">
      {/* Daily Progress & Streak Panel */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Günlük Çalışma Ritmi
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400 tabular-nums">
            <Flame className="w-4 h-4" />
            <span>{profile.streakDays} Gün Seri</span>
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline justify-between text-sm">
            <span className="text-slate-600 dark:text-slate-400">Bugünkü Hedef</span>
            <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
              {profile.todayCount} / {profile.dailyGoal} pratik
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-sky-600 dark:bg-sky-400 transition-all duration-300"
              style={{ width: `${progressRatio}%` }}
            />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-1.5 tabular-nums">
            <Target className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Toplam Öğrenilen: {profile.totalMastered}</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onUpdateGoal(Math.max(5, profile.dailyGoal - 5))}
              className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-mono cursor-pointer"
              title="Günlük hedefi azalt"
            >
              -5
            </button>
            <button
              type="button"
              onClick={() => onUpdateGoal(Math.min(50, profile.dailyGoal + 5))}
              className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-mono cursor-pointer"
              title="Günlük hedefi artır"
            >
              +5
            </button>
          </div>
        </div>
      </div>

      {/* AI Daily Lesson Generator */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Yeni Günlük Ders Oluştur
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Seçili seviye ({level}) için 6 kelime kartı, diyalog ve ipuçları hazırlar.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PRESET_TOPICS.map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={generating}
              onClick={() => onGenerateLesson(preset)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-sky-50 hover:text-sky-700 text-slate-700 dark:bg-slate-800 dark:hover:bg-sky-950/60 dark:text-slate-300 dark:hover:text-sky-300 transition-colors cursor-pointer disabled:opacity-50"
            >
              {preset}
            </button>
          ))}
        </div>

        <form onSubmit={handleGenerateSubmit} className="space-y-2.5">
          <input
            type="text"
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            maxLength={80}
            placeholder="Özel konu yaz (ör. Teknoloji, Banka)..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <button
            type="submit"
            disabled={generating}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-sky-600 hover:bg-sky-700 text-white transition-colors cursor-pointer min-h-[44px] disabled:opacity-60"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Ders Hazırlanıyor...</span>
              </>
            ) : (
              <span>Tahtaya Ders Üret</span>
            )}
          </button>
        </form>

        {generateError && (
          <p className="text-xs text-rose-600 dark:text-rose-400 leading-relaxed">
            {generateError}
          </p>
        )}
      </div>

      {/* Quick Add Custom Word Card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          Tahtaya Kelime Ekle
        </h2>
        <form onSubmit={handleAddCardSubmit} className="space-y-2.5">
          <input
            type="text"
            value={termInput}
            onChange={(e) => setTermInput(e.target.value)}
            maxLength={120}
            placeholder="Kelime veya ifade"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <input
            type="text"
            value={translationInput}
            onChange={(e) => setTranslationInput(e.target.value)}
            maxLength={160}
            placeholder="Türkçe anlamı"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <input
            type="text"
            value={exampleInput}
            onChange={(e) => setExampleInput(e.target.value)}
            maxLength={320}
            placeholder="Örnek cümle (isteğe bağlı)"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <button
            type="submit"
            disabled={addingCard || !termInput.trim() || !translationInput.trim()}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium bg-slate-100 hover:bg-slate-200 text-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100 transition-colors cursor-pointer min-h-[42px] disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            <span>{addingCard ? 'Ekleniyor...' : 'Desteye Ekle'}</span>
          </button>
        </form>
      </div>

      {/* Saved Lessons List */}
      {langLessons.length > 0 && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>Diyalog Dersleri</span>
          </div>
          <div className="space-y-1.5">
            {langLessons.slice(0, 6).map((l) => {
              const active = l.id === activeLessonId;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => onSelectLesson(l)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs transition-colors cursor-pointer border ${
                    active
                      ? 'bg-sky-50 border-sky-200 text-sky-900 dark:bg-sky-950/60 dark:border-sky-800 dark:text-sky-200'
                      : 'bg-transparent border-transparent hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="font-medium truncate">{l.title}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {l.level} · {l.topic}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
};
