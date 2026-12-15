export function LostFoundArt() {
  return (
    <svg
      viewBox="0 0 480 400"
      className="w-full h-auto"
      role="img"
      aria-label="Lost and found items on campus"
      fontFamily="Inter, system-ui, sans-serif"
    >
      <defs>
        <filter id="lf-shadow" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#4f46e5" floodOpacity="0.2" />
        </filter>
      </defs>

      <circle cx="240" cy="200" r="170" fill="#eef2ff" />
      <circle cx="418" cy="72" r="36" fill="#e0e7ff" />
      <circle cx="58" cy="344" r="26" fill="#e0e7ff" />

      {/* Backpack */}
      <g filter="url(#lf-shadow)">
        <rect x="110" y="118" width="160" height="196" rx="48" fill="#4f46e5" />
      </g>
      <path d="M162 122 v-14 a28 28 0 0 1 56 0 v14" stroke="#312e81" strokeWidth="9" fill="none" strokeLinecap="round" />
      <rect x="140" y="152" width="100" height="12" rx="6" fill="#818cf8" />
      <rect x="138" y="208" width="104" height="72" rx="22" fill="#6366f1" />
      <rect x="160" y="232" width="60" height="9" rx="4.5" fill="#c7d2fe" />
      <rect x="160" y="248" width="40" height="9" rx="4.5" fill="#a5b4fc" />

      {/* Earbuds case */}
      <g filter="url(#lf-shadow)">
        <rect x="292" y="238" width="92" height="76" rx="26" fill="#ffffff" />
      </g>
      <line x1="292" y1="272" x2="384" y2="272" stroke="#e2e8f0" strokeWidth="3" />
      <circle cx="338" cy="294" r="6" fill="#f59e0b" />

      {/* Key */}
      <circle cx="330" cy="176" r="20" fill="none" stroke="#f59e0b" strokeWidth="9" />
      <rect x="348" y="171" width="56" height="9" rx="4.5" fill="#f59e0b" />
      <rect x="384" y="180" width="8" height="16" rx="3" fill="#f59e0b" />
      <rect x="368" y="180" width="8" height="12" rx="3" fill="#f59e0b" />

      {/* Magnifying glass */}
      <circle cx="226" cy="234" r="46" fill="#ffffff" fillOpacity="0.35" stroke="#0f172a" strokeWidth="11" />
      <line x1="260" y1="270" x2="304" y2="326" stroke="#0f172a" strokeWidth="14" strokeLinecap="round" />
      <path d="M200 216 a34 34 0 0 1 28 -14" stroke="#ffffff" strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.9" />

      {/* LOST chip */}
      <g filter="url(#lf-shadow)">
        <rect x="26" y="70" width="104" height="38" rx="19" fill="#ffffff" />
      </g>
      <circle cx="48" cy="89" r="10" fill="#ef4444" />
      <text x="48" y="94" fontSize="14" fontWeight="800" fill="#ffffff" textAnchor="middle">
        ?
      </text>
      <text x="66" y="94" fontSize="13" fontWeight="700" fill="#0f172a">
        LOST
      </text>

      {/* FOUND chip */}
      <g filter="url(#lf-shadow)">
        <rect x="330" y="326" width="124" height="38" rx="19" fill="#ffffff" />
      </g>
      <circle cx="352" cy="345" r="10" fill="#22c55e" />
      <path
        d="M347 345 l4 4 l7 -8"
        stroke="#ffffff"
        strokeWidth="2.6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x="370" y="350" fontSize="13" fontWeight="700" fill="#0f172a">
        FOUND
      </text>
    </svg>
  );
}