import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Bot,
  Camera,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import { AISummarizeQuizPanel } from './AISummarizeQuizPanel';

type AiTab = 'teacher' | 'summarize' | 'doubt' | 'voice';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  subject: string;
  timestamp: string;
}

interface DoubtSolution {
  extractedText: string;
  subjectDetected: string;
  conceptSummary: string;
  steps: string[];
  finalAnswer: string;
}

export const AITeacherView: React.FC = () => {
  const { profile, awardXP } = useStudyHub();
  const [tab, setTab] = useState<AiTab>('teacher');
  const [aiLang, setAiLang] = useState<'en' | 'bn'>(profile?.language ?? 'en');
  const [subject, setSubject] = useState(profile?.subjects?.[0] ?? 'Mathematics');

  // Teacher Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      subject: 'General',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text:
        profile?.language === 'bn'
          ? 'আসসালামু আলাইকুম ও স্বাগতম! আমি আপনার STUDY HUB এআই শিক্ষক। যেকোনো বিষয় বা অধ্যায় থেকে প্রশ্ন করুন—আমি সহজ ভাষায় ধাপে ধাপে বুঝিয়ে দেব।'
          : 'Welcome! I am your STUDY HUB AI Teacher. Ask me any question across Science, Math, Humanities, Arabic/Madrasa, Engineering, or skills—in English or Bengali.',
    },
  ]);
  const [input, setInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  // Doubt Solver State
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string>('image/png');
  const [doubtNote, setDoubtNote] = useState('');
  const [doubtLoading, setDoubtLoading] = useState(false);
  const [doubtError, setDoubtError] = useState<string | null>(null);
  const [doubtResult, setDoubtResult] = useState<DoubtSolution | null>(null);

  // Voice Tutor State
  const [recording, setRecording] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [voiceAnswer, setVoiceAnswer] = useState('');
  const [voiceAudioSrc, setVoiceAudioSrc] = useState<string | null>(null);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [voiceName, setVoiceName] = useState<'Kore' | 'Puck' | 'Zephyr' | 'Charon'>('Kore');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const educationContext = `${profile?.educationCategory ?? 'universal'} - ${profile?.level ?? ''} (${profile?.groupOrDepartment ?? ''})`;

  const sendTeacherMessage = async (customText?: string) => {
    const prompt = (customText ?? input).trim();
    if (!prompt || chatLoading) return;
    setChatError(null);
    if (!customText) setInput('');

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: prompt,
      subject,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setChatLoading(true);

    try {
      const res = await fetch('/api/ai/teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          subject,
          language: aiLang,
          detailLevel: profile?.aiDetailLevel ?? 'balanced',
          educationContext,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not reach AI Teacher.');
      }
      const reply: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: data.answer || 'No response received.',
        subject,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, reply]);
      void awardXP(10, 2);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Failed to connect to AI Teacher.');
    } finally {
      setChatLoading(false);
    }
  };

  const speakText = async (id: string, text: string) => {
    setSpeakingId(id);
    try {
      const res = await fetch('/api/ai/voice-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.slice(0, 1200), voiceName }),
      });
      const data = await res.json();
      if (res.ok && data.audioBase64) {
        const audio = new Audio(`data:audio/wav;base64,${data.audioBase64}`);
        audio.onended = () => setSpeakingId(null);
        audio.onerror = () => setSpeakingId(null);
        await audio.play();
        return;
      }
      // Graceful browser SpeechSynthesis fallback if Gemini TTS unavailable
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text.slice(0, 800));
        utter.lang = aiLang === 'bn' ? 'bn-BD' : 'en-US';
        utter.onend = () => setSpeakingId(null);
        window.speechSynthesis.speak(utter);
      } else {
        setSpeakingId(null);
      }
    } catch {
      setSpeakingId(null);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDoubtError(null);
    setDoubtResult(null);
    if (!file.type.startsWith('image/')) {
      setDoubtError('Please select a PNG, JPEG, or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setDoubtError('Image must be smaller than 5MB.');
      return;
    }
    setImageMime(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setImagePreview(dataUrl);
      const base64 = dataUrl.split(',')[1] || '';
      setImageBase64(base64);
    };
    reader.readAsDataURL(file);
  };

  const solveDoubtImage = async () => {
    if (!imageBase64 || doubtLoading) return;
    setDoubtError(null);
    setDoubtLoading(true);
    try {
      const res = await fetch('/api/ai/doubt-solver', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          mimeType: imageMime,
          note: doubtNote,
          language: aiLang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to analyze question image.');
      setDoubtResult(data as DoubtSolution);
      void awardXP(15, 2);
    } catch (err) {
      setDoubtError(err instanceof Error ? err.message : 'Could not solve uploaded image.');
    } finally {
      setDoubtLoading(false);
    }
  };

  const startVoiceRecording = async () => {
    setVoiceError(null);
    setVoiceAudioSrc(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
      const recorder = new MediaRecorder(stream, { mimeType });
      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        const reader = new FileReader();
        reader.onload = async () => {
          const base64 = String(reader.result || '').split(',')[1] || '';
          if (!base64) return;
          setVoiceLoading(true);
          try {
            const trRes = await fetch('/api/ai/voice-transcribe', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ audioBase64: base64, mimeType, language: aiLang }),
            });
            const trData = await trRes.json();
            if (!trRes.ok) throw new Error(trData.error || 'Transcription failed.');
            const text = trData.transcript || '';
            setVoiceTranscript(text);
            if (text) {
              await runVoiceTutorAnswer(text);
            }
          } catch (err) {
            setVoiceError(err instanceof Error ? err.message : 'Voice transcription failed.');
          } finally {
            setVoiceLoading(false);
          }
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setVoiceError('Microphone permission is unavailable in this browser. You can also type your voice prompt below and hear the spoken tutor answer.');
    }
  };

  const stopVoiceRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const runVoiceTutorAnswer = async (questionText: string) => {
    const clean = questionText.trim();
    if (!clean) return;
    setVoiceLoading(true);
    setVoiceError(null);
    setVoiceAudioSrc(null);
    try {
      const res = await fetch('/api/ai/teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: clean,
          subject,
          language: aiLang,
          detailLevel: 'concise',
          educationContext,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not generate tutor answer.');
      const answerText = data.answer || '';
      setVoiceAnswer(answerText);

      const ttsRes = await fetch('/api/ai/voice-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: answerText.slice(0, 1200), voiceName }),
      });
      const ttsData = await ttsRes.json();
      if (ttsRes.ok && ttsData.audioBase64) {
        setVoiceAudioSrc(`data:audio/wav;base64,${ttsData.audioBase64}`);
      }
      void awardXP(15, 2);
    } catch (err) {
      setVoiceError(err instanceof Error ? err.message : 'Voice Tutor encountered an error.');
    } finally {
      setVoiceLoading(false);
    }
  };

  const subjectOptions = Array.from(
    new Set([
      ...(profile?.subjects ?? []),
      'Mathematics',
      'Physics',
      'Chemistry',
      'Biology',
      'English',
      'Bengali',
      'Arabic Grammar (Nahw & Sarf)',
      'Data Structures & Algorithms',
      'Basic Electronics',
    ])
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="card-3d rounded-3xl border border-purple-200/70 dark:border-purple-900/50 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src="/src/assets/images/ai_tutor_emblem_1795862810502.jpg"
            alt="3D illuminated porcelain textbook and violet crystal prism emblem"
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-2xl object-cover shadow-md border border-purple-200/70 dark:border-purple-800 shrink-0"
          />
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold bg-gradient-to-r from-purple-700 via-violet-600 to-indigo-600 dark:from-purple-300 dark:via-violet-300 dark:to-indigo-300 bg-clip-text text-transparent">
              AI Teacher, Doubt Solver & Voice Tutor
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Step-by-step bilingual guidance, image OCR problem solving, and spoken voice tutoring.
            </p>
          </div>
        </div>

        {/* Language & Subject Selectors */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <label htmlFor="ai-subject" className="sr-only">
            Active Subject
          </label>
          <select
            id="ai-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
          >
            {subjectOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setAiLang('en')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                aiLang === 'en' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setAiLang('bn')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                aiLang === 'bn' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              বাংলা
            </button>
          </div>
        </div>
      </div>

      {/* Mode Tabs */}
      <div role="tablist" aria-label="AI Learning Modes" className="inline-flex flex-wrap gap-1 p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-800/80">
        {[
          { id: 'teacher' as const, label: aiLang === 'bn' ? 'এআই শিক্ষক চ্যাট' : 'AI Teacher Chat', icon: Bot },
          { id: 'summarize' as const, label: aiLang === 'bn' ? 'সামারাইজ ও কুইজ মেকার' : 'Summarize & Quiz Maker', icon: Sparkles },
          { id: 'doubt' as const, label: aiLang === 'bn' ? 'ছবি থেকে সমাধান (OCR)' : 'AI Doubt Solver (OCR)', icon: Camera },
          { id: 'voice' as const, label: aiLang === 'bn' ? 'এআই ভয়েস টিউটর' : 'AI Voice Tutor', icon: Mic },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            data-testid={`ai-tab-${id}`}
            aria-selected={tab === id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer whitespace-nowrap ${
              tab === id
                ? 'bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB: AI Summarize & Quiz Maker */}
      {tab === 'summarize' && (
        <AISummarizeQuizPanel subject={subject} aiLang={aiLang} />
      )}

      {/* TAB 1: AI Teacher Chat */}
      {tab === 'teacher' && (
        <div className="card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden flex flex-col min-h-[520px]">
          {/* Quick starter prompts */}
          <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Try asking:</span>
            {[
              aiLang === 'bn'
                ? 'নিউটনের দ্বিতীয় সূত্র সহজ উদাহরণসহ ব্যাখ্যা করো'
                : 'Explain Newton’s Second Law step by step with an example',
              aiLang === 'bn'
                ? 'ফটোসিনথেসিসের আলোক ও অন্ধকার পর্যায়ের পার্থক্য কী?'
                : 'Compare Mitosis vs Meiosis in a quick study table',
              'Walk me through solving quadratic equations by completing the square',
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => void sendTeacherMessage(q)}
                className="text-xs text-purple-700 dark:text-purple-300 hover:underline px-2 py-1 rounded-lg bg-purple-50 dark:bg-purple-950/50 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[460px]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-purple-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800/90 text-slate-900 dark:text-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 mb-1.5 text-[11px] opacity-75">
                    <span>
                      {m.role === 'user' ? 'You' : 'AI Teacher'} · {m.subject}
                    </span>
                    <span>{m.timestamp}</span>
                  </div>
                  <div>{m.text}</div>
                  {m.role === 'assistant' && (
                    <div className="mt-2.5 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => void speakText(m.id, m.text)}
                        disabled={speakingId === m.id}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 dark:text-purple-300 hover:underline cursor-pointer disabled:opacity-50"
                      >
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                        {speakingId === m.id ? 'Speaking...' : 'Listen'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {chatLoading && (
              <div className="flex items-center gap-2 text-xs text-purple-600 dark:text-purple-300">
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                AI Teacher is preparing a step-by-step explanation...
              </div>
            )}
          </div>

          {chatError && (
            <div role="alert" className="mx-5 mb-3 flex items-center gap-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{chatError}</span>
            </div>
          )}

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendTeacherMessage();
            }}
            className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3"
          >
            <label htmlFor="ai-teacher-input" className="sr-only">
              Ask AI Teacher a question
            </label>
            <input
              id="ai-teacher-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                aiLang === 'bn'
                  ? 'আপনার প্রশ্ন এখানে লিখুন (বাংলা বা ইংরেজি)...'
                  : 'Ask a concept, formula, derivation, or homework doubt...'
              }
              className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              type="submit"
              disabled={chatLoading || !input.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 transition cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              Ask
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: AI Doubt Solver (OCR + Image Upload) */}
      {tab === 'doubt' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-5">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Upload Question Photo
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Upload a textbook problem, handwritten equation, or exam question screenshot. Gemini OCR extracts the text and explains every step.
              </p>
            </div>

            <label className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-purple-300 dark:border-purple-800 bg-purple-50/40 dark:bg-purple-950/20 p-6 text-center cursor-pointer hover:bg-purple-50/80 dark:hover:bg-purple-950/40 transition">
              <ImagePlus className="w-8 h-8 text-purple-600 dark:text-purple-400" aria-hidden="true" />
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Choose PNG, JPEG, or WebP image
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">Max 5 MB</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageUpload}
                className="sr-only"
              />
            </label>

            {imagePreview && (
              <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900">
                <img
                  src={imagePreview}
                  alt="Uploaded question preview"
                  className="w-full max-h-60 object-contain"
                />
              </div>
            )}

            <div>
              <label htmlFor="doubt-note" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Optional Note (which part is confusing?)
              </label>
              <input
                id="doubt-note"
                type="text"
                value={doubtNote}
                onChange={(e) => setDoubtNote(e.target.value)}
                placeholder="e.g., Explain step 2 where the angle changes"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm"
              />
            </div>

            <button
              type="button"
              disabled={!imageBase64 || doubtLoading}
              onClick={() => void solveDoubtImage()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white hover:bg-purple-700 transition cursor-pointer disabled:opacity-50"
            >
              {doubtLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  Extracting OCR & Solving...
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  Extract & Solve Step-by-Step
                </>
              )}
            </button>

            {doubtError && (
              <div role="alert" className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 p-3 text-xs text-rose-700 dark:text-rose-300">
                {doubtError}
              </div>
            )}
          </div>

          <div className="lg:col-span-7 card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6">
            {doubtResult ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Step-by-Step Solution
                  </h2>
                  <span className="text-xs font-semibold text-purple-600 dark:text-purple-400">
                    {doubtResult.subjectDetected}
                  </span>
                </div>

                <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 p-4">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Extracted Question (OCR)</p>
                  <p className="mt-1 text-sm text-slate-900 dark:text-slate-100 whitespace-pre-wrap">
                    {doubtResult.extractedText}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-purple-600 dark:text-purple-400">Core Concept</p>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                    {doubtResult.conceptSummary}
                  </p>
                </div>

                <ol className="space-y-3">
                  {doubtResult.steps.map((st, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-slate-800 dark:text-slate-200">
                      <span className="w-6 h-6 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-mono-num text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{st}</span>
                    </li>
                  ))}
                </ol>

                <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 p-4 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Final Answer</p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                      {doubtResult.finalAnswer}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[320px] flex flex-col items-center justify-center text-center p-6">
                <Camera className="w-10 h-10 text-slate-300 dark:text-slate-700 mb-3" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-slate-700 dark:text-slate-300">
                  OCR Solution Canvas
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                  Upload any question image on the left to extract its text and receive an explained step-by-step walkthrough.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: AI Voice Tutor */}
      {tab === 'voice' && (
        <div className="card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Interactive AI Voice Tutor
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Record your spoken question for Gemini transcription, or type a question to hear a natural tutor explanation.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="voice-persona" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Tutor Voice
              </label>
              <select
                id="voice-persona"
                value={voiceName}
                onChange={(e) => setVoiceName(e.target.value as 'Kore' | 'Puck' | 'Zephyr' | 'Charon')}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold"
              >
                <option value="Kore">Kore (Clear Warm)</option>
                <option value="Puck">Puck (Energetic)</option>
                <option value="Zephyr">Zephyr (Calm)</option>
                <option value="Charon">Charon (Deep Lecture)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <button
              type="button"
              onClick={recording ? stopVoiceRecording : () => void startVoiceRecording()}
              className={`inline-flex items-center gap-2.5 rounded-2xl px-6 py-3.5 text-sm font-semibold text-white shadow-md transition cursor-pointer whitespace-nowrap ${
                recording
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-110'
              }`}
            >
              {recording ? (
                <>
                  <Square className="w-4 h-4" aria-hidden="true" />
                  Stop Recording
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" aria-hidden="true" />
                  Start Speaking
                </>
              )}
            </button>

            <div className="flex-1 w-full flex items-center gap-2">
              <label htmlFor="voice-text-input" className="sr-only">
                Spoken or typed voice question
              </label>
              <input
                id="voice-text-input"
                type="text"
                value={voiceTranscript}
                onChange={(e) => setVoiceTranscript(e.target.value)}
                placeholder="Your recorded transcript appears here (or type a question directly)..."
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm"
              />
              <button
                type="button"
                disabled={voiceLoading || !voiceTranscript.trim()}
                onClick={() => void runVoiceTutorAnswer(voiceTranscript)}
                className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                Ask & Speak
              </button>
            </div>
          </div>

          {voiceLoading && (
            <div className="flex items-center gap-2 text-sm text-purple-600 dark:text-purple-300">
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              Processing speech and synthesizing tutor voice...
            </div>
          )}

          {voiceError && (
            <div role="alert" className="flex items-start gap-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 p-4 text-xs text-rose-700 dark:text-rose-300">
              <MicOff className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{voiceError}</span>
            </div>
          )}

          {voiceAnswer && (
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-semibold text-purple-700 dark:text-purple-300">
                  Tutor Audio Explanation
                </span>
                <button
                  type="button"
                  onClick={() => void speakText('voice-reply', voiceAnswer)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Replay
                </button>
              </div>

              {voiceAudioSrc && (
                <audio controls autoPlay src={voiceAudioSrc} className="w-full" />
              )}

              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                {voiceAnswer}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
