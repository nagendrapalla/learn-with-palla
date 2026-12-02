// Role illustrations: clean scenes with light motion. Transparent — no plate.

const W = 400;
const H = 260;

const PALETTE = {
  analyst: ["#F8A108", "#FFC85C"],
  "software-engineer": ["#2F7CF6", "#60A5FA"],
  "software-architect": ["#F26B3A", "#F8A108"],
  "data-scientist": ["#7C3AED", "#A78BFA"],
  "data-engineer": ["#0D9488", "#2DD4BF"],
};

const ink = "#011229";
const soft = "rgba(1, 18, 41, 0.08)";
const mid = "rgba(1, 18, 41, 0.16)";

function AnalystScene({ g }) {
  return (
    <g className="role-art-scene">
      <ellipse cx="200" cy="210" rx="150" ry="18" fill={soft} />
      <path
        className="role-art-line"
        d="M56 176 C92 176 104 118 148 118 S196 74 236 74 S284 132 344 98"
        fill="none"
        stroke={`url(#${g})`}
        strokeWidth="5"
        strokeLinecap="round"
      />
      {[
        [56, 176],
        [148, 118],
        [236, 74],
        [344, 98],
      ].map(([x, y], i) => (
        <circle
          key={x}
          className="role-art-pulse"
          style={{ animationDelay: `${i * 0.18}s` }}
          cx={x}
          cy={y}
          r={i === 2 ? 10 : 7}
          fill={i === 2 ? `url(#${g})` : "#FFFFFF"}
          stroke={ink}
          strokeWidth="2"
        />
      ))}
      {[
        [88, 42, "0s"],
        [124, 64, "0.12s"],
        [160, 50, "0.24s"],
        [196, 78, "0.36s"],
        [232, 36, "0.48s"],
      ].map(([x, h, d], i) => (
        <rect
          key={x}
          className="role-art-bar"
          style={{ "--d": d }}
          x={x}
          y={210 - h}
          width="22"
          height={h}
          rx="6"
          fill={i % 2 ? `url(#${g})` : soft}
          opacity={i % 2 ? 0.55 : 1}
        />
      ))}
    </g>
  );
}

function EngineerScene({ g }) {
  return (
    <g className="role-art-scene">
      <ellipse cx="200" cy="220" rx="140" ry="16" fill={soft} />
      <rect x="78" y="42" width="244" height="156" rx="20" fill="#FFFFFF" stroke={mid} strokeWidth="2" />
      <rect x="78" y="42" width="244" height="38" rx="20" fill={soft} />
      <rect x="78" y="64" width="244" height="16" fill={soft} />
      <circle cx="102" cy="61" r="5" fill="#F87171" />
      <circle cx="120" cy="61" r="5" fill="#FBBF24" />
      <circle cx="138" cy="61" r="5" fill="#34D399" />
      <rect className="role-art-float" x="102" y="104" width="72" height="10" rx="5" fill={`url(#${g})`} />
      <rect className="role-art-float" style={{ animationDelay: "-0.6s" }} x="102" y="126" width="128" height="10" rx="5" fill={soft} />
      <rect className="role-art-float" style={{ animationDelay: "-1.2s" }} x="102" y="148" width="96" height="10" rx="5" fill={mid} />
      <circle className="role-art-pulse" cx="286" cy="138" r="28" fill={`url(#${g})`} />
      <path d="M276 138 h20 M286 128 v20" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  );
}

function ArchitectScene({ g }) {
  return (
    <g className="role-art-scene">
      <ellipse cx="200" cy="222" rx="148" ry="16" fill={soft} />
      <rect x="156" y="48" width="88" height="40" rx="12" fill={`url(#${g})`} />
      <rect x="168" y="62" width="64" height="8" rx="4" fill="#FFFFFF" opacity="0.85" />
      <path d="M200 88 V118" stroke={mid} strokeWidth="2.5" />
      <path d="M118 118 H282" stroke={mid} strokeWidth="2.5" />
      <path d="M118 118 V148 M200 118 V148 M282 118 V148" stroke={mid} strokeWidth="2.5" />
      {[
        [74, 148],
        [156, 148],
        [238, 148],
      ].map(([x, y], i) => (
        <g key={x} className="role-art-float" style={{ animationDelay: `${-i * 0.55}s` }}>
          <rect x={x} y={y} width="88" height="48" rx="14" fill="#FFFFFF" stroke={mid} strokeWidth="2" />
          <rect x={x + 14} y={y + 18} width={i === 1 ? 52 : 40} height="8" rx="4" fill={i === 1 ? `url(#${g})` : soft} />
        </g>
      ))}
    </g>
  );
}

