export function DoubtsArt() {
  return (
    <svg viewBox="0 0 400 300" className="w-full h-auto" role="img" aria-label="Students discussing a doubt">
      <rect x="10" y="10" width="380" height="280" rx="24" fill="#eef2ff" />

      <circle cx="56" cy="78" r="18" fill="#a5b4fc" />
      <rect x="84" y="52" width="236" height="64" rx="14" fill="#ffffff" stroke="#c7d2fe" />
      <rect x="100" y="68" width="170" height="8" rx="4" fill="#818cf8" />
      <rect x="100" y="86" width="130" height="8" rx="4" fill="#c7d2fe" />

      <rect x="84" y="126" width="92" height="24" rx="12" fill="#dcfce7" />
      <text x="130" y="142" fontSize="11" fontWeight="700" fill="#166534" textAnchor="middle">
        AI: DBMS
      </text>

      <circle cx="344" cy="190" r="18" fill="#6366f1" />
      <rect x="84" y="164" width="236" height="76" rx="14" fill="#4f46e5" />
      <rect x="100" y="182" width="190" height="8" rx="4" fill="#ffffff" opacity="0.9" />
      <rect x="100" y="200" width="150" height="8" rx="4" fill="#ffffff" opacity="0.7" />
      <rect x="100" y="218" width="100" height="8" rx="4" fill="#ffffff" opacity="0.5" />

      <rect x="262" y="248" width="86" height="28" rx="14" fill="#ffffff" stroke="#c7d2fe" />
      <path d="M282 264 l6 -8 l6 8 z" fill="#22c55e" />
      <text x="322" y="266" fontSize="12" fontWeight="700" fill="#0f172a" textAnchor="middle">
        24
      </text>
    </svg>
  );
}

export function NotesArt() {
  return (
    <svg viewBox="0 0 400 300" className="w-full h-auto" role="img" aria-label="Study notes and PDFs">
      <rect x="10" y="10" width="380" height="280" rx="24" fill="#eef2ff" />

      <g transform="rotate(-8 150 150)">
        <rect x="90" y="56" width="150" height="190" rx="14" fill="#c7d2fe" />
      </g>
      <g transform="rotate(6 250 150)">
        <rect x="170" y="50" width="150" height="190" rx="14" fill="#e0e7ff" />
      </g>

      <rect x="120" y="40" width="160" height="210" rx="14" fill="#ffffff" stroke="#c7d2fe" />
      <rect x="136" y="58" width="44" height="22" rx="6" fill="#fee2e2" />
      <text x="158" y="73" fontSize="11" fontWeight="700" fill="#b91c1c" textAnchor="middle">
        PDF
      </text>
      <rect x="136" y="96" width="120" height="8" rx="4" fill="#818cf8" />
      <rect x="136" y="114" width="100" height="8" rx="4" fill="#e2e8f0" />
      <rect x="136" y="130" width="110" height="8" rx="4" fill="#e2e8f0" />
      <rect x="136" y="146" width="80" height="8" rx="4" fill="#e2e8f0" />
      <rect x="136" y="162" width="104" height="8" rx="4" fill="#e2e8f0" />

      <circle cx="262" cy="220" r="26" fill="#4f46e5" />
      <path d="M262 208 v18 m-8 -8 l8 8 l8 -8" stroke="#ffffff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PlacementsArt() {
  return (
    <svg viewBox="0 0 400 300" className="w-full h-auto" role="img" aria-label="Placement experiences and opportunities">
      <rect x="10" y="10" width="380" height="280" rx="24" fill="#eef2ff" />

      <path d="M140 96 v-14 a10 10 0 0 1 10 -10 h60 a10 10 0 0 1 10 10 v14" stroke="#4f46e5" strokeWidth="8" fill="none" />
      <rect x="100" y="94" width="160" height="110" rx="16" fill="#4f46e5" />
      <rect x="100" y="140" width="160" height="10" fill="#6366f1" />
      <rect x="170" y="134" width="20" height="22" rx="4" fill="#c7d2fe" />

      <rect x="224" y="40" width="130" height="36" rx="18" fill="#ffffff" stroke="#c7d2fe" />
      <circle cx="246" cy="58" r="10" fill="#22c55e" />
      <path d="M241 58 l4 4 l7 -8" stroke="#ffffff" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text x="264" y="62" fontSize="12" fontWeight="700" fill="#0f172a">
        Selected
      </text>

      <rect x="60" y="226" width="280" height="44" rx="12" fill="#ffffff" stroke="#c7d2fe" />
      <circle cx="86" cy="248" r="10" fill="#a5b4fc" />
      <rect x="108" y="240" width="130" height="8" rx="4" fill="#818cf8" />
      <rect x="108" y="254" width="90" height="7" rx="3.5" fill="#e2e8f0" />
      <rect x="262" y="238" width="62" height="22" rx="11" fill="#dcfce7" />
      <text x="293" y="253" fontSize="11" fontWeight="700" fill="#166534" textAnchor="middle">
        Interview
      </text>
    </svg>
  );
}