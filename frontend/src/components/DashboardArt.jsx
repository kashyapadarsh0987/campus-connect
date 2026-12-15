const FONT = 'Inter, system-ui, sans-serif';

export function CampusScene() {
  return (
    <svg
      viewBox="0 0 520 380"
      className="w-full h-auto"
      role="img"
      aria-label="Students on a campus sharing notes and answers"
      fontFamily={FONT}
    >
      <defs>
        <linearGradient id="cs-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e0f2fe" />
          <stop offset="1" stopColor="#fff7ed" />
        </linearGradient>
        <clipPath id="cs-clip">
          <rect width="520" height="380" rx="28" />
        </clipPath>
        <filter id="cs-shadow" x="-20%" y="-30%" width="140%" height="180%">
          <feDropShadow dx="0" dy="6" stdDeviation="7" floodColor="#0f172a" floodOpacity="0.2" />
        </filter>
      </defs>

      <g clipPath="url(#cs-clip)">
        <rect width="520" height="380" fill="url(#cs-sky)" />

        {/* Sun */}
        <circle cx="430" cy="84" r="54" fill="#fde68a" opacity="0.55" />
        <circle cx="430" cy="84" r="34" fill="#fbbf24" />

        {/* Clouds */}
        <g fill="#ffffff" opacity="0.95">
          <ellipse cx="120" cy="170" rx="40" ry="13" />
          <ellipse cx="146" cy="162" rx="26" ry="11" />
          <ellipse cx="380" cy="168" rx="32" ry="11" />
        </g>

        {/* Hills and ground */}
        <path d="M0 262 Q80 216 170 246 T340 236 T520 252 V380 H0 Z" fill="#99f6e4" />
        <path d="M0 296 Q110 256 230 286 T520 280 V380 H0 Z" fill="#5eead4" />
        <rect y="318" width="520" height="62" fill="#2dd4bf" />

        {/* Left wing */}
        <rect x="114" y="228" width="78" height="10" rx="3" fill="#115e59" />
        <rect x="120" y="238" width="66" height="80" fill="#f8fafc" stroke="#cbd5e1" />
        <g fill="#7dd3fc">
          <rect x="132" y="252" width="14" height="18" rx="2" />
          <rect x="160" y="252" width="14" height="18" rx="2" />
          <rect x="132" y="282" width="14" height="18" rx="2" />
          <rect x="160" y="282" width="14" height="18" rx="2" />
        </g>

        {/* Right wing */}
        <rect x="328" y="228" width="78" height="10" rx="3" fill="#115e59" />
        <rect x="334" y="238" width="66" height="80" fill="#f8fafc" stroke="#cbd5e1" />
        <g fill="#7dd3fc">
          <rect x="346" y="252" width="14" height="18" rx="2" />
          <rect x="374" y="252" width="14" height="18" rx="2" />
          <rect x="346" y="282" width="14" height="18" rx="2" />
          <rect x="374" y="282" width="14" height="18" rx="2" />
        </g>

        {/* Main hall */}
        <rect x="185" y="196" width="150" height="122" fill="#ffffff" stroke="#cbd5e1" />
        <polygon points="170,198 260,142 350,198" fill="#0f766e" />
        <circle cx="260" cy="178" r="9" fill="#ccfbf1" />
        <g fill="#e2e8f0">
          <rect x="197" y="210" width="10" height="100" />
          <rect x="223" y="210" width="10" height="100" />
          <rect x="287" y="210" width="10" height="100" />
          <rect x="313" y="210" width="10" height="100" />
        </g>
        <path d="M240 318 V284 a20 20 0 0 1 40 0 V318 Z" fill="#134e4a" />
        <rect x="200" y="314" width="120" height="8" rx="2" fill="#e2e8f0" />

        {/* Flag */}
        <line x1="260" y1="142" x2="260" y2="116" stroke="#475569" strokeWidth="2" />
        <polygon points="260,116 286,124 260,132" fill="#f59e0b" />

        {/* Path */}
        <polygon points="246,322 274,322 304,380 216,380" fill="#fde68a" />

        {/* Trees */}
        <rect x="58" y="274" width="8" height="46" fill="#92400e" />
        <circle cx="62" cy="262" r="30" fill="#0f766e" />
        <circle cx="46" cy="280" r="20" fill="#0d9488" />
        <rect x="454" y="274" width="8" height="46" fill="#92400e" />
        <circle cx="458" cy="262" r="30" fill="#0f766e" />
        <circle cx="474" cy="280" r="20" fill="#0d9488" />

        {/* Student left */}
        <circle cx="172" cy="334" r="9" fill="#fdba74" />
        <rect x="161" y="344" width="22" height="28" rx="9" fill="#f43f5e" />
        <rect x="164" y="368" width="6" height="12" fill="#1e293b" />
        <rect x="174" y="368" width="6" height="12" fill="#1e293b" />
        <rect x="178" y="350" width="16" height="12" rx="2" fill="#fbbf24" />

        {/* Student right */}
        <circle cx="350" cy="334" r="9" fill="#fcd9b6" />
        <rect x="339" y="344" width="22" height="28" rx="9" fill="#0ea5e9" />
        <rect x="342" y="368" width="6" height="12" fill="#1e293b" />
        <rect x="352" y="368" width="6" height="12" fill="#1e293b" />
        <rect x="326" y="352" width="18" height="12" rx="2" fill="#e2e8f0" />
      </g>

      {/* Chip: Answered */}
      <g filter="url(#cs-shadow)">
        <rect x="20" y="104" width="126" height="38" rx="19" fill="#ffffff" />
      </g>
      <circle cx="42" cy="123" r="11" fill="#22c55e" />
      <path
        d="M36.5 123 l4 4 l7.5 -9"
        stroke="#ffffff"
        strokeWidth="2.6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x="60" y="128" fontSize="13" fontWeight="700" fill="#0f172a">
        Answered
      </text>

      {/* Chip: PDF Notes */}
      <g filter="url(#cs-shadow)">
        <rect x="372" y="170" width="130" height="38" rx="19" fill="#ffffff" />
      </g>
      <rect x="386" y="179" width="26" height="20" rx="5" fill="#fee2e2" />
      <text x="399" y="193" fontSize="10" fontWeight="700" fill="#b91c1c" textAnchor="middle">
        PDF
      </text>
      <text x="420" y="193" fontSize="13" fontWeight="700" fill="#0f172a">
        Notes
      </text>

      {/* Chip: New story */}
      <g filter="url(#cs-shadow)">
        <rect x="190" y="40" width="124" height="38" rx="19" fill="#ffffff" />
      </g>
      <path
        d="M212 50 l3 6.5 l7 .8 l-5.2 4.8 l1.5 7 l-6.3 -3.6 l-6.3 3.6 l1.5 -7 l-5.2 -4.8 l7 -.8 z"
        fill="#f59e0b"
      />
      <text x="232" y="64" fontSize="13" fontWeight="700" fill="#0f172a">
        New story
      </text>
    </svg>
  );
}

