import { overview, p, lead, ol, t, note } from "./_kit.js";

export default overview({
  id: "m11-overview",
  module: 14,
  title: "Module 14: Intermediate SQL Projects",
  subtitle: "Five business-reporting, reconciliation, recursion, and window-ranking projects across ShopNova and PeopleOps.",
  minutes: 5,
  introduction:
    "Put Intermediate SQL (Modules 5–9) into production-style briefs: pre-aggregated net category revenue, two-sided orphan reconciliation, recursive org charts, customer latest orders, and tied category leaderboards.",
  objectives: [
    "Avoid M:N fan-out completely when combining item revenue and return refunds",
    "Audit discrepancies asymmetrically across feeds using FULL OUTER JOIN / MySQL emulation",
    "Traverse hierarchies recursively and rank partitions cleanly using ROW_NUMBER and DENSE_RANK",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Where this module fits",
      blocks: [
        lead(
          "Projects 6–10 test multi-CTE data shaping and window functions on ShopNova orders, order_items, returns, and PeopleOps employees.",
        ),
        {
          type: "pages",
          ids: ["m10-review"],
          notes: ["Revisit Module 9 window framing or Module 7 recursion before starting Projects 6–10."],
        },
      ],
    },
    {
      id: "lessons",
      short: "The projects",
      title: "The 5 Intermediate SQL projects",
      minutes: 2,
      blocks: [
        p("Solve Projects 6–10 locally and reconcile every output against independent totals:"),
        {
          type: "pages",
          ids: ["m11-p01", "m11-p02", "m11-p03", "m11-p04", "m11-p05"],
          notes: [
            "Reconcile net category revenue without double-counting returns on multi-item orders.",
            "Expose both order 5018 (no items) and item 9025 (missing order) in one symmetric audit.",
            "Walk PeopleOps manager hierarchy with cycle protection across dialects.",
            "Select strictly one latest order per buyer with deterministic tie-breakers.",
            "Rank top-3 products per category with DENSE_RANK tie inclusion.",
          ],
        },
      ],
    },
    {
      id: "how",
      short: "How to work",
      title: "How to work through them",
      minutes: 2,
      blocks: [
        ol([
          t("Inspect intermediate CTE grain", "Confirm each helper CTE sits at 1 row per key before joining."),
          t("Check dialect branches", "Try both PostgreSQL/Oracle and MySQL rewrites where FULL OUTER JOIN or recursion differs."),
          t("Verify ties deliberately", "Test what DENSE_RANK includes on tied prices vs ROW_NUMBER."),
        ]),
        note("Reconcile to the dollar", "Net revenue sums should always match raw item revenue minus total refunds."),
      ],
    },
  ],
  takeaways: [
    "Aggregate independent child tables separately before combining them.",
    "Always pair window rankings with explicit CTE filtering and tie-breakers.",
  ],
  next: {
    id: "m11-p01",
    connection: "Start Project 6 to reconcile ShopNova net revenue per category.",
  },
});
