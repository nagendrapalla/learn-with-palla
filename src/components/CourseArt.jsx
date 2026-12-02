// The picture for each course: a dark panel with two coloured glows and one drawn scene that says what the
// course is about. Everything is plain SVG drawn here, so the pictures are crisp at any size, take no network
// requests, and follow the site's colours. Each course has its own colours and scene. A course that has no scene
// of its own gets the pattern for its topic.

const W = 320;
const H = 200;

// [from, to] glow colours for each course.
const COLOURS = {
  "software-architecture": ["#F8A108", "#F26B3A"],
  python: ["#2F7CF6", "#22D3EE"],
  java: ["#EF4444", "#F59E0B"],
  javascript: ["#FACC15", "#F97316"],
  "prompt-engineering": ["#8B5CF6", "#EC4899"],
  "generative-ai-fundamentals": ["#6366F1", "#A855F7"],
  "large-language-models": ["#3B82F6", "#8B5CF6"],
  "context-engineering": ["#06B6D4", "#3B82F6"],
  "memory-engineering": ["#14B8A6", "#6366F1"],
  "rag-knowledge-engineering": ["#10B981", "#06B6D4"],
  "tool-engineering-mcp": ["#F97316", "#EC4899"],
  "llm-application-engineering": ["#0EA5E9", "#6366F1"],
  "multimodal-ai": ["#EC4899", "#F59E0B"],
  "ai-agents": ["#22C55E", "#06B6D4"],
  "harness-engineering": ["#64748B", "#0EA5E9"],
  "ai-workflow-orchestration": ["#A855F7", "#06B6D4"],
  "evaluation-engineering": ["#84CC16", "#10B981"],
  "ai-security-governance": ["#EF4444", "#6366F1"],
  "llmops-observability": ["#06B6D4", "#22C55E"],
  "model-selection-cost": ["#F59E0B", "#10B981"],
  "architecting-ai-systems": ["#F8A108", "#8B5CF6"],
  "ai-for-backend-engineers": ["#3B82F6", "#14B8A6"],
  "ai-for-data-analysts": ["#F59E0B", "#3B82F6"],
  "ai-for-data-engineers": ["#14B8A6", "#F59E0B"],
  "ai-for-data-scientists": ["#8B5CF6", "#22D3EE"],
  "sql-for-data-analysts": ["#0EA5E9", "#14B8A6"],
  "analytics-foundations": ["#F8A108", "#F59E0B"],
  "data-analysis-with-pandas": ["#3B82F6", "#22D3EE"],
  "power-bi-and-storytelling": ["#F59E0B", "#EF4444"],
  "advanced-analytics": ["#8B5CF6", "#EC4899"],
  "domain-analytics": ["#0D9488", "#2DD4BF"],
  "generative-ai-for-analysts": ["#6366F1", "#A855F7"],
  "ai-powered-analytics": ["#06B6D4", "#3B82F6"],
  "ai-agents-for-analysts": ["#22C55E", "#0EA5E9"],
  "analyst-portfolio-and-job-prep": ["#F26B3A", "#F8A108"],
};
const TOPIC_COLOURS = { Programming: ["#2F7CF6", "#22D3EE"], Architecture: ["#F8A108", "#F26B3A"], AI: ["#8B5CF6", "#EC4899"] };
// A course with no colours of its own gets a pair from this list, chosen from its name, so neighbours differ.
const PALETTE = [["#3B82F6", "#06B6D4"], ["#8B5CF6", "#EC4899"], ["#F59E0B", "#EF4444"], ["#10B981", "#3B82F6"], ["#EC4899", "#F97316"], ["#14B8A6", "#8B5CF6"], ["#6366F1", "#22D3EE"], ["#84CC16", "#14B8A6"], ["#F97316", "#FACC15"], ["#0EA5E9", "#A855F7"], ["#EF4444", "#F59E0B"], ["#22C55E", "#0EA5E9"]];
const hashOf = (text) => [...text].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
// A catalogue entry names a scene with "motif". These names reuse a scene drawn for another course.
const ALIAS = { database: "memory-engineering", server: "ai-for-backend-engineers", shield: "ai-security-governance", flow: "ai-workflow-orchestration", chart: "ai-for-data-analysts", pipeline: "ai-for-data-engineers", math: "ai-for-data-scientists", agent: "ai-agents", vision: "multimodal-ai", lang: "prompt-engineering", perf: "llmops-observability", layers: "context-engineering", people: "ai-agents", stack: "java", braces: "javascript", window: "python", hub: "tool-engineering-mcp", sliders: "model-selection-cost", bars: "evaluation-engineering", blueprint: "architecting-ai-systems", sparkle: "generative-ai-fundamentals", tokens: "large-language-models", harness: "harness-engineering", rag: "rag-knowledge-engineering", arch: "software-architecture" };

