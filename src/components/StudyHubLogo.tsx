import React, { useId } from 'react';

interface Props {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<Props['size']>, string> = {
  xs: 'w-7 h-7',
  sm: 'w-9 h-9',
  md: 'w-10 h-10',
  lg: 'w-12 h-12',
  xl: 'w-16 h-16',
};

/**
 * Custom sculpted geometric-display "SH" brand monogram logo for STUDY HUB.
 * Uses scoped SVG gradient IDs via React useId() so multiple instances never collide.
 */
export const StudyHubLogo: React.FC<Props> = ({ size = 'sm', className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `sh_bg_${uid}`;
  const auraId = `sh_aura_${uid}`;
  const rimId = `sh_rim_${uid}`;
  const letterId = `sh_letter_${uid}`;
  const accentId = `sh_accent_${uid}`;
  const sparkId = `sh_spark_${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      fill="none"
      role="img"
      aria-label="STUDY HUB SH Logo"
      data-testid="studyhub-sh-logo"
      className={`${SIZE_CLASSES[size]} shrink-0 drop-shadow-sm select-none ${className}`}
    >
      <defs>
        <linearGradient id={bgId} x1="28" y1="20" x2="484" y2="496" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="38%" stopColor="#312E81" />
          <stop offset="72%" stopColor="#5B21B6" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <radialGradient
          id={auraId}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(154 116) rotate(42) scale(360 320)"
        >
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#8B5CF6" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={rimId} x1="48" y1="36" x2="464" y2="476" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.78" />
          <stop offset="50%" stopColor="#C4B5FD" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.65" />
        </linearGradient>
        <linearGradient id={letterId} x1="120" y1="136" x2="396" y2="376" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="68%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#BAE6FD" />
        </linearGradient>
        <linearGradient id={accentId} x1="230" y1="210" x2="412" y2="296" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="55%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#F472B6" />
        </linearGradient>
        <linearGradient id={sparkId} x1="382" y1="92" x2="432" y2="144" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>

      <rect width="512" height="512" rx="124" fill={`url(#${bgId})`} />
      <rect width="512" height="512" rx="124" fill={`url(#${auraId})`} />
      <rect x="14" y="14" width="484" height="484" rx="112" stroke={`url(#${rimId})`} strokeWidth="6" />
      <path d="M124 14H330L14 330V124C14 63.2487 63.2487 14 124 14Z" fill="#FFFFFF" opacity="0.07" />

      {/* Custom Sculpted "S" */}
      <path
        d="M234 176L212 204C199 191 183 184 166 184C146 184 134 193 134 206C134 219 144 226 174 234C219 246 244 265 244 303C244 345 209 372 158 372C125 372 98 359 80 338L104 308C119 324 138 334 160 334C184 334 198 323 198 308C198 293 186 285 155 277C113 266 88 247 88 210C88 171 121 144 168 144C197 144 220 155 234 176Z"
        fill={`url(#${letterId})`}
      />
      <path
        d="M112 208C112 184 135 166 168 166C184 166 198 171 209 179"
        stroke="#38BDF8"
        strokeWidth="7"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* Custom Architectural "H" */}
      <path d="M266 166L286 146H314V368H266V166Z" fill={`url(#${letterId})`} />
      <path d="M372 146H420V348L400 368H372V146Z" fill={`url(#${letterId})`} />
      <path d="M302 248L384 222V268L302 294V248Z" fill={`url(#${accentId})`} />
      <path d="M308 253L378 231" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.72" />

      {/* Minimal Open-Book Crest Line */}
      <path
        d="M138 412C176 398 218 400 256 418C294 400 336 398 374 412"
        stroke={`url(#${accentId})`}
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="256" cy="418" r="7" fill="#FFFFFF" />

      {/* Four-Point Sparkle */}
      <path
        d="M408 88L415.5 109.5L437 117L415.5 124.5L408 146L400.5 124.5L379 117L400.5 109.5L408 88Z"
        fill={`url(#${sparkId})`}
      />
    </svg>
  );
};
