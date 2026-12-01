// Starter workbooks for Analytics Foundations: CSVs, templates and READMEs zipped at build time.

const ordersHeader = "order_id,order_date,channel,region_code,units,net_revenue,converted";
const ordersRows = [
  "1001,2026-02-24,paid,N,2,48.00,1",
  "1002,2026-02-24,organic,S,1,19.50,1",
  "1003,2026-02-25, Paid ,N,3,72.00,1",
  "1004,2026-02-25,organic,E,1,22.00,1",
  "1005,2026-02-26,paid,W,2,55.00,1",
  "1006,2026-02-26,affiliate,N,1,18.00,1",
  "1007,2026-02-27,paid,S,4,120.00,1",
  "1008,2026-02-27,organic,N,1,16.00,1",
  "1009,2026-02-28,PAID,E,2,61.00,1",
  "1010,2026-02-28,organic,W,1,21.00,1",
  "1011,2026-03-01,paid,N,2,54.00,1",
  "1012,2026-03-01,organic,S,1,20.00,1",
  "1013,2026-03-02,paid,N,5,210.00,1",
  "1014,2026-03-02,organic,E,1,17.50,1",
  "1015,2026-03-03,affiliate,W,2,40.00,1",
  "1016,2026-03-03,paid,S,1,28.00,1",
  "1017,2026-03-04,organic,N,3,66.00,1",
  "1018,2026-03-04,paid,E,2,58.00,1",
  "1019,2026-03-05,organic,W,1,19.00,1",
  "1020,2026-03-05,paid,N,2,52.00,1",
  "1021,2026-03-01,paid,N,1,,0",
  "1022,2026-03-02,organic,S,1,15.00,1",
  "1007,2026-02-27,paid,S,4,120.00,1",
  "1023,2026-03-06,paid,E,2,49.00,1",
  "1024,2026-03-06,organic,N,1,23.00,1",
];

const regionsCsv = [
  "code,name",
  "N,North",
  "S,South",
  "E,East",
  "W,West",
].join("\n");

const financeCsv = [
  "week_start,trusted_net_revenue",
  "2026-02-23,452.50",
  "2026-03-02,862.50",
].join("\n");

const metricCardTemplate = [
  "name,purpose,grain,numerator,denominator,window,filters,source,owner,caveats",
  "Weekly net revenue,North Star for weekly growth review,order,sum net_revenue,,calendar week Mon-Sun shop TZ,exclude test accounts; exclude cancelled-before-pay,Orders extract,Head of Analytics,Refunds after cutoff may lag",
  "Conversion,Driver under Orders,session or visit grain as defined,count paid orders,count visits,same week as revenue,exclude staff; production only,Orders + sessions,Growth lead,Do not average daily rates",
  "AOV,Basket size diagnostic,order,sum net_revenue,count paid orders,same week,same as revenue,Orders extract,Category manager,",
  "Visits,Traffic volume,session,count visits,,same week,exclude bots if flagged,Web analytics,Growth lead,",
].join("\n");

const validationLogTemplate = [
  "date,dataset,check,expected,observed,status,notes",
  "2026-03-09,orders_dirty.csv,duplicate order_id,0 duplicates,1 duplicate (1007),fail,dedupe before pivots",
  "2026-03-09,orders_dirty.csv,sum net_revenue week of 2026-03-02,862.50 (finance),,,,,",
].join("\n");

const abCsv = [
  "variant,visits,conversions",
  "A,800,40",
  "B,820,49",
].join("\n");

function packReadme(title, bullets) {
  return [
    `Practice pack: ${title}`,
    "",
    "1. Unzip this folder.",
    "2. Open the CSV files in Excel (Data → From Text/CSV) or Google Sheets (File → Import).",
    "3. Convert ranges to Excel Tables where the lesson asks (Ctrl+T / Cmd+T).",
    "4. Keep a copy of every raw file before you clean.",
    "",
    ...bullets.map((b) => `- ${b}`),
    "",
    "From the Learn With Palla Analytics Foundations course, learnwithpalla.in",
    "",
  ].join("\n");
}

export const AF_PACKS = [
  {
    slug: "setup",
    title: "Analytics Foundations — setup",
    files: {
      "README.txt": packReadme("Setup", [
        "Create af-practice.xlsx and keep this folder beside it.",
        "orders_sample.csv is a tiny clean sample to prove your spreadsheet opens CSVs.",
      ]),
      "orders_sample.csv": [ordersHeader, ...ordersRows.slice(0, 5)].join("\n") + "\n",
      "regions.csv": regionsCsv + "\n",
    },
  },
  {
    slug: "m01",
    title: "Module 1 — Think like an analyst",
    files: {
      "README.txt": packReadme("Module 1", [
        "metric_cards_template.csv — fill four cards for your domain.",
        "validation_log_template.csv — copy rows as you check data.",
        "kpi_tree_template.txt — sketch your North Star tree in plain text or Excel.",
      ]),
      "metric_cards_template.csv": metricCardTemplate + "\n",
      "validation_log_template.csv": validationLogTemplate + "\n",
      "kpi_tree_template.txt": [
        "North Star:",
        "├─ Driver A",
        "│  ├─ Lever",
        "│  └─ Diagnostic",
        "└─ Driver B",
        "",
        "Decision this tree serves:",
        "Owner:",
        "Deadline:",
        "",
      ].join("\n"),
    },
  },
  {
    slug: "m02",
    title: "Module 2 — Excel for analyst work",
    files: {
      "README.txt": packReadme("Module 2", [
        "orders_dirty.csv — trim channel, fix types, remove the duplicate order_id, then pivot.",
        "regions.csv — practice XLOOKUP for region names.",
        "finance_weekly.csv — trusted totals for reconciliation.",
      ]),
      "orders_dirty.csv": [ordersHeader, ...ordersRows].join("\n") + "\n",
      "regions.csv": regionsCsv + "\n",
      "finance_weekly.csv": financeCsv + "\n",
    },
  },
  {
    slug: "m03",
    title: "Module 3 — Reason with numbers",
    files: {
      "README.txt": packReadme("Module 3", [
        "orders_dirty.csv — reuse for descriptive stats and mix checks.",
        "ab_variants.csv — rebuild the A/B comparison from totals.",
        "finance_weekly.csv — keep reconciling while you reason.",
      ]),
      "orders_dirty.csv": [ordersHeader, ...ordersRows].join("\n") + "\n",
      "ab_variants.csv": abCsv + "\n",
      "finance_weekly.csv": financeCsv + "\n",
    },
  },
  {
    slug: "m04",
    title: "Module 4 — Projects",
    files: {
      "README.txt": packReadme("Projects", [
        "Use metric_cards_template.csv and kpi_tree_template.txt for Project 1.",
        "Use orders_dirty.csv + regions.csv + finance_weekly.csv for Project 2.",
        "Use ab_variants.csv (or invent a claim on orders_dirty) for Project 3.",
      ]),
      "metric_cards_template.csv": metricCardTemplate + "\n",
      "kpi_tree_template.txt": [
        "North Star:",
        "├─ …",
        "└─ …",
        "Decision:",
        "Owner:",
        "",
      ].join("\n"),
      "orders_dirty.csv": [ordersHeader, ...ordersRows].join("\n") + "\n",
      "regions.csv": regionsCsv + "\n",
      "finance_weekly.csv": financeCsv + "\n",
      "ab_variants.csv": abCsv + "\n",
      "validation_log_template.csv": validationLogTemplate + "\n",
    },
  },
];
