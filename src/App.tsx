import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, signInWithGoogle, signOutUser } from './lib/firebase';
import {
  createSafeId,
  createVocabCard,
  deleteBoardNote,
  deleteVocabCard,
  ensureUserProfile,
  fetchBoardNotes,
  fetchUserLessons,
  fetchUserVocab,
  getTodayDateKey,
  getYesterdayDateKey,
  recordDailyProgress,
  saveBoardNote,
  saveLessonDeck,
  updateUserPreferences,
  updateVocabMastery,
} from './lib/firestoreService';
import {
  STARTER_LESSONS,
  STARTER_VOCAB,
  getStarterLessonByLang,
} from './data/seedLessons';
import { getStaticTopicLesson } from './data/staticTopicPacks';
import {
  loadLocalState,
  saveLocalLessons,
  saveLocalNotes,
  saveLocalProfile,
  saveLocalVocab,
} from './lib/localStorageStore';
import type {
  BoardNote,
  BoardTheme,
  CefrLevel,
  FontScale,
  GeneratedLessonPayload,
  LanguageCode,
  LessonDeck,
  SmartboardTab,
  UserProfile,
  VocabCard,
} from './types/learning';
import { HeaderBar } from './components/HeaderBar';
import { WorkspaceToolbar } from './components/WorkspaceToolbar';
import { AnnotationOverlay } from './components/AnnotationOverlay';
import { VocabBoardModule } from './components/VocabBoardModule';
import { WritingBoardModule } from './components/WritingBoardModule';
import { DialogueModule } from './components/DialogueModule';
import { QuizModule } from './components/QuizModule';
import { ControlDeckSidebar } from './components/ControlDeckSidebar';

const LOCAL_PROFILE: UserProfile = {
  uid: 'local',
  displayName: '',
  activeLanguage: 'en',
  activeLevel: 'B1',
  dailyGoal: 10,
  todayCount: 0,
  lastActiveDate: getTodayDateKey(),
  streakDays: 1,
  totalMastered: 0,
  boardTheme: 'light',
  fontScale: 'large',
};

