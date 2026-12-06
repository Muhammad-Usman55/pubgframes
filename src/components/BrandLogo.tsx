interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
  showTagline?: boolean;
}

/** Shared PUBGFrames geometric FPS telemetry & crosshair frame brand mark + wordmark. */
export function BrandLogo({ variant = 'light', size = 'md', showTagline = false }: BrandLogoProps) {
  const iconSize = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const wordmarkColor = variant === 'dark' ? 'text-white' : 'text-[#0b0c0e]';
  const subtextColor = variant === 'dark' ? 'text-[#93c5fd]' : 'text-[#3d4350]';

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      <svg viewBox="0 0 40 40" className={iconSize} fill="none" aria-hidden="true">
        <rect x="2" y="2" width="36" height="36" rx="10" fill="#1f2de6" />
        <path
          d="M2 12C2 6.477 6.477 2 12 2h16c5.523 0 10 4.477 10 10v5C29 13 11 13 2 17v-5Z"
          fill="#ffffff"
          fillOpacity="0.1"
        />
        <rect
          x="2.75"
          y="2.75"
          width="34.5"
          height="34.5"
          rx="9.25"
          stroke="#ffffff"
          strokeOpacity="0.2"
          strokeWidth="1.5"
        />
        {/* Viewfinder / Mobile Screen Framing Brackets */}
        <path
          d="M9 14.5V10.5A1.5 1.5 0 0 1 10.5 9h4M25.5 9h4A1.5 1.5 0 0 1 31 10.5v4M9 25.5v4A1.5 1.5 0 0 0 10.5 31h4M25.5 31h4A1.5 1.5 0 0 0 31 29.5v-4"
          stroke="#ffffff"
          strokeOpacity="0.92"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Ascending FPS Frame-Rate Telemetry Bars (30 -> 60 -> 120 FPS Peak) */}
        <rect x="12.5" y="21.5" width="3.6" height="5.5" rx="1.5" fill="#ffffff" fillOpacity="0.68" />
        <rect x="18.2" y="17.5" width="3.6" height="9.5" rx="1.5" fill="#ffffff" fillOpacity="0.92" />
        <rect x="23.9" y="13" width="3.6" height="14" rx="1.5" fill="#34d399" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={`text-xl font-semibold tracking-[-0.025em] ${wordmarkColor}`}>
          PUBG<span className={variant === 'dark' ? 'text-[#93c5fd]' : 'text-[#1f2de6]'}>Frames</span>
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
