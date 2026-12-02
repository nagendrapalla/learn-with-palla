import { BRANDS } from "../lib/brandIcons.js";

// Tools carry brand logos. Skills get a simple coloured icon (same strip as the analyst home page).
const TOOLS = [
  { label: "Excel", logos: ["Excel"] },
  { label: "Google Sheets", logos: ["Google Sheets"] },
  { label: "SQL", logos: ["SQL"] },
  { label: "Python", logos: ["Python"] },
  { label: "NumPy", logos: ["NumPy"] },
  { label: "Pandas", logos: ["Pandas"] },
  { label: "Jupyter", logos: ["Jupyter"] },
  { label: "scikit-learn", logos: ["scikit-learn"] },
  { label: "Power BI", logos: ["Power BI"] },
  { label: "dbt", logos: ["dbt"] },
  { label: "Git", logos: ["Git"] },
  { label: "GitHub", logos: ["GitHub"] },
];

const SKILL_COLORS = {
  Statistics: "#2563EB",
  "A/B testing": "#DB2777",
  Forecasting: "#059669",
  "Causal inference": "#7C3AED",
  Prompting: "#D97706",
  Validation: "#0891B2",
  "AI agents": "#E11D48",
  Storytelling: "#65A30D",
};

const SKILL_ICONS = {
  Statistics: (
    <>
      <rect x="3" y="12" width="4.5" height="8" rx="1" />
      <rect x="9.8" y="4" width="4.5" height="16" rx="1" />
      <rect x="16.5" y="9" width="4.5" height="11" rx="1" />
    </>
  ),
  "A/B testing": (
    <>
      <rect x="2.5" y="5" width="8.5" height="14" rx="2" />
      <rect x="13" y="5" width="8.5" height="14" rx="2" />
      <path d="M5 15l1.7-6 1.7 6M5.6 13.2h2.2M15.6 9v6M15.6 9h1.6a1.4 1.4 0 0 1 0 2.8h-1.6M15.6 11.8h1.9a1.5 1.5 0 0 1 0 3h-1.9" />
    </>
  ),
  Forecasting: (
    <>
      <path d="M3 17l5-5 4 3 8-9" />
      <path d="M15 6h5v5" />
    </>
  ),
  "Causal inference": (
    <>
      <circle cx="5" cy="7" r="2.5" />
      <circle cx="19" cy="7" r="2.5" />
      <circle cx="12" cy="18" r="2.5" />
      <path d="M7.5 7h9M6.4 9.3l4.2 6.4M17.6 9.3l-4.2 6.4" />
    </>
  ),
  Prompting: (
    <>
      <rect x="3" y="4" width="18" height="13" rx="3" />
      <path d="M8 20l3-3M8 8.5l3 2-3 2M13 12.5h4" />
    </>
  ),
  Validation: (
    <>
      <path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  "AI agents": (
    <>
      <rect x="5" y="8" width="14" height="10" rx="3" />
      <circle cx="9.5" cy="13" r="1.2" />
      <circle cx="14.5" cy="13" r="1.2" />
      <path d="M12 8V5M10 5h4M5 13H3M21 13h-2" />
    </>
  ),
  Storytelling: <path d="M12 6c-2-2-5-2-8-1v13c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1zM12 6v13" />,
};

const SKILLS = Object.keys(SKILL_ICONS);

export const TOOLS_COUNT = TOOLS.length;

export function ToolsAndSkills({ className = "", highlight = false }) {
  return (
    <section
      className={`lp-section lp-tools-section lp-geo lp-geo-dots${highlight ? " is-highlight" : ""}${className ? ` ${className}` : ""}`}
      aria-label="Tools and skills"
    >
      <div className="container">
        <div className="lp-tools">
          <div className="lp-tools-panel">
            <p>Tools you will use</p>
            <ul className="lp-tools-brand">
              {TOOLS.map((tool) => (
                <li key={tool.label}>
                  {tool.logos.map((logo) => (
                    <svg className="lp-logo" viewBox="0 0 24 24" aria-hidden="true" key={logo}>
                      <path fill={BRANDS[logo].hex} d={BRANDS[logo].d} />
                    </svg>
                  ))}
                  {tool.label}
                </li>
              ))}
            </ul>
          </div>
          <div className="lp-tools-panel">
            <p>Skills you finish with</p>
            <ul>
              {SKILLS.map((skill) => (
                <li key={skill}>
                  <svg
                    className="lp-skill-icon"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    style={{ stroke: SKILL_COLORS[skill] }}
                  >
                    {SKILL_ICONS[skill]}
                  </svg>
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