function ScientistScene({ g }) {
  return (
    <g className="role-art-scene">
      <ellipse cx="200" cy="220" rx="140" ry="16" fill={soft} />
      <circle cx="200" cy="120" r="54" fill="none" stroke={soft} strokeWidth="16" />
      <circle cx="200" cy="120" r="54" fill="none" stroke={`url(#${g})`} strokeWidth="10" strokeDasharray="92 248" strokeLinecap="round" className="role-art-orbit" />
      <circle className="role-art-pulse" cx="200" cy="120" r="34" fill={`url(#${g})`} />
      <circle cx="200" cy="120" r="14" fill="#FFFFFF" />
      {[
        [92, 78],
        [308, 78],
        [92, 162],
        [308, 162],
      ].map(([x, y], i) => (
        <circle
          key={`${x}-${y}`}
          className="role-art-node"
          style={{ animationDelay: `${i * 0.25}s` }}
          cx={x}
          cy={y}
          r="9"
          fill={i % 2 ? `url(#${g})` : "#FFFFFF"}
          stroke={ink}
          strokeWidth="2"
        />
      ))}
      <path d="M110 86 L168 108" stroke={mid} strokeWidth="2" />
      <path d="M290 86 L232 108" stroke={mid} strokeWidth="2" />
      <path d="M110 154 L168 132" stroke={mid} strokeWidth="2" />
      <path d="M290 154 L232 132" stroke={mid} strokeWidth="2" />
    </g>
  );
}

function EngineerDataScene({ g }) {
  return (
    <g className="role-art-scene">
      <ellipse cx="200" cy="222" rx="148" ry="16" fill={soft} />
      {[0, 1, 2].map((i) => {
        const y = 58 + i * 52;
        return (
          <g key={i} className="role-art-float" style={{ animationDelay: `${-i * 0.65}s` }}>
            <ellipse cx="120" cy={y} rx="52" ry="16" fill={i === 0 ? `url(#${g})` : soft} opacity={i === 0 ? 0.95 : 1} />
            <path
              d={`M68 ${y} v26 c0 9 23 16 52 16 s52 -7 52 -16 v-26`}
              fill={i === 0 ? `url(#${g})` : soft}
              opacity={i === 0 ? 0.55 : 0.9}
            />
          </g>
        );
      })}
      <path
        className="role-art-flow"
        d="M184 74 H236 C258 74 258 136 280 136 H318"
        fill="none"
        stroke={mid}
        strokeWidth="3"
        strokeDasharray="6 8"
      />
      <path
        className="role-art-flow"
        style={{ animationDelay: "-1s" }}
        d="M184 126 H236 C258 126 258 162 280 162 H318"
        fill="none"
        stroke={`url(#${g})`}
        strokeWidth="3.5"
        strokeDasharray="6 8"
      />
      <rect x="308" y="112" width="56" height="56" rx="16" fill={`url(#${g})`} />
      <path d="M326 140 h20 M336 130 v20" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  );
}

const SCENES = {
  analyst: AnalystScene,
  "software-engineer": EngineerScene,
  "software-architect": ArchitectScene,
  "data-scientist": ScientistScene,
  "data-engineer": EngineerDataScene,
};

export function RoleArt({ roleId, label }) {
  const [from, to] = PALETTE[roleId] || ["#F8A108", "#FFC85C"];
  const g = `role-g-${roleId}`;
  const Scene = SCENES[roleId] || AnalystScene;
  return (
    <div className="role-art" aria-hidden="true">
      <svg className="role-art-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" fill="none">
        <defs>
          <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={from} />
            <stop offset="1" stopColor={to} />
          </linearGradient>
        </defs>
        <Scene g={g} />
      </svg>
      {label ? <span className="role-art-label">{label}</span> : null}
    </div>
  );
}
