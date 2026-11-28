// Module 10, Project 7: Text-based quiz engine.
import { project, p, h3, ul, table } from "./_kit.js";

export default project({
  id: "m10-quiz-app",
  n: 52,
  base: 45,
  module: 10,
  title: "Project 7: Text-based quiz engine",
  subtitle: "Data-driven Question records, defensive options, answer validation and score breakdown",
  intro:
    "Separate quiz questions as clean immutable Question records rather than repetitive if/else code, validate option numbers safely against out-of-range input, and print immediate feedback plus final score percentage.",
  uses: "Modules 5, 6, 7 and 9: arrays, records, defensive copies and validation",
  minutes: 25,
  objectives: [
    "Represent each question cleanly as an immutable record with options and answer index",
    "Validate 1-based user option choices cleanly without ArrayIndexOutOfBoundsException",
    "Compute final percentage cleanly without integer truncation",
  ],
  plan: [
    p("Data-driven programs put content (questions, options, explanations) in an array of `Question` records so adding 50 more questions changes zero control-flow code."),
    h3("Flow"),
    ul("Print numbered question prompt and `1..N` choices.", "Keep re-prompting cleanly until user picks `1..options.length`.", "Show `Correct!` or `Incorrect — <explanation>` after each question, then print `Score: X / Y (PCT%)`."),
    table(["Piece", "Responsibility"],
      ["`record Question(...)`", "Validates `answerIndex` bounds and stores prompt, options, correct index, explanation."],
      ["`QuizEngine.run(Question[], Scanner)`", "Loops questions, validates choice `1..len`, prints feedback and summary."],
    ),
  ],
  project: {
    title: "QuizApp",
    goal: "A data-driven console quiz engine iterating over `Question[]` records with validated input and explanations.",
    requirements: [
      "Declare `record Question(String prompt, String[] options, int answerIndex, String explanation)` with defensive copying of `options` in compact constructor",
      "Re-prompt cleanly on invalid text or out-of-range numbers",
      "Print `Correct!` or `Incorrect: <explanation>` per question",
      "Print final score and rounded whole percentage: `Final: X/Y (PCT%)`",
    ],
    steps: [
      "Write `record Question` with compact validation and `Arrays.copyOf`.",
      "Write `askChoice(Scanner in, int max)` looping until a valid integer in `1..max` arrives.",
      "Iterate through `Question[] bank` in `runQuiz` and tally correct answers.",
    ],
    starter: {
      filename: "QuizApp.java",
      code: `import java.util.Arrays;\nimport java.util.Scanner;\n\nrecord Question(String prompt, String[] options, int answerIndex, String explanation) {}\n\npublic class QuizApp {\n    public static void main(String[] args) {\n        // TODO: build Question[] bank and run interactive quiz loop\n    }\n}\n`,
    },
    stretch: [
      "Track wrong questions and list missed topics at the end.",
      "Shuffle question order using a Fisher-Yates loop with `Random`.",
    ],
    solution: {
      filename: "QuizApp.java",
      stdin: "9\n1\n2\n3\n",
      output: "Q1: Which keyword prevents overriding?\n  1) final\n  2) static\n  3) private\nEnter 1..3\nCorrect!\nQ2: Which type stores exact currency?\n  1) double\n  2) BigDecimal\n  3) float\nCorrect!\nQ3: What closes resources automatically?\n  1) finally\n  2) System.gc\n  3) try-with-resources\nCorrect!\nFinal: 3/3 (100%)",
      code: `import java.util.Arrays;\nimport java.util.Scanner;\n\nrecord Question(String prompt, String[] options, int answerIndex, String explanation) {\n    Question {\n        if (options == null || options.length < 2) throw new IllegalArgumentException("Need >= 2 options");\n        if (answerIndex < 0 || answerIndex >= options.length) throw new IllegalArgumentException("Bad answerIndex");\n        options = Arrays.copyOf(options, options.length);\n    }\n\n    @Override public String[] options() {\n        return Arrays.copyOf(options, options.length);\n    }\n}\n\npublic class QuizApp {\n    static int readChoice(Scanner in, int max) {\n        while (in.hasNextLine()) {\n            try {\n                int pick = Integer.parseInt(in.nextLine().trim());\n                if (pick >= 1 && pick <= max) return pick - 1;\n            } catch (NumberFormatException ignored) {}\n            System.out.println("Enter 1.." + max);\n        }\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        Question[] bank = {\n            new Question("Which keyword prevents overriding?", new String[]{"final", "static", "private"}, 0, "final prevents method overriding."),\n            new Question("Which type stores exact currency?", new String[]{"double", "BigDecimal", "float"}, 1, "Use BigDecimal with String constructors."),\n            new Question("What closes resources automatically?", new String[]{"finally", "System.gc", "try-with-resources"}, 2, "try-with-resources closes AutoCloseable."), \n        };\n        int score = 0;\n        try (Scanner in = new Scanner(System.in)) {\n            for (int i = 0; i < bank.length; i++) {\n                Question q = bank[i];\n                String[] opts = q.options();\n                System.out.println("Q" + (i + 1) + ": " + q.prompt());\n                for (int j = 0; j < opts.length; j++) System.out.println("  " + (j + 1) + ") " + opts[j]);\n                int pick = readChoice(in, opts.length);\n                if (pick == q.answerIndex()) {\n                    score++;\n                    System.out.println("Correct!");\n                } else {\n                    System.out.println("Incorrect: " + q.explanation());\n                }\n            }\n        }\n        long pct = Math.round((score * 100.0) / bank.length);\n        System.out.println("Final: " + score + "/" + bank.length + " (" + pct + "%)");\n    }\n}`,
    },
    solutionNote:
      "Defensive copying in both the record's compact constructor and overridden options() keeps Question truly immutable even though arrays are mutable!",
  },
  extend: [
    "Parse questions from multi-line text blocks instead of inline arrays.",
    "Add difficulty weights per question (`int points`) and print weighted score.",
  ],
  takeaways: [
    "Data-driven `Question[]` records keep quiz engines extensible without duplicating print/check code.",
    "Remember even `record`s containing arrays need defensive copies in constructor and accessor.",
  ],
  next: {
    id: "m10-bank-account",
    connection: "Finish Module 10 with Project 8: a Bank Account Simulator pulling together invariants, BigDecimal and custom exceptions.",
  },
  references: [
    { title: "Effective Java (3rd ed.), Item 50 — Make Defensive Copies When Needed", author: "Joshua Bloch", year: 2018, note: "Defending mutable array components in immutable classes/records." },
  ],
});

