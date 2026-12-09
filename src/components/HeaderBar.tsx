import React from 'react';
import { LogIn, LogOut } from 'lucide-react';
import type { SmartboardTab } from '../types/learning';

interface HeaderBarProps {
  activeTab: SmartboardTab;
  onSelectTab: (tab: SmartboardTab) => void;
  userDisplayName: string | null;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: Array<{ id: SmartboardTab; label: string }> = [
  { id: 'vocab', label: 'Kelime Tahtası' },
  { id: 'writing', label: 'Yazı ve Cümle' },
  { id: 'dialogue', label: 'Diyalog' },
  { id: 'quiz', label: 'Alıştırma' },
];

export const HeaderBar: React.FC<HeaderBarProps> = ({
  activeTab,
  onSelectTab,
  userDisplayName,
  authLoading,
  onSignIn,
  onSignOut,
}) => {
  return (
    <header className="w-full bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 lg:px-8 py-3.5">
      <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('vocab');
          }}
          className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
        >
          LingoTahta
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Akıllı Tahta Modülleri"
          className="flex items-center gap-6 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded ${
                  isActive
                    ? 'text-sky-700 dark:text-sky-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-sky-600 dark:bg-sky-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          {userDisplayName ? (
            <button
              type="button"
              onClick={onSignOut}
              disabled={authLoading}
              title={`${userDisplayName} hesabından çıkış yap`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              <span className="max-w-[140px] truncate">{userDisplayName}</span>
              <LogOut className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={authLoading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-sky-600 hover:bg-sky-700 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] disabled:opacity-60"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>{authLoading ? 'Bağlanıyor...' : 'Buluta Kaydet'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
