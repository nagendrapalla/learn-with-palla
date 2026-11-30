// A colourful picture for each Python project: a small scene drawn in SVG, no files to load.
// The key is the project's id in the course outline. A project without a picture gets the plain chart.

const W = "#FFFFFF";
const Frame = ({ from, to, id, children }) => (
  <svg viewBox="0 0 320 150" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id={`g-${id}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={from} />
        <stop offset="1" stopColor={to} />
      </linearGradient>
    </defs>
    <rect width="320" height="150" fill={`url(#g-${id})`} />
    <circle cx="290" cy="20" r="46" fill={W} opacity="0.12" />
    <circle cx="20" cy="150" r="56" fill={W} opacity="0.1" />
    {children}
  </svg>
);

const ART = {
  "m10-expense-tracker": () => (
    <Frame id="expense" from="#FFD27A" to="#FF9F43">
      <rect x="46" y="16" width="92" height="124" rx="10" fill={W} />
      {[34, 50, 66, 82, 98].map((y, i) => <rect key={y} x="58" y={y} width={[58, 44, 62, 40, 52][i]} height="7" rx="3.5" fill="#FFD9A0" />)}
      <rect x="58" y="116" width="68" height="10" rx="5" fill="#F59E0B" />
      {[[176, 118], [176, 106], [176, 94]].map(([x, y]) => <ellipse key={y} cx={x} cy={y} rx="30" ry="9" fill="#FFE082" stroke="#F59E0B" strokeWidth="3" />)}
      <ellipse cx="176" cy="82" rx="30" ry="9" fill="#FFD04D" stroke="#F59E0B" strokeWidth="3" />
      {[[236, 84, 34], [256, 64, 54], [276, 44, 74]].map(([x, y, h]) => <rect key={x} x={x} y={y} width="14" height={h} rx="4" fill={W} opacity="0.9" />)}
    </Frame>
  ),
  "m10-file-organizer": () => (
    <Frame id="files" from="#7FE6D6" to="#14B8A6">
      {[[34, "#FFFFFF"], [118, "#FFE08A"], [202, "#FFFFFF"]].map(([x, fill], i) => (
        <g key={x}>
          <path d={`M${x} 64 h30 l10 10 h44 a8 8 0 0 1 8 8 v46 a8 8 0 0 1 -8 8 h-76 a8 8 0 0 1 -8 -8 z`} fill={fill} />
          <rect x={x + 14} y="96" width="52" height="6" rx="3" fill="#0F8F83" opacity="0.35" />
          <rect x={x + 14} y="110" width="34" height="6" rx="3" fill="#0F8F83" opacity="0.25" />
        </g>
      ))}
      <g transform="rotate(-10 160 34)">
        <rect x="136" y="8" width="44" height="54" rx="6" fill={W} />
        <rect x="144" y="20" width="28" height="5" rx="2.5" fill="#14B8A6" />
        <rect x="144" y="32" width="20" height="5" rx="2.5" fill="#9FEFE4" />
      </g>
      <path d="M160 66 v10" stroke={W} strokeWidth="4" strokeLinecap="round" />
    </Frame>
  ),
  "m10-clean-sales-csv": () => (
    <Frame id="clean" from="#C3B5FF" to="#7C5CFC">
      <rect x="22" y="24" width="112" height="102" rx="10" fill={W} />
      {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={34 + c * 32 + (r % 2) * 3} y={38 + r * 22 + (c % 2) * 2} width={[26, 20, 28][(r + c) % 3]} height="8" rx="4" fill={(r + c) % 3 === 0 ? "#F2557A" : "#D6CEFF"} />))}
      <text x="112" y="46" fontSize="20" fill="#F2557A" fontWeight="800">×</text>
      <path d="M146 75 h26 m-8 -9 l9 9 -9 9" stroke={W} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="186" y="24" width="112" height="102" rx="10" fill={W} />
      {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={198 + c * 32} y={38 + r * 22} width="26" height="8" rx="4" fill="#B8A8FF" />))}
      <circle cx="286" cy="38" r="12" fill="#22A06B" />
      <path d="M280 38 l4 4 8 -8" stroke={W} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Frame>
  ),
  "m10-survey-summary": () => (
    <Frame id="survey" from="#FFB3C6" to="#F2557A">
      <rect x="40" y="18" width="240" height="114" rx="12" fill={W} />
      {[22, 40, 64, 88, 70, 46, 26].map((h, i) => <rect key={i} x={58 + i * 31} y={118 - h} width="22" height={h} rx="5" fill={i === 3 ? "#F2557A" : "#FFC2D1"} />)}
      <path d="M58 118 H266" stroke="#F4A3B8" strokeWidth="2" />
      <path d="M174 30 V118" stroke="#C2185B" strokeWidth="2.5" strokeDasharray="5 5" />
      <circle cx="174" cy="30" r="6" fill="#C2185B" />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} transform={`translate(${60 + i * 16} 28)`} d="M0 6 l3 -6 l3 6 l6 1 l-5 4 l1 6 l-5 -3 l-5 3 l1 -6 l-5 -4 z" fill={i < 4 ? "#FFB020" : "#FFE0A8"} transform-origin="0 0" />)}
    </Frame>
  ),
  "m10-daily-kpi-report": () => (
    <Frame id="kpi" from="#A9CCFF" to="#3B82F6">
      <rect x="24" y="20" width="92" height="110" rx="10" fill="#0B2347" />
      {[34, 48, 62, 76, 90, 104].map((y, i) => <rect key={y} x="34" y={y} width={[62, 48, 70, 40, 58, 44][i]} height="6" rx="3" fill={i === 2 ? "#F59E0B" : "#7FA8E8"} />)}
      <rect x="132" y="20" width="164" height="110" rx="10" fill={W} />
      <path d="M146 112 L176 86 L206 98 L236 58 L284 44 V118 H146 Z" fill="#CFE2FF" />
      <path d="M146 112 L176 86 L206 98 L236 58 L284 44" stroke="#2F6FE0" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {[[176, 86], [206, 98], [236, 58], [284, 44]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5.5" fill={W} stroke="#2F6FE0" strokeWidth="3" />)}
    </Frame>
  ),
  "m10-reconcile-exports": () => (
    <Frame id="recon" from="#9BE7BE" to="#22A06B">
      <rect x="28" y="20" width="84" height="110" rx="10" fill={W} />
      <rect x="208" y="20" width="84" height="110" rx="10" fill={W} />
      {[34, 56, 78, 100].map((y, i) => (
        <g key={y}>
          <rect x="40" y={y} width="60" height="12" rx="6" fill={i === 1 ? "#FFC2C2" : "#BFEBD3"} />
          <rect x="220" y={y} width="60" height="12" rx="6" fill={i === 1 ? "#FFC2C2" : "#BFEBD3"} />
          <path d={`M100 ${y + 6} H220`} stroke={i === 1 ? "#F2557A" : W} strokeWidth="3" strokeDasharray={i === 1 ? "6 6" : "0"} />
        </g>
      ))}
      <circle cx="160" cy="62" r="13" fill="#F2557A" />
      <path d="M155 57 l10 10 m0 -10 l-10 10" stroke={W} strokeWidth="3.5" strokeLinecap="round" />
    </Frame>
  ),
  "m10-order-insights": () => (
    <Frame id="orders" from="#FFC38A" to="#F97316">
      <rect x="24" y="20" width="172" height="110" rx="12" fill={W} />
      {[[78, "Notebook"], [30, ""], [18, ""], [10, ""]].map(([w], i) => <rect key={i} x="40" y={34 + i * 24} width={w * 1.7 + 14} height="14" rx="7" fill={i === 0 ? "#F97316" : "#FFD3AA"} />)}
      <circle cx="248" cy="75" r="42" fill={W} />
      <circle cx="248" cy="75" r="32" fill="none" stroke="#FFD3AA" strokeWidth="18" />
      <circle cx="248" cy="75" r="32" fill="none" stroke="#F97316" strokeWidth="18" strokeDasharray="110 200" transform="rotate(-90 248 75)" />
      <circle cx="248" cy="75" r="32" fill="none" stroke="#F2557A" strokeWidth="18" strokeDasharray="42 200" strokeDashoffset="-110" transform="rotate(-90 248 75)" />
    </Frame>
  ),
  "m10-sample-and-schedule": () => (
    <Frame id="sample" from="#8BE3F5" to="#06B6D4">
      <rect x="30" y="20" width="162" height="116" rx="12" fill={W} />
      <rect x="30" y="20" width="162" height="26" rx="12" fill="#0891B2" />
      <rect x="30" y="34" width="162" height="12" fill="#0891B2" />
      {Array.from({ length: 15 }, (_, i) => {
        const x = 44 + (i % 5) * 29;
        const y = 58 + Math.floor(i / 5) * 24;
        const on = [1, 4, 7, 11, 13].includes(i);
        return <rect key={i} x={x} y={y} width="20" height="16" rx="5" fill={on ? "#06B6D4" : "#D5F3F9"} />;
      })}
      <g transform="rotate(14 250 80)">
        <rect x="214" y="44" width="72" height="72" rx="16" fill={W} />
        {[[232, 62], [268, 62], [250, 80], [232, 98], [268, 98]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="6" fill="#0891B2" />)}
      </g>
    </Frame>
  ),
  "m10-trust-the-cleaner": () => (
    <Frame id="tests" from="#B7B8FF" to="#6366F1">
      <rect x="40" y="18" width="150" height="114" rx="12" fill={W} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <circle cx="62" cy={44 + i * 26} r="9" fill={i === 2 ? "#F2557A" : "#22A06B"} />
          <path d={i === 2 ? `M58 ${40 + i * 26} l8 8 m0 -8 l-8 8` : `M57.5 ${44 + i * 26} l3.5 3.5 l6 -7`} stroke={W} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="80" y={39 + i * 26} width={[88, 70, 80, 62][i]} height="10" rx="5" fill={i === 2 ? "#FFC2D1" : "#DCDDFF"} />
        </g>
      ))}
      <g transform="translate(236 78)">
        <ellipse cx="0" cy="6" rx="26" ry="30" fill="#2B2D7A" />
        <circle cx="0" cy="-26" r="13" fill="#2B2D7A" />
        <circle cx="-5" cy="-28" r="3" fill={W} /><circle cx="6" cy="-28" r="3" fill={W} />
        {[-22, -4, 14].map((y) => <path key={y} d={`M-26 ${y} h-16 M26 ${y} h16`} stroke="#2B2D7A" strokeWidth="4" strokeLinecap="round" />)}
        <path d="M-6 -36 l-8 -10 M6 -36 l8 -10" stroke="#2B2D7A" strokeWidth="3" strokeLinecap="round" />
      </g>
    </Frame>
  ),
};

