import React from 'react';

interface Props {
  reducedMotion?: boolean;
}

/**
 * Subtle, compositor-only 3D-styled SVG background layer scoped to DashboardView.
 * Renders optimized isometric illustrations of stacked books, a faceted pencil,
 * a geometry set square, faceted geometric solids, and an open notebook in the
 * peripheral gutters and inter-section breathing zones behind frosted dashboard cards.
 */
export const DashboardFloatingLayer: React.FC<Props> = ({ reducedMotion = false }) => {
  const floatSlow = reducedMotion ? '' : 'animate-float-slow';
  const floatGentle = reducedMotion ? '' : 'animate-float-gentle';
  const floatDrift = reducedMotion ? '' : 'animate-float-drift';

  return (
    <div
      aria-hidden="true"
      data-testid="dashboard-3d-floating-layer"
      className="pointer-events-none absolute -inset-x-4 sm:-inset-x-8 -inset-y-4 overflow-hidden z-0 select-none"
    >
      {/* 1. Top-Left Gutter: 3D Isometric Stacked Books */}
      <svg
        viewBox="0 0 120 120"
        fill="none"
        className={`absolute -top-3 -left-3 sm:left-0 w-24 h-24 sm:w-28 sm:h-28 opacity-65 dark:opacity-50 drop-shadow-[0_14px_18px_rgba(79,70,229,0.22)] ${floatSlow}`}
      >
        <defs>
          <linearGradient id="dashBookTop1" x1="16" y1="22" x2="96" y2="54" gradientUnits="userSpaceOnUse">
            <stop stopColor="#818CF8" />
            <stop offset="1" stopColor="#4F46E5" />
          </linearGradient>
          <linearGradient id="dashBookTop2" x1="18" y1="54" x2="98" y2="86" gradientUnits="userSpaceOnUse">
            <stop stopColor="#38BDF8" />
            <stop offset="1" stopColor="#0284C7" />
          </linearGradient>
        </defs>
        <path d="M18 66L60 48L102 66L60 84L18 66Z" fill="url(#dashBookTop2)" />
        <path d="M18 66V80L60 98V84L18 66Z" fill="#0369A1" />
        <path d="M102 66V80L60 98V84L102 66Z" fill="#E0F2FE" />
        <path d="M64 86L98 71" stroke="#BAE6FD" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M64 91L98 76" stroke="#BAE6FD" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M22 44L64 26L106 44L64 62L22 44Z" fill="url(#dashBookTop1)" />
        <path d="M22 44V58L64 76V62L22 44Z" fill="#3730A3" />
        <path d="M106 44V58L64 76V62L106 44Z" fill="#EEF2FF" />
        <path d="M68 64L102 49" stroke="#C7D2FE" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M68 69L102 54" stroke="#C7D2FE" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M84 56V78L88 74L92 78V53L84 56Z" fill="#F59E0B" />
      </svg>

      {/* 2. Upper-Right Inter-Section Band: 3D Faceted Pencil */}
      <svg
        viewBox="0 0 120 120"
        fill="none"
        className={`hidden sm:block absolute top-[18%] right-0 w-24 h-24 opacity-65 dark:opacity-50 drop-shadow-[0_12px_16px_rgba(245,158,11,0.24)] ${floatGentle}`}
      >
        <g transform="rotate(-36 60 60)">
          <rect x="48" y="12" width="24" height="14" rx="5" fill="#F472B6" />
          <rect x="48" y="18" width="24" height="8" fill="#EC4899" />
          <rect x="48" y="25" width="24" height="9" fill="#CBD5E1" />
          <rect x="64" y="25" width="8" height="9" fill="#94A3B8" />
          <line x1="48" y1="29.5" x2="72" y2="29.5" stroke="#64748B" strokeWidth="1.2" />
          <rect x="48" y="34" width="8" height="54" fill="#FDE047" />
          <rect x="56" y="34" width="8" height="54" fill="#F59E0B" />
          <rect x="64" y="34" width="8" height="54" fill="#D97706" />
          <polygon points="48,88 72,88 60,108" fill="#FDE68A" />
          <polygon points="60,88 72,88 60,108" fill="#FCD34D" />
          <polygon points="56,101.5 64,101.5 60,108" fill="#1E293B" />
        </g>
      </svg>

      {/* 3. Mid-Left Open Pocket (below Daily Challenge / left gutter): 3D Faceted Octahedron */}
      <svg
        viewBox="0 0 100 100"
        fill="none"
        className={`hidden sm:block absolute top-[54%] left-2 w-24 h-24 opacity-60 dark:opacity-45 drop-shadow-[0_12px_18px_rgba(139,92,246,0.24)] ${floatSlow}`}
      >
        <polygon points="50,8 86,44 50,56" fill="#A78BFA" />
        <polygon points="50,8 14,44 50,56" fill="#7C3AED" />
        <polygon points="50,92 86,44 50,56" fill="#C4B5FD" />
        <polygon points="50,92 14,44 50,56" fill="#5B21B6" />
        <line x1="50" y1="8" x2="50" y2="92" stroke="#EDE9FE" strokeOpacity="0.65" strokeWidth="1.2" />
        <line x1="14" y1="44" x2="50" y2="56" stroke="#DDD6FE" strokeOpacity="0.6" strokeWidth="1.2" />
        <line x1="86" y1="44" x2="50" y2="56" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.2" />
      </svg>

      {/* 4. Mid-Center Open Pocket (under Daily Challenge card, beside Upcoming Deadlines): 3D Open Notebook + Set Square */}
      <svg
        viewBox="0 0 120 120"
        fill="none"
        className={`hidden lg:block absolute top-[58%] left-[18%] w-28 h-28 opacity-55 dark:opacity-42 drop-shadow-[0_14px_18px_rgba(14,165,233,0.22)] ${floatDrift}`}
      >
        <defs>
          <linearGradient id="dashSetSquare" x1="18" y1="16" x2="104" y2="104" gradientUnits="userSpaceOnUse">
            <stop stopColor="#38BDF8" stopOpacity="0.92" />
            <stop offset="1" stopColor="#0284C7" stopOpacity="0.84" />
          </linearGradient>
        </defs>
        <polygon points="24,104 24,22 106,104" fill="#0369A1" fillOpacity="0.45" />
        <polygon points="18,98 18,16 100,98" fill="url(#dashSetSquare)" stroke="#BAE6FD" strokeWidth="1.5" />
        <polygon points="34,82 34,48 68,82" fill="#F8FAFC" fillOpacity="0.82" />
        <polygon points="34,82 34,48 68,82" stroke="#0284C7" strokeOpacity="0.35" strokeWidth="1.2" />
        {[28, 38, 48, 58, 68, 78, 88].map((y) => (
          <line key={y} x1="18" y1={y} x2={y % 20 === 8 ? 26 : 23} y2={y} stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
        ))}
      </svg>

      {/* 5. Mid-Left Secondary Open Pocket: 3D Open Study Notebook */}
      <svg
        viewBox="0 0 120 100"
        fill="none"
        className={`hidden lg:block absolute top-[62%] left-[34%] w-28 h-24 opacity-58 dark:opacity-44 drop-shadow-[0_14px_18px_rgba(99,102,241,0.22)] ${floatGentle}`}
      >
        <path d="M12 68L58 84L108 66L62 50L12 68Z" fill="#4F46E5" />
        <path d="M16 62C28 52 44 50 58 60V78C44 68 28 70 16 74V62Z" fill="#FFFFFF" />
        <path d="M104 60C90 50 74 50 58 60V78C74 68 90 68 104 72V60Z" fill="#F1F5F9" />
        <path d="M24 62C34 57 44 57 52 62" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M24 68C34 63 44 63 52 68" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M66 62C76 57 86 57 96 61" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M66 68C76 63 86 63 96 67" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="58" y1="60" x2="58" y2="78" stroke="#6366F1" strokeOpacity="0.45" strokeWidth="1.5" />
      </svg>

      {/* 6. Lower-Right Gutter: 3D Isometric Geometric Cube */}
      <svg
        viewBox="0 0 110 110"
        fill="none"
        className={`hidden sm:block absolute bottom-2 right-1 w-24 h-24 opacity-60 dark:opacity-45 drop-shadow-[0_12px_18px_rgba(16,185,129,0.24)] ${floatSlow}`}
      >
        <polygon points="55,14 91,34 55,54 19,34" fill="#34D399" />
        <polygon points="19,34 55,54 55,94 19,74" fill="#059669" />
        <polygon points="91,34 55,54 55,94 91,74" fill="#10B981" />
        <path d="M55 14L91 34L55 54L19 34Z" stroke="#D1FAE5" strokeOpacity="0.6" strokeWidth="1.2" />
      </svg>
    </div>
  );
};
