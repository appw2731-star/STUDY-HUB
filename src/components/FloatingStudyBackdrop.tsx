import React, { useState } from 'react';

interface Props {
  density?: 'subtle' | 'rich';
}

const LIGHT_BACKDROP_SRC = '/src/assets/images/study_backdrop_light_1795889084281.jpg';
const DARK_BACKDROP_SRC = '/src/assets/images/study_backdrop_dark_1795889085158.jpg';

/**
 * Full-bleed 3D educational study desk wallpaper (books, open notebooks,
 * fountain pens, colored pencils, geometry set, and globe) with theme-aware
 * daylight / twilight studio renders and calibrated frosted readability veils.
 */
export const FloatingStudyBackdrop: React.FC<Props> = ({ density = 'subtle' }) => {
  const [lightFailed, setLightFailed] = useState(false);
  const [darkFailed, setDarkFailed] = useState(false);

  const isRich = density === 'rich';

  return (
    <div
      aria-hidden="true"
      data-testid="study-backdrop-3d"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0 select-none bg-slate-100 dark:bg-slate-950"
    >
      {/* Light mode 3D books, pens & notebooks studio wallpaper */}
      {!lightFailed && (
        <img
          src={LIGHT_BACKDROP_SRC}
          alt="3D studio illustration of stacked hardcover textbooks, open lined notebooks, fountain pens, colored pencils, geometry ruler, and study globe"
          referrerPolicy="no-referrer"
          loading="eager"
          decoding="async"
          onError={() => setLightFailed(true)}
          className={`block dark:hidden absolute inset-0 w-full h-full object-cover object-center scale-[1.01] transition-opacity duration-500 ${
            isRich ? 'opacity-90' : 'opacity-78'
          }`}
        />
      )}

      {/* Dark mode 3D books, pens & notebooks studio wallpaper */}
      {!darkFailed && (
        <img
          src={DARK_BACKDROP_SRC}
          alt="3D dark studio illustration of stacked hardcover books, open grid notebook, metallic fountain pen, graphite pencils, brass compass, and study globe"
          referrerPolicy="no-referrer"
          loading="eager"
          decoding="async"
          onError={() => setDarkFailed(true)}
          className={`hidden dark:block absolute inset-0 w-full h-full object-cover object-center scale-[1.01] transition-opacity duration-500 ${
            isRich ? 'opacity-85' : 'opacity-72'
          }`}
        />
      )}

      {/* Graceful CSS + SVG fallback if an image asset cannot load */}
      {(lightFailed || darkFailed) && (
        <div
          className={`absolute inset-0 ${
            lightFailed && !darkFailed
              ? 'block dark:hidden'
              : darkFailed && !lightFailed
                ? 'hidden dark:block'
                : 'block'
          }`}
        >
          <div className="absolute -top-28 -left-24 h-96 w-96 rounded-full bg-indigo-400/20 dark:bg-indigo-500/20 blur-3xl" />
          <div className="absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-sky-400/20 dark:bg-sky-500/15 blur-3xl" />
          <div className="absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-violet-400/15 dark:bg-violet-500/15 blur-3xl" />
        </div>
      )}

      {/* Calibrated soft atmospheric scrim preserving 3D artwork visibility & WCAG AA contrast */}
      <div
        className={`absolute inset-0 transition-colors duration-300 ${
          isRich
            ? 'bg-gradient-to-br from-white/55 via-slate-50/32 to-indigo-50/38 dark:from-slate-950/64 dark:via-slate-950/42 dark:to-indigo-950/52'
            : 'bg-gradient-to-br from-slate-50/52 via-white/36 to-sky-50/42 dark:from-slate-950/62 dark:via-slate-950/48 dark:to-slate-900/58'
        }`}
      />

      {/* Subtle studio edge lighting */}
      <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-indigo-400/12 dark:bg-indigo-500/12 blur-3xl" />
      <div className="absolute -bottom-28 -right-24 h-96 w-96 rounded-full bg-sky-400/12 dark:bg-amber-400/8 blur-3xl" />
    </div>
  );
};
