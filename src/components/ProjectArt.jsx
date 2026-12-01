// A colourful picture for each project: a small scene drawn in SVG, no files to load.
// The key is the project's id in the course outline. SQL ids without art fall back to SqlProjectArt.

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
  "m04-kpi-tree-measurement-plan-dict": () => (
    <Frame id="af-kpi" from="#A7F3D0" to="#059669">
      <rect x="28" y="22" width="120" height="106" rx="12" fill={W} />
      <circle cx="64" cy="56" r="18" fill="#10B981" />
      <path d="M64 42 v28 M50 56 h28" stroke={W} strokeWidth="3.5" strokeLinecap="round" />
      <rect x="48" y="88" width="80" height="8" rx="4" fill="#A7F3D0" />
      <rect x="48" y="104" width="54" height="8" rx="4" fill="#D1FAE5" />
      <path d="M158 75 h24 m-8 -8 l8 8 -8 8" stroke={W} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="192" y="28" width="100" height="94" rx="12" fill={W} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <circle cx="214" cy={48 + i * 18} r="6" fill={i === 0 ? "#059669" : "#A7F3D0"} />
          <rect x="228" y={44 + i * 18} width={[48, 40, 52, 34][i]} height="8" rx="4" fill={i === 0 ? "#059669" : "#D1FAE5"} />
        </g>
      ))}
    </Frame>
  ),
  "m04-sales-workbook-pivots-insight": () => (
    <Frame id="af-sales" from="#FDE68A" to="#D97706">
      <rect x="26" y="20" width="268" height="110" rx="12" fill={W} />
      <rect x="26" y="20" width="268" height="26" rx="12" fill="#B45309" />
      <rect x="40" y="28" width="70" height="10" rx="5" fill={W} opacity="0.9" />
      {[0, 1, 2, 3].map((c) => (
        <rect key={c} x={44 + c * 58} y="58" width="48" height="10" rx="4" fill="#FCD34D" />
      ))}
      {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => (
        <rect key={`${r}-${c}`} x={44 + c * 58} y={78 + r * 16} width="48" height="10" rx="4" fill={r === 1 && c === 2 ? "#D97706" : "#FEF3C7"} />
      )))}
    </Frame>
  ),
  "m04-is-this-change-real-insight-memo": () => (
    <Frame id="af-change" from="#BFDBFE" to="#2563EB">
      <rect x="28" y="22" width="160" height="106" rx="12" fill={W} />
      <path d="M48 108 L78 78 L108 90 L138 52 L172 40 V112 H48 Z" fill="#DBEAFE" />
      <path d="M48 108 L78 78 L108 90 L138 52 L172 40" stroke="#2563EB" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="204" y="34" width="88" height="82" rx="12" fill={W} />
      <rect x="218" y="50" width="60" height="8" rx="4" fill="#93C5FD" />
      <rect x="218" y="68" width="44" height="8" rx="4" fill="#DBEAFE" />
      <circle cx="248" cy="96" r="14" fill="#2563EB" />
      <path d="M241 96 l5 5 9 -10" stroke={W} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Frame>
  ),
  "m05-p01": () => (
    <Frame id="sql-mailing" from="#93C5FD" to="#2563EB">
      <rect x="28" y="20" width="264" height="110" rx="12" fill={W} />
      {[36, 62, 88].map((y, i) => (
        <g key={y}>
          <circle cx="52" cy={y + 8} r="10" fill={i === 0 ? "#2563EB" : "#DBEAFE"} />
          <rect x="72" y={y + 2} width={[94, 78, 110][i]} height="8" rx="4" fill="#1E40AF" opacity="0.8" />
          <rect x="214" y={y} width="58" height="14" rx="7" fill={i === 0 ? "#DBEAFE" : "#EFF6FF"} />
        </g>
      ))}
      <circle cx="256" cy="40" r="14" fill="#2563EB" />
      <path d="M249 40 h14 m-5 -5 l5 5 -5 5" stroke={W} strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Frame>
  ),
  "m05-p02": () => (
    <Frame id="sql-top10" from="#FDE68A" to="#F59E0B">
      <rect x="28" y="20" width="264" height="110" rx="12" fill={W} />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <rect x="44" y={34 + i * 17} width="24" height="11" rx="5.5" fill={i === 0 ? "#D97706" : "#FDE68A"} />
          <rect x="78" y={35 + i * 17} width={186 - i * 28} height="9" rx="4.5" fill={i === 0 ? "#F59E0B" : "#FCD34D"} />
        </g>
      ))}
    </Frame>
  ),
  "m05-p03": () => (
    <Frame id="sql-q1audit" from="#6EE7B7" to="#059669">
      <rect x="30" y="22" width="166" height="106" rx="12" fill={W} />
      <rect x="30" y="22" width="166" height="24" rx="12" fill="#047857" />
      {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}-${c}`} x={44 + c * 36} y={56 + r * 20} width="26" height="14" rx="4" fill={r === 1 && c < 3 ? "#10B981" : "#D1FAE5"} />))}
      <rect x="212" y="28" width="78" height="94" rx="12" fill={W} />
      <circle cx="251" cy="64" r="18" fill="#10B981" />
      <path d="M243 64 l6 6 11 -12" stroke={W} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="226" y="96" width="50" height="8" rx="4" fill="#A7F3D0" />
    </Frame>
  ),
  "m05-p04": () => (
    <Frame id="sql-status" from="#DDD6FE" to="#7C3AED">
      <rect x="24" y="22" width="106" height="106" rx="10" fill={W} />
      {[38, 60, 82, 104].map((y, i) => <rect key={y} x="38" y={y} width={[74, 58, 66, 48][i]} height="9" rx="4.5" fill={i % 2 ? "#F43F5E" : "#C4B5FD"} />)}
      <path d="M144 75 h28 m-8 -8 l8 8 -8 8" stroke={W} strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="186" y="22" width="110" height="106" rx="10" fill={W} />
      {[38, 62, 86].map((y, i) => <rect key={y} x="200" y={y} width={[80, 66, 52][i]} height="12" rx="6" fill={i === 0 ? "#7C3AED" : "#A78BFA"} />)}
    </Frame>
  ),
  "m05-p05": () => (
    <Frame id="sql-kpi" from="#A5F3FC" to="#0284C7">
      <rect x="26" y="18" width="268" height="114" rx="12" fill={W} />
      <path d="M44 112 L94 86 L142 96 L196 58 L272 38 V116 H44 Z" fill="#BAE6FD" />
      <path d="M44 112 L94 86 L142 96 L196 58 L272 38" stroke="#0284C7" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {[[94, 86], [142, 96], [196, 58], [272, 38]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5.5" fill={W} stroke="#0284C7" strokeWidth="3" />)}
    </Frame>
  ),
  "m11-p01": () => (
    <Frame id="sql-netrev" from="#99F6E4" to="#0D9488">
      <rect x="24" y="22" width="272" height="106" rx="12" fill={W} />
      {[[48, 76, "#14B8A6"], [94, 24, "#F43F5E"], [140, 52, "#0F766E"], [186, 68, "#14B8A6"], [232, 18, "#F43F5E"]].map(([x, h, fill], i) => (
        <rect key={i} x={x} y={110 - h} width="32" height={h} rx="6" fill={fill} />
      ))}
    </Frame>
  ),
  "m11-p02": () => (
    <Frame id="sql-orphans" from="#FBCFE8" to="#DB2777">
      <rect x="28" y="22" width="90" height="106" rx="10" fill={W} />
      <rect x="202" y="22" width="90" height="106" rx="10" fill={W} />
      {[38, 62, 86].map((y, i) => (
        <g key={y}>
          <rect x="42" y={y} width="62" height="12" rx="6" fill={i === 1 ? "#F43F5E" : "#FCE7F3"} />
          <rect x="216" y={y} width="62" height="12" rx="6" fill={i === 2 ? "#F43F5E" : "#FCE7F3"} />
        </g>
      ))}
      <path d="M124 44 H196" stroke={W} strokeWidth="3.5" />
      <circle cx="160" cy="76" r="14" fill="#BE185D" />
      <path d="M154 70 l12 12 m0 -12 l-12 12" stroke={W} strokeWidth="3" strokeLinecap="round" />
    </Frame>
  ),
  "m11-p03": () => (
    <Frame id="sql-org" from="#C7D2FE" to="#4F46E5">
      <rect x="24" y="18" width="272" height="114" rx="12" fill={W} />
      <path d="M160 44 L96 78 M160 44 L224 78 M96 78 L66 108 M96 78 L126 108 M224 78 L194 108 M224 78 L254 108" stroke="#A5B4FC" strokeWidth="3" />
      <circle cx="160" cy="40" r="13" fill="#4F46E5" />
      {[96, 224].map((x) => <circle key={x} cx={x} cy="78" r="10" fill="#818CF8" />)}
      {[66, 126, 194, 254].map((x) => <circle key={x} cx={x} cy="108" r="8" fill="#C7D2FE" />)}
    </Frame>
  ),
  "m11-p04": () => (
    <Frame id="sql-latest" from="#FED7AA" to="#EA580C">
      <rect x="28" y="20" width="264" height="110" rx="12" fill={W} />
      {[36, 62, 88].map((y, i) => (
        <g key={y}>
          <rect x="44" y={y} width="180" height="16" rx="8" fill={i === 0 ? "#EA580C" : "#FFEDD5"} />
          <circle cx="256" cy={y + 8} r="9" fill={i === 0 ? "#16A34A" : "#E5E7EB"} />
          {i === 0 ? <path d="M251 44 l3 3 7 -7" stroke={W} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
        </g>
      ))}
    </Frame>
  ),
  "m11-p05": () => (
    <Frame id="sql-top3" from="#BFDBFE" to="#1D4ED8">
      <rect x="24" y="20" width="272" height="110" rx="12" fill={W} />
      {[[42, 74, "#1D4ED8"], [74, 56, "#3B82F6"], [106, 56, "#3B82F6"], [158, 70, "#0D9488"], [190, 50, "#14B8A6"], [222, 34, "#5EEAD4"]].map(([x, h, fill], i) => (
        <rect key={i} x={x} y={114 - h} width="24" height={h} rx="5" fill={fill} />
      ))}
    </Frame>
  ),
  "m15-p01": () => (
    <Frame id="sql-funnel" from="#FDE047" to="#EAB308">
      <rect x="28" y="20" width="264" height="110" rx="12" fill={W} />
      <rect x="48" y="34" width="224" height="18" rx="9" fill="#CA8A04" />
      <rect x="80" y="64" width="160" height="18" rx="9" fill="#EAB308" />
      <rect x="114" y="94" width="92" height="18" rx="9" fill="#16A34A" />
    </Frame>
  ),
  "m15-p02": () => (
    <Frame id="sql-channel" from="#FCA5A5" to="#DC2626">
      <rect x="24" y="20" width="168" height="110" rx="12" fill={W} />
      {[36, 58, 80, 102].map((y, i) => <rect key={y} x="40" y={y} width={[132, 102, 74, 48][i]} height="12" rx="6" fill={i === 0 ? "#DC2626" : "#FECACA"} />)}
      <circle cx="246" cy="75" r="38" fill={W} />
      <circle cx="246" cy="75" r="24" fill="none" stroke="#FECACA" strokeWidth="14" />
      <circle cx="246" cy="75" r="24" fill="none" stroke="#DC2626" strokeWidth="14" strokeDasharray="85 160" transform="rotate(-90 246 75)" />
    </Frame>
  ),
  "m15-p03": () => (
    <Frame id="sql-cohort" from="#A7F3D0" to="#047857">
      <rect x="24" y="20" width="272" height="110" rx="12" fill={W} />
      {[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].slice(0, 5 - r).map((c) => (
        <rect key={`${r}-${c}`} x={40 + c * 48} y={32 + r * 22} width="40" height="15" rx="4" fill="#047857" opacity={Math.max(0.25, 1 - c * 0.18 - r * 0.06)} />
      )))}
    </Frame>
  ),
  "m15-p04": () => (
    <Frame id="sql-repeat" from="#E9D5FF" to="#9333EA">
      <rect x="26" y="20" width="268" height="110" rx="12" fill={W} />
      <circle cx="110" cy="75" r="34" fill="none" stroke="#9333EA" strokeWidth="10" strokeDasharray="150 64" strokeLinecap="round" />
      <path d="M135 50 l12 -4 l-4 12" fill="none" stroke="#9333EA" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {[42, 68, 94].map((y, i) => <rect key={y} x="174" y={y} width={[96, 74, 52][i]} height="12" rx="6" fill={i === 0 ? "#9333EA" : "#D8B4FE"} />)}
    </Frame>
  ),
  "m15-p05": () => (
    <Frame id="sql-rfm" from="#93C5FD" to="#0F766E">
      <rect x="24" y="20" width="272" height="110" rx="12" fill={W} />
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
        <rect key={`${r}-${c}`} x={42 + c * 78} y={32 + r * 28} width="66" height="20" rx="6" fill={r === 0 && c === 2 ? "#0F766E" : r === 2 && c === 0 ? "#F43F5E" : "#99F6E4"} opacity={r === 0 && c === 2 ? 1 : 0.7} />
      )))}
    </Frame>
  ),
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
