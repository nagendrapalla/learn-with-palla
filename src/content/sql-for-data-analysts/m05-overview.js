import { overview, p, ul } from "./_kit.js";

export default overview({
  id: "m05-overview",
  module: 5,
  title: "Module 5: Beginner SQL Projects",
  subtitle: "Eight standalone reporting and data-cleaning projects on the ShopNova dataset.",
  minutes: 5,
  introduction: "Put everything from Level 1 together. Each project gives you a real business request, acceptance criteria, and worked solutions across PostgreSQL, MySQL, and Oracle.",
  objectives: [
    "Write complete, production-ready reporting queries from scratch",
    "Handle NULLs, dirty strings, date ranges, and joins without guidance",
    "Reconcile your results against baseline totals",
  ],
  sections: [
    {
      id: "projects",
      short: "Projects",
      title: "The 8 Beginner Projects",
      blocks: [
        ul([
          "Project 1: Regional customer mailing list",
          "Project 2: Top-10 premium product catalogue",
          "Project 3: Quarterly shipped-orders audit",
          "Project 4: Clean order-status summary",
          "Project 5: Monthly revenue and order KPIs",
          "Project 6: Category and subcategory revenue breakdown",
          "Project 7: Order-size segmentation report",
          "Project 8: Win-back list of customers with zero orders",
        ]),
      ],
    },
  ],
  takeaways: ["Complete all 8 projects to finish Level 1: Beginner SQL."],
  next: { id: "m05-p01", label: "Project 1: Regional customer mailing list", connection: "Start with Project 1." },
});
