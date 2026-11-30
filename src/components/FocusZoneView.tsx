import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  CloudRain,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Timer,
  Volume2,
  VolumeX,
  Waves,
  Wind,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import { useFocusTimer, type FocusTimerMode } from '../context/FocusTimerContext';
import { generateBrownNoiseSamples, generatePinkNoiseSamples } from '../utils/lightingThemes';

type MixerChannelId = 'brown' | 'pink' | 'rain' | 'hum';

interface MixerVolumes {
  brown: number;
  pink: number;
  rain: number;
  hum: number;
}

interface ChannelNodes {
  source: AudioNode;
  gain: GainNode;
}

/**
 * Procedural Web Audio API Ambient Noise Mixer using AudioBufferSourceNode
 * and Oscillators (zero external MP3 files, zero deprecated ScriptProcessorNode).
 */
export const FocusZoneView: React.FC = () => {
  const { profile, focusSessions } = useStudyHub();
  const {
    mode,
    prefs,
    running,
    subject,
    formattedTime,
    progressPct,
    lastLoggedMsg,
    setSubject,
    toggleRunning,
    switchMode,
    resetTimer,
    updatePrefs,
    logCurrentSession,
  } = useFocusTimer();

  const lang = profile?.language ?? 'en';

  // Procedural multi-channel ambient mixer state (0 to 100 per channel)
  const [volumes, setVolumes] = useState<MixerVolumes>({
    brown: 0,
    pink: 0,
    rain: 0,
    hum: 0,
  });
  const [masterMuted, setMasterMuted] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const channelsRef = useRef<Partial<Record<MixerChannelId, ChannelNodes>>>({});

  const ensureAudioContext = (): AudioContext | null => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!audioCtxRef.current) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = masterMuted ? 0 : 1;
      master.connect(ctx.destination);
      audioCtxRef.current = ctx;
      masterGainRef.current = master;
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  const stopChannel = (id: MixerChannelId) => {
    const node = channelsRef.current[id];
    if (!node) return;
    try {
      if ('stop' in node.source && typeof (node.source as AudioScheduledSourceNode).stop === 'function') {
        (node.source as AudioScheduledSourceNode).stop();
      }
      node.source.disconnect();
      node.gain.disconnect();
    } catch {
      // Ignore already stopped audio nodes
    }
    delete channelsRef.current[id];
  };

  const startOrUpdateChannel = (id: MixerChannelId, level: number) => {
    const clamped = Math.max(0, Math.min(100, level));
    if (clamped === 0) {
      stopChannel(id);
      return;
    }

    const ctx = ensureAudioContext();
    const master = masterGainRef.current;
    if (!ctx || !master) return;

    const existing = channelsRef.current[id];
    const targetGain = (clamped / 100) * (id === 'hum' ? 0.08 : 0.24);
    if (existing) {
      existing.gain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.05);
      return;
    }

    const gain = ctx.createGain();
    gain.gain.value = targetGain;
    gain.connect(master);

    if (id === 'brown' || id === 'pink' || id === 'rain') {
      const bufferSize = ctx.sampleRate * 4;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);

      if (id === 'brown') {
        output.set(generateBrownNoiseSamples(bufferSize));
      } else if (id === 'pink') {
        output.set(generatePinkNoiseSamples(bufferSize));
      } else {
        // Soft rain = filtered pink noise bursts
        const pink = generatePinkNoiseSamples(bufferSize);
        for (let i = 0; i < bufferSize; i += 1) {
          const drop = Math.sin((i / ctx.sampleRate) * 2.4) * 0.22 + 0.78;
          output[i] = pink[i] * drop;
        }
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = id === 'rain' ? 'bandpass' : 'lowpass';
      filter.frequency.value = id === 'brown' ? 380 : id === 'pink' ? 1150 : 920;
      if (id === 'rain') filter.Q.value = 0.7;

      source.connect(filter);
      filter.connect(gain);
      source.start();
      channelsRef.current[id] = { source, gain };
    } else {
      // Gentle calm binaural-style warm drone (216 Hz sine)
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 216;
      osc.connect(gain);
      osc.start();
      channelsRef.current[id] = { source: osc, gain };
    }
  };

  const handleChannelChange = (id: MixerChannelId, nextValue: number) => {
    setVolumes((prev) => ({ ...prev, [id]: nextValue }));
    startOrUpdateChannel(id, nextValue);
  };

  const toggleChannel = (id: MixerChannelId) => {
    const nextVal = volumes[id] > 0 ? 0 : 55;
    handleChannelChange(id, nextVal);
  };

  const stopAllAudio = () => {
    (['brown', 'pink', 'rain', 'hum'] as MixerChannelId[]).forEach(stopChannel);
    setVolumes({ brown: 0, pink: 0, rain: 0, hum: 0 });
  };

  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        masterMuted ? 0 : 1,
        audioCtxRef.current.currentTime,
        0.04
      );
    }
  }, [masterMuted]);

  useEffect(() => {
    return () => {
      (['brown', 'pink', 'rain', 'hum'] as MixerChannelId[]).forEach(stopChannel);
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, []);

  const totalFocusMinutes = focusSessions.reduce((acc, s) => acc + s.durationMin, 0);
  const activeChannelCount = Object.values(volumes).filter((v) => v > 0).length;

  const modeTabs: Array<{ id: FocusTimerMode; labelEn: string; labelBn: string }> = [
    { id: 'focus', labelEn: `Focus (${prefs.focusMins}m)`, labelBn: `ফোকাস (${prefs.focusMins} মি.)` },
    { id: 'short-break', labelEn: `Short Break (${prefs.shortBreakMins}m)`, labelBn: `ছোট বিরতি (${prefs.shortBreakMins} মি.)` },
    { id: 'long-break', labelEn: `Long Break (${prefs.longBreakMins}m)`, labelBn: `বড় বিরতি (${prefs.longBreakMins} মি.)` },
    { id: 'stopwatch', labelEn: 'Stopwatch', labelBn: 'স্টপওয়াচ' },
  ];

  const mixerChannels: Array<{
    id: MixerChannelId;
    labelEn: string;
    labelBn: string;
    descEn: string;
    icon: React.FC<{ className?: string }>;
    accent: string;
  }> = [
    {
      id: 'brown',
      labelEn: 'Brown Noise',
      labelBn: 'ব্রাউন নয়েজ',
      descEn: 'Deep low-frequency rumble for deep reading & math',
      icon: Waves,
      accent: 'text-amber-600 dark:text-amber-400',
    },
    {
      id: 'pink',
      labelEn: 'Pink Noise',
      labelBn: 'পিংক নয়েজ',
      descEn: 'Balanced 1/f spectrum (Paul Kellet filter) masking distractions',
      icon: Wind,
      accent: 'text-pink-600 dark:text-pink-400',
    },
    {
      id: 'rain',
      labelEn: 'Soft Rain',
      labelBn: 'হালকা বৃষ্টি',
      descEn: 'Procedural rainfall cadence — 100% offline',
      icon: CloudRain,
      accent: 'text-sky-600 dark:text-sky-400',
    },
    {
      id: 'hum',
      labelEn: 'Calm Focus Hum',
      labelBn: 'শান্ত ফোকাস টোন',
      descEn: 'Soft 216 Hz harmonic tone for meditative study',
      icon: Volume2,
      accent: 'text-violet-600 dark:text-violet-400',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Customizable Pomodoro & Stopwatch Card */}
        <div className="lg:col-span-7 card-3d rounded-3xl border border-cyan-200/70 dark:border-cyan-900/50 p-6 sm:p-8 text-center space-y-6">
          <div className="flex flex-wrap items-center justify-center gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800">
            {modeTabs.map((item) => (
              <button
                key={item.id}
                type="button"
                data-testid={`focus-mode-${item.id}`}
                onClick={() => switchMode(item.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  mode === item.id
                    ? 'bg-white dark:bg-slate-900 text-cyan-700 dark:text-cyan-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {lang === 'bn' ? item.labelBn : item.labelEn}
              </button>
            ))}
          </div>

          {/* Live Circular Progress Dial */}
          <div className="relative mx-auto w-60 h-60 flex items-center justify-center">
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
                strokeDasharray={`${2 * Math.PI * 52}`}
                strokeDashoffset={`${2 * Math.PI * 52 * (1 - progressPct / 100)}`}
                className="transition-all duration-500"
              />
              <defs>
                <linearGradient id="focusGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#6366f1" />
                </linearGradient>
              </defs>
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span
                data-testid="focus-timer-readout"
                className="font-mono-num text-5xl font-bold text-slate-900 dark:text-white tracking-tight"
              >
                {formattedTime}
              </span>
              <span className="mt-1 text-xs font-medium text-cyan-600 dark:text-cyan-400">
                {mode === 'focus'
                  ? subject
                  : mode === 'short-break'
                    ? 'Short Recharge'
                    : mode === 'long-break'
                      ? 'Long Break'
                      : 'Open Stopwatch'}
              </span>
            </div>
          </div>

          {/* Primary Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              data-testid="focus-toggle-btn"
              onClick={toggleRunning}
              className={`inline-flex items-center gap-2 rounded-2xl px-7 py-3 text-sm font-semibold text-white shadow-md transition cursor-pointer ${
                running
                  ? 'bg-amber-500 hover:bg-amber-600'
                  : 'bg-gradient-to-r from-cyan-600 to-indigo-600 hover:brightness-110'
              }`}
            >
              {running ? (
                <>
                  <Pause className="w-4 h-4" aria-hidden="true" />
                  {lang === 'bn' ? 'বিরতি' : 'Pause'}
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" aria-hidden="true" />
                  {lang === 'bn' ? 'ফোকাস শুরু করুন' : 'Start Focus'}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={resetTimer}
              aria-label="Reset timer"
              className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              {lang === 'bn' ? 'রিসেট' : 'Reset'}
            </button>

            <button
              type="button"
              onClick={() => void logCurrentSession()}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              {lang === 'bn' ? 'সেশন সেভ' : 'Log Session'}
            </button>
          </div>

          {lastLoggedMsg && (
            <p role="status" className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {lastLoggedMsg}
            </p>
          )}

          {/* Customizable Pomodoro Durations + Active Subject */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
              <label htmlFor="focus-subject" className="font-semibold text-slate-600 dark:text-slate-400">
                {lang === 'bn' ? 'বিষয়:' : 'Subject:'}
              </label>
              <select
                id="focus-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 font-semibold"
              >
                {Array.from(
                  new Set([
                    ...(profile?.subjects ?? []),
                    'Mathematics',
                    'Physics',
                    'Chemistry',
                    'English',
                    'Power Plant Engineering',
                  ])
                ).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-left max-w-md mx-auto">
              <label className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-2.5 text-xs">
                <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Focus (min)
                </span>
                <input
                  type="number"
                  min={5}
                  max={90}
                  value={prefs.focusMins}
                  onChange={(e) => updatePrefs({ focusMins: Number(e.target.value) })}
                  className="mt-1 w-full bg-transparent font-mono-num text-sm font-bold text-slate-900 dark:text-white focus:outline-none"
                />
              </label>
              <label className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-2.5 text-xs">
                <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Short Break
                </span>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={prefs.shortBreakMins}
                  onChange={(e) => updatePrefs({ shortBreakMins: Number(e.target.value) })}
                  className="mt-1 w-full bg-transparent font-mono-num text-sm font-bold text-slate-900 dark:text-white focus:outline-none"
                />
              </label>
              <label className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-2.5 text-xs">
                <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Long Break
                </span>
                <input
                  type="number"
                  min={5}
                  max={60}
                  value={prefs.longBreakMins}
                  onChange={(e) => updatePrefs({ longBreakMins: Number(e.target.value) })}
                  className="mt-1 w-full bg-transparent font-mono-num text-sm font-bold text-slate-900 dark:text-white focus:outline-none"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Offline Procedural Ambient Noise Mixer & Stats */}
        <div className="lg:col-span-5 space-y-6">
          <div
            data-testid="ambient-noise-mixer"
            className="card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-cyan-500" aria-hidden="true" />
                  {lang === 'bn' ? 'অফলাইন অ্যাম্বিয়েন্ট সাউন্ড মিক্সার' : 'Offline Ambient Noise Mixer'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Procedural Web Audio API · No MP3 downloads needed
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMasterMuted((m) => !m)}
                  aria-label={masterMuted ? 'Unmute ambient mixer' : 'Mute ambient mixer'}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {masterMuted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-cyan-500" />}
                </button>
                {activeChannelCount > 0 && (
                  <button
                    type="button"
                    onClick={stopAllAudio}
                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 hover:bg-rose-100 cursor-pointer"
                  >
                    Stop All
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-3">
              {mixerChannels.map((ch) => {
                const Icon = ch.icon;
                const vol = volumes[ch.id];
                const active = vol > 0;
                return (
                  <div
                    key={ch.id}
                    className={`rounded-2xl border p-3.5 transition ${
                      active
                        ? 'border-cyan-500/80 bg-cyan-50/50 dark:bg-cyan-950/35'
                        : 'border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        data-testid={`noise-toggle-${ch.id}`}
                        onClick={() => toggleChannel(ch.id)}
                        className="flex items-center gap-2 text-left cursor-pointer"
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${ch.accent}`} aria-hidden="true" />
                        <div>
                          <p className="text-xs font-bold text-slate-900 dark:text-white">
                            {lang === 'bn' ? ch.labelBn : ch.labelEn}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">{ch.descEn}</p>
                        </div>
                      </button>
                      <span className="font-mono-num text-xs font-semibold text-cyan-700 dark:text-cyan-300 shrink-0">
                        {vol}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={vol}
                      aria-label={`${ch.labelEn} volume`}
                      onChange={(e) => handleChannelChange(ch.id, Number(e.target.value))}
                      className="mt-2.5 w-full accent-cyan-500 cursor-pointer"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Focus Analytics Card */}
          <div className="card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'bn' ? 'ফোকাস লগ' : 'Focus Log'}
              </h2>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 dark:text-orange-400">
                <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                {profile?.streakDays ?? 1}d Streak
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">Total Logged</p>
                <p className="mt-1 font-mono-num text-xl font-bold text-cyan-600 dark:text-cyan-400">
                  {totalFocusMinutes} min
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">Sessions</p>
                <p className="mt-1 font-mono-num text-xl font-bold text-slate-900 dark:text-white">
                  {focusSessions.length}
                </p>
              </div>
            </div>

            <ul className="space-y-2 max-h-48 overflow-y-auto">
              {focusSessions.slice(0, 6).map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between text-xs py-2 border-b border-slate-100 dark:border-slate-800 last:border-b-0"
                >
                  <span className="font-medium text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <Timer className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                    {s.subject} ({s.mode})
                  </span>
                  <span className="font-mono-num text-slate-500 dark:text-slate-400">
                    {s.durationMin} min
                  </span>
                </li>
              ))}
              {focusSessions.length === 0 && (
                <li className="text-xs text-slate-500 dark:text-slate-400">
                  Complete or log your first focus block to track deep-work minutes.
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
