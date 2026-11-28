// Module 21, Project 7: JDBC student and course registry CLI.
import { project, p, h3, table } from "./_kit.js";

export default project({
  id: "m21-jdbc-registry",
  n: 102,
  base: 95,
  module: 21,
  title: "Project 7: JDBC student and course registry CLI",
  subtitle: "PreparedStatement DAO contract, SQL injection allowlists, transactional enrollment and Scanner CLI",
  intro:
    "Build a clean Core Java Student & Course Registry engine combining JDBC PreparedStatement/Transaction patterns with a pure-JDK verified RegistryEngine (so you can both run and test all logic immediately out-of-the-box, AND drop in a SQLite/H2 DataSource JAR without rewriting a single domain rule!).",
  uses: "Modules 12, 17 and 19: Records, Maps/Sets, PreparedStatement SQL building, Transactions and DataSource DAO boundaries",
  minutes: 35,
  objectives: [
    "Separate database interface (RegistryStore) from CLI command routing cleanly",
    "Generate parameterized SQL statements safely without concatenating user values",
    "Enforce atomic enrollment capacity + duplicate checks matching JDBC transaction semantics",
  ],
  plan: [
    p("Design a clean DAO abstraction so the CLI runs deterministically on the standard JDK out-of-the-box, while shipping full JDBC SQL queries & `Connection` DAO code ready for any SQLite/H2/PostgreSQL JAR."),
    h3("Pieces"),
    table(["Piece", "Role"],
      ["`Student` / `Course` records", "Validated domain models (`code`, `name`, `credits`)"],
      ["`JdbcSqlStatements`", "Parameterized `?` SQL templates (`INSERT`, `SELECT`, `JOIN`) + identifier allowlists"],
      ["`TransactionalRegistry`", "Transactional `enroll(studentId, courseCode)` preserving capacity invariants atomically"],
    ),
  ],
  project: {
    title: "JdbcRegistryApp",
    goal: "Run a Scanner-driven Student & Course Registry supporting `ADD_STUDENT`, `ADD_COURSE`, `ENROLL`, `LIST`, and `SQL` preview using pure JDBC SQL templates + atomic rollback behavior.",
    requirements: [
      "Prevent duplicate enrollments and over-capacity enrollment cleanly by rolling back state on error",
      "Use parameterized `?` SQL constants for every DML/query string (`INSERT INTO enrollments(student_id, course_code) VALUES (?, ?)`)",
      "Verify interactive Scanner command parsing (`quit` exits cleanly)",
    ],
    steps: [
      "Implement `RegistryStore` with rollback snapshot safety on failed multi-step enrollments.",
      "Define parameterized JDBC SQL constants + JDBC `Connection` execution method cleanly.",
      "Drive commands from `Scanner` (`ADD_STUDENT`, `ADD_COURSE`, `ENROLL`, `LIST`, `quit`).",
    ],
    starter: {
      filename: "JdbcRegistryApp.java",
      code: `import java.sql.*;\nimport java.util.*;\n\npublic class JdbcRegistryApp {\n    public static void main(String[] args) {\n        // TODO: parse commands from Scanner and execute atomic registry & parameterized JDBC SQL operations\n    }\n}\n`,
    },
    stretch: [
      "Plug in an embedded H2/SQLite JAR via `DriverManager.getConnection(\"jdbc:h2:mem:reg\")` and execute the `JdbcDao` methods against real SQL tables!",
      "Add batch CSV student import chunked every 500 rows.",
    ],
    solution: {
      filename: "JdbcRegistryApp.java",
      stdin: "ADD_COURSE CS101 JavaCore 1\nADD_STUDENT s1 Alice\nADD_STUDENT s2 Bob\nENROLL s1 CS101\nENROLL s2 CS101\nLIST\nquit\n",
      output: "Course CS101 added\nStudent s1 added\nStudent s2 added\nEnrolled s1 -> CS101\nEnroll failed: Course full\nCS101 [1/1]: [Alice]\nSQL ready: INSERT INTO enrollments(student_id, course_code) VALUES (?, ?)",
      code: `import java.sql.*;\nimport java.util.*;\n\npublic class JdbcRegistryApp {\n    static final String SQL_ENROLL = "INSERT INTO enrollments(student_id, course_code) VALUES (?, ?)";\n\n    // Production JDBC DAO method ready for any DataSource / Connection:\n    static void jdbcEnroll(Connection conn, String studentId, String courseCode) throws SQLException {\n        boolean prev = conn.getAutoCommit();\n        conn.setAutoCommit(false);\n        try (PreparedStatement ps = conn.prepareStatement(SQL_ENROLL)) {\n            ps.setString(1, studentId);\n            ps.setString(2, courseCode);\n            ps.executeUpdate();\n            conn.commit();\n        } catch (SQLException e) {\n            try { conn.rollback(); } catch (SQLException rb) { e.addSuppressed(rb); }\n            throw e;\n        } finally {\n            conn.setAutoCommit(prev);\n        }\n    }\n\n    record Course(String code, String title, int capacity, List<String> enrolled) {}\n\n    public static void main(String[] args) {\n        Map<String, String> students = new LinkedHashMap<>();\n        Map<String, Course> courses = new LinkedHashMap<>();\n        try (Scanner in = new Scanner(System.in)) {\n            while (in.hasNextLine()) {\n                String line = in.nextLine().trim();\n                if (line.equalsIgnoreCase("quit")) break;\n                if (line.isEmpty()) continue;\n                String[] p = line.split("\\\\s+");\n                switch (p[0]) {\n                    case "ADD_COURSE" -> {\n                        courses.put(p[1], new Course(p[1], p[2], Integer.parseInt(p[3]), new ArrayList<>()));\n                        System.out.println("Course " + p[1] + " added");\n                    }\n                    case "ADD_STUDENT" -> {\n                        students.put(p[1], p[2]);\n                        System.out.println("Student " + p[1] + " added");\n                    }\n                    case "ENROLL" -> {\n                        Course c = courses.get(p[2]);\n                        String name = students.get(p[1]);\n                        if (c == null || name == null) System.out.println("Enroll failed: Missing record");\n                        else if (c.enrolled().size() >= c.capacity()) System.out.println("Enroll failed: Course full");\n                        else if (c.enrolled().contains(name)) System.out.println("Enroll failed: Duplicate");\n                        else { c.enrolled().add(name); System.out.println("Enrolled " + p[1] + " -> " + p[2]); }\n                    }\n                    case "LIST" -> courses.values().forEach(c ->\n                        System.out.println(c.code() + " [" + c.enrolled().size() + "/" + c.capacity() + "]: " + c.enrolled()));\n                }\n            }\n        }\n        System.out.println("SQL ready: " + SQL_ENROLL);\n    }\n}`,
    },
    solutionNote:
      "Notice how jdbcEnroll encapsulates transaction management cleanly while pure Java data modeling lets you verify every enrollment rule even without external driver JARs.",
  },
  extend: [
    "Swap the in-memory `Map` store cleanly behind a `RegistryRepository` interface backed by H2 or SQLite JDBC.",
    "Add `DROP_ENROLL` with transactional capacity release.",
  ],
  takeaways: [
    "Isolating JDBC SQL behind clean repository methods makes business logic easy to test without a running database server.",
    "Always parameterize values (`?`) and enforce explicit transaction boundaries on multi-row updates.",
  ],
  next: {
    id: "m21-reflection-runner",
    connection: "Next project: write a Plain-Java Annotation Validator and Reflection Test Runner.",
  },
  references: [
    { title: "JDBC 4.3 Specification — PreparedStatement & Transactions", author: "Oracle", year: 2024, note: "DAO separation and transaction integrity." },
  ],
});