export function DashAsk() {
  return (
    <svg viewBox="0 0 120 90" className="w-full h-auto" aria-hidden="true">
      <rect x="10" y="12" width="64" height="38" rx="10" fill="#ffffff" />
      <path d="M26 50 l-6 12 l16 -12 z" fill="#ffffff" />
      <rect x="20" y="22" width="40" height="5" rx="2.5" fill="#99f6e4" />
      <rect x="20" y="32" width="28" height="5" rx="2.5" fill="#ccfbf1" />
      <rect x="52" y="44" width="58" height="32" rx="10" fill="#fbbf24" />
      <path d="M96 76 l6 10 l-16 -10 z" fill="#fbbf24" />
      <text x="81" y="68" textAnchor="middle" fontSize="20" fontWeight="700" fill="#ffffff" fontFamily={FONT}>
        ?
      </text>
    </svg>
  );
}

export function DashNotes() {
  return (
    <svg viewBox="0 0 120 90" className="w-full h-auto" aria-hidden="true">
      <g transform="rotate(-8 50 45)">
        <rect x="22" y="12" width="52" height="64" rx="8" fill="#fef3c7" />
      </g>
      <rect x="40" y="8" width="56" height="70" rx="8" fill="#ffffff" />
      <rect x="50" y="18" width="24" height="13" rx="4" fill="#fee2e2" />
      <text x="62" y="28" textAnchor="middle" fontSize="8" fontWeight="700" fill="#b91c1c" fontFamily={FONT}>
        PDF
      </text>
      <rect x="50" y="40" width="38" height="5" rx="2.5" fill="#fbbf24" />
      <rect x="50" y="50" width="30" height="5" rx="2.5" fill="#fde68a" />
      <rect x="50" y="60" width="34" height="5" rx="2.5" fill="#fde68a" />
      <circle cx="94" cy="70" r="14" fill="#f97316" />
      <path
        d="M94 63 v12 m-6 -6 l6 6 l6 -6"
        stroke="#ffffff"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DashStory() {
  return (
    <svg viewBox="0 0 120 90" className="w-full h-auto" aria-hidden="true">
      <path
        d="M44 28 v-6 a6 6 0 0 1 6 -6 h20 a6 6 0 0 1 6 6 v6"
        stroke="#ffffff"
        strokeWidth="6"
        fill="none"
      />
      <rect x="20" y="28" width="80" height="48" rx="10" fill="#ffffff" />
      <rect x="20" y="46" width="80" height="6" fill="#fda4af" />
      <rect x="54" y="42" width="12" height="14" rx="3" fill="#e11d48" />
      <path
        d="M102 10 l3 6.5 l7 .8 l-5.2 4.8 l1.5 7 l-6.3 -3.6 l-6.3 3.6 l1.5 -7 l-5.2 -4.8 l7 -.8 z"
        fill="#fde047"
      />
    </svg>
  );
}

export function DashExplore() {
  return (
    <svg viewBox="0 0 120 90" className="w-full h-auto" aria-hidden="true">
      <rect x="14" y="14" width="54" height="62" rx="8" fill="#ffffff" />
      <rect x="24" y="26" width="34" height="5" rx="2.5" fill="#7dd3fc" />
      <rect x="24" y="37" width="26" height="5" rx="2.5" fill="#bae6fd" />
      <rect x="24" y="48" width="32" height="5" rx="2.5" fill="#bae6fd" />
      <circle cx="80" cy="48" r="20" fill="#e0f2fe" stroke="#ffffff" strokeWidth="6" />
      <path d="M94 62 l14 14" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" />
    </svg>
  );
}

export function DashTip() {
  return (
    <svg viewBox="0 0 120 90" className="w-full h-auto" aria-hidden="true">
      <g stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.9">
        <line x1="60" y1="6" x2="60" y2="12" />
        <line x1="26" y1="22" x2="31" y2="27" />
        <line x1="94" y1="22" x2="89" y2="27" />
        <line x1="14" y1="48" x2="20" y2="48" />
        <line x1="106" y1="48" x2="100" y2="48" />
      </g>
      <circle cx="60" cy="44" r="22" fill="#ffffff" />
      <rect x="50" y="62" width="20" height="9" rx="3" fill="#ffffff" />
      <rect x="53" y="73" width="14" height="6" rx="3" fill="#ffffff" />
      <path d="M52 44 q8 -14 16 0" stroke="#f59e0b" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function DashTrophy() {
  return (
    <svg viewBox="0 0 120 90" className="w-full h-auto" aria-hidden="true">
      <path d="M40 14 h40 v22 a20 20 0 0 1 -40 0 z" fill="#fbbf24" />
      <path d="M40 20 h-12 a10 10 0 0 0 12 18" stroke="#fbbf24" strokeWidth="5" fill="none" />
      <path d="M80 20 h12 a10 10 0 0 1 -12 18" stroke="#fbbf24" strokeWidth="5" fill="none" />
      <rect x="54" y="56" width="12" height="10" fill="#f59e0b" />
      <rect x="44" y="66" width="32" height="8" rx="3" fill="#fbbf24" />
      <path
        d="M60 22 l3 6.5 l7 .8 l-5.2 4.8 l1.5 7 l-6.3 -3.6 l-6.3 3.6 l1.5 -7 l-5.2 -4.8 l7 -.8 z"
        fill="#ffffff"
        opacity="0.9"
      />
    </svg>
  );
}