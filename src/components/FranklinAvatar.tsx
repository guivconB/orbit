export type FranklinMood = 'idle' | 'focusing' | 'celebrating' | 'evening';

interface FranklinAvatarProps {
  mood: FranklinMood;
  size?: number;
}

/** Avatar animado do Franklin, o companheiro orbital do painel. */
export function FranklinAvatar({ mood, size = 44 }: FranklinAvatarProps) {
  const glowColor =
    mood === 'celebrating'
      ? 'rgba(52, 211, 153, 0.35)'
      : mood === 'focusing'
        ? 'rgba(129, 140, 248, 0.4)'
        : mood === 'evening'
          ? 'rgba(251, 191, 36, 0.28)'
          : 'rgba(56, 189, 248, 0.25)';

  return (
    <div
      className="relative shrink-0 flex items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]"
      style={{
        width: size,
        height: size,
        boxShadow: `0 0 22px -4px ${glowColor}`,
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48" width={size * 0.82} height={size * 0.82} className="overflow-visible">
        {/* Órbita sutil */}
        <ellipse
          cx="24"
          cy="25"
          rx="20"
          ry="7"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.18"
          strokeWidth="1.2"
          className="text-accent"
          transform="rotate(-14 24 25)"
        />
        {/* Antena */}
        <line x1="24" y1="6" x2="24" y2="11" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
        <circle
          cx="24"
          cy="5"
          r="2.4"
          className={mood === 'focusing' ? 'fill-indigo-400 animate-pulse' : mood === 'celebrating' ? 'fill-emerald-400' : 'fill-sky-400'}
        />
        {/* Cabeça / Visor */}
        <rect x="10" y="11" width="28" height="24" rx="9" fill="#0f172a" stroke="rgba(255,255,255,0.22)" strokeWidth="1.6" />
        <rect x="13.5" y="15" width="21" height="14" rx="5.5" fill="#1e293b" />

        {/* Olhos expressivos por humor */}
        {mood === 'celebrating' ? (
          <>
            <path d="M17.5 22 Q19.5 19 21.5 22" fill="none" stroke="#34d399" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M26.5 22 Q28.5 19 30.5 22" fill="none" stroke="#34d399" strokeWidth="2.2" strokeLinecap="round" />
          </>
        ) : mood === 'focusing' ? (
          <>
            <rect x="17" y="20.5" width="5" height="2.6" rx="1.3" fill="#818cf8" />
            <rect x="26" y="20.5" width="5" height="2.6" rx="1.3" fill="#818cf8" />
          </>
        ) : mood === 'evening' ? (
          <>
            <path d="M17.5 21.5 Q19.5 23.5 21.5 21.5" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
            <path d="M26.5 21.5 Q28.5 23.5 30.5 21.5" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="19.5" cy="21.5" r="2.2" fill="#38bdf8" />
            <circle cx="28.5" cy="21.5" r="2.2" fill="#38bdf8" />
          </>
        )}

        {/* Pequeno sorriso */}
        <path
          d={mood === 'celebrating' ? 'M20 26 Q24 29 28 26' : 'M21 26.2 Q24 27.6 27 26.2'}
          fill="none"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
