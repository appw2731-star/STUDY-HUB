import React, { useState } from 'react';
import { useLightingTheme } from '../context/LightingThemeContext';

interface Props {
  density?: 'subtle' | 'rich';
}

const LIGHT_BACKDROP_SRC = '/src/assets/images/study_backdrop_light_1795889084281.jpg';
const DARK_BACKDROP_SRC = '/src/assets/images/study_backdrop_dark_1795889085158.jpg';

/**
 * Full-bleed 3D educational study desk wallpaper layered with the active
 * 5-environment lighting ambience (Cyber RGB Glow, Warm Desk Lamp, Aurora Neon,
 * Pastel Daylight, Pure Midnight). Automatically pauses animations when
 * Static / Battery Saver or prefers-reduced-motion is active.
 */
export const FloatingStudyBackdrop: React.FC<Props> = ({ density = 'subtle' }) => {
  const { lightingTheme, batterySaver } = useLightingTheme();
  const [lightFailed, setLightFailed] = useState(false);
  const [darkFailed, setDarkFailed] = useState(false);

  const isRich = density === 'rich';
  const isDaylight = lightingTheme === 'pastel-daylight';
  const isPureMidnight = lightingTheme === 'pure-midnight';

  return (
    <div
      aria-hidden="true"
      data-testid="study-backdrop-3d"
      data-lighting-theme={lightingTheme}
      data-battery-saver={String(batterySaver)}
      className={`pointer-events-none fixed inset-0 overflow-hidden z-0 select-none transition-colors duration-500 ${
        isPureMidnight
          ? 'bg-[#02040a]'
          : lightingTheme === 'warm-lamp'
            ? 'bg-[#17110b]'
            : isDaylight
              ? 'bg-[#f6f8ff]'
              : 'bg-[#070b18]'
      }`}
    >
      {/* Light mode 3D books, pens & notebooks studio wallpaper */}
      {isDaylight && !lightFailed && (
        <img
          src={LIGHT_BACKDROP_SRC}
          alt="3D studio illustration of stacked hardcover textbooks, open lined notebooks, fountain pens, colored pencils, geometry ruler, and study globe"
          referrerPolicy="no-referrer"
          loading="eager"
          decoding="async"
          onError={() => setLightFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover object-center scale-[1.01] transition-opacity duration-500 ${
            isRich ? 'opacity-82' : 'opacity-68'
          }`}
        />
      )}

      {/* Dark mode 3D books, pens & notebooks studio wallpaper */}
      {!isDaylight && !darkFailed && (
        <img
          src={DARK_BACKDROP_SRC}
          alt="3D dark studio illustration of stacked hardcover books, open grid notebook, metallic fountain pen, graphite pencils, brass compass, and study globe"
          referrerPolicy="no-referrer"
          loading="eager"
          decoding="async"
          onError={() => setDarkFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover object-center scale-[1.01] transition-opacity duration-500 ${
            isPureMidnight ? 'opacity-22' : isRich ? 'opacity-68' : 'opacity-52'
          }`}
        />
      )}

      {/* Theme-Specific Ambient Lighting Layers */}
      {lightingTheme === 'cyber-rgb' && (
        <>
          <div
            className={`absolute -top-36 -left-24 h-[34rem] w-[34rem] rounded-full blur-3xl ${
              batterySaver ? '' : 'animate-rgb-drift'
            }`}
            style={{
              background:
                'radial-gradient(circle, rgba(6, 182, 212, 0.34) 0%, rgba(99, 102, 241, 0.16) 52%, transparent 74%)',
            }}
          />
          <div
            className={`absolute top-1/4 -right-28 h-[32rem] w-[32rem] rounded-full blur-3xl ${
              batterySaver ? '' : 'animate-rgb-counter'
            }`}
            style={{
              background:
                'radial-gradient(circle, rgba(236, 72, 153, 0.28) 0%, rgba(139, 92, 246, 0.18) 50%, transparent 74%)',
            }}
          />
          <div
            className={`absolute -bottom-32 left-1/3 h-[28rem] w-[28rem] rounded-full blur-3xl ${
              batterySaver ? '' : 'animate-rgb-drift'
            }`}
            style={{
              background:
                'radial-gradient(circle, rgba(139, 92, 246, 0.26) 0%, rgba(14, 165, 233, 0.12) 55%, transparent 74%)',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#070b1a]/72 via-[#0b1024]/56 to-[#130d28]/72" />
        </>
      )}

      {lightingTheme === 'warm-lamp' && (
        <>
          {/* Cozy overhead amber desk lamp spotlight cone */}
          <div
            className={`absolute -top-24 right-1/4 h-[36rem] w-[42rem] rounded-full blur-3xl ${
              batterySaver ? '' : 'animate-rgb-drift'
            }`}
            style={{
              background:
                'radial-gradient(ellipse at 50% 25%, rgba(251, 191, 36, 0.34) 0%, rgba(234, 88, 12, 0.18) 46%, transparent 74%)',
            }}
          />
          <div
            className={`absolute -bottom-28 -left-20 h-[26rem] w-[26rem] rounded-full blur-3xl ${
              batterySaver ? '' : 'animate-rgb-counter'
            }`}
            style={{
              background:
                'radial-gradient(circle, rgba(245, 158, 11, 0.18) 0%, rgba(120, 53, 15, 0.12) 55%, transparent 75%)',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#1b140d]/72 via-[#17110c]/58 to-[#0f0b08]/80" />
        </>
      )}

      {lightingTheme === 'aurora-neon' && (
        <>
          <div
            className={`absolute -top-32 left-1/6 h-[32rem] w-[44rem] rounded-full blur-3xl ${
              batterySaver ? '' : 'animate-rgb-drift'
            }`}
            style={{
              background:
                'radial-gradient(ellipse, rgba(20, 184, 166, 0.34) 0%, rgba(56, 189, 248, 0.18) 48%, transparent 74%)',
            }}
          />
          <div
            className={`absolute bottom-0 right-1/6 h-[30rem] w-[38rem] rounded-full blur-3xl ${
              batterySaver ? '' : 'animate-rgb-counter'
            }`}
            style={{
              background:
                'radial-gradient(ellipse, rgba(217, 70, 239, 0.24) 0%, rgba(139, 92, 246, 0.18) 50%, transparent 74%)',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#06131f]/70 via-[#0a1426]/58 to-[#160e28]/72" />
        </>
      )}

      {lightingTheme === 'pastel-daylight' && (
        <>
          <div
            className="absolute -top-28 -left-24 h-[30rem] w-[30rem] rounded-full blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(186, 230, 253, 0.52) 0%, rgba(221, 214, 254, 0.24) 55%, transparent 76%)',
            }}
          />
          <div
            className="absolute -bottom-28 -right-24 h-[30rem] w-[30rem] rounded-full blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(254, 240, 138, 0.36) 0%, rgba(224, 231, 255, 0.28) 55%, transparent 76%)',
            }}
          />
          <div
            className={`absolute inset-0 ${
              isRich
                ? 'bg-gradient-to-br from-white/58 via-slate-50/42 to-indigo-50/48'
                : 'bg-gradient-to-br from-white/64 via-slate-50/48 to-sky-50/52'
            }`}
          />
        </>
      )}

      {lightingTheme === 'pure-midnight' && (
        <div className="absolute inset-0 bg-gradient-to-b from-[#02040a]/88 via-[#02040a]/92 to-[#010207]/96" />
      )}
    </div>
  );
};
