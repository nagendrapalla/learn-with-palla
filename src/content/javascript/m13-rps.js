// JavaScript course, Module 13, Project 8: Rock-paper-scissors with statistics.
import { project, ol, t } from "./_kit.js";

export default project({
  id: "m13-rps",
  n: 55,
  base: 47,
  module: 13,
  title: "Project 8: Rock-paper-scissors with statistics",
  subtitle: "Functions, objects, random choices and running win/loss tallies",
  intro:
    "Finish Level 1 by building a Rock-Paper-Scissors game engine that validates moves, determines winners cleanly using a lookup table, and tracks win/loss/tie statistics across a match.",
  uses: "Modules 6, 8, 10, 11 and 12 (Map/object lookup, Error validation, and state updates)",
  objectives: [
    "Validate player choices against `[\"rock\", \"paper\", \"scissors\"]`",
    "Determine round outcomes cleanly without a 9-branch `if/else`",
    "Simulate a match and report win/loss/tie tallies and win rate",
  ],
  plan: [
    ol(
      t("Win table", "`const BEATS = { rock: \"scissors\", paper: \"rock\", scissors: \"paper\" };`."),
      t("Play round", "Validate both choices, return `\"tie\"`, `\"win\"`, or `\"loss\"`."),
      t("Track stats", "Tally `{ wins, losses, ties }` across rounds."),
    ),
  ],
  project: {
    title: "Rock-Paper-Scissors Engine",
    goal: "Implement `playMatch(rounds)` taking `[playerMove, cpuMove]` pairs and returning `{ wins, losses, ties }`.",
    requirements: [
      "Throw `Error` on invalid move names",
      "Determine winner with `BEATS[p] === c`",
    ],
    steps: [
      "Define `BEATS` map/object.",
      "Implement `judgeRound(player, cpu)`.",
      "Aggregate rounds in `playMatch(rounds)`.",
    ],
    starter: 'function playMatch(rounds) { return { wins: 0, losses: 0, ties: 0 }; }\nconsole.log(JSON.stringify(playMatch([["rock", "scissors"], ["paper", "paper"], ["rock", "paper"]])));',
    stretch: [
      "Add `cpuMove(rng = Math.random)` to pick randomly from `[\"rock\", \"paper\", \"scissors\"]`.",
    ],
    solution: {
      code: 'const BEATS = new Map([["rock", "scissors"], ["paper", "rock"], ["scissors", "paper"]]);\nfunction judgeRound(player, cpu) {\n  if (!BEATS.has(player) || !BEATS.has(cpu)) throw new Error("Invalid move");\n  if (player === cpu) return "tie";\n  return BEATS.get(player) === cpu ? "win" : "loss";\n}\nfunction playMatch(rounds) {\n  const stats = { wins: 0, losses: 0, ties: 0 };\n  for (const [p, c] of rounds) {\n    const res = judgeRound(p, c);\n    if (res === "win") stats.wins++;\n    else if (res === "loss") stats.losses++;\n    else stats.ties++;\n  }\n  return stats;\n}\nconsole.log(JSON.stringify(playMatch([["rock", "scissors"], ["paper", "paper"], ["rock", "paper"]])));',
      output: '{"wins":1,"losses":1,"ties":1}',
      explanation: "Encoding game rules in a 3-entry `Map` eliminates repetitive `if/else` chains.",
    },
  },
  extend: [
    "Compute win percentage excluding ties.",
  ],
  takeaways: [
    "Congratulations on completing Level 1! Move to Level 2 (Module 14) to master closures, `this`, prototypes, async/await, and the DOM.",
  ],
  next: { id: "m14-overview", connection: "Level 1 complete! Continue to Level 2, Module 14: Advanced Functions." },
});
