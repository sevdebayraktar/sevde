import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Firestore,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  BoardNote,
  BoardTheme,
  CefrLevel,
  FontScale,
  LanguageCode,
  LessonDeck,
  SceneKey,
  UserProfile,
  VocabCard,
} from '../types/learning';
import { STARTER_LESSONS, STARTER_VOCAB } from '../data/seedLessons';

export function getTodayDateKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayDateKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createSafeId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'item';
  const rand = Math.random().toString(36).slice(2, 9);
  return `${cleanPrefix}_${Date.now()}_${rand}`;
}

function clip(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function requireDb(): Firestore {
  if (!db) {
    throw new Error('Firestore bu ortamda etkin değil.');
  }
  return db;
}

export async function ensureUserProfile(
  uid: string,
  displayNameRaw: string | null
): Promise<UserProfile> {
  const today = getTodayDateKey();
  if (!db) {
    return {
      uid,
      displayName: clip(displayNameRaw || 'Öğrenci', 80) || 'Öğrenci',
      activeLanguage: 'en',
      activeLevel: 'B1',
      dailyGoal: 10,
      todayCount: 0,
      lastActiveDate: today,
      streakDays: 1,
      totalMastered: 0,
      boardTheme: 'light',
      fontScale: 'large',
    };
  }
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      const isSameDay = data.lastActiveDate === today;
      return {
        uid: String(data.uid || uid),
        displayName: String(data.displayName || 'Öğrenci'),
        activeLanguage: (data.activeLanguage as LanguageCode) || 'en',
        activeLevel: (data.activeLevel as CefrLevel) || 'B1',
        dailyGoal: Number(data.dailyGoal) || 10,
        todayCount: isSameDay ? Number(data.todayCount) || 0 : 0,
        lastActiveDate: String(data.lastActiveDate || today),
        streakDays: Number(data.streakDays) || 1,
        totalMastered: Number(data.totalMastered) || 0,
        boardTheme: (data.boardTheme as BoardTheme) || 'light',
        fontScale: (data.fontScale as FontScale) || 'large',
      };
    }

    const displayName = clip(displayNameRaw || 'Akıllı Tahta Öğrencisi', 80) || 'Öğrenci';
    const initialProfile = {
      uid,
      displayName,
      activeLanguage: 'en' as LanguageCode,
      activeLevel: 'B1' as CefrLevel,
      dailyGoal: 10,
      todayCount: 0,
      lastActiveDate: today,
      streakDays: 1,
      totalMastered: 0,
      boardTheme: 'light' as BoardTheme,
      fontScale: 'large' as FontScale,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, initialProfile);

    // Seed initial starter vocab (max 10 docs) and starter lesson cleanly
    await seedInitialUserContent(uid);

    return {
      uid,
      displayName,
      activeLanguage: 'en',
      activeLevel: 'B1',
      dailyGoal: 10,
      todayCount: 0,
      lastActiveDate: today,
      streakDays: 1,
      totalMastered: 0,
      boardTheme: 'light',
      fontScale: 'large',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

async function seedInitialUserContent(uid: string): Promise<void> {
  const firestore = requireDb();
  const path = `users/${uid}/vocab`;
  try {
    const batch = writeBatch(firestore);
    const seedCards = STARTER_VOCAB.slice(0, 8);
    for (const card of seedCards) {
      const cardRef = doc(firestore, 'users', uid, 'vocab', card.id);
      batch.set(cardRef, {
        ownerId: uid,
        language: card.language,
        level: card.level,
        topic: clip(card.topic, 80),
        term: clip(card.term, 120),
        phonetic: clip(card.phonetic, 120),
        translation: clip(card.translation, 160),
        partOfSpeech: clip(card.partOfSpeech, 40),
        exampleSentence: clip(card.exampleSentence, 320),
        exampleTranslation: clip(card.exampleTranslation, 320),
        grammarNote: clip(card.grammarNote, 320),
        mastery: Math.min(5, Math.max(0, Math.round(card.mastery))),
        reviewCount: Math.max(0, Math.round(card.reviewCount)),
        lastReviewedDate: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const lesson of STARTER_LESSONS.slice(0, 2)) {
      const lessonRef = doc(firestore, 'users', uid, 'lessons', lesson.id);
      batch.set(lessonRef, {
        ownerId: uid,
        language: lesson.language,
        level: lesson.level,
        title: clip(lesson.title, 120),
        topic: clip(lesson.topic, 80),
        sceneKey: lesson.sceneKey,
        dialogue: lesson.dialogue.slice(0, 8),
        tips: lesson.tips.slice(0, 5),
        boardNotes: clip(lesson.boardNotes, 2000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserPreferences(
  uid: string,
  prefs: {
    activeLanguage: LanguageCode;
    activeLevel: CefrLevel;
    dailyGoal: number;
    boardTheme: BoardTheme;
    fontScale: FontScale;
  }
): Promise<void> {
  if (!db) return;
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      activeLanguage: prefs.activeLanguage,
      activeLevel: prefs.activeLevel,
      dailyGoal: Math.min(50, Math.max(5, Math.round(prefs.dailyGoal))),
      boardTheme: prefs.boardTheme,
      fontScale: prefs.fontScale,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordDailyProgress(
  uid: string,
  progress: {
    todayCount: number;
    lastActiveDate: string;
    streakDays: number;
    totalMastered: number;
  }
): Promise<void> {
  if (!db) return;
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      todayCount: Math.min(500, Math.max(0, Math.round(progress.todayCount))),
      lastActiveDate: progress.lastActiveDate,
      streakDays: Math.min(10000, Math.max(0, Math.round(progress.streakDays))),
      totalMastered: Math.min(100000, Math.max(0, Math.round(progress.totalMastered))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchUserVocab(uid: string): Promise<VocabCard[]> {
  if (!db) return [];
  const path = `users/${uid}/vocab`;
  try {
    const q = query(
      collection(db, 'users', uid, 'vocab'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId),
        language: data.language as LanguageCode,
        level: data.level as CefrLevel,
        topic: String(data.topic || ''),
        term: String(data.term || ''),
        phonetic: String(data.phonetic || ''),
        translation: String(data.translation || ''),
        partOfSpeech: String(data.partOfSpeech || ''),
        exampleSentence: String(data.exampleSentence || ''),
        exampleTranslation: String(data.exampleTranslation || ''),
        grammarNote: String(data.grammarNote || ''),
        mastery: Number(data.mastery || 0),
        reviewCount: Number(data.reviewCount || 0),
        lastReviewedDate: String(data.lastReviewedDate || ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createVocabCard(
  uid: string,
  card: Omit<VocabCard, 'id' | 'ownerId'>
): Promise<VocabCard> {
  const firestore = requireDb();
  const id = createSafeId('card');
  const path = `users/${uid}/vocab/${id}`;
  try {
    const payload = {
      ownerId: uid,
      language: card.language,
      level: card.level,
      topic: clip(card.topic, 80) || 'Günlük Çalışma',
      term: clip(card.term, 120),
      phonetic: clip(card.phonetic, 120),
      translation: clip(card.translation, 160),
      partOfSpeech: clip(card.partOfSpeech, 40) || 'Kelime',
      exampleSentence: clip(card.exampleSentence, 320),
      exampleTranslation: clip(card.exampleTranslation, 320),
      grammarNote: clip(card.grammarNote, 320),
      mastery: Math.min(5, Math.max(0, Math.round(card.mastery))),
      reviewCount: Math.max(0, Math.round(card.reviewCount)),
      lastReviewedDate: card.lastReviewedDate || '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(firestore, 'users', uid, 'vocab', id), payload);
    return {
      ...card,
      id,
      ownerId: uid,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateVocabMastery(
  uid: string,
  cardId: string,
  mastery: number,
  reviewCount: number,
  lastReviewedDate: string
): Promise<void> {
  if (!db) return;
  const path = `users/${uid}/vocab/${cardId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'vocab', cardId), {
      mastery: Math.min(5, Math.max(0, Math.round(mastery))),
      reviewCount: Math.min(100000, Math.max(0, Math.round(reviewCount))),
      lastReviewedDate,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteVocabCard(uid: string, cardId: string): Promise<void> {
  if (!db) return;
  const path = `users/${uid}/vocab/${cardId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'vocab', cardId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchUserLessons(uid: string): Promise<LessonDeck[]> {
  if (!db) return [];
  const path = `users/${uid}/lessons`;
  try {
    const q = query(
      collection(db, 'users', uid, 'lessons'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId),
        language: data.language as LanguageCode,
        level: data.level as CefrLevel,
        title: String(data.title || ''),
        topic: String(data.topic || ''),
        sceneKey: (data.sceneKey as SceneKey) || 'study',
        dialogue: Array.isArray(data.dialogue) ? data.dialogue : [],
        tips: Array.isArray(data.tips) ? data.tips : [],
        boardNotes: String(data.boardNotes || ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveLessonDeck(
  uid: string,
  lesson: Omit<LessonDeck, 'id' | 'ownerId'>
): Promise<LessonDeck> {
  const firestore = requireDb();
  const id = createSafeId('lesson');
  const path = `users/${uid}/lessons/${id}`;
  try {
    const payload = {
      ownerId: uid,
      language: lesson.language,
      level: lesson.level,
      title: clip(lesson.title, 120) || 'Günlük Ders',
      topic: clip(lesson.topic, 80) || 'Genel',
      sceneKey: lesson.sceneKey,
      dialogue: lesson.dialogue.slice(0, 8),
      tips: lesson.tips.slice(0, 5),
      boardNotes: clip(lesson.boardNotes, 2000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(firestore, 'users', uid, 'lessons', id), payload);
    return {
      ...lesson,
      id,
      ownerId: uid,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchBoardNotes(uid: string): Promise<BoardNote[]> {
  if (!db) return [];
  const path = `users/${uid}/boardNotes`;
  try {
    const q = query(
      collection(db, 'users', uid, 'boardNotes'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId),
        language: data.language as LanguageCode,
        dateKey: String(data.dateKey || getTodayDateKey()),
        title: String(data.title || ''),
        content: String(data.content || ''),
        practiceSentence: String(data.practiceSentence || ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveBoardNote(
  uid: string,
  note: Omit<BoardNote, 'id' | 'ownerId'>
): Promise<BoardNote> {
  const firestore = requireDb();
  const id = createSafeId('note');
  const path = `users/${uid}/boardNotes/${id}`;
  try {
    const payload = {
      ownerId: uid,
      language: note.language,
      dateKey: note.dateKey,
      title: clip(note.title, 120) || 'Tahta Notu',
      content: clip(note.content, 3000),
      practiceSentence: clip(note.practiceSentence, 320),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(firestore, 'users', uid, 'boardNotes', id), payload);
    return {
      ...note,
      id,
      ownerId: uid,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteBoardNote(uid: string, noteId: string): Promise<void> {
  if (!db) return;
  const path = `users/${uid}/boardNotes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'boardNotes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