export default function App() {
  const boardContainerRef = useRef<HTMLDivElement | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const initialLocal = useMemo(
    () =>
      loadLocalState({
        profile: LOCAL_PROFILE,
        vocab: STARTER_VOCAB,
        lessons: STARTER_LESSONS,
        notes: [],
      }),
    []
  );

  const [profile, setProfile] = useState<UserProfile>(initialLocal.profile);
  const [vocabCards, setVocabCards] = useState<VocabCard[]>(initialLocal.vocab);
  const [lessons, setLessons] = useState<LessonDeck[]>(initialLocal.lessons);
  const [boardNotes, setBoardNotes] = useState<BoardNote[]>(initialLocal.notes);

  const [activeTab, setActiveTab] = useState<SmartboardTab>('vocab');
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [selectedLessonId, setSelectedLessonId] = useState<string>('starter-lesson-en');
  const [penActive, setPenActive] = useState(false);
  const [hasAnnotations, setHasAnnotations] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  // Sync Tailwind dark class with boardTheme
  useEffect(() => {
    const root = document.documentElement;
    if (profile.boardTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [profile.boardTheme]);

  // Listen to fullscreen changes
  useEffect(() => {
    const handleFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handleFs);
    return () => document.removeEventListener('fullscreenchange', handleFs);
  }, []);

  // Persist local mode changes to localStorage for standalone HTML / GitHub Pages use
  useEffect(() => {
    if (!authReady || user) return;
    saveLocalProfile(profile);
  }, [authReady, user, profile]);

  useEffect(() => {
    if (!authReady || user) return;
    saveLocalVocab(vocabCards);
  }, [authReady, user, vocabCards]);

  useEffect(() => {
    if (!authReady || user) return;
    saveLocalLessons(lessons);
  }, [authReady, user, lessons]);

  useEffect(() => {
    if (!authReady || user) return;
    saveLocalNotes(boardNotes);
  }, [authReady, user, boardNotes]);

  // Auth Readiness Gate & Cloud Data Load
  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        const local = loadLocalState({
          profile: LOCAL_PROFILE,
          vocab: STARTER_VOCAB,
          lessons: STARTER_LESSONS,
          notes: [],
        });
        setProfile(local.profile);
        setVocabCards(local.vocab);
        setLessons(local.lessons);
        setBoardNotes(local.notes);
        return;
      }

      try {
        const [loadedProfile, loadedVocab, loadedLessons, loadedNotes] = await Promise.all([
          ensureUserProfile(nextUser.uid, nextUser.displayName),
          fetchUserVocab(nextUser.uid),
          fetchUserLessons(nextUser.uid),
          fetchBoardNotes(nextUser.uid),
        ]);

        setProfile(loadedProfile);
        // Merge user's saved vocab with starter languages that might not be seeded yet
        const mergedVocab =
          loadedVocab.length > 0
            ? [
                ...loadedVocab,
                ...STARTER_VOCAB.filter(
                  (s) => !loadedVocab.some((u) => u.language === s.language)
                ),
              ]
            : STARTER_VOCAB;

        const mergedLessons =
          loadedLessons.length > 0
            ? [
                ...loadedLessons,
                ...STARTER_LESSONS.filter(
                  (s) => !loadedLessons.some((u) => u.language === s.language)
                ),
              ]
            : STARTER_LESSONS;

        setVocabCards(mergedVocab);
        setLessons(mergedLessons);
        setBoardNotes(loadedNotes);
      } catch (err) {
        setAuthError(
          err instanceof Error ? err.message : 'Bulut verileri yüklenirken sorun oluştu.'
        );
      }
    });

    return unsubscribe;
  }, []);

  const filteredCards = useMemo(
    () => vocabCards.filter((c) => c.language === profile.activeLanguage),
    [vocabCards, profile.activeLanguage]
  );

  const activeLesson = useMemo(() => {
    const match = lessons.find(
      (l) => l.id === selectedLessonId && l.language === profile.activeLanguage
    );
    if (match) return match;
    return (
      lessons.find((l) => l.language === profile.activeLanguage) ||
      getStarterLessonByLang(profile.activeLanguage)
    );
  }, [lessons, selectedLessonId, profile.activeLanguage]);

  const persistPrefs = useCallback(
    async (next: UserProfile) => {
      if (!user) return;
      await updateUserPreferences(user.uid, {
        activeLanguage: next.activeLanguage,
        activeLevel: next.activeLevel,
        dailyGoal: next.dailyGoal,
        boardTheme: next.boardTheme,
        fontScale: next.fontScale,
      });
    },
    [user]
  );

  const handleChangeLanguage = async (lang: LanguageCode) => {
    const next = { ...profile, activeLanguage: lang };
    setProfile(next);
    setActiveCardIndex(0);
    await persistPrefs(next);
  };

  const handleChangeLevel = async (lvl: CefrLevel) => {
    const next = { ...profile, activeLevel: lvl };
    setProfile(next);
    await persistPrefs(next);
  };

  const handleToggleTheme = async () => {
    const nextTheme: BoardTheme = profile.boardTheme === 'light' ? 'dark' : 'light';
    const next: UserProfile = { ...profile, boardTheme: nextTheme };
    setProfile(next);
    await persistPrefs(next);
  };

  const handleChangeFontScale = async (scale: FontScale) => {
    const next = { ...profile, fontScale: scale };
    setProfile(next);
    await persistPrefs(next);
  };

  const handleUpdateGoal = async (newGoal: number) => {
    const next = { ...profile, dailyGoal: newGoal };
    setProfile(next);
    await persistPrefs(next);
  };

  const handleToggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await boardContainerRef.current?.requestFullscreen?.().catch(() => {});
    } else {
      await document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('unauthorized-domain')) {
        setAuthError(
          'Bu alan adı Firebase Yetkili Alan Adları listesinde henüz ekli değil. Verileriniz tarayıcıda yerel olarak güvenle kaydedilmeye devam eder.'
        );
      } else {
        setAuthError(msg || 'Google girişi tamamlanamadı.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setAuthLoading(true);
    try {
      await signOutUser();
    } finally {
      setAuthLoading(false);
    }
  };

  const bumpDailyActivity = async (incrementMastered: boolean) => {
    const today = getTodayDateKey();
    const yesterday = getYesterdayDateKey();

    let nextStreak = profile.streakDays;
    let nextTodayCount = profile.todayCount + 1;
    if (profile.lastActiveDate !== today) {
      nextTodayCount = 1;
      nextStreak = profile.lastActiveDate === yesterday ? profile.streakDays + 1 : 1;
    }

    const nextMastered = incrementMastered ? profile.totalMastered + 1 : profile.totalMastered;
    const nextProfile: UserProfile = {
      ...profile,
      todayCount: nextTodayCount,
      lastActiveDate: today,
      streakDays: nextStreak,
      totalMastered: nextMastered,
    };
    setProfile(nextProfile);

    if (user) {
      await recordDailyProgress(user.uid, {
        todayCount: nextTodayCount,
        lastActiveDate: today,
        streakDays: nextStreak,
        totalMastered: nextMastered,
      });
    }
  };

  const handleRateMastery = async (
    card: VocabCard,
    delta: number,
    markMastered = false
  ) => {
    const today = getTodayDateKey();
    const nextMastery = Math.min(5, Math.max(0, card.mastery + delta));
    const nextReviewCount = card.reviewCount + 1;
    const becameMastered = markMastered && card.mastery < 4 && nextMastery >= 4;

    setVocabCards((prev) =>
      prev.map((c) =>
        c.id === card.id
          ? {
              ...c,
              mastery: nextMastery,
              reviewCount: nextReviewCount,
              lastReviewedDate: today,
            }
          : c
      )
    );

    if (user && !card.id.startsWith('starter-')) {
      await updateVocabMastery(user.uid, card.id, nextMastery, nextReviewCount, today);
    }

    await bumpDailyActivity(becameMastered);
    setActiveCardIndex((i) => (i + 1) % Math.max(1, filteredCards.length));
  };

  const handleQuizAnswer = async (card: VocabCard, correct: boolean) => {
    const today = getTodayDateKey();
    const nextMastery = Math.min(5, Math.max(0, card.mastery + (correct ? 1 : 0)));
    const nextReviewCount = card.reviewCount + 1;

    setVocabCards((prev) =>
      prev.map((c) =>
        c.id === card.id
          ? {
              ...c,
              mastery: nextMastery,
              reviewCount: nextReviewCount,
              lastReviewedDate: today,
            }
          : c
      )
    );

    if (user && !card.id.startsWith('starter-')) {
      await updateVocabMastery(user.uid, card.id, nextMastery, nextReviewCount, today);
    }
    await bumpDailyActivity(correct && card.mastery < 4 && nextMastery >= 4);
  };

  const handleDeleteCard = async (cardId: string) => {
    setVocabCards((prev) => prev.filter((c) => c.id !== cardId));
    setActiveCardIndex(0);
    if (user && !cardId.startsWith('starter-')) {
      await deleteVocabCard(user.uid, cardId);
    }
  };

  const handleAddCustomCard = async (input: {
    term: string;
    translation: string;
    exampleSentence: string;
  }) => {
    const newCardBase: Omit<VocabCard, 'id' | 'ownerId'> = {
      language: profile.activeLanguage,
      level: profile.activeLevel,
      topic: 'Kişisel Tahta Kelimesi',
      term: input.term,
      phonetic: '',
      translation: input.translation,
      partOfSpeech: 'Kelime',
      exampleSentence: input.exampleSentence,
      exampleTranslation: '',
      grammarNote: '',
      mastery: 0,
      reviewCount: 0,
      lastReviewedDate: '',
    };

    if (user) {
      const saved = await createVocabCard(user.uid, newCardBase);
      setVocabCards((prev) => [saved, ...prev]);
    } else {
      setVocabCards((prev) => [
        { ...newCardBase, id: createSafeId('local_card'), ownerId: 'local' },
        ...prev,
      ]);
    }
    setActiveCardIndex(0);
    setActiveTab('vocab');
  };

  const handleGenerateLesson = async (topic: string) => {
    setGenerating(true);
    setGenerateError(null);
    try {
      let generated: GeneratedLessonPayload;
      try {
        const res = await fetch('/api/lesson/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            language: profile.activeLanguage,
            level: profile.activeLevel,
            topic,
          }),
        });
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || 'Ders oluşturulamadı.');
          }
          generated = data as GeneratedLessonPayload;
        } else {
          // Static HTML / GitHub Pages mode without Express backend
          generated = getStaticTopicLesson(profile.activeLanguage, profile.activeLevel, topic);
        }
      } catch (fetchErr) {
        if (fetchErr instanceof TypeError) {
          generated = getStaticTopicLesson(profile.activeLanguage, profile.activeLevel, topic);
        } else {
          throw fetchErr;
        }
      }

      const createdCards: VocabCard[] = [];

      for (const item of generated.vocab) {
        const cardData: Omit<VocabCard, 'id' | 'ownerId'> = {
          language: generated.language,
          level: generated.level,
          topic: generated.topic,
          term: item.term,
          phonetic: item.phonetic,
          translation: item.translation,
          partOfSpeech: item.partOfSpeech,
          exampleSentence: item.exampleSentence,
          exampleTranslation: item.exampleTranslation,
          grammarNote: item.grammarNote,
          mastery: 0,
          reviewCount: 0,
          lastReviewedDate: '',
        };
        if (user) {
          const saved = await createVocabCard(user.uid, cardData);
          createdCards.push(saved);
        } else {
          createdCards.push({
            ...cardData,
            id: createSafeId('local_card'),
            ownerId: 'local',
          });
        }
      }

      const lessonData: Omit<LessonDeck, 'id' | 'ownerId'> = {
        language: generated.language,
        level: generated.level,
        title: generated.title,
        topic: generated.topic,
        sceneKey: generated.sceneKey,
        dialogue: generated.dialogue,
        tips: generated.tips,
        boardNotes: '',
      };

      let savedLesson: LessonDeck;
      if (user) {
        savedLesson = await saveLessonDeck(user.uid, lessonData);
      } else {
        savedLesson = {
          ...lessonData,
          id: createSafeId('local_lesson'),
          ownerId: 'local',
        };
      }

      setVocabCards((prev) => [...createdCards, ...prev]);
      setLessons((prev) => [savedLesson, ...prev]);
      setSelectedLessonId(savedLesson.id);
      setActiveCardIndex(0);
    } catch (err) {
      setGenerateError(err instanceof Error ? err.message : 'Ders üretilirken hata oluştu.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveBoardNote = async (note: {
    title: string;
    content: string;
    practiceSentence: string;
  }) => {
    const base: Omit<BoardNote, 'id' | 'ownerId'> = {
      language: profile.activeLanguage,
      dateKey: getTodayDateKey(),
      title: note.title,
      content: note.content,
      practiceSentence: note.practiceSentence,
    };
    if (user) {
      const saved = await saveBoardNote(user.uid, base);
      setBoardNotes((prev) => [saved, ...prev]);
    } else {
      setBoardNotes((prev) => [
        { ...base, id: createSafeId('local_note'), ownerId: 'local' },
        ...prev,
      ]);
    }
  };

  const handleDeleteBoardNote = async (noteId: string) => {
    setBoardNotes((prev) => prev.filter((n) => n.id !== noteId));
    if (user && !noteId.startsWith('local_')) {
      await deleteBoardNote(user.uid, noteId);
    }
  };

  return (
    <div
      ref={boardContainerRef}
      className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors"
    >
      <HeaderBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        userDisplayName={user ? profile.displayName || user.displayName || 'Hesabım' : null}
        authLoading={authLoading || !authReady}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <WorkspaceToolbar
        language={profile.activeLanguage}
        level={profile.activeLevel}
        boardTheme={profile.boardTheme}
        fontScale={profile.fontScale}
        penActive={penActive}
        hasAnnotations={hasAnnotations}
        isFullscreen={isFullscreen}
        onChangeLanguage={handleChangeLanguage}
        onChangeLevel={handleChangeLevel}
        onToggleTheme={handleToggleTheme}
        onChangeFontScale={handleChangeFontScale}
        onTogglePen={() => setPenActive((v) => !v)}
        onToggleFullscreen={handleToggleFullscreen}
      />

      {authError && (
        <div className="max-w-[1600px] w-full mx-auto px-6 lg:px-8 pt-4">
          <div className="px-4 py-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
            {authError}
          </div>
        </div>
      )}

      {/* Two-Zone Educational Sandbox Layout */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-6 lg:px-8 py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Primary Smartboard Stage (~68% width) */}
          <div className="lg:col-span-8 relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 lg:p-10 min-h-[580px]">
            <AnnotationOverlay
              active={penActive}
              boardTheme={profile.boardTheme}
              onHasAnnotationsChange={setHasAnnotations}
              onClose={() => setPenActive(false)}
            />

            {activeTab === 'vocab' && (
              <VocabBoardModule
                cards={filteredCards}
                activeIndex={activeCardIndex}
                fontScale={profile.fontScale}
                onSelectIndex={setActiveCardIndex}
                onRateMastery={handleRateMastery}
                onDeleteCard={handleDeleteCard}
              />
            )}

            {activeTab === 'writing' && (
              <WritingBoardModule
                language={profile.activeLanguage}
                level={profile.activeLevel}
                boardTheme={profile.boardTheme}
                cards={filteredCards}
                savedNotes={boardNotes.filter((n) => n.language === profile.activeLanguage)}
                onSaveBoardNote={handleSaveBoardNote}
                onDeleteBoardNote={handleDeleteBoardNote}
              />
            )}

            {activeTab === 'dialogue' && (
              <DialogueModule lesson={activeLesson} fontScale={profile.fontScale} />
            )}

            {activeTab === 'quiz' && (
              <QuizModule
                language={profile.activeLanguage}
                cards={filteredCards}
                fontScale={profile.fontScale}
                onAnswerRecorded={handleQuizAnswer}
              />
            )}
          </div>

          {/* Right Concept & Control Deck (~32% width) */}
          <div className="lg:col-span-4">
            <ControlDeckSidebar
              profile={profile}
              lessons={lessons}
              activeLessonId={activeLesson.id}
              generating={generating}
              generateError={generateError}
              onUpdateGoal={handleUpdateGoal}
              onGenerateLesson={handleGenerateLesson}
              onAddCustomCard={handleAddCustomCard}
              onSelectLesson={(lesson) => {
                setSelectedLessonId(lesson.id);
                setActiveTab('dialogue');
              }}
              language={profile.activeLanguage}
              level={profile.activeLevel}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