// Shared drawing helpers. `s` is the white stroke used for outlines, `g` the glow gradient used for solid shapes.
const glass = { fill: "rgba(255,255,255,0.08)", stroke: "rgba(255,255,255,0.55)", strokeWidth: 1.5 };
const Rect = ({ x, y, w, h, r = 10, glassy = true, fill, ...rest }) => <rect x={x} y={y} width={w} height={h} rx={r} {...(glassy ? glass : {})} {...(fill ? { fill } : {})} {...rest} />;
const Line = ({ x1, y1, x2, y2, dash, ...rest }) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(255,255,255,0.5)" strokeWidth="1.6" strokeLinecap="round" strokeDasharray={dash} {...rest} />;
const Dot = ({ x, y, r = 4, fill = "#FFFFFF", ...rest }) => <circle cx={x} cy={y} r={r} fill={fill} {...rest} />;
const Bar = ({ x, y, w, h = 7, g, op = 0.9 }) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={g ? `url(#${g})` : "rgba(255,255,255,0.55)"} opacity={g ? op : 1} />;

const scenes = {
  "software-architecture": (g) => (
    <>
      <Line x1="160" y1="62" x2="92" y2="104" /><Line x1="160" y1="62" x2="228" y2="104" /><Line x1="92" y1="124" x2="160" y2="156" /><Line x1="228" y1="124" x2="160" y2="156" />
      <Rect x="126" y="38" w="68" h="30" fill={`url(#${g})`} stroke="none" /><Rect x="58" y="98" w="68" h="32" /><Rect x="194" y="98" w="68" h="32" /><Rect x="126" y="150" w="68" h="30" />
      <Bar x="136" y="49" w="48" g="" /><Bar x="68" y="110" w="40" /><Bar x="204" y="110" w="40" /><Bar x="136" y="161" w="48" />
    </>
  ),
  python: (g) => (
    <>
      <Rect x="48" y="36" w="224" h="132" r="14" />
      <Dot x="66" y="54" fill="#F87171" /><Dot x="80" y="54" fill="#FBBF24" /><Dot x="94" y="54" fill="#34D399" />
      <Bar x="66" y="76" w="70" g={g} /><Bar x="82" y="94" w="120" /><Bar x="82" y="112" w="92" /><Bar x="66" y="130" w="58" g={g} />
      <path d="M214 124 L238 138 L214 152 Z" fill={`url(#${g})`} />
    </>
  ),
  java: (g) => (
    <>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M160 ${52 + i * 34} L236 ${80 + i * 34} L160 ${108 + i * 34} L84 ${80 + i * 34} Z`} fill={i === 0 ? `url(#${g})` : "rgba(255,255,255,0.08)"} stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" opacity={1 - i * 0.12} />
      ))}
    </>
  ),
  javascript: (g) => (
    <>
      <text x="160" y="124" textAnchor="middle" fontSize="92" fontWeight="800" fontFamily="'IBM Plex Mono', ui-monospace, monospace" fill={`url(#${g})`}>{"{ }"}</text>
      <Dot x="70" y="56" r="5" /><Dot x="252" y="150" r="5" /><Dot x="236" y="52" r="3" /><Dot x="84" y="152" r="3" />
    </>
  ),
  "prompt-engineering": (g) => (
    <>
      <path d="M62 44 h130 a14 14 0 0 1 14 14 v34 a14 14 0 0 1 -14 14 h-96 l-22 18 v-18 h-12 a14 14 0 0 1 -14 -14 v-34 a14 14 0 0 1 14 -14 Z" {...glass} />
      <Bar x="78" y="62" w="96" /><Bar x="78" y="80" w="60" />
      <path d="M258 108 h-96 a14 14 0 0 0 -14 14 v28 a14 14 0 0 0 14 14 h72 l22 18 v-18 h2 a14 14 0 0 0 14 -14 v-28 a14 14 0 0 0 -14 -14 Z" fill={`url(#${g})`} opacity="0.9" />
      <Dot x="186" y="136" r="4" /><Dot x="202" y="136" r="4" /><Dot x="218" y="136" r="4" />
    </>
  ),
  "generative-ai-fundamentals": (g) => (
    <>
      <circle cx="160" cy="100" r="62" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" /><circle cx="160" cy="100" r="42" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
      <path d="M160 52 C164 86 172 94 206 100 C172 106 164 114 160 148 C156 114 148 106 114 100 C148 94 156 86 160 52 Z" fill={`url(#${g})`} />
      <path d="M244 52 C245 62 248 65 258 66 C248 67 245 70 244 80 C243 70 240 67 230 66 C240 65 243 62 244 52 Z" fill="#FFFFFF" /><path d="M82 142 C83 150 85 152 92 153 C85 154 83 156 82 164 C81 156 79 154 72 153 C79 152 81 150 82 142 Z" fill="#FFFFFF" opacity="0.8" />
    </>
  ),
  "large-language-models": (g) => (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => <Rect key={i} x={36 + i * 42} y="128" w="36" h="34" r="8" fill={i === 3 ? `url(#${g})` : "rgba(255,255,255,0.08)"} stroke={i === 3 ? "none" : "rgba(255,255,255,0.55)"} />)}
      <path d="M54 124 C54 70 192 70 192 124" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1.6" /><path d="M96 124 C96 84 192 84 192 124" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1.6" /><path d="M138 124 C138 100 192 100 192 124" fill="none" stroke={`url(#${g})`} strokeWidth="2.4" />
    </>
  ),
  "context-engineering": (g) => (
    <>
      <Rect x="40" y="34" w="240" h="132" r="16" /><Rect x="62" y="56" w="196" h="88" r="12" stroke="rgba(255,255,255,0.35)" /><Rect x="84" y="78" w="152" h="44" r="9" fill={`url(#${g})`} stroke="none" opacity="0.9" />
      <Bar x="62" y="152" w="196" h="6" /><Bar x="62" y="152" w="120" h="6" g={g} />
    </>
  ),
  "memory-engineering": (g) => (
    <>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x="92" y={62 + i * 32} width="136" height="30" fill={i === 0 ? `url(#${g})` : "rgba(255,255,255,0.08)"} stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" />
          <ellipse cx="160" cy={62 + i * 32} rx="68" ry="12" fill={i === 0 ? `url(#${g})` : "rgba(255,255,255,0.12)"} stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" />
        </g>
      ))}
      <circle cx="248" cy="52" r="20" fill="rgba(1,18,41,0.7)" stroke="#FFFFFF" strokeWidth="1.8" /><path d="M248 40 V52 L257 57" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  "rag-knowledge-engineering": (g) => (
    <>
      <Rect x="50" y="44" w="84" h="108" r="10" transform="rotate(-8 92 98)" /><Rect x="72" y="40" w="84" h="108" r="10" />
      <Bar x="86" y="58" w="48" g={g} /><Bar x="86" y="76" w="56" /><Bar x="86" y="92" w="40" /><Bar x="86" y="108" w="52" />
      <circle cx="204" cy="102" r="30" fill="rgba(1,18,41,0.55)" stroke={`url(#${g})`} strokeWidth="5" /><line x1="226" y1="124" x2="254" y2="152" stroke={`url(#${g})`} strokeWidth="8" strokeLinecap="round" />
      <path d="M196 94 l8 8 l14 -16" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  "tool-engineering-mcp": (g) => (
    <>
      {[[70, 56], [250, 56], [70, 146], [250, 146]].map(([x, y]) => <g key={`${x}${y}`}><Line x1="160" y1="100" x2={x} y2={y} /><Rect x={x - 22} y={y - 16} w="44" h="32" r="9" /><Bar x={x - 12} y={y - 3} w="24" h="6" /></g>)}
      <circle cx="160" cy="100" r="30" fill={`url(#${g})`} /><path d="M148 100 h24 M160 88 v24" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  "llm-application-engineering": (g) => (
    <>
      <Rect x="46" y="34" w="228" h="132" r="14" /><Rect x="46" y="34" w="228" h="26" r="14" fill="rgba(255,255,255,0.12)" /><Dot x="64" y="47" r="4" /><Dot x="78" y="47" r="4" opacity="0.6" />
      <Bar x="66" y="78" w="168" g={g} /><Bar x="66" y="96" w="132" /><Bar x="66" y="114" w="98" /><rect x="170" y="112" width="8" height="12" fill="#FFFFFF" />
      <Rect x="66" y="138" w="188" h="16" r="8" stroke="rgba(255,255,255,0.4)" />
    </>
  ),
  "multimodal-ai": (g) => (
    <>
      <Rect x="40" y="42" w="130" h="100" r="12" /><path d="M48 130 L84 88 L108 114 L132 78 L162 124 L162 134 Q162 134 150 134 L58 134 Z" fill={`url(#${g})`} opacity="0.9" /><Dot x="132" y="66" r="7" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={188 + i * 12} y={150 - [18, 34, 24, 46, 30, 40, 20][i]} width="7" height={[18, 34, 24, 46, 30, 40, 20][i]} rx="3.5" fill={i % 2 ? `url(#${g})` : "rgba(255,255,255,0.6)"} />)}
      <Rect x="196" y="46" w="64" h="50" r="9" /><Bar x="206" y="58" w="40" /><Bar x="206" y="72" w="30" />
    </>
  ),
  "ai-agents": (g) => (
    <>
      <circle cx="160" cy="100" r="50" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" strokeDasharray="6 6" /><path d="M200 66 l14 -2 l-4 14" fill="none" stroke={`url(#${g})`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="160" cy="100" r="24" fill={`url(#${g})`} /><Dot x="150" y="96" r="3.5" fill="#011229" /><Dot x="170" y="96" r="3.5" fill="#011229" /><path d="M150 108 q10 8 20 0" fill="none" stroke="#011229" strokeWidth="2.4" strokeLinecap="round" />
      {[[160, 46], [108, 134], [212, 134]].map(([x, y]) => <g key={`${x}${y}`}><Rect x={x - 17} y={y - 13} w="34" h="26" r="8" /><Dot x={x} y={y} r="3" /></g>)}
    </>
  ),
  "harness-engineering": (g) => (
    <>
      <Rect x="52" y="30" w="216" h="140" r="18" fill="none" stroke="rgba(255,255,255,0.45)" strokeDasharray="7 6" /><Rect x="82" y="56" w="156" h="88" r="14" />
      <circle cx="160" cy="100" r="22" fill={`url(#${g})`} />
      {[0, 60, 120, 180, 240, 300].map((a) => <line key={a} x1="160" y1="66" x2="160" y2="58" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" transform={`rotate(${a} 160 100)`} />)}
      <Bar x="98" y="150" w="124" h="6" g={g} />
    </>
  ),
  "ai-workflow-orchestration": (g) => (
    <>
      <Line x1="62" y1="100" x2="108" y2="100" /><Line x1="148" y1="100" x2="190" y2="66" /><Line x1="148" y1="100" x2="190" y2="134" /><Line x1="226" y1="66" x2="262" y2="100" /><Line x1="226" y1="134" x2="262" y2="100" />
      <Dot x="52" y="100" r="10" fill={`url(#${g})`} /><path d="M128 78 L152 100 L128 122 L104 100 Z" {...glass} /><Rect x="190" y="52" w="40" h="28" r="8" /><Rect x="190" y="120" w="40" h="28" r="8" fill={`url(#${g})`} stroke="none" /><Dot x="272" y="100" r="10" />
    </>
  ),
  "evaluation-engineering": (g) => (
    <>
      {[[44, 150, 40], [96, 150, 70], [148, 150, 56], [200, 150, 96]].map(([x, y, h], i) => <rect key={x} x={x} y={y - h} width="36" height={h} rx="8" fill={i === 3 ? `url(#${g})` : "rgba(255,255,255,0.1)"} stroke={i === 3 ? "none" : "rgba(255,255,255,0.55)"} strokeWidth="1.5" />)}
      <circle cx="262" cy="64" r="26" fill="rgba(1,18,41,0.6)" stroke={`url(#${g})`} strokeWidth="4" /><path d="M250 64 l9 9 l15 -18" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  "ai-security-governance": (g) => (
    <>
      <path d="M160 32 L226 54 V100 C226 138 196 162 160 174 C124 162 94 138 94 100 V54 Z" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.6)" strokeWidth="1.8" />
      <path d="M160 48 L212 65 V100 C212 130 190 150 160 160 Z" fill={`url(#${g})`} opacity="0.85" /><path d="M136 100 l17 17 l31 -36" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  "llmops-observability": (g) => (
    <>
      <Rect x="40" y="38" w="240" h="124" r="14" />
      <path d="M58 138 L98 112 L132 124 L170 82 L206 98 L244 58 L244 152 L58 152 Z" fill={`url(#${g})`} opacity="0.35" /><path d="M58 138 L98 112 L132 124 L170 82 L206 98 L244 58" fill="none" stroke={`url(#${g})`} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="244" cy="58" r="12" fill="none" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="1.6" /><Dot x="244" y="58" r="5" />
    </>
  ),
  "model-selection-cost": (g) => (
    <>
      {[[76, 98], [124, 60], [88, 148]].map(([k, y], i) => <g key={y}><rect x="46" y={y - 10} width="228" height="20" rx="10" {...{ fill: "rgba(255,255,255,0.08)", stroke: "rgba(255,255,255,0.4)", strokeWidth: 1.4 }} /><rect x="46" y={y - 10} width={[150, 96, 190][i]} height="20" rx="10" fill={`url(#${g})`} opacity="0.85" /><circle cx={46 + [150, 96, 190][i]} cy={y} r="14" fill="#FFFFFF" /></g>)}
    </>
  ),
  "architecting-ai-systems": (g) => (
    <>
      <circle cx="160" cy="100" r="36" fill={`url(#${g})`} opacity="0.9" /><path d="M146 100 h28 M160 86 v28" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
      {[[56, 52], [264, 52], [56, 148], [264, 148]].map(([x, y]) => <g key={`${x}${y}`}><Line x1="160" y1="100" x2={x} y2={y} dash="5 5" /><Rect x={x - 26} y={y - 18} w="52" h="36" r="9" /><Bar x={x - 16} y={y - 4} w="32" h="7" /></g>)}
    </>
  ),
  "ai-for-backend-engineers": (g) => (
    <>
      {[0, 1, 2].map((i) => <g key={i}><Rect x="64" y={40 + i * 42} w="192" h="34" r="9" fill={i === 1 ? `url(#${g})` : undefined} {...(i === 1 ? { stroke: "none" } : {})} /><Dot x="84" y={57 + i * 42} r="4" /><Dot x="98" y={57 + i * 42} r="4" opacity="0.5" /><Bar x="150" y={54 + i * 42} w="84" h="6" /></g>)}
    </>
  ),
  "ai-for-data-analysts": (g) => (
    <>
      <Rect x="40" y="36" w="240" h="128" r="14" />
      {[[68, 52], [108, 76], [148, 40], [188, 92], [228, 64]].map(([x, h], i) => <rect key={x} x={x} y={150 - h} width="26" height={h} rx="7" fill={i % 2 ? "rgba(255,255,255,0.6)" : `url(#${g})`} />)}
      <path d="M60 110 C100 70 140 130 180 82 S240 70 262 52" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" /><Dot x="262" y="52" r="5" />
    </>
  ),
  "ai-for-data-engineers": (g) => (
    <>
      {[70, 160, 250].map((x, i) => <g key={x}><rect x={x - 26} y="84" width="52" height="46" fill={i === 1 ? `url(#${g})` : "rgba(255,255,255,0.08)"} stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" /><ellipse cx={x} cy="84" rx="26" ry="9" fill={i === 1 ? `url(#${g})` : "rgba(255,255,255,0.14)"} stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" /></g>)}
      <path d="M100 108 h26 m-6 -7 l7 7 l-7 7 M190 108 h26 m-6 -7 l7 7 l-7 7" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /><Bar x="44" y="150" w="232" h="6" g={g} op="0.6" />
    </>
  ),
  "ai-for-data-scientists": (g) => (
    <>
      <Line x1="52" y1="156" x2="52" y2="36" /><Line x1="52" y1="156" x2="276" y2="156" />
      {[[76, 126], [96, 116], [112, 126], [132, 100], [150, 108], [170, 84], [192, 92], [210, 66], [232, 72], [252, 52]].map(([x, y]) => <Dot key={x} x={x} y={y} r="5" fill={x % 40 < 20 ? `url(#${g})` : "#FFFFFF"} opacity="0.9" />)}
      <path d="M62 136 C110 126 150 96 200 78 S250 54 270 46" fill="none" stroke={`url(#${g})`} strokeWidth="3.4" strokeLinecap="round" />
    </>
  ),
  "sql-for-data-analysts": (g) => (
    <>
      <Rect x="38" y="34" w="244" h="132" r="14" />
      <Bar x="56" y="52" w="48" g={g} /><Bar x="112" y="52" w="94" /><Bar x="56" y="70" w="36" g={g} /><Bar x="100" y="70" w="68" />
      {[0, 1, 2].map((r) => (
        <g key={r}>
          <Rect x="56" y={92 + r * 20} w="208" h="14" r="4" fill={r === 0 ? `url(#${g})` : "rgba(255,255,255,0.08)"} stroke="rgba(255,255,255,0.28)" opacity={r === 0 ? 0.9 : 1} />
          <Bar x="66" y={96 + r * 20} w="46" h="5" /><Bar x="128" y={96 + r * 20} w="54" h="5" /><Bar x="200" y={96 + r * 20} w="44" h="5" />
        </g>
      ))}
    </>
  ),
  "analytics-foundations": (g) => (
    <>
      <Rect x="36" y="40" w="150" h="120" r="12" />
      <Bar x="52" y="58" w="44" g={g} /><Bar x="52" y="78" w="88" /><Bar x="52" y="98" w="64" />
      {[[210, 56, 72], [244, 78, 50], [278, 48, 80]].map(([x, y, h], i) => (
        <rect key={x} x={x - 12} y={y} width="22" height={h} rx="6" fill={i === 2 ? `url(#${g})` : "rgba(255,255,255,0.18)"} />
      ))}
      <path d="M198 150 H290" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
      <path d="M204 128 L236 108 L268 118 L292 84" fill="none" stroke={`url(#${g})`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <Dot x="292" y="84" r="5" />
    </>
  ),
  "data-analysis-with-pandas": (g) => (
    <>
      <Rect x="42" y="36" w="236" h="128" r="14" />
      {[0, 1, 2, 3].map((c) => (
        <rect key={c} x={58 + c * 52} y="52" width="44" height="18" rx="5" fill={c === 1 ? `url(#${g})` : "rgba(255,255,255,0.12)"} />
      ))}
      {[0, 1, 2].map((r) => (
        <g key={r}>
          {[0, 1, 2, 3].map((c) => (
            <rect key={c} x={58 + c * 52} y={84 + r * 24} width="44" height="16" rx="4" fill={r === 1 && c === 2 ? `url(#${g})` : "rgba(255,255,255,0.08)"} stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
          ))}
        </g>
      ))}
      <path d="M278 100 h24 m-8 -8 l8 8 l-8 8" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  "power-bi-and-storytelling": (g) => (
    <>
      <Rect x="34" y="38" w="170" h="124" r="14" />
      <circle cx="78" cy="92" r="28" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="10" />
      <circle cx="78" cy="92" r="28" fill="none" stroke={`url(#${g})`} strokeWidth="10" strokeDasharray="48 120" strokeLinecap="round" transform="rotate(-80 78 92)" />
      {[[118, 68, 36], [148, 58, 46], [178, 76, 28]].map(([x, y, h], i) => (
        <rect key={x} x={x} y={y} width="16" height={h} rx="4" fill={i === 1 ? `url(#${g})` : "rgba(255,255,255,0.2)"} />
      ))}
      <Rect x="220" y="52" w="66" h="96" r="12" fill={`url(#${g})`} stroke="none" opacity="0.9" />
      <Bar x="234" y="70" w="38" /><Bar x="234" y="88" w="28" /><Bar x="234" y="106" w="34" />
      <Dot x="253" y="130" r="5" />
    </>
  ),
  "advanced-analytics": (g) => (
    <>
      <Line x1="48" y1="150" x2="48" y2="40" /><Line x1="48" y1="150" x2="280" y2="150" />
      <path d="M56 128 C90 128 110 70 150 70 S210 118 250 92" fill="none" stroke={`url(#${g})`} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M150 70 C180 70 210 48 250 42" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeDasharray="6 6" strokeLinecap="round" />
      <Rect x="196" y="48" w="74" h="42" r="10" />
      <Bar x="208" y="60" w="40" g={g} /><Bar x="208" y="74" w="28" />
      {[[76, 118], [118, 86], [168, 96], [220, 108]].map(([x, y]) => <Dot key={x} x={x} y={y} r="4.5" />)}
    </>
  ),
  "domain-analytics": (g) => (
    <>
      {[
        [48, 42],
        [168, 42],
        [48, 112],
        [168, 112],
      ].map(([x, y], i) => (
        <g key={x + y}>
          <Rect x={x} y={y} w="104" h="52" r="12" fill={i === 0 ? `url(#${g})` : undefined} {...(i === 0 ? { stroke: "none" } : {})} />
          <Bar x={x + 14} y={y + 16} w={i % 2 ? 48 : 56} h="6" />
          <Bar x={x + 14} y={y + 30} w={i % 2 ? 36 : 40} h="6" />
        </g>
      ))}
    </>
  ),
  "generative-ai-for-analysts": (g) => (
    <>
      <path d="M50 46 h130 a14 14 0 0 1 14 14 v40 a14 14 0 0 1 -14 14 h-96 l-20 16 v-16 h-14 a14 14 0 0 1 -14 -14 v-40 a14 14 0 0 1 14 -14 Z" {...glass} />
      <Bar x="68" y="64" w="90" /><Bar x="68" y="82" w="58" />
      <path d="M270 84 h-100 a14 14 0 0 0 -14 14 v34 a14 14 0 0 0 14 14 h74 l18 16 v-16 h8 a14 14 0 0 0 14 -14 v-34 a14 14 0 0 0 -14 -14 Z" fill={`url(#${g})`} opacity="0.92" />
      <path d="M196 112 l8 8 l16 -18" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <Dot x="248" y="48" r="10" fill={`url(#${g})`} /><path d="M248 40 C249 44 251 46 255 47 C251 48 249 50 248 54 C247 50 245 48 241 47 C245 46 247 44 248 40 Z" fill="#FFFFFF" />
    </>
  ),
  "ai-powered-analytics": (g) => (
    <>
      <Rect x="40" y="40" w="150" h="120" r="14" />
      <Bar x="56" y="58" w="36" g={g} /><Bar x="100" y="58" w="70" />
      <Bar x="56" y="80" w="110" /><Bar x="56" y="100" w="84" /><Bar x="56" y="120" w="52" g={g} />
      <circle cx="236" cy="100" r="42" fill={`url(#${g})`} opacity="0.95" />
      <path d="M220 100 h32 M236 84 v32" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
      <path d="M258 72 C259 76 261 78 265 79 C261 80 259 82 258 86 C257 82 255 80 251 79 C255 78 257 76 258 72 Z" fill="#FFFFFF" />
    </>
  ),
  "ai-agents-for-analysts": (g) => (
    <>
      <Line x1="52" y1="100" x2="108" y2="100" /><Line x1="148" y1="100" x2="200" y2="70" /><Line x1="148" y1="100" x2="200" y2="130" /><Line x1="236" y1="70" x2="268" y2="100" /><Line x1="236" y1="130" x2="268" y2="100" />
      <Rect x="36" y="82" w="40" h="36" r="10" />
      <path d="M120 78 L148 100 L120 122 L92 100 Z" fill={`url(#${g})`} opacity="0.95" />
      <Rect x="200" y="54" w="40" h="32" r="9" /><Rect x="200" y="114" w="40" h="32" r="9" fill={`url(#${g})`} stroke="none" />
      <circle cx="280" cy="100" r="16" fill="#FFFFFF" /><path d="M274 100 l5 5 l10 -12" fill="none" stroke={`url(#${g})`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  "analyst-portfolio-and-job-prep": (g) => (
    <>
      <Rect x="58" y="44" w="120" h="120" r="12" />
      <Bar x="74" y="62" w="56" g={g} /><Bar x="74" y="82" w="88" /><Bar x="74" y="100" w="72" />
      <Rect x="74" y="120" w="40" h="26" r="6" /><Rect x="124" y="120" w="40" h="26" r="6" />
      <Rect x="196" y="58" w="78" h="100" r="14" fill={`url(#${g})`} stroke="none" opacity="0.95" />
      <path d="M214 86 h42 M214 106 h42 M214 126 h28" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
      <circle cx="254" cy="48" r="16" fill="#FFFFFF" /><path d="M248 48 l5 5 l9 -11" fill="none" stroke={`url(#${g})`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
};

Object.assign(scenes, {
  tree: (g) => (
    <>
      <Line x1="160" y1="56" x2="106" y2="102" /><Line x1="160" y1="56" x2="214" y2="102" /><Line x1="106" y1="102" x2="74" y2="148" /><Line x1="106" y1="102" x2="138" y2="148" /><Line x1="214" y1="102" x2="182" y2="148" /><Line x1="214" y1="102" x2="246" y2="148" />
      <circle cx="160" cy="50" r="18" fill={`url(#${g})`} />
      {[[106, 102], [214, 102], [74, 148], [138, 148], [182, 148], [246, 148]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="14" {...glass} />)}
    </>
  ),
  interview: (g) => (
    <>
      <Rect x="40" y="40" w="170" h="120" r="14" /><Bar x="58" y="62" w="80" g={g} /><Bar x="74" y="80" w="100" /><Bar x="74" y="98" w="70" /><Bar x="58" y="116" w="60" g={g} />
      <circle cx="248" cy="78" r="30" fill="rgba(1,18,41,0.6)" stroke={`url(#${g})`} strokeWidth="5" /><path d="M248 62 V78 L260 86" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      <path d="M232 128 l12 12 l24 -28" fill="none" stroke={`url(#${g})`} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  web: (g) => (
    <>
      <Rect x="40" y="34" w="240" h="132" r="14" /><Rect x="40" y="34" w="240" h="24" r="14" fill="rgba(255,255,255,0.12)" /><Dot x="58" y="46" r="3.5" /><Dot x="70" y="46" r="3.5" opacity="0.6" />
      <Rect x="54" y="72" w="52" h="82" r="8" /><Rect x="116" y="72" w="152" h="34" r="8" fill={`url(#${g})`} stroke="none" /><Rect x="116" y="116" w="72" h="38" r="8" /><Rect x="196" y="116" w="72" h="38" r="8" />
    </>
  ),
  api: (g) => (
    <>
      <Rect x="42" y="60" w="84" h="80" r="12" /><Rect x="194" y="60" w="84" h="80" r="12" fill={`url(#${g})`} stroke="none" />
      <path d="M134 86 h52 m-10 -8 l10 8 l-10 8 M186 114 h-52 m10 -8 l-10 8 l10 8" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <Bar x="56" y="78" w="48" /><Bar x="56" y="96" w="36" /><Bar x="56" y="114" w="42" />
    </>
  ),
  cloud: (g) => (
    <>
      <path d="M92 124 a34 34 0 0 1 8 -66 a46 46 0 0 1 86 -6 a36 36 0 0 1 36 72 Z" fill={`url(#${g})`} opacity="0.9" />
      <Rect x="86" y="140" w="38" h="26" r="7" /><Rect x="140" y="140" w="38" h="26" r="7" /><Rect x="194" y="140" w="38" h="26" r="7" />
      <Line x1="105" y1="132" x2="105" y2="140" /><Line x1="159" y1="132" x2="159" y2="140" /><Line x1="213" y1="132" x2="213" y2="140" />
    </>
  ),
  git: (g) => (
    <>
      <path d="M64 150 H256" stroke="rgba(255,255,255,0.45)" strokeWidth="3" /><path d="M110 150 C130 150 130 90 160 90 H200 C220 90 220 150 240 150" fill="none" stroke={`url(#${g})`} strokeWidth="4" />
      <path d="M150 90 C150 70 170 56 190 56" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="3" />
      {[[64, 150], [110, 150], [160, 90], [200, 90], [240, 150], [190, 56]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="9" fill="#071426" stroke="#FFFFFF" strokeWidth="3" />)}
    </>
  ),
  services: (g) => (
    <>
      {[[160, 100, 22], [70, 56, 15], [250, 56, 15], [70, 146, 15], [250, 146, 15], [160, 36, 12], [160, 168, 12]].map(([x, y, r], i) => <g key={`${x}${y}`}>{i ? <Line x1="160" y1="100" x2={x} y2={y} dash="4 4" /> : null}<circle cx={x} cy={y} r={r} fill={i ? "rgba(255,255,255,0.08)" : `url(#${g})`} stroke={i ? "rgba(255,255,255,0.55)" : "none"} strokeWidth="1.5" /></g>)}
    </>
  ),
  events: (g) => (
    <>
      <path d="M40 100 H280" stroke="rgba(255,255,255,0.4)" strokeWidth="2" strokeDasharray="6 6" />
      {[64, 124, 184].map((x, i) => <g key={x}><Rect x={x} y="78" w="40" h="44" r="8" fill={i === 1 ? `url(#${g})` : undefined} {...(i === 1 ? { stroke: "none" } : {})} /><path d={`M${x + 8} 90 l12 10 l12 -10`} fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></g>)}
      <path d="M244 100 h22 m-8 -8 l8 8 l-8 8" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  docs: (g) => (
    <>
      <Rect x="70" y="30" w="140" h="150" r="10" /><Bar x="88" y="50" w="60" g={g} /><Bar x="88" y="68" w="104" /><Bar x="88" y="84" w="90" />
      <Rect x="92" y="108" w="40" h="26" r="6" /><Rect x="150" y="108" w="40" h="26" r="6" /><Line x1="132" y1="121" x2="150" y2="121" /><Bar x="88" y="148" w="80" />
      <circle cx="244" cy="120" r="26" fill={`url(#${g})`} /><path d="M232 120 l9 9 l16 -18" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  tests: (g) => (
    <>
      {[0, 1, 2, 3].map((i) => <g key={i}><Rect x="60" y={38 + i * 34} w="200" h="26" r="8" /><Bar x="100" y={48 + i * 34} w={[100, 130, 80, 110][i]} h="6" />{i === 2 ? <path d={`M72 ${44 + i * 34} l12 12 m0 -12 l-12 12`} stroke="#F87171" strokeWidth="3" strokeLinecap="round" /> : <path d={`M72 ${52 + i * 34} l7 7 l13 -15`} fill="none" stroke={`url(#${g})`} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />}</g>)}
    </>
  ),
  neural: (g) => (
    <>
      {[[64, [50, 100, 150]], [136, [36, 78, 122, 164]], [208, [50, 100, 150]], [264, [100]]].map(([x, ys], i, all) => (ys.map((y) => (i < all.length - 1 ? all[i + 1][1].map((y2) => <line key={`${x}${y}${y2}`} x1={x} y1={y} x2={all[i + 1][0]} y2={y2} stroke="rgba(255,255,255,0.25)" strokeWidth="1" />) : null))))}
      {[[64, [50, 100, 150]], [136, [36, 78, 122, 164]], [208, [50, 100, 150]], [264, [100]]].map(([x, ys], i) => ys.map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="9" fill={i === 3 ? `url(#${g})` : "rgba(255,255,255,0.14)"} stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" />))}
    </>
  ),
  refactor: (g) => (
    <>
      {[0, 1, 2].map((i) => <Rect key={i} x={46 + (i % 2) * 14} y={50 + i * 36} w="86" h="28" r="7" />)}
      <path d="M146 100 h28 m-9 -9 l9 9 l-9 9" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {[0, 1].map((i) => <Rect key={i} x="190" y={64 + i * 44} w="88" h="34" r="8" fill={`url(#${g})`} stroke="none" opacity={1 - i * 0.2} />)}
    </>
  ),
  leaf: (g) => (
    <>
      <path d="M70 140 C70 70 130 40 250 44 C254 130 196 164 118 158 C100 156 84 150 70 140 Z" fill={`url(#${g})`} opacity="0.9" />
      <path d="M72 150 C130 120 170 96 230 60" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      <path d="M140 112 l22 4 M170 94 l24 2 M110 130 l20 4" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
});

// Used for a course that has no scene of its own yet: the pattern of its topic.
const fallbackScene = (g) => (
  <>
    <Rect x="64" y="46" w="192" h="108" r="16" /><Bar x="88" y="72" w="90" g={g} /><Bar x="88" y="92" w="124" /><Bar x="88" y="112" w="70" />
  </>
);

export function CourseArt({ course, label = true }) {
  const slug = course.slug;
  const [from, to] = COLOURS[slug] || (course.category in TOPIC_COLOURS && !course.motif ? TOPIC_COLOURS[course.category] : PALETTE[hashOf(slug) % PALETTE.length]);
  const g = `art-g-${slug}`;
  const glow = `art-glow-${slug}`;
  const soon = course.status !== "live";
  const scene = (scenes[slug] || scenes[ALIAS[course.motif] || course.motif] || fallbackScene)(g);
  return (
    <div className={`course-art${soon ? " is-soon" : ""}`} aria-hidden="true">
      <svg className="art-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" fill="none">
        <defs>
          <linearGradient id={g} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={from} /><stop offset="1" stopColor={to} /></linearGradient>
          <radialGradient id={`${glow}-a`} cx="0.15" cy="0.1" r="0.7"><stop offset="0" stopColor={from} stopOpacity="0.55" /><stop offset="1" stopColor={from} stopOpacity="0" /></radialGradient>
          <radialGradient id={`${glow}-b`} cx="0.95" cy="0.95" r="0.7"><stop offset="0" stopColor={to} stopOpacity="0.5" /><stop offset="1" stopColor={to} stopOpacity="0" /></radialGradient>
          <pattern id={`${glow}-dots`} width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1" fill="rgba(255,255,255,0.14)" /></pattern>
        </defs>
        <rect width={W} height={H} fill="#071426" />
        <rect width={W} height={H} fill={`url(#${glow}-a)`} />
        <rect width={W} height={H} fill={`url(#${glow}-b)`} />
        <rect width={W} height={H} fill={`url(#${glow}-dots)`} />
        <g>{scene}</g>
      </svg>
      {label ? <span className="art-label">{course.category}</span> : null}
    </div>
  );
}
