import express from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// speechMetadata and speechConfig require v1beta on @google/genai >= 3.0.0
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  de: 'German',
  es: 'Spanish',
  fr: 'French',
  it: 'Italian',
  ja: 'Japanese',
};

const VALID_LEVELS = new Set(['A1', 'A2', 'B1', 'B2', 'C1']);

function clip(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Generate a complete daily smartboard lesson (vocab + dialogue + tips)
  app.post('/api/lesson/generate', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY yapılandırılmamış. Ayarlar > Gizli Anahtarlar panelinden kontrol edin.',
        });
      }

      const rawLang = typeof req.body?.language === 'string' ? req.body.language : 'en';
      const language = LANGUAGE_NAMES[rawLang] ? rawLang : 'en';
      const languageName = LANGUAGE_NAMES[language];
      const rawLevel = typeof req.body?.level === 'string' ? req.body.level : 'B1';
      const level = VALID_LEVELS.has(rawLevel) ? rawLevel : 'B1';
      const topic = clip(req.body?.topic, 80) || 'Günlük Konuşma ve Pratik İfadeler';

      const prompt = `Create a daily smartboard foreign language lesson for a Turkish native speaker learning ${languageName} at CEFR ${level} level.
Topic: "${topic}".
Requirements:
- All translations, part-of-speech labels, and grammar tips MUST be written in clear, natural Turkish.
- Provide exactly 6 high-value vocabulary cards suitable for ${level} level. For Japanese include Romaji + Kana/Kanji in term and phonetic.
- Provide a natural, practical 4-line dialogue between two speakers on this topic, with Turkish translations.
- Choose sceneKey from: "cafe" (food/coffee/social), "travel" (city/directions/transport/hotel), or "study" (work/study/daily routine/home).
- Provide 3 short, actionable grammar or cultural usage tips in Turkish.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are an expert foreign language curriculum designer for Turkish learners using an interactive classroom smartboard. Output strict JSON only.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Short Turkish lesson title, max 80 chars.' },
              sceneKey: { type: Type.STRING, description: 'One of: cafe, travel, study' },
              vocab: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    term: { type: Type.STRING },
                    phonetic: { type: Type.STRING },
                    translation: { type: Type.STRING },
                    partOfSpeech: { type: Type.STRING },
                    exampleSentence: { type: Type.STRING },
                    exampleTranslation: { type: Type.STRING },
                    grammarNote: { type: Type.STRING },
                  },
                  required: [
                    'term',
                    'phonetic',
                    'translation',
                    'partOfSpeech',
                    'exampleSentence',
                    'exampleTranslation',
                    'grammarNote',
                  ],
                },
              },
              dialogue: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    speaker: { type: Type.STRING },
                    line: { type: Type.STRING },
                    translation: { type: Type.STRING },
                  },
                  required: ['speaker', 'line', 'translation'],
                },
              },
              tips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['title', 'sceneKey', 'vocab', 'dialogue', 'tips'],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);

      const sceneKey =
        parsed.sceneKey === 'cafe' || parsed.sceneKey === 'travel' || parsed.sceneKey === 'study'
          ? parsed.sceneKey
          : 'study';

      const vocab = Array.isArray(parsed.vocab)
        ? parsed.vocab.slice(0, 6).map((item: Record<string, unknown>) => ({
            term: clip(item.term, 120) || 'Word',
            phonetic: clip(item.phonetic, 120),
            translation: clip(item.translation, 160) || 'Anlam',
            partOfSpeech: clip(item.partOfSpeech, 40) || 'İfade',
            exampleSentence: clip(item.exampleSentence, 320),
            exampleTranslation: clip(item.exampleTranslation, 320),
            grammarNote: clip(item.grammarNote, 320),
          }))
        : [];

      const dialogue = Array.isArray(parsed.dialogue)
        ? parsed.dialogue.slice(0, 8).map((line: Record<string, unknown>) => ({
            speaker: clip(line.speaker, 40) || 'Konuşmacı',
            line: clip(line.line, 260),
            translation: clip(line.translation, 260),
          }))
        : [];

      const tips = Array.isArray(parsed.tips)
        ? parsed.tips.slice(0, 5).map((t: unknown) => clip(t, 240)).filter(Boolean)
        : [];

      return res.json({
        language,
        level,
        topic,
        title: clip(parsed.title, 120) || topic,
        sceneKey,
        vocab,
        dialogue,
        tips,
      });
    } catch (error) {
      console.error('Lesson generation error:', error);
      const message = error instanceof Error ? error.message : 'Ders oluşturulamadı.';
      return res.status(500).json({ error: message });
    }
  });

  // Native pronunciation TTS using Gemini 3.8 Flash Lite TTS
  app.post('/api/tts', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY yapılandırılmamış.',
        });
      }

      const text = clip(req.body?.text, 360);
      if (!text) {
        return res.status(400).json({ error: 'Seslendirilecek metin boş olamaz.' });
      }

      const rawLang = typeof req.body?.language === 'string' ? req.body.language : 'en';
      const languageName = LANGUAGE_NAMES[rawLang] || 'English';
      const slow = Boolean(req.body?.slow);

      const style = slow
        ? `Clear, deliberate, slow ${languageName} language teacher articulation for classroom listening.`
        : `Clear, natural native ${languageName} pronunciation at standard conversational pace.`;

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: {
                  style,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        return res.status(502).json({ error: 'Ses verisi üretilemedi.' });
      }

      return res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
      });
    } catch (error) {
      console.error('TTS generation error:', error);
      const message = error instanceof Error ? error.message : 'Telaffuz sesi üretilemedi.';
      return res.status(500).json({ error: message });
    }
  });

  // Evaluate learner sentence written on the smartboard
  app.post('/api/sentence/check', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY yapılandırılmamış.',
        });
      }

      const rawLang = typeof req.body?.language === 'string' ? req.body.language : 'en';
      const languageName = LANGUAGE_NAMES[rawLang] || 'English';
      const rawLevel = typeof req.body?.level === 'string' ? req.body.level : 'B1';
      const level = VALID_LEVELS.has(rawLevel) ? rawLevel : 'B1';
      const userSentence = clip(req.body?.userSentence, 320);
      const targetWord = clip(req.body?.targetWord, 120);

      if (!userSentence) {
        return res.status(400).json({ error: 'Lütfen kontrol edilecek bir cümle yazın.' });
      }

      const prompt = `Evaluate this ${languageName} sentence written by a Turkish learner (${level} level).
