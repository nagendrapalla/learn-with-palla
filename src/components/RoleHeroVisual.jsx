// Compact hero motion for a role landing page. Built as SVG so it stays crisp and themeable.

const PALETTE = {
  analyst: ["#F8A108", "#FFC85C"],
  "software-engineer": ["#2F7CF6", "#60A5FA"],
  "software-architect": ["#F26B3A", "#F8A108"],
  "data-scientist": ["#7C3AED", "#A78BFA"],
  "data-engineer": ["#0D9488", "#2DD4BF"],
};

function AnalystHero({ g }) {
  return (
    <g>
      <rect x="18" y="18" width="284" height="164" rx="22" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.14)" />
      <rect x="34" y="34" width="78" height="36" rx="12" fill="rgba(255,255,255,0.08)" />
      <rect x="122" y="34" width="78" height="36" rx="12" fill="rgba(255,255,255,0.08)" />
      <rect x="210" y="34" width="76" height="36" rx="12" fill={`url(#${g})`} opacity="0.92" />
      <text className="role-hero-kpi" x="46" y="57" fill="#FFFFFF">KPI</text>
      <text className="role-hero-kpi" x="134" y="57" fill="#FFFFFF">SQL</text>
      <text className="role-hero-kpi is-accent" x="224" y="57" fill="#011229">+24%</text>

      {[
        [48, 48, "0s"],
        [78, 72, "0.12s"],
        [108, 40, "0.24s"],
        [138, 86, "0.36s"],
        [168, 58, "0.48s"],
        [198, 96, "0.6s"],
      ].map(([x, h, d], i) => (
        <rect
          key={x}
          className="role-hero-bar"
          style={{ "--d": d }}
          x={x}
          y={168 - h}
          width="18"
          height={h}
          rx="5"
          fill={i % 2 ? `url(#${g})` : "rgba(255,255,255,0.22)"}
        />
      ))}

      <path
        className="role-hero-trend"
        d="M236 148 C250 148 254 118 266 112 S286 98 294 88"
        fill="none"
        stroke={`url(#${g})`}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle className="role-hero-dot" cx="294" cy="88" r="6" fill="#FFFFFF" />
      <circle className="role-hero-ring" cx="294" cy="88" r="12" fill="none" stroke={`url(#${g})`} strokeWidth="2" />

      <g className="role-hero-scan">
        <rect x="236" y="78" width="58" height="78" rx="12" fill="rgba(248,161,8,0.12)" stroke="rgba(248,161,8,0.35)" />
      </g>
    </g>
  );
}

function EngineerHero({ g }) {
  return (
    <g>
      <rect x="28" y="28" width="264" height="144" rx="20" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.14)" />
      <rect x="28" y="28" width="264" height="34" rx="20" fill="rgba(255,255,255,0.08)" />
      <circle cx="48" cy="45" r="5" fill="#F87171" />
      <circle cx="66" cy="45" r="5" fill="#FBBF24" />
      <circle cx="84" cy="45" r="5" fill="#34D399" />
      <rect className="role-hero-bar" style={{ "--d": "0s" }} x="48" y="84" width="96" height="10" rx="5" fill={`url(#${g})`} />
      <rect className="role-hero-bar" style={{ "--d": "0.15s" }} x="48" y="108" width="156" height="10" rx="5" fill="rgba(255,255,255,0.2)" />
      <rect className="role-hero-bar" style={{ "--d": "0.3s" }} x="48" y="132" width="120" height="10" rx="5" fill="rgba(255,255,255,0.14)" />
      <circle className="role-hero-dot" cx="248" cy="118" r="22" fill={`url(#${g})`} />
      <path d="M240 118 h16 M248 110 v16" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

function ArchitectHero({ g }) {
  return (
    <g>
      <rect x="116" y="28" width="88" height="34" rx="12" fill={`url(#${g})`} />
      <path d="M160 62 V88" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
      <path d="M88 88 H232" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
      {[72, 136, 200].map((x, i) => (
        <g key={x} className="role-hero-float" style={{ animationDelay: `${-i * 0.5}s` }}>
          <rect x={x} y="98" width="72" height="48" rx="14" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.2)" />
          <rect x={x + 12} y="116" width={i === 1 ? 42 : 32} height="8" rx="4" fill={i === 1 ? `url(#${g})` : "rgba(255,255,255,0.25)"} />
        </g>
      ))}
    </g>
  );
}

function ScientistHero({ g }) {
  return (
    <g>
      <circle cx="160" cy="100" r="46" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="14" />
      <circle className="role-hero-orbit" cx="160" cy="100" r="46" fill="none" stroke={`url(#${g})`} strokeWidth="8" strokeDasharray="70 220" strokeLinecap="round" />
      <circle className="role-hero-dot" cx="160" cy="100" r="24" fill={`url(#${g})`} />
      <circle cx="160" cy="100" r="10" fill="#FFFFFF" />
      {[[70, 60], [250, 60], [70, 140], [250, 140]].map(([x, y], i) => (
        <circle key={`${x}-${y}`} className="role-hero-float" style={{ animationDelay: `${i * 0.2}s` }} cx={x} cy={y} r="8" fill={i % 2 ? `url(#${g})` : "#FFFFFF"} />
      ))}
    </g>
  );
}

function DataEngineerHero({ g }) {
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <g key={i} className="role-hero-float" style={{ animationDelay: `${-i * 0.55}s` }}>
          <ellipse cx="100" cy={52 + i * 42} rx="42" ry="13" fill={i === 0 ? `url(#${g})` : "rgba(255,255,255,0.14)"} />
          <path
            d={`M58 ${52 + i * 42} v22 c0 7 18 13 42 13 s42 -6 42 -13 v-22`}
            fill={i === 0 ? `url(#${g})` : "rgba(255,255,255,0.1)"}
            opacity={i === 0 ? 0.55 : 0.85}
          />
        </g>
      ))}
      <path className="role-hero-flow" d="M154 66 H210 C228 66 228 126 246 126 H286" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="3" strokeDasharray="6 7" />
      <path className="role-hero-flow" style={{ animationDelay: "-1s" }} d="M154 108 H210 C228 108 228 148 246 148 H286" fill="none" stroke={`url(#${g})`} strokeWidth="3.5" strokeDasharray="6 7" />
      <rect x="278" y="112" width="42" height="42" rx="12" fill={`url(#${g})`} />
      <path d="M291 133 h16 M299 125 v16" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

const SCENES = {
  analyst: AnalystHero,
  "software-engineer": EngineerHero,
  "software-architect": ArchitectHero,
  "data-scientist": ScientistHero,
  "data-engineer": DataEngineerHero,
};

export function RoleHeroVisual({ roleId = "analyst" }) {
  const [from, to] = PALETTE[roleId] || PALETTE.analyst;
  const g = `role-hero-g-${roleId}`;
  const Scene = SCENES[roleId] || AnalystHero;
  return (
    <div className="role-hero-visual" data-role={roleId} aria-hidden="true">
      <svg className="role-hero-svg" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid meet" fill="none">
        <defs>
          <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={from} />
            <stop offset="1" stopColor={to} />
          </linearGradient>
        </defs>
        <Scene g={g} />
      </svg>
    </div>
  );
}
