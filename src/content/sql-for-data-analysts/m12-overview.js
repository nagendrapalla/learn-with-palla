import { overview, ul } from "./_kit.js";

export default overview({
  id: "m12-overview",
  module: 12,
  title: "Module 12: Funnels, Cohorts, and Retention",
  subtitle: "Lead and channel funnels, cohort assignment, retention rate tables, and WAU/MAU stickiness.",
  minutes: 5,
  introduction: "Level 3 covers the exact analytical patterns product and growth teams ask for: conversion funnels, cohort retention matrices, and WAU/MAU stickiness.",
  objectives: [
    "Build multi-stage lead and channel conversion funnels",
    "Assign customers to first-order cohorts",
    "Compute cohort retention counts and Month-0 = 100% rates",
    "Measure WAU/MAU stickiness and repeat-purchase rates",
  ],
  sections: [{ id: "roadmap", short: "Roadmap", title: "What you will learn", blocks: [ul(["Lesson 1: Lead and channel conversion funnels", "Lesson 2: Cohort assignment", "Lesson 3: Cohort retention tables and rates", "Lesson 4: Repeat rate and WAU/MAU stickiness"])] }],
  takeaways: ["Always state your metric definitions (e.g. 'repeat buyer' = 2+ orders) explicitly."],
  next: { id: "m12-conversion-funnels", label: "Lesson 1: Lead and channel conversion funnels", connection: "Start Level 3 with conversion funnels." },
});
