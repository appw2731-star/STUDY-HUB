import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import { calculateStudyMinutes, formatTimer } from '../utils/studyEngine';

type TimerMode = 'pomodoro' | 'break' | 'stopwatch';
type AmbientSound = 'off' | 'rain' | 'brown' | 'binaural';

export const FocusZoneView: React.FC = () => {
  const { profile, focusSessions, recordFocusSession } = useStudyHub();
  const [mode, setMode] = useState<TimerMode>('pomodoro');
  const [focusMins, setFocusMins] = useState(25);
  const [breakMins, setBreakMins] = useState(5);
  const [subject, setSubject] = useState(profile?.subjects?.[0] ?? 'Deep Focus');

  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [ambient, setAmbient] = useState<AmbientSound>('off');
  const [loggedBanner, setLoggedBanner] = useState<string | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioNode | null>(null);

  const switchMode = (nextMode: TimerMode) => {
    setRunning(false);
    setMode(nextMode);
    if (nextMode === 'pomodoro') setSeconds(focusMins * 60);
    else if (nextMode === 'break') setSeconds(breakMins * 60);
    else setSeconds(0);
  };

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSeconds((prev) => {
        if (mode === 'stopwatch') return prev + 1;
        if (prev <= 1) {
          setRunning(false);
          void handleCompleteSession(mode === 'pomodoro' ? focusMins : breakMins);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, mode, focusMins, breakMins]);

  // Clean Web Audio API synthesized ambient soundscapes (zero external MP3 dependencies)
  const stopAudio = () => {
    if (sourceNodeRef.current) {
      try {
        (sourceNodeRef.current as AudioScheduledSourceNode).stop?.();
      } catch {
        // Already stopped
      }
      sourceNodeRef.current.disconnect();
      sourceNodeRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
  };

  useEffect(() => {
    stopAudio();
    if (ambient === 'off') return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const gain = ctx.createGain();
      gain.gain.value = ambient === 'binaural' ? 0.05 : 0.07;
      gain.connect(ctx.destination);

      if (ambient === 'binaural') {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = 174; // Calm low focus tone
        osc.connect(gain);
        osc.start();
        sourceNodeRef.current = osc;
      } else {
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          if (ambient === 'brown') {
            data[i] = (lastOut + 0.02 * white) / 1.02;
            lastOut = data[i];
            data[i] *= 3.2;
          } else {
            // Soft filtered rain texture
            data[i] = white * 0.35;
          }
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = ambient === 'rain' ? 1100 : 420;
        noise.connect(filter);
        filter.connect(gain);
        noise.start();
        sourceNodeRef.current = noise;
      }
    } catch {
      // Ignore if AudioContext blocked
    }
    return () => stopAudio();
  }, [ambient]);

  const handleCompleteSession = async (minsOverride?: number) => {
    const mins =
      minsOverride ??
      (mode === 'stopwatch'
        ? Math.max(1, Math.round(seconds / 60))
        : Math.max(1, Math.round(((mode === 'pomodoro' ? focusMins : breakMins) * 60 - seconds) / 60) || 1));
    await recordFocusSession({
      mode,
      subject: mode === 'break' ? 'Rest & Break' : subject,
      durationMin: mins,
    });
    setLoggedBanner(`Logged ${mins} min ${mode} session (+${mode === 'break' ? 0 : Math.min(60, mins * 2)} XP)!`);
    setTimeout(() => setLoggedBanner(null), 3000);
  };

  const totalFocusMinutes = useMemo(() => calculateStudyMinutes(focusSessions), [focusSessions]);
  const totalTargetSec = mode === 'pomodoro' ? focusMins * 60 : breakMins * 60;
  const ringProgress =
    mode === 'stopwatch'
      ? Math.min(100, ((seconds % 3600) / 3600) * 100)
      : Math.max(0, Math.min(100, ((totalTargetSec - seconds) / Math.max(1, totalTargetSec)) * 100));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold bg-gradient-to-r from-cyan-700 via-sky-600 to-indigo-600 dark:from-cyan-300 dark:via-sky-300 dark:to-indigo-300 bg-clip-text text-transparent">
          Focus Zone & Ambient Soundscapes
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Distraction-free Pomodoro timer, open stopwatch, and synthesized ambient focus audio.
        </p>
      </div>

      {loggedBanner && (
        <div role="status" className="flex items-center gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          {loggedBanner}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Timer Stage */}
        <div className="lg:col-span-7 card-3d rounded-3xl border border-cyan-200/80 dark:border-cyan-900/50 p-6 sm:p-8 flex flex-col items-center text-center space-y-6">
          <div role="tablist" aria-label="Timer modes" className="inline-flex gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800">
            {[
              { id: 'pomodoro' as const, label: 'Pomodoro' },
              { id: 'break' as const, label: 'Break' },
              { id: 'stopwatch' as const, label: 'Stopwatch' },
            ].map((m) => (
              <button
                key={m.id}
                role="tab"
                aria-selected={mode === m.id}
                type="button"
                onClick={() => switchMode(m.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  mode === m.id
                    ? 'bg-cyan-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Circular Progress Dial */}
          <div className="relative w-56 h-56 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="currentColor"
                strokeWidth="7"
                className="text-slate-200 dark:text-slate-800"
              />
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="url(#focusGrad)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={326.7}
                strokeDashoffset={326.7 - (326.7 * ringProgress) / 100}
              />
              <defs>
                <linearGradient id="focusGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#06B6D4" />
                  <stop offset="100%" stopColor="#4F46E5" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono-num text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
                {formatTimer(seconds)}
              </span>
              <span className="mt-1 text-xs font-medium text-cyan-700 dark:text-cyan-300">
                {mode === 'break' ? 'Recharge Break' : subject}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex items-center gap-2 rounded-2xl bg-cyan-600 px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-cyan-700 transition cursor-pointer"
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {running ? 'Pause' : 'Start Focus'}
            </button>
            <button
              type="button"
              onClick={() => switchMode(mode)}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset
            </button>
            <button
              type="button"
              onClick={() => void handleCompleteSession()}
              className="inline-flex items-center gap-2 rounded-2xl border border-cyan-300 dark:border-cyan-800 bg-cyan-50 dark:bg-cyan-950/40 px-4 py-3 text-sm font-semibold text-cyan-800 dark:text-cyan-200 hover:bg-cyan-100 dark:hover:bg-cyan-950/70 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              Log Session
            </button>
          </div>

          {/* Preset Durations */}
          {mode !== 'stopwatch' && (
            <div className="w-full pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-center gap-3 text-xs">
              <span className="text-slate-500 dark:text-slate-400">Presets:</span>
              {mode === 'pomodoro'
                ? [15, 25, 45, 60].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setFocusMins(m);
                        setSeconds(m * 60);
                        setRunning(false);
                      }}
                      className={`px-3 py-1 rounded-lg font-mono-num font-semibold cursor-pointer ${
                        focusMins === m
                          ? 'bg-cyan-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {m}m
                    </button>
                  ))
                : [5, 10, 15].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setBreakMins(m);
                        setSeconds(m * 60);
                        setRunning(false);
                      }}
                      className={`px-3 py-1 rounded-lg font-mono-num font-semibold cursor-pointer ${
                        breakMins === m
                          ? 'bg-cyan-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {m}m
                    </button>
                  ))}
            </div>
          )}
        </div>

        {/* Right: Ambient Soundscapes & Session Stats */}
        <div className="lg:col-span-5 space-y-6">
          <div className="card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                {ambient === 'off' ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-cyan-600" />}
                Ambient Study Sounds
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">Synthesized offline</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'off' as const, label: 'Silence' },
                { id: 'rain' as const, label: 'Soft Rain' },
                { id: 'brown' as const, label: 'Warm Brown Noise' },
                { id: 'binaural' as const, label: 'Calm Focus Hum' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setAmbient(s.id)}
                  className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold border transition cursor-pointer ${
                    ambient === s.id
                      ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-950/50 text-cyan-800 dark:text-cyan-200'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="focus-subject" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Active Focus Subject
              </label>
              <input
                id="focus-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Timer className="w-4 h-4 text-cyan-600" aria-hidden="true" />
                Session Statistics
              </h2>
              <span className="font-mono-num text-sm font-bold text-cyan-700 dark:text-cyan-300">
                {totalFocusMinutes} min total
              </span>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-52 overflow-y-auto">
              {focusSessions.slice(0, 6).map((s) => (
                <div key={s.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{s.subject}</p>
                    <p className="text-slate-500 dark:text-slate-400">{s.mode}</p>
                  </div>
                  <span className="font-mono-num font-semibold text-cyan-700 dark:text-cyan-300">
                    {s.durationMin}m
                  </span>
                </div>
              ))}
              {focusSessions.length === 0 && (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                  Complete or log your first Pomodoro block to track focus history.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
