import { lesson, part, p, sql, warn, ex } from "./_kit.js";

export default lesson({
  id: "m06-self-joins",
  number: 26,
  module: 6,
  title: "Self-joins for hierarchies",
  subtitle: "Joining a table to itself to pair employees or reps with their managers.",
  minutes: 15,
  introduction: "In LeadForge `reps` or PeopleOps `employees`, each row has a `manager_id` pointing to another row in the same table. A self-join lets you display each rep alongside their manager's name.",
  objectives: ["Alias the same table twice in one query", "Use LEFT JOIN so top-level managers (NULL manager_id) are not dropped"],
  parts: [
    part("self-join", "Self-join", "1. Reps and their managers", [
      p("Use LEFT JOIN so the CEO/top-level rep (whose manager_id is NULL) still appears:"),
      sql(
`SELECT r.rep_name AS rep,
       m.rep_name AS manager
FROM reps r
LEFT JOIN reps m
  ON m.rep_id = r.manager_id
ORDER BY r.rep_name;`,
      ),
    ]),
  ],
  mistakes: [
    warn("INNER JOIN drops the CEO", "Using INNER JOIN on a self-join drops anyone with manager_id IS NULL. Always use LEFT JOIN."),
  ],
  exercises: [
    ex("m06-l2-ex1", "predict", "NULL manager_id", "What does manager show for the CEO in a LEFT self-join?", "LEFT JOIN reps m ON m.rep_id = r.manager_id", "NULL", ["No row matches manager_id = NULL."], "SELECT r.rep_name, COALESCE(m.rep_name, 'Top-level') AS manager FROM reps r LEFT JOIN reps m ON m.rep_id = r.manager_id;", "LEFT JOIN keeps the CEO with NULL manager."),
    ex("m06-l2-ex2", "fix", "Keep top-level reps", "Fix this self-join so reps without a manager still appear.", "SELECT r.rep_name, m.rep_name AS manager FROM reps r INNER JOIN reps m ON m.rep_id = r.manager_id;", "LEFT JOIN", ["Change INNER JOIN to LEFT JOIN."], "SELECT r.rep_name, m.rep_name AS manager FROM reps r LEFT JOIN reps m ON m.rep_id = r.manager_id;", "LEFT JOIN preserves rows with NULL manager_id."),
    ex("m06-l2-ex3", "complete", "Self-join key", "Complete the ON clause.", "FROM employees e LEFT JOIN employees m ON ___", "m.employee_id = e.manager_id", ["Match manager's employee_id to employee's manager_id."], "FROM employees e LEFT JOIN employees m ON m.employee_id = e.manager_id", "Pairs each employee with their manager."),
    ex("m06-l2-ex4", "build", "Employees earning more than manager", "Find employees whose salary > their manager's salary.", "SELECT e.name FROM employees e JOIN employees m ON m.employee_id = e.manager_id WHERE ___;", "e.salary > m.salary", ["Compare e.salary > m.salary."], "SELECT e.name FROM employees e JOIN employees m ON m.employee_id = e.manager_id WHERE e.salary > m.salary;", "Classic self-join comparison."),
    ex("m06-l2-ex5", "build", "Count direct reports", "Count how many direct reports each manager has.", "SELECT m.rep_name AS manager, COUNT(r.rep_id) AS direct_reports FROM reps m LEFT JOIN reps r ON r.manager_id = m.rep_id GROUP BY m.rep_id, m.rep_name;", "Direct report count", ["Group by manager and count r.rep_id."], "SELECT m.rep_name AS manager, COUNT(r.rep_id) AS direct_reports FROM reps m LEFT JOIN reps r ON r.manager_id = m.rep_id GROUP BY m.rep_id, m.rep_name;", "Counts direct reports per manager."),
    ex("m06-l2-ex6", "challenge", "Two-level manager", "Join reps a third time (gm) to show rep, manager, and grand-manager.", "SELECT r.rep_name, m.rep_name AS manager, gm.rep_name AS grand_manager FROM reps r LEFT JOIN reps m ON m.rep_id = r.manager_id LEFT JOIN reps gm ON ___;", "gm.rep_id = m.manager_id", ["Join gm on m.manager_id."], "SELECT r.rep_name, m.rep_name AS manager, gm.rep_name AS grand_manager FROM reps r LEFT JOIN reps m ON m.rep_id = r.manager_id LEFT JOIN reps gm ON gm.rep_id = m.manager_id;", "Walks two levels up the hierarchy."),
  ],
  takeaways: ["Always use LEFT JOIN for self-joins so root nodes (NULL manager_id) are preserved."],
  next: { id: "m06-anti-joins-not-exists", label: "Lesson 3: Anti-joins with NOT EXISTS", connection: "Write safe, NULL-proof anti-joins." },
});
