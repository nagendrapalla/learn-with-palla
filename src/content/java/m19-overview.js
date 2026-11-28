// Java course, Module 19 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m19-overview",
  module: 19,
  title: "Module 19: JDBC — Core Database Connectivity",
  subtitle: "DriverManager & ServiceLoader, PreparedStatement SQL-injection safety, ResultSet mapping, transactions and DataSource",
  intro:
    "Java Database Connectivity (JDBC, java.sql and javax.sql) is part of the JDK standard library. Learning raw JDBC teaches you exactly what happens beneath every ORM: how drivers register, why PreparedStatement stops SQL injection, how transactions commit or roll back, and why DataSource pooling matters in production.",
  objectives: [
    "Explain the JDBC Driver / DriverManager / ServiceLoader SPI architecture and JDBC URL structure",
    "Prevent SQL injection completely with PreparedStatement parameterized bindings and map ResultSet rows using java.time",
    "Manage Connection.setAutoCommit(false), commit, rollback, Savepoint, isolation levels and executeBatch cleanly",
    "Separate DriverManager (CLI tools) from DataSource/pooling concepts and build clean, testable DAO methods without frameworks",
  ],
  fits:
    "Module 18 covered sockets and HTTP; Module 19 applies try-with-resources and java.time to relational databases with zero Spring/Hibernate, directly preparing the JDBC student registry project in Module 21.",
  before: ["m15-review", "m16-review"],
  beforeNotes: ["Remember java.sql.Date/Timestamp bridges from Module 15 and try-with-resources resource-closing rules from Module 9."],
  ids: [
    "m19-jdbc-architecture",
    "m19-prepared-statements-and-resultset",
    "m19-transactions-and-batching",
    "m19-datasource-and-dao-patterns",
    "m19-review",
    "m19-interview",
  ],
  notes: [
    "JDBC architecture, Type-4 thin drivers, ServiceLoader discovery, DriverManager.getConnection and LIFO closing.",
    "Statement vs PreparedStatement, SQL injection demos, NULL handling, java.time LocalDate/Instant mapping.",
    "Manual transactions, rollback in catch, Savepoints, isolation levels and executeBatch memory chunking.",
    "DataSource vs DriverManager, connection pool concepts, Connection leak guards and clean DAO signatures.",
    "A recap, SafeCourseDao mini project, SQL-injection + connection-leak real-world case and a 15-question quiz.",
    "Interview questions on Statement vs PreparedStatement, SQL injection, transactions, getObject(LocalDate) and connection pools.",
  ],
  aside: [
    "Zero-driver compile vs running against a DB",
    "All `java.sql.*` and `javax.sql.*` interfaces ship inside the standard JDK `java.sql` module! To connect to PostgreSQL, MySQL, H2 or SQLite at runtime, simply drop the vendor's Type-4 driver JAR onto `--class-path`.",
  ],
  takeaways: [
    "Module 19 has four lessons, a review with mini project and quiz, and an interview page.",
    "Pure JDK SQL/DAO helpers and parameter mappers compile cleanly into the Module 19 practice pack.",
  ],
  next: {
    id: "m19-jdbc-architecture",
    connection: "Start with JDBC drivers, ServiceLoader discovery, Connection URLs and closing order.",
  },
});