const SQL_PALETTE = [
  ["#A9CCFF", "#3B82F6", "#2F6FE0"],
  ["#7FE6D6", "#14B8A6", "#0F8F83"],
  ["#FFD27A", "#FF9F43", "#D97706"],
  ["#C3B5FF", "#7C5CFC", "#5B21B6"],
  ["#FFB3C6", "#F2557A", "#C2185B"],
  ["#9BE7BE", "#22A06B", "#15803D"],
];

function SqlProjectArt({ id }) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  const [from, to, accent] = SQL_PALETTE[hash % SQL_PALETTE.length];
  const variant = hash % 4;
  return (
    <Frame id={id} from={from} to={to}>
      <rect x="26" y="20" width="268" height="110" rx="12" fill={W} />
      <rect x="40" y="34" width="76" height="8" rx="4" fill={accent} opacity="0.85" />
      <rect x="40" y="48" width="52" height="6" rx="3" fill={from} />
      {variant === 0 ? (
        [0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={142 + i * 26} y={114 - [34, 58, 44, 72, 62][i]} width="18" height={[34, 58, 44, 72, 62][i]} rx="4" fill={i === 3 ? accent : from} />
        ))
      ) : variant === 1 ? (
        <>
          <path d="M138 108 L168 84 L198 94 L232 54 L274 42 V114 H138 Z" fill={from} opacity="0.55" />
          <path d="M138 108 L168 84 L198 94 L232 54 L274 42" stroke={accent} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : variant === 2 ? (
        [0, 1, 2].map((r) => [0, 1, 2].map((c) => (
          <rect key={`${r}-${c}`} x={138 + c * 46} y={36 + r * 26} width="38" height="18" rx="4" fill={(r + c) % 2 === 0 ? from : accent} opacity={(r + c) % 2 === 0 ? 0.65 : 0.85} />
        )))
      ) : (
        [0, 1, 2, 3].map((i) => (
          <rect key={i} x="138" y={36 + i * 21} width={[136, 108, 82, 54][i]} height="13" rx="6.5" fill={i === 0 ? accent : from} opacity={1 - i * 0.14} />
        ))
      )}
    </Frame>
  );
}

export function ProjectArt({ id }) {
  const Picture = ART[id];
  if (Picture) return <Picture />;
  if (/^m(05|11|15)-p\d+/.test(id)) return <SqlProjectArt id={id} />;
  return null;
}
