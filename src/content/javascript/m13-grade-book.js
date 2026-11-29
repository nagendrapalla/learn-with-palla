// JavaScript course, Module 13, Project 3: Student grade book.
import { project, ol, t } from "./_kit.js";

export default project({
  id: "m13-grade-book",
  n: 50,
  base: 47,
  module: 13,
  title: "Project 3: Student grade book",
  subtitle: "Arrays, objects and reduce for statistics",
  intro:
    "Build a student grade book that computes each student's average and letter grade, ranks the class, and computes class-wide min/max/mean statistics.",
  uses: "Modules 6, 9, and 10 (arrays, objects, map, reduce, toSorted, and destructuring)",
  objectives: [
    "Compute averages with `reduce` while guarding empty score arrays",
    "Map numeric averages to letter grades (`A`–`F`)",
    "Rank students immutably with `toSorted`",
  ],
  plan: [
    ol(
      t("Student summary", "`summarizeStudent({ name, scores })` computes `avg` and `grade`."),
      t("Class report", "`classReport(students)` computes per-student summaries, class average, and top student."),
    ),
  ],
  project: {
    title: "Student Grade Book",
    goal: "Implement `summarizeStudent(student)` and `rankClass(students)` returning students sorted by average descending.",
    requirements: [
      "Handle empty `scores` (`avg: 0, grade: \"F\"`)",
      "Do not mutate the input `students` array",
    ],
    steps: [
      "Compute `avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0`.",
      "Map `avg` to `A` (>=90), `B` (>=80), `C` (>=70), `D` (>=60), `F`.",
      "Sort summaries with `.toSorted((a, b) => b.avg - a.avg || a.name.localeCompare(b.name))`.",
    ],
    starter: 'function rankClass(students) {\n  return [];\n}\nconsole.log(JSON.stringify(rankClass([{ name: "Asha", scores: [90, 100] }, { name: "Ravi", scores: [75, 85] }])));',
    stretch: [
      "Compute overall class mean, highest score, and pass rate.",
    ],
    solution: {
      code: 'function toLetter(avg) {\n  if (avg >= 90) return "A";\n  if (avg >= 80) return "B";\n  if (avg >= 70) return "C";\n  if (avg >= 60) return "D";\n  return "F";\n}\nfunction rankClass(students) {\n  return students\n    .map(({ name, scores }) => {\n      const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;\n      return { name, avg: Math.round(avg * 10) / 10, grade: toLetter(avg) };\n    })\n    .toSorted((a, b) => b.avg - a.avg || a.name.localeCompare(b.name));\n}\nconsole.log(JSON.stringify(rankClass([{ name: "Asha", scores: [90, 100] }, { name: "Ravi", scores: [75, 85] }])));',
      output: '[{"name":"Asha","avg":95,"grade":"A"},{"name":"Ravi","avg":80,"grade":"B"}]',
      explanation: "Composing `map` and `toSorted` keeps the grade book pure and easy to extend.",
    },
  },
  extend: [
    "Add weighted categories (homework 40%, exams 60%).",
  ],
  takeaways: [
    "Combining `map`, `reduce`, and `toSorted` turns raw student records into a ranked report cleanly.",
  ],
  next: { id: "m13-contact-manager", connection: "Move to Project 4: build an immutable CRUD contact manager." },
});
