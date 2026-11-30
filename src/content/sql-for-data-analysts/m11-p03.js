import { makeSqlPage, part, ul, sqlTabs } from "./_kit.js";

export default makeSqlPage({
  id: "m11-p03",
  number: 47,
  module: 11,
  kind: "project",
  eyebrow: "Module 11 · Project 11",
  title: "Project 11: Org-chart depth with loop protection",
  subtitle: "Compute each employee's depth below the CEO without infinite loops.",
  minutes: 15,
  introduction: "PeopleOps wants the reporting depth of every employee, with a depth guard against management cycles.",
  objectives: ["Write a recursive CTE across dialects", "Guard against cycles with depth < 20"],
  sections: [
    part("brief", "Brief", "1. Requirements", [ul(["Columns: employee_id, depth", "Terminates safely on cycles"])]),
    part("solution", "Solution", "2. Worked solution", [
      sqlTabs(
        { type: "code", lang: "sql", code: "WITH RECURSIVE org AS (\n  SELECT employee_id, 0 AS depth FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.employee_id, o.depth + 1 FROM employees e JOIN org o ON o.employee_id = e.manager_id WHERE o.depth < 20\n)\nSELECT * FROM org;" },
        { type: "code", lang: "sql", code: "WITH RECURSIVE org AS (\n  SELECT employee_id, 0 AS depth FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.employee_id, o.depth + 1 FROM employees e JOIN org o ON o.employee_id = e.manager_id WHERE o.depth < 20\n)\nSELECT * FROM org;" },
        { type: "code", lang: "sql", code: "WITH org (employee_id, depth) AS (\n  SELECT employee_id, 0 AS depth FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.employee_id, o.depth + 1 FROM employees e JOIN org o ON o.employee_id = e.manager_id WHERE o.depth < 20\n)\nSELECT * FROM org;" },
      ),
    ]),
  ],
  takeaways: ["Always cap recursion depth."],
  next: { id: "m11-p04", label: "Project 4: Latest order per customer", connection: "Move on to Project 4." },
});
