interface AppLogoProps {
  className?: string;
}

export function AppLogo({ className = "h-7 w-7" }: AppLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      className={`shrink-0 ${className}`}
      role="img"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="owc-bg" x1="64" y1="6" x2="64" y2="122" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#23252b" />
          <stop offset="100%" stopColor="#181a1f" />
        </linearGradient>
        <linearGradient id="owc-white" x1="32" y1="42" x2="50" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f0f2f6" />
          <stop offset="100%" stopColor="#d2d5dd" />
        </linearGradient>
        <linearGradient id="owc-cobalt" x1="56" y1="38" x2="98" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5b90f8" />
          <stop offset="100%" stopColor="#3574f0" />
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="116" height="116" rx="28" fill="url(#owc-bg)" stroke="#3b3e47" strokeWidth="2" />
      <path d="M46 47L29 64l17 17" fill="none" stroke="url(#owc-white)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M69 40L58 88M82 47l17 17-17 17" fill="none" stroke="url(#owc-cobalt)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
