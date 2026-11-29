// JavaScript course, Module 13, Project 2: Number guessing game with score tracking.
import { project, ol, t } from "./_kit.js";

export default project({
  id: "m13-guessing-game",
  n: 49,
  base: 47,
  module: 13,
  title: "Project 2: Number guessing game with score tracking",
  subtitle: "Loops, conditionals and random number generation",
  intro:
    "Build an engine for a 1–100 number guessing game that tracks attempts, gives high/low hints, computes a score, and supports deterministic testing.",
  uses: "Modules 6, 7, 8 and 11 (conditionals, loops, functions, and Math.random)",
  objectives: [
    "Track guess history and attempt count in a game state object",
    "Give `\"too low\"`, `\"too high\"`, or `\"correct\"` feedback",
    "Simulate a full game loop with binary-search guesses",
  ],
  plan: [
    ol(
      t("Create game state", "`createGame(secret, maxAttempts = 7)` returns `{ secret, maxAttempts, guesses: [], won: false }`."),
      t("Handle each guess", "`makeGuess(game, guess)` records the guess, returns a hint, and marks `won = true` on match."),
      t("Score", "Award `100 - (attempts - 1) * 10` points when won, `0` otherwise."),
    ),
  ],
  project: {
    title: "Number Guessing Engine",
    goal: "Implement `createGame(secret)` and `playGuesses(secret, guesses)` that returns `{ won, attempts, score, hints }`.",
    requirements: [
      "Return `\"too low\"`, `\"too high\"`, or `\"correct\"` for each guess",
      "Stop accepting guesses once won or `maxAttempts` reached",
    ],
    steps: [
      "Loop over `guesses` with `for...of`.",
      "Push hint for each guess and `break` as soon as `guess === secret`.",
    ],
    starter: 'function playGuesses(secret, guesses, maxAttempts = 7) {\n  return { won: false, attempts: 0, score: 0, hints: [] };\n}\nconsole.log(JSON.stringify(playGuesses(42, [50, 25, 42])));',
    stretch: [
      "Write an automated binary-search solver that always finds `1..100` in at most 7 guesses.",
    ],
    solution: {
      code: 'function playGuesses(secret, guesses, maxAttempts = 7) {\n  const hints = [];\n  let won = false;\n  for (const g of guesses) {\n    if (hints.length >= maxAttempts) break;\n    if (g < secret) hints.push("too low");\n    else if (g > secret) hints.push("too high");\n    else {\n      hints.push("correct");\n      won = true;\n      break;\n    }\n  }\n  const attempts = hints.length;\n  const score = won ? Math.max(10, 100 - (attempts - 1) * 15) : 0;\n  return { won, attempts, score, hints };\n}\nconsole.log(JSON.stringify(playGuesses(42, [50, 25, 42])));',
      output: '{"won":true,"attempts":3,"score":70,"hints":["too high","too low","correct"]}',
      explanation: "Separating `playGuesses(secret, guesses)` from `Math.random()` makes the game logic 100% deterministic to test.",
    },
  },
  extend: [
    "Add `randomSecret(min = 1, max = 100)` using `Math.floor(Math.random() * (max - min + 1)) + min`.",
    "Track best score across multiple rounds.",
  ],
  takeaways: [
    "Passing inputs as parameters makes game engines easy to test without interactive stdin.",
  ],
  next: { id: "m13-grade-book", connection: "Move to Project 3: build a student grade book with averages and letter grades." },
});
