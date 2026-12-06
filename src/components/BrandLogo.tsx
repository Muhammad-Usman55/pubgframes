interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
  showTagline?: boolean;
}

/** Shared PUBGFrames precision FPS tachometer & high-frame-rate emblem + wordmark. */
export function BrandLogo({ variant = 'light', size = 'md', showTagline = false }: BrandLogoProps) {
  const iconSize = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8 sm:w-9 sm:h-9';
  const wordmarkColor = variant === 'dark' ? 'text-white' : 'text-[#0b0c0e]';
  const subtextColor = variant === 'dark' ? 'text-[#93c5fd]' : 'text-[#3d4350]';
  const borderStroke = variant === 'dark' ? '#2e3852' : '#1f2937';

  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5 shrink-0">
      <svg viewBox="0 0 64 64" className={`${iconSize} rounded-lg`} fill="none" aria-hidden="true">
        {/* Stealth Obsidian Badge */}
        <rect x="2" y="2" width="60" height="60" rx="16" fill="#0d1017" />
        <rect
          x="3"
          y="3"
          width="58"
          height="58"
          rx="15"
          stroke={borderStroke}
          strokeWidth="2"
        />

        {/* Subtle Dim Speedometer Track (135deg to 45deg clockwise) */}
        <path
          d="M 18.56 47.44 A 19 19 0 1 1 45.44 47.44"
          stroke="#232b3e"
          strokeWidth="5.5"
          strokeLinecap="round"
        />

        {/* Cobalt Blue Performance Sweep (135deg to ~295deg) */}
        <path
          d="M 18.56 47.44 A 19 19 0 0 1 39.2 16.4"
          stroke="#2563eb"
          strokeWidth="5.5"
          strokeLinecap="round"
        />

        {/* Emerald Peak Zone (120 FPS Redline: ~315deg to 45deg dial end) */}
        <path
          d="M 46.2 21.3 A 19 19 0 0 1 45.44 47.44"
          stroke="#34d399"
          strokeWidth="5.5"
          strokeLinecap="round"
        />

        {/* Precision Needle Locked on Peak FPS */}
        <line
          x1="32"
          y1="34"
          x2="43.5"
          y2="24.6"
          stroke="#ffffff"
          strokeWidth="3.8"
          strokeLinecap="round"
        />

        {/* Center Pivot Hub */}
        <circle cx="32" cy="34" r="5" fill="#ffffff" />
        <circle cx="32" cy="34" r="2.2" fill="#1f2de6" />

        {/* Subtle Bottom FPS Dot Indicators */}
        <circle cx="25.5" cy="50.5" r="1.6" fill="#60a5fa" />
        <circle cx="32" cy="50.5" r="1.6" fill="#93c5fd" />
        <circle cx="38.5" cy="50.5" r="1.6" fill="#34d399" />
      </svg>

      <span className="flex flex-col leading-none">
        <span className={`text-[18px] sm:text-xl font-semibold tracking-[-0.025em] ${wordmarkColor}`}>
          PUBG<span className={variant === 'dark' ? 'text-[#60a5fa]' : 'text-[#1f2de6]'}>Frames</span>
        </span>
        {showTagline && (
          <span className={`text-[10px] font-medium tracking-wide uppercase mt-0.5 ${subtextColor}`}>
            Mobile FPS Lab
          </span>
        )}
      </span>
    </span>
  );
}