${targetWord ? `Target word/phrase to practice: "${targetWord}".` : ''}
Learner sentence: "${userSentence}"
Respond in Turkish with constructive, concise teacher feedback, whether it is grammatically natural/correct, and a polished natural version.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isCorrect: { type: Type.BOOLEAN },
              statusLabel: { type: Type.STRING, description: 'Short Turkish label like Doğru ve Doğal or Küçük Düzeltme Gerekli' },
              correctedSentence: { type: Type.STRING },
              feedbackTr: { type: Type.STRING },
            },
            required: ['isCorrect', 'statusLabel', 'correctedSentence', 'feedbackTr'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json({
        isCorrect: Boolean(parsed.isCorrect),
        statusLabel: clip(parsed.statusLabel, 60) || 'Değerlendirildi',
        correctedSentence: clip(parsed.correctedSentence, 320) || userSentence,
        feedbackTr: clip(parsed.feedbackTr, 400) || 'Cümleniz incelendi.',
      });
    } catch (error) {
      console.error('Sentence check error:', error);
      const message = error instanceof Error ? error.message : 'Cümle değerlendirilemedi.';
      return res.status(500).json({ error: message });
    }
  });

  // Vite dev middleware or production static build
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.get(['/', '/index.html'], async (req, res, next) => {
      try {
        const templatePath = path.resolve(__dirname, 'src', 'template.html');
        const rawTemplate = fs.readFileSync(templatePath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (err) {
        next(err);
      }
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LingoTahta server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup error:', err);
  process.exit(1);
});
