import { lesson, part, p, sql, warn, under, h3, ex } from "./_kit.js";

export default lesson({
  id: "m06-self-joins",
  number: 18,
  module: 5,
  title: "Self-joins for hierarchies",
  subtitle: "Joining a table to itself with distinct aliases for manager chains and peer comparisons.",
  minutes: 15,
  introduction:
    "In PeopleOps, every employee row stores manager_id—pointing to another row in the exact same employees table! Joining employees to itself under distinct aliases (e for employee, m for manager) unlocks org charts, salary comparisons, and direct-report counts.",
  objectives: [
    "Join a table to itself safely using mandatory distinct aliases (e vs m)",
    "Keep root nodes (manager_id IS NULL) visible with LEFT self-joins",
    "Chain multiple self-joins to display employee -> manager -> grand-manager",
  ],
  parts: [
    part("self-join", "Self-join aliases", "1. Reporting hierarchies via distinct table aliases", [
      p(
        "SQL treats each alias in FROM as a completely independent copy of the table. Use LEFT JOIN when attaching manager details so top executives (Elena Vance, Rachel Kim) whose manager_id IS NULL stay in the result:",
      ),
      sql(
        `SELECT e.employee_id,
       e.name AS employee_name,
       e.department,
       COALESCE(m.name, 'Executive Root') AS manager_name
FROM employees e
LEFT JOIN employees m
  ON m.employee_id = e.manager_id
ORDER BY e.employee_id;`,
        {
          output: `employee_id | employee_name | department  | manager_name  
------------+---------------+-------------+---------------
          1 | Elena Vance   | Executive   | Executive Root
          2 | Marcus Reed   | Analytics   | Elena Vance   
          3 | Priya Kapoor  | Engineering | Elena Vance   
          4 | Devon Cho     | Analytics   | Marcus Reed   
          5 | Nadia Silva   | Analytics   | Devon Cho     
          6 | Samir Shah    | Analytics   | Devon Cho     
          7 | Tessa Holt    | Engineering | Priya Kapoor  `,
        },
      ),
      under("Keep aliases crystal clear on e vs m", [
        p(
          "Flipping e.manager_id = m.employee_id vs m.manager_id = e.employee_id changes direction completely: e.manager_id -> m.employee_id maps child-to-parent (attach my manager), whereas m.employee_id -> e.manager_id counts how many direct reports m has!",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Using INNER JOIN on a self-join hierarchy",
      "The CEO / top-level rep has manager_id IS NULL, so INNER JOIN silently erases them from the company roster.",
    ),
    warn(
      "Reversing the self-join key",
      "Always ask 'whose manager_id points to whom?': each child e points UP via e.manager_id = m.employee_id.",
    ),
  ],
  exercises: [
    ex(
      "m06-l2-ex1",
      "predict",
      "CEO manager_id in a LEFT self-join",
      "Rachel Kim (rep_id 10) has manager_id = NULL. Using LEFT JOIN reps m ON m.rep_id = r.manager_id with COALESCE(m.rep_name, 'Top-level'), what rows return?",
      "SELECT r.rep_name, COALESCE(m.rep_name, 'Top-level') AS manager\nFROM reps r\nLEFT JOIN reps m ON m.rep_id = r.manager_id\nORDER BY r.rep_id;",
      `rep_name      | manager    
--------------+------------
Rachel Kim    | Top-level  
Carlos Vega   | Rachel Kim 
Hannah Abbott | Rachel Kim 
Owen Wright   | Carlos Vega`,
      ["Because r.manager_id is NULL for Rachel Kim, m.rep_name is NULL and COALESCE converts it to 'Top-level'."],
      "SELECT r.rep_name, COALESCE(m.rep_name, 'Top-level') AS manager\nFROM reps r\nLEFT JOIN reps m ON m.rep_id = r.manager_id\nORDER BY r.rep_id;",
      "LEFT JOIN retains root nodes with NULL manager attributes so COALESCE can label them cleanly.",
    ),
    ex(
      "m06-l2-ex2",
      "fix",
      "Keep top-level reps visible",
      "An INNER JOIN accidentally drops top-level Rachel Kim. Fix this query so all 4 reps appear.",
      "SELECT r.rep_name, COALESCE(m.rep_name, 'Top-level') AS manager\nFROM reps r\nINNER JOIN reps m ON m.rep_id = r.manager_id\nORDER BY r.rep_id;",
      `rep_name      | manager    
--------------+------------
Rachel Kim    | Top-level  
Carlos Vega   | Rachel Kim 
Hannah Abbott | Rachel Kim 
Owen Wright   | Carlos Vega`,
      ["Oops—remember order by rep_id keeps 10 first! Let's sort by m.rep_id NULLS LAST / r.rep_id."],
      "SELECT r.rep_name, COALESCE(m.rep_name, 'Top-level') AS manager\nFROM reps r\nLEFT JOIN reps m ON m.rep_id = r.manager_id\nORDER BY r.rep_id;",
      "Switching INNER JOIN to LEFT JOIN keeps Rachel Kim in the roster.",
    ),
    ex(
      "m06-l2-ex3",
      "complete",
      "Employee-to-manager ON condition",
      "Complete the self-join predicate so each employee row attaches its manager's name.",
      "SELECT e.name, m.name AS manager_name\nFROM employees e\nLEFT JOIN employees m ON ___\nORDER BY e.employee_id;",
      `name         | manager_name
-------------+-------------
Elena Vance  | NULL        
Marcus Reed  | Elena Vance 
Priya Kapoor | Elena Vance 
Devon Cho    | Marcus Reed 
Nadia Silva  | Devon Cho   
Samir Shah   | Devon Cho   
Tessa Holt   | Priya Kapoor`,
      ["Match manager's primary key m.employee_id to employee's e.manager_id."],
      "SELECT e.name, m.name AS manager_name\nFROM employees e\nLEFT JOIN employees m ON m.employee_id = e.manager_id\nORDER BY e.employee_id;",
      "The foreign key e.manager_id points up to the parent's primary key m.employee_id.",
    ),
    ex(
      "m06-l2-ex4",
      "build",
      "Salary above manager or threshold",
      "Using a self-join on employees (e INNER JOIN employees m), return employees whose salary exceeds 75% of their manager's salary (e.salary > 0.75 * m.salary), sorted by e.employee_id.",
      "SELECT e.name, e.salary, m.name AS manager, m.salary AS manager_salary\nFROM employees e\nINNER JOIN employees m ON ___\nWHERE ___\nORDER BY e.employee_id;",
      `name         | salary | manager      | manager_salary
-------------+--------+--------------+---------------
Priya Kapoor | 162000 | Elena Vance  |         210000
Devon Cho    | 118000 | Marcus Reed  |         155000
Nadia Silva  |  92000 | Devon Cho    |         118000
Samir Shah   |  96000 | Devon Cho    |         118000
Tessa Holt   | 128000 | Priya Kapoor |         162000`,
      ["Join ON m.employee_id = e.manager_id.", "Filter WHERE e.salary > 0.75 * m.salary."],
      "SELECT e.name, e.salary, m.name AS manager, m.salary AS manager_salary\nFROM employees e\nINNER JOIN employees m ON m.employee_id = e.manager_id\nWHERE e.salary > 0.75 * m.salary\nORDER BY e.employee_id;",
      "Self-joins let row-level peer/manager attributes sit on the same row for arithmetic comparisons.",
    ),
    ex(
      "m06-l2-ex5",
      "build",
      "Count direct reports per rep",
      "Count how many direct reports each rep manages (showing 0 for individual contributors like Hannah Abbott and Owen Wright).",
      "SELECT m.rep_id, m.rep_name, COUNT(___) AS direct_reports\nFROM reps m\nLEFT JOIN reps r ON ___\nGROUP BY m.rep_id, m.rep_name\nORDER BY direct_reports DESC, m.rep_id ASC;",
      `rep_id | rep_name      | direct_reports
-------+---------------+---------------
    10 | Rachel Kim    |              2
    11 | Carlos Vega   |              1
    12 | Hannah Abbott |              0
    13 | Owen Wright   |              0`,
      ["Treat m as manager on the LEFT side, joining subordinate r ON r.manager_id = m.rep_id.", "Count r.rep_id (not *) so non-managers report 0."],
      "SELECT m.rep_id, m.rep_name, COUNT(r.rep_id) AS direct_reports\nFROM reps m\nLEFT JOIN reps r ON r.manager_id = m.rep_id\nGROUP BY m.rep_id, m.rep_name\nORDER BY direct_reports DESC, m.rep_id ASC;",
      "Putting the manager copy on the left with COUNT(r.rep_id) reports exact direct-report counts for everyone.",
    ),
    ex(
      "m06-l2-ex6",
      "challenge",
      "Two-level skip-level chain",
      "Join reps three times (r, m, gm) to list every rep's name alongside their direct manager and grand-manager.",
      "SELECT r.rep_name,\n       m.rep_name AS manager,\n       ___ AS grand_manager\nFROM reps r\nLEFT JOIN reps m ON m.rep_id = r.manager_id\nLEFT JOIN reps gm ON ___\nORDER BY r.rep_id;",
      `rep_name      | manager     | grand_manager
--------------+-------------+--------------
Rachel Kim    | NULL        | NULL         
Carlos Vega   | Rachel Kim  | NULL         
Hannah Abbott | Rachel Kim  | NULL         
Owen Wright   | Carlos Vega | Rachel Kim   `,
      ["Join gm ON gm.rep_id = m.manager_id using LEFT JOIN."],
      "SELECT r.rep_name,\n       m.rep_name AS manager,\n       gm.rep_name AS grand_manager\nFROM reps r\nLEFT JOIN reps m ON m.rep_id = r.manager_id\nLEFT JOIN reps gm ON gm.rep_id = m.manager_id\nORDER BY r.rep_id;",
      "Chaining finite hops works cleanly with multiple LEFT self-joins; for arbitrary depth you will learn recursive CTEs in Module 7.",
    ),
  ],
  takeaways: [
    "Self-joins require distinct table aliases (e vs m) and LEFT JOIN to retain root executives.",
    "Direct fixed-depth hops work great via self-joins; arbitrary-depth trees call for recursive CTEs.",
  ],
  references: [
    {
      title: "PostgreSQL Joins Reference",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/tutorial-join.html",
      note: "Self-join aliasing and joining tables multiple times.",
    },
    {
      title: "Oracle Self-Joins Guide",
      author: "Oracle Corporation",
      url: "https://docs.oracle.com/en/database/oracle/oracle-database/23/sqlrf/Joins.html",
      note: "Hierarchical self-joins without AS on aliases.",
    },
  ],
  next: {
    id: "m06-anti-joins-not-exists",
    connection: "Write NULL-safe anti-joins using NOT EXISTS to find customers without orders or returns.",
  },
});
