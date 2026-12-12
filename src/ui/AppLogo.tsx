interface AppLogoProps {
  className?: string;
}

export function AppLogo({ className = "h-7 w-7" }: AppLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      className={`shrink-0 ${className}`}
      role="img"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="owc-bg" x1="32" y1="3" x2="32" y2="61" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#23252b" />
          <stop offset="100%" stopColor="#181a1f" />
        </linearGradient>
        <linearGradient id="owc-white" x1="16" y1="21" x2="25" y2="43" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f0f2f6" />
          <stop offset="100%" stopColor="#d2d5dd" />
        </linearGradient>
        <linearGradient id="owc-cobalt" x1="28" y1="19" x2="49" y2="45" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5b90f8" />
          <stop offset="100%" stopColor="#3574f0" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="58" height="58" rx="14" fill="url(#owc-bg)" stroke="#3b3e47" strokeWidth="1" />
      <path
        d="M23 23.5L14.5 32l8.5 8.5"
        fill="none"
        stroke="url(#owc-white)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M34.5 20L29 44M41 23.5l8.5 8.5-8.5 8.5"
        fill="none"
        stroke="url(#owc-cobalt)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
