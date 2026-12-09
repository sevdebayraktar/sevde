import type { BoardNote, LessonDeck, UserProfile, VocabCard } from '../types/learning';

const KEYS = {
  profile: 'lingotahta_profile_v1',
  vocab: 'lingotahta_vocab_v1',
  lessons: 'lingotahta_lessons_v1',
  notes: 'lingotahta_notes_v1',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLocalState(defaults: {
  profile: UserProfile;
  vocab: VocabCard[];
  lessons: LessonDeck[];
  notes: BoardNote[];
}): {
  profile: UserProfile;
  vocab: VocabCard[];
  lessons: LessonDeck[];
  notes: BoardNote[];
} {
  const rawProfile = safeRead<Partial<UserProfile>>(KEYS.profile, {});
  const rawVocab = safeRead<VocabCard[]>(KEYS.vocab, defaults.vocab);
  const rawLessons = safeRead<LessonDeck[]>(KEYS.lessons, defaults.lessons);
  const rawNotes = safeRead<BoardNote[]>(KEYS.notes, defaults.notes);

  return {
    profile: {
      ...defaults.profile,
      ...(rawProfile && typeof rawProfile === 'object' ? rawProfile : {}),
    },
    vocab: Array.isArray(rawVocab) && rawVocab.length > 0 ? rawVocab : defaults.vocab,
    lessons: Array.isArray(rawLessons) && rawLessons.length > 0 ? rawLessons : defaults.lessons,
    notes: Array.isArray(rawNotes) ? rawNotes : defaults.notes,
  };
}

export function saveLocalProfile(profile: UserProfile): void {
  safeWrite(KEYS.profile, profile);
}

export function saveLocalVocab(vocab: VocabCard[]): void {
  safeWrite(KEYS.vocab, vocab);
}

export function saveLocalLessons(lessons: LessonDeck[]): void {
  safeWrite(KEYS.lessons, lessons);
}

export function saveLocalNotes(notes: BoardNote[]): void {
  safeWrite(KEYS.notes, notes);
}
