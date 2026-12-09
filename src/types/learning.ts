import cafeSceneImg from '../assets/images/scene_cafe_dialogue_1796797830463.jpg';
import travelSceneImg from '../assets/images/scene_city_travel_1796797832279.jpg';
import studySceneImg from '../assets/images/scene_studio_study_1796797830292.jpg';

export type LanguageCode = 'en' | 'de' | 'es' | 'fr' | 'it' | 'ja';
export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export type BoardTheme = 'light' | 'dark';
export type FontScale = 'normal' | 'large' | 'classroom';
export type SceneKey = 'cafe' | 'travel' | 'study';
export type SmartboardTab = 'vocab' | 'writing' | 'dialogue' | 'quiz';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeName: string;
  speechLocale: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', label: 'İngilizce', nativeName: 'English', speechLocale: 'en-US' },
  { code: 'de', label: 'Almanca', nativeName: 'Deutsch', speechLocale: 'de-DE' },
  { code: 'es', label: 'İspanyolca', nativeName: 'Español', speechLocale: 'es-ES' },
  { code: 'fr', label: 'Fransızca', nativeName: 'Français', speechLocale: 'fr-FR' },
  { code: 'it', label: 'İtalyanca', nativeName: 'Italiano', speechLocale: 'it-IT' },
  { code: 'ja', label: 'Japonca', nativeName: '日本語', speechLocale: 'ja-JP' },
];

export const CEFR_LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

export const SCENE_IMAGES: Record<SceneKey, { src: string; alt: string; label: string }> = {
  cafe: {
    src: cafeSceneImg,
    alt: 'Güneşli köşe kafe ve günlük konuşma sahnesi illüstrasyonu',
    label: 'Kafe ve Günlük Yaşam',
  },
  travel: {
    src: travelSceneImg,
    alt: 'Merkez tren garı ve seyahat sahnesi illüstrasyonu',
    label: 'Seyahat ve Ulaşım',
  },
  study: {
    src: studySceneImg,
    alt: 'Aydınlık çalışma odası ve dil pratiği stüdyosu illüstrasyonu',
    label: 'Çalışma ve İş Hayatı',
  },
};

export interface UserProfile {
  uid: string;
  displayName: string;
  activeLanguage: LanguageCode;
  activeLevel: CefrLevel;
  dailyGoal: number;
  todayCount: number;
  lastActiveDate: string;
  streakDays: number;
  totalMastered: number;
  boardTheme: BoardTheme;
  fontScale: FontScale;
}

export interface VocabCard {
  id: string;
  ownerId: string;
  language: LanguageCode;
  level: CefrLevel;
  topic: string;
  term: string;
  phonetic: string;
  translation: string;
  partOfSpeech: string;
  exampleSentence: string;
  exampleTranslation: string;
  grammarNote: string;
  mastery: number;
  reviewCount: number;
  lastReviewedDate: string;
}

export interface DialogueLine {
  speaker: string;
  line: string;
  translation: string;
}

export interface LessonDeck {
  id: string;
  ownerId: string;
  language: LanguageCode;
  level: CefrLevel;
  title: string;
  topic: string;
  sceneKey: SceneKey;
  dialogue: DialogueLine[];
  tips: string[];
  boardNotes: string;
}

export interface BoardNote {
  id: string;
  ownerId: string;
  language: LanguageCode;
  dateKey: string;
  title: string;
  content: string;
  practiceSentence: string;
}

export interface GeneratedLessonPayload {
  language: LanguageCode;
  level: CefrLevel;
  topic: string;
  title: string;
  sceneKey: SceneKey;
  vocab: Array<{
    term: string;
    phonetic: string;
    translation: string;
    partOfSpeech: string;
    exampleSentence: string;
    exampleTranslation: string;
    grammarNote: string;
  }>;
  dialogue: DialogueLine[];
  tips: string[];
}
