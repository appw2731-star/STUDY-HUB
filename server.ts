import 'dotenv/config';
import http from 'http';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import {
  buildProxiedFallbackHtml,
  prepareProxiedGovtHtml,
  rewriteProxiedGovtCss,
  validateGovtProxyUrl,
} from './src/utils/govtProxyValidator.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Simple sliding-window rate limiter per client IP
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(ip: string, limit = 60, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(ip);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count += 1;
  return true;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function handleAiError(res: Response, err: unknown) {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg === 'GEMINI_API_KEY_MISSING') {
    return res.status(503).json({
      error: 'AI service key is not configured on the server. Please check Settings > Secrets.',
    });
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return res.status(429).json({
      error: 'AI request quota reached. Please wait a moment and try again.',
    });
  }
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
    return res.status(403).json({
      error: 'AI service rejected the API key. Please verify your key in Settings > Secrets.',
    });
  }
  return res.status(500).json({
    error: `AI service error: ${msg.slice(0, 220)}`,
  });
}

const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
const ALLOWED_AUDIO_MIMES = new Set(['audio/webm', 'audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/ogg', 'audio/mp4']);

function asTrimmedString(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '10mb' }));

  app.use('/api/ai', (req, res, next) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(ip)) {
      res.status(429).json({ error: 'Too many AI requests. Please wait a minute and try again.' });
      return;
    }
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
      timestamp: new Date().toISOString(),
    });
  });

  // 1. AI Teacher Chat (Bengali & English, universal education aware)
  app.post('/api/ai/teacher', async (req: Request, res: Response) => {
    try {
      const prompt = asTrimmedString(req.body?.prompt, 4000);
      if (!prompt) {
        res.status(400).json({ error: 'Question prompt is required.' });
        return;
      }
      const subject = asTrimmedString(req.body?.subject, 100) || 'General Studies';
      const language = req.body?.language === 'bn' ? 'bn' : 'en';
      const detailLevel = ['concise', 'balanced', 'deep'].includes(req.body?.detailLevel)
        ? req.body.detailLevel
        : 'balanced';
      const educationContext = asTrimmedString(req.body?.educationContext, 250) || 'Universal learner';
      const rawHistory: unknown[] = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];

      const historyText = rawHistory
        .filter((m: unknown): m is { role: string; text: string } =>
          typeof m === 'object' && m !== null && typeof (m as { text?: unknown }).text === 'string'
        )
        .map((m: { role: string; text: string }) => `${m.role === 'user' ? 'Student' : 'Teacher'}: ${m.text.slice(0, 800)}`)
        .join('\n');

      const langInstruction =
        language === 'bn'
          ? 'Respond primarily in clear, natural, academic Bengali (বাংলা), keeping essential technical terms or formulas readable.'
          : 'Respond in clear, encouraging English suitable for the student level.';

      const depthInstruction =
        detailLevel === 'concise'
          ? 'Keep the explanation concise (under 180 words) with bulleted key takeaways.'
          : detailLevel === 'deep'
            ? 'Provide an in-depth structured explanation with intuition, step-by-step derivation, worked example, and a quick self-check question.'
            : 'Provide a clear step-by-step explanation with a relatable example and a short summary.';

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: historyText
          ? `Previous conversation:\n${historyText}\n\nNew student question:\n${prompt}`
          : prompt,
        config: {
          systemInstruction: `You are STUDY HUB AI Teacher, a patient, accurate universal educator for students across School, College, University, Madrasa, Diploma, and independent study.
Student context: ${educationContext}.
Active subject: ${subject}.
${langInstruction}
${depthInstruction}
Use clean markdown headings, numbered steps for math/science derivations, and clear formatting.`,
        },
      });

      res.json({ answer: response.text ?? '' });
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 2. AI Doubt Solver (OCR + Image Multimodal Explanation)
  app.post('/api/ai/doubt-solver', async (req: Request, res: Response) => {
    try {
      const imageBase64 = asTrimmedString(req.body?.imageBase64, 8_000_000);
      const mimeType = asTrimmedString(req.body?.mimeType, 50);
      const note = asTrimmedString(req.body?.note, 1000);
      const language = req.body?.language === 'bn' ? 'bn' : 'en';

      if (!imageBase64 || !ALLOWED_IMAGE_MIMES.has(mimeType)) {
        res.status(400).json({ error: 'Please upload a valid PNG, JPEG, or WebP question image.' });
        return;
      }

      const ai = getGeminiClient();
      const promptText =
        language === 'bn'
          ? `ছবিটি থেকে প্রশ্নটি সঠিকভাবে টেক্সট হিসেবে বের করো (OCR), তারপর সহজ বাংলায় ধাপে ধাপে সমাধান ও মূল ধারণা ব্যাখ্যা করো। ${note ? `শিক্ষার্থীর অতিরিক্ত প্রশ্ন: ${note}` : ''}`
          : `First extract the exact question text from the uploaded image (OCR), then explain the underlying concept and provide a clear step-by-step solution. ${note ? `Student note: ${note}` : ''}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            { inlineData: { mimeType, data: imageBase64 } },
            { text: promptText },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              extractedText: { type: Type.STRING, description: 'Exact OCR text transcribed from the image.' },
              subjectDetected: { type: Type.STRING, description: 'Detected academic subject.' },
              conceptSummary: { type: Type.STRING, description: 'Core concept or formula needed.' },
              steps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Ordered step-by-step solution.',
              },
              finalAnswer: { type: Type.STRING, description: 'Clear final answer.' },
            },
            required: ['extractedText', 'subjectDetected', 'conceptSummary', 'steps', 'finalAnswer'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 3. AI Voice Tutor — Audio Transcription (gemini-3.5-transcribe)
  app.post('/api/ai/voice-transcribe', async (req: Request, res: Response) => {
    try {
      const audioBase64 = asTrimmedString(req.body?.audioBase64, 8_000_000);
      const mimeType = asTrimmedString(req.body?.mimeType, 50);
      const language = req.body?.language === 'bn' ? 'bn' : 'en';

      if (!audioBase64 || !ALLOWED_AUDIO_MIMES.has(mimeType)) {
        res.status(400).json({ error: 'Valid audio recording is required.' });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            { inlineData: { mimeType, data: audioBase64 } },
            {
              text:
                language === 'bn'
                  ? 'Transcribe this student voice question accurately in Bengali or English as spoken.'
                  : 'Transcribe this student voice question accurately.',
            },
          ],
        },
      });

      res.json({ transcript: (response.text ?? '').trim() });
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 4. AI Voice Tutor — Text-to-Speech (gemini-3.8-flash-lite-tts)
  app.post('/api/ai/voice-tts', async (req: Request, res: Response) => {
    try {
      const text = asTrimmedString(req.body?.text, 1500);
      const voiceName = ['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'].includes(req.body?.voiceName)
        ? req.body.voiceName
        : 'Kore';

      if (!text) {
        res.status(400).json({ error: 'Text is required for speech synthesis.' });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: {
                  style: 'Warm, clear, articulate university tutor',
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: 'Voice model returned no audio data.' });
        return;
      }
      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 5. AI Flashcard Generator
  app.post('/api/ai/flashcards', async (req: Request, res: Response) => {
    try {
      const topic = asTrimmedString(req.body?.topic, 200);
      const subject = asTrimmedString(req.body?.subject, 80) || 'General';
      const count = Math.min(12, Math.max(3, Number(req.body?.count) || 6));
      const language = req.body?.language === 'bn' ? 'bn' : 'en';

      if (!topic) {
        res.status(400).json({ error: 'Topic is required to generate flashcards.' });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate ${count} high-retention study flashcards for the topic "${topic}" in subject "${subject}". Language: ${language === 'bn' ? 'Bengali (বাংলা)' : 'English'}. Each card must test active recall with a focused question on the front and a crisp, accurate explanation on the back.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                front: { type: Type.STRING },
                back: { type: Type.STRING },
              },
              required: ['front', 'back'],
            },
          },
        },
      });

      const cards = JSON.parse((response.text ?? '[]').trim());
      res.json({ cards });
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 6. AI Mind Map Generator
  app.post('/api/ai/mindmap', async (req: Request, res: Response) => {
    try {
      const topic = asTrimmedString(req.body?.topic, 160);
      const subject = asTrimmedString(req.body?.subject, 80) || 'General';
      const language = req.body?.language === 'bn' ? 'bn' : 'en';

      if (!topic) {
        res.status(400).json({ error: 'Topic is required to build a mind map.' });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Create a structured educational mind map for "${topic}" (${subject}) in ${language === 'bn' ? 'Bengali (বাংলা)' : 'English'}. Provide 1 root node, 4 primary branches, and 2 concise sub-concepts per branch (13 nodes max).`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              branches: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    children: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                  required: ['label', 'children'],
                },
              },
            },
            required: ['title', 'branches'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 7. AI Quiz & Exam Maker
  app.post('/api/ai/quiz', async (req: Request, res: Response) => {
    try {
      const topic = asTrimmedString(req.body?.topic, 200);
      const subject = asTrimmedString(req.body?.subject, 80) || 'General';
      const difficulty = ['easy', 'medium', 'hard'].includes(req.body?.difficulty)
        ? req.body.difficulty
        : 'medium';
      const count = Math.min(15, Math.max(3, Number(req.body?.count) || 5));
      const language = req.body?.language === 'bn' ? 'bn' : 'en';

      if (!topic) {
        res.status(400).json({ error: 'Topic or chapter is required to generate a quiz.' });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate a ${difficulty} difficulty educational quiz on "${topic}" (Subject: ${subject}) in ${language === 'bn' ? 'Bengali (বাংলা)' : 'English'}. Return ${count} multiple-choice questions (4 options each, correctIndex 0-3, concise explanation, and subtopic tag) plus 2 short-answer conceptual questions with model answers.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              mcqs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                    subtopic: { type: Type.STRING },
                  },
                  required: ['question', 'options', 'correctIndex', 'explanation', 'subtopic'],
                },
              },
              shortQuestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    modelAnswer: { type: Type.STRING },
                    subtopic: { type: Type.STRING },
                  },
                  required: ['question', 'modelAnswer', 'subtopic'],
                },
              },
            },
            required: ['title', 'mcqs', 'shortQuestions'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 8. AI Summarize & Quiz Maker (turns pasted study notes into a summary + 5 flashcards + 5 MCQs)
  app.post('/api/ai/summarize-notes', async (req: Request, res: Response) => {
    try {
      const notesText = asTrimmedString(req.body?.notes, 6000);
      const subject = asTrimmedString(req.body?.subject, 80) || 'General';
      const mode = req.body?.mode === 'flashcards' || req.body?.mode === 'mcqs' ? req.body.mode : 'both';
      const language = req.body?.language === 'bn' ? 'bn' : 'en';

      if (notesText.length < 20) {
        res.status(400).json({
          error:
            language === 'bn'
              ? 'অনুগ্রহ করে অন্তত ২০ অক্ষরের স্টাডি নোট পেস্ট করুন।'
              : 'Please paste at least 20 characters of study notes to summarize.',
        });
        return;
      }

      const langLabel = language === 'bn' ? 'Bengali (বাংলা)' : 'English';
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `You are STUDY HUB's AI Summarize & Quiz Maker. Subject: ${subject}. Output language: ${langLabel}. Mode: ${mode}.
Analyze the following student notes carefully and produce:
1. A concise, high-clarity summary paragraph.
2. 4 crisp bullet-point key takeaways.
3. Exactly 5 high-yield study flashcards (front question, back concise answer).
4. Exactly 5 multiple-choice questions (each with 4 distinct options, correctIndex 0-3, and a clear explanation).

STUDENT NOTES:
${notesText}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              keyPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              flashcards: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    front: { type: Type.STRING },
                    back: { type: Type.STRING },
                  },
                  required: ['front', 'back'],
                },
              },
              mcqs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                  required: ['question', 'options', 'correctIndex', 'explanation'],
                },
              },
            },
            required: ['summary', 'keyPoints', 'flashcards', 'mcqs'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 9. Secure Allowlisted In-App Government Portal Proxy (bypasses X-Frame-Options safely for official BD govt portals)
  app.get('/api/govt-portal/view', async (req: Request, res: Response) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(`govt:${ip}`, 90, 60_000)) {
      res.status(429).send('Too many portal requests. Please wait a moment.');
      return;
    }

    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const lang = req.query.lang === 'en' ? 'en' : 'bn';
    const initialCheck = validateGovtProxyUrl(rawUrl);

    if (!initialCheck.valid || !initialCheck.normalizedUrl || !initialCheck.hostname) {
      res.status(400).json({ error: initialCheck.reason || 'Invalid government portal URL.' });
      return;
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "frame-ancestors 'self'");
    res.setHeader('Referrer-Policy', 'no-referrer');

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12_000);

    try {
      let currentUrl = initialCheck.normalizedUrl;
      let currentHost = initialCheck.hostname;
      let upstream: globalThis.Response | null = null;

      // Manually follow up to 4 redirects, strictly validating every redirect target against the allowlist
      for (let hop = 0; hop < 4; hop++) {
        const resp = await fetch(currentUrl, {
          method: 'GET',
          redirect: 'manual',
          signal: controller.signal,
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
            Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': lang === 'bn' ? 'bn-BD,bn;q=0.9,en;q=0.8' : 'en-US,en;q=0.9,bn;q=0.8',
          },
        });

        if (resp.status >= 300 && resp.status < 400) {
          const location = resp.headers.get('location');
          if (!location) {
            upstream = resp;
            break;
          }
          let resolvedNext: string;
          try {
            resolvedNext = new URL(location, currentUrl).toString();
          } catch {
            upstream = null;
            break;
          }
          const hopCheck = validateGovtProxyUrl(resolvedNext);
          if (!hopCheck.valid || !hopCheck.normalizedUrl || !hopCheck.hostname) {
            res.status(403).json({ error: 'Blocked redirect outside official Bangladesh govt portals.' });
            return;
          }
          currentUrl = hopCheck.normalizedUrl;
          currentHost = hopCheck.hostname;
          continue;
        }

        upstream = resp;
        break;
      }

      if (!upstream || !upstream.ok) {
        res
          .status(200)
          .type('text/html; charset=utf-8')
          .send(
            buildProxiedFallbackHtml({
              url: initialCheck.normalizedUrl,
              hostname: currentHost,
              lang,
            })
          );
        return;
      }

      const contentType = (upstream.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
        res
          .status(200)
          .type('text/html; charset=utf-8')
          .send(
            buildProxiedFallbackHtml({
              url: currentUrl,
              hostname: currentHost,
              lang,
            })
          );
        return;
      }

      const rawText = await upstream.text();
      if (rawText.length > 2_500_000) {
        res
          .status(200)
          .type('text/html; charset=utf-8')
          .send(
            buildProxiedFallbackHtml({
              url: currentUrl,
              hostname: currentHost,
              lang,
            })
          );
        return;
      }

      const rewrittenHtml = prepareProxiedGovtHtml(rawText, currentUrl);
      res.status(200).type('text/html; charset=utf-8').send(rewrittenHtml);
    } catch {
      res
        .status(200)
        .type('text/html; charset=utf-8')
        .send(
          buildProxiedFallbackHtml({
            url: initialCheck.normalizedUrl,
            hostname: initialCheck.hostname,
            lang,
          })
        );
    } finally {
      clearTimeout(timeoutId);
    }
  });

  // 10. Secure Allowlisted Static Asset Proxy for In-App Government Portal Styling (CSS/Images/Fonts/JS)
  app.get('/api/govt-portal/asset', async (req: Request, res: Response) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(`govt-asset:${ip}`, 400, 60_000)) {
      res.status(429).end();
      return;
    }

    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const check = validateGovtProxyUrl(rawUrl);
    if (!check.valid || !check.normalizedUrl) {
      res.status(400).end();
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10_000);

    try {
      let currentUrl = check.normalizedUrl;
      let upstream: globalThis.Response | null = null;

      for (let hop = 0; hop < 3; hop++) {
        const resp = await fetch(currentUrl, {
          method: 'GET',
          redirect: 'manual',
          signal: controller.signal,
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          },
        });

        if (resp.status >= 300 && resp.status < 400) {
          const location = resp.headers.get('location');
          if (!location) {
            upstream = resp;
            break;
          }
          const nextUrl = new URL(location, currentUrl).toString();
          const hopCheck = validateGovtProxyUrl(nextUrl);
          if (!hopCheck.valid || !hopCheck.normalizedUrl) {
            res.status(403).end();
            return;
          }
          currentUrl = hopCheck.normalizedUrl;
          continue;
        }

        upstream = resp;
        break;
      }

      if (!upstream || !upstream.ok) {
        res.status(502).end();
        return;
      }

      const contentType = upstream.headers.get('content-type') || 'application/octet-stream';
      const lowerCt = contentType.toLowerCase();

      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=1800');

      if (lowerCt.includes('text/css')) {
        const cssText = await upstream.text();
        if (cssText.length > 2_000_000) {
          res.status(413).end();
          return;
        }
        res.status(200).type('text/css; charset=utf-8').send(rewriteProxiedGovtCss(cssText, currentUrl));
        return;
      }

      const arrayBuf = await upstream.arrayBuffer();
      if (arrayBuf.byteLength > 5_000_000) {
        res.status(413).end();
        return;
      }

      res.status(200).type(contentType).send(Buffer.from(arrayBuf));
    } catch {
      res.status(502).end();
    } finally {
      clearTimeout(timeoutId);
    }
  });

  if (isProd) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`STUDY HUB server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start STUDY HUB server:', err);
  process.exit(1);
});
