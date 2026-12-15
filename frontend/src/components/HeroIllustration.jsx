export default function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 480 400"
      className="w-full h-auto"
      role="img"
      aria-label="Students asking and answering doubts on Campus Connect"
      fontFamily="Inter, system-ui, sans-serif"
    >
      <defs>
        <filter id="cc-shadow" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#4f46e5" floodOpacity="0.18" />
        </filter>
      </defs>

      {/* Background shapes */}
      <circle cx="240" cy="200" r="170" fill="#eef2ff" />
      <circle cx="410" cy="70" r="38" fill="#e0e7ff" />
      <circle cx="60" cy="350" r="26" fill="#e0e7ff" />

      {/* Main window */}
      <g filter="url(#cc-shadow)">
        <rect x="60" y="70" width="330" height="230" rx="18" fill="#ffffff" />
      </g>
      <rect x="60" y="70" width="330" height="40" rx="18" fill="#4f46e5" />
      <rect x="60" y="92" width="330" height="18" fill="#4f46e5" />
      <circle cx="82" cy="90" r="5" fill="#c7d2fe" />
      <circle cx="98" cy="90" r="5" fill="#a5b4fc" />
      <circle cx="114" cy="90" r="5" fill="#818cf8" />
      <text x="136" y="94" fontSize="12" fontWeight="600" fill="#ffffff">
        Campus Connect
      </text>

      {/* Question bubble */}
      <rect x="82" y="128" width="200" height="52" rx="12" fill="#eef2ff" />
      <rect x="96" y="142" width="150" height="8" rx="4" fill="#a5b4fc" />
      <rect x="96" y="158" width="110" height="8" rx="4" fill="#c7d2fe" />

      {/* AI subject tag */}
      <rect x="82" y="190" width="62" height="22" rx="11" fill="#dcfce7" />
      <text x="113" y="205" fontSize="11" fontWeight="700" fill="#166534" textAnchor="middle">
        DBMS
      </text>

      {/* Answer bubble */}
      <rect x="146" y="222" width="170" height="62" rx="12" fill="#4f46e5" />
      <rect x="162" y="238" width="130" height="8" rx="4" fill="#ffffff" opacity="0.9" />
      <rect x="162" y="254" width="140" height="8" rx="4" fill="#ffffff" opacity="0.7" />
      <rect x="162" y="270" width="90" height="8" rx="4" fill="#ffffff" opacity="0.5" />

      {/* Notes (PDF) card */}
      <g filter="url(#cc-shadow)">
        <rect x="340" y="262" width="110" height="96" rx="14" fill="#ffffff" />
      </g>
      <rect x="354" y="276" width="36" height="20" rx="5" fill="#fee2e2" />
      <text x="372" y="290" fontSize="10" fontWeight="700" fill="#b91c1c" textAnchor="middle">
        PDF
      </text>
      <rect x="354" y="308" width="80" height="7" rx="3.5" fill="#e2e8f0" />
      <rect x="354" y="322" width="60" height="7" rx="3.5" fill="#e2e8f0" />
      <rect x="354" y="336" width="70" height="7" rx="3.5" fill="#e2e8f0" />

      {/* Answered badge */}
      <g filter="url(#cc-shadow)">
        <rect x="300" y="36" width="124" height="36" rx="18" fill="#ffffff" />
      </g>
      <circle cx="322" cy="54" r="10" fill="#22c55e" />
      <path
        d="M317 54 l4 4 l7 -8"
        stroke="#ffffff"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x="340" y="58" fontSize="12" fontWeight="600" fill="#0f172a">
        Answered
      </text>

      {/* AI chip */}
      <g filter="url(#cc-shadow)">
        <rect x="28" y="304" width="104" height="34" rx="17" fill="#ffffff" />
      </g>
      <circle cx="48" cy="321" r="8" fill="#6366f1" />
      <text x="63" y="325" fontSize="11" fontWeight="600" fill="#0f172a">
        AI subject
      </text>
    </svg>
  );
}