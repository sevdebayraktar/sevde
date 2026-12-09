import React from 'react';
import { Maximize2, Minimize2, Moon, PenTool, Sun, Type } from 'lucide-react';
import {
  CEFR_LEVELS,
  LANGUAGE_OPTIONS,
  type BoardTheme,
  type CefrLevel,
  type FontScale,
  type LanguageCode,
} from '../types/learning';

interface WorkspaceToolbarProps {
  language: LanguageCode;
  level: CefrLevel;
  boardTheme: BoardTheme;
  fontScale: FontScale;
  penActive: boolean;
  hasAnnotations: boolean;
  isFullscreen: boolean;
  onChangeLanguage: (lang: LanguageCode) => void;
  onChangeLevel: (lvl: CefrLevel) => void;
  onToggleTheme: () => void;
  onChangeFontScale: (scale: FontScale) => void;
  onTogglePen: () => void;
  onToggleFullscreen: () => void;
}

const FONT_LABELS: Record<FontScale, string> = {
  normal: 'Normal',
  large: 'Büyük',
  classroom: 'Tahta Boyu',
};

export const WorkspaceToolbar: React.FC<WorkspaceToolbarProps> = ({
  language,
  level,
  boardTheme,
  fontScale,
  penActive,
  hasAnnotations,
  isFullscreen,
  onChangeLanguage,
  onChangeLevel,
  onToggleTheme,
  onChangeFontScale,
  onTogglePen,
  onToggleFullscreen,
}) => {
  const nextFontScale = (): FontScale => {
    if (fontScale === 'normal') return 'large';
    if (fontScale === 'large') return 'classroom';
    return 'normal';
  };

  return (
    <section
      aria-label="Tahta Kontrol Araç Çubuğu"
      className="w-full bg-slate-100/80 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800 px-6 lg:px-8 py-2.5"
    >
      <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Language & Level Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Hedef Dil"
            className="flex items-center gap-1 p-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg overflow-x-auto"
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = opt.code === language;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onChangeLanguage(opt.code)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                    active
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="CEFR Seviyesi"
            className="flex items-center gap-1 p-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          >
            {CEFR_LEVELS.map((lvl) => {
              const active = lvl === level;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onChangeLevel(lvl)}
                  className={`px-2.5 py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              );
            })}
          </div>
        </div>

        {/* Smartboard Ergonomics Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeFontScale(nextFontScale())}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            title="Yazı boyutunu değiştir"
          >
            <Type className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
            <span>Yazı: {FONT_LABELS[fontScale]}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            title="Tahta temasını değiştir"
          >
            {boardTheme === 'light' ? (
              <>
                <Moon className="w-4 h-4 text-slate-600 shrink-0" />
                <span>Kara Tahta</span>
              </>
            ) : (
              <>
                <Sun className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Beyaz Tahta</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onTogglePen}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
              penActive
                ? 'bg-sky-600 border-sky-600 text-white'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
            title="Ekran üzerinde çizim ve işaretleme kalemini aç/kapat"
          >
            <PenTool className="w-4 h-4 shrink-0" />
            <span>
              {penActive ? 'Kalem Açık' : hasAnnotations ? 'Kalem (Çizimli)' : 'Tahta Kalemi'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            title="Tam ekran akıllı tahta görünümü"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-4 h-4 shrink-0" />
                <span>Küçült</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-4 h-4 shrink-0" />
                <span>Tam Ekran</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
};
