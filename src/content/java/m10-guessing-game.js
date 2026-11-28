// Module 10, Project 2: Number guessing and scoring game.
import { project, p, h3, ul, note, table } from "./_kit.js";

export default project({
  id: "m10-guessing-game",
  n: 47,
  base: 45,
  module: 10,
  title: "Project 2: Number guessing and scoring game",
  subtitle: "Random targets, bounded guesses, scoring rules and deterministic testability",
  intro:
    "Build a number guessing game picking a secret target from 1 to 100, validating out-of-range or non-numeric guesses without losing a turn, giving High/Low hints, and awarding points when solved within 7 tries.",
  uses: "Modules 4, 8 and 9: loops, Random, parsing and validation",
  minutes: 25,
  objectives: [
    "Generate bounded random integers cleanly with java.util.Random",
    "Make randomized logic deterministic in tests using an explicit seed or target parameter",
    "Validate integer ranges and NumberFormatException cleanly inside a game loop",
  ],
  plan: [
    p("Separating the target selection (`new Random(seed)` vs live `ThreadLocalRandom`) lets you test the exact same game logic deterministically."),
    h3("Rules"),
    ul("Secret number sits in `1..100` (`rng.nextInt(1, 101)` in Java 17+).", "Player gets `7` attempts; non-numeric or `< 1` / `> 100` guesses warn cleanly without consuming a turn.", "Score equals `(8 - attemptsUsed) * 10` on a win, or `0` on exhaustion."),
    table(["Method", "Responsibility"],
      ["`playRound(int target, Scanner in)`", "Runs up to 7 valid guesses, prints feedback, returns round score."],
      ["`main(String[] args)`", "Reads optional seed arg (default deterministic `7L` for reproducible test) and runs one round."],
    ),
  ],
  project: {
    title: "GuessingGame",
    goal: "Interactive 1..100 guessing game giving 7 valid attempts, `Too low!` / `Too high!` clues, and a final score.",
    requirements: [
      "Reject non-integers (`Enter a whole number 1..100`) and out-of-range integers (`Must be between 1 and 100`) without counting them as attempts",
      "Print `Too low!` or `Too high!` on valid misses",
      "Print `Correct in N tries! Score: S` on win, or `Out of tries! Number was T` after 7 valid misses",
    ],
    steps: [
      "Write `int playRound(int target, Scanner in)` with a `while (attempts < 7)` loop.",
      "Parse each line inside `try/catch (NumberFormatException)` and validate range `1..100` before `attempts++`.",
      "Compute `score = (8 - attempts) * 10` when `guess == target`.",
    ],
    starter: {
      filename: "GuessingGame.java",
      code: `import java.util.Random;\nimport java.util.Scanner;\n\npublic class GuessingGame {\n    static int playRound(int target, Scanner in) {\n        // TODO: allow up to 7 valid guesses in 1..100\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        // Use a seeded Random here for predictable testing; switch to new Random() when playing!\n        int target = new Random(7L).nextInt(1, 101); // 37\n        try (Scanner in = new Scanner(System.in)) {\n            playRound(target, in);\n        }\n    }\n}\n`,
    },
    stretch: [
      "Wrap `playRound` in a `Play again? (yes/no)` outer loop tracking `bestScore`.",
      "Add difficulty levels (`Easy 1..50`, `Normal 1..100`, `Hard 1..500`) using an `enum`.",
    ],
    solution: {
      filename: "GuessingGame.java",
      stdin: "abc\n150\n50\n25\n37\n",
      output: "Guess a number (1-100):\nEnter a whole number 1..100\nMust be between 1 and 100\nToo high!\nToo low!\nCorrect in 3 tries! Score: 50",
      code: `import java.util.Random;\nimport java.util.Scanner;\n\npublic class GuessingGame {\n    static int playRound(int target, Scanner in) {\n        int attempts = 0;\n        System.out.println("Guess a number (1-100):");\n        while (attempts < 7 && in.hasNextLine()) {\n            String line = in.nextLine().trim();\n            int guess;\n            try {\n                guess = Integer.parseInt(line);\n            } catch (NumberFormatException e) {\n                System.out.println("Enter a whole number 1..100");\n                continue;\n            }\n            if (guess < 1 || guess > 100) {\n                System.out.println("Must be between 1 and 100");\n                continue;\n            }\n            attempts++;\n            if (guess == target) {\n                int score = (8 - attempts) * 10;\n                System.out.println("Correct in " + attempts + " tries! Score: " + score);\n                return score;\n            }\n            System.out.println(guess < target ? "Too low!" : "Too high!");\n        }\n        System.out.println("Out of tries! Number was " + target);\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        long seed = args.length > 0 ? Long.parseLong(args[0]) : 7L;\n        int target = new Random(seed).nextInt(1, 101); // for seed 7: 37\n        try (Scanner in = new Scanner(System.in)) {\n            playRound(target, in);\n        }\n    }\n}`,
    },
    solutionNote:
      "Passing target directly into playRound(target, in) makes the game logic easy to verify deterministically, while new Random().nextInt(1, 101) makes live games unpredictable.",
  },
  extend: [
    "Track cumulative session wins and average attempts across rounds.",
    "Save `bestScore` in memory across replays using a `do-while` loop.",
  ],
  takeaways: [
    "Validate input before incrementing attempt counters so typos never penalize the user.",
    "Accepting a deterministic seed or `target` parameter makes random code testable.",
  ],
  next: {
    id: "m10-student-manager",
    connection: "Next project: manage structured records and search/sort arrays in a Student Record & Grade Manager.",
  },
  references: [
    { title: "Java API Documentation — java.util.Random.nextInt(int, int)", author: "Oracle", year: 2024, note: "Bounded nextInt(origin, bound) added in JDK 17." },
  ],
});

