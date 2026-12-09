import { LANGUAGE_OPTIONS, type LanguageCode } from '../types/learning';

const audioCache = new Map<string, string>();
let activeAudio: HTMLAudioElement | null = null;

export interface SpeakResult {
  source: 'gemini-tts' | 'browser-tts';
}

export function stopActiveAudio() {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export async function speakText(
  text: string,
  language: LanguageCode,
  slow = false
): Promise<SpeakResult> {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error('Seslendirilecek metin bulunamadı.');
  }

  stopActiveAudio();

  const cacheKey = `${language}:${slow ? 'slow' : 'normal'}:${trimmed}`;
  const cachedBase64 = audioCache.get(cacheKey);
  if (cachedBase64) {
    await playBase64Wav(cachedBase64);
    return { source: 'gemini-tts' };
  }

  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: trimmed, language, slow }),
    });

    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = await res.json();
      if (data?.audioBase64) {
        audioCache.set(cacheKey, data.audioBase64);
        await playBase64Wav(data.audioBase64);
        return { source: 'gemini-tts' };
      }
    }
  } catch {
    // Fall back to browser speechSynthesis on static hosting (e.g., GitHub Pages)
  }

  await speakWithBrowserFallback(trimmed, language, slow);
  return { source: 'browser-tts' };
}

function playBase64Wav(base64: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const audio = new Audio(`data:audio/wav;base64,${base64}`);
    activeAudio = audio;
    audio.onended = () => {
      if (activeAudio === audio) activeAudio = null;
      resolve();
    };
    audio.onerror = () => {
      if (activeAudio === audio) activeAudio = null;
      reject(new Error('Ses dosyası oynatılamadı.'));
    };
    audio.play().catch(reject);
  });
}

function speakWithBrowserFallback(
  text: string,
  language: LanguageCode,
  slow: boolean
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      reject(new Error('Tarayıcı ses sentezini desteklemiyor.'));
      return;
    }
    const langOpt = LANGUAGE_OPTIONS.find((l) => l.code === language);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langOpt?.speechLocale || 'en-US';
    utterance.rate = slow ? 0.72 : 0.96;
    utterance.onend = () => resolve();
    utterance.onerror = () => reject(new Error('Tarayıcı ses sentezi çalıştırılamadı.'));
    window.speechSynthesis.speak(utterance);
  });
}
