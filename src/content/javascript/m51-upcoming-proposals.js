import { lesson, p, note, code, part, ex, table } from "./_kit.js";

export default lesson({
  id: "m51-upcoming-proposals",
  n: 199,
  module: 51,
  title: "Upcoming proposals: Temporal, pattern matching and Signals",
  subtitle: "Temporal (stage 3), pattern matching (stage 2), Signals, Records & Tuples and pipeline operator.",
  intro:
    "TC39's active pipeline targets JavaScript's biggest remaining pain points: replacing `Date` with `Temporal`, adding ergonomic `match` expressions, standardising reactive `Signals`, and exploring pipeline operators (`|>`).",
  objectives: [
    "Explain why `Temporal` replaces `Date` (immutability, IANA time zones, calendar arithmetic)",
    "Describe the goals of Pattern Matching, Signals, and the Hack-style Pipeline Operator",
    "Track why proposals like Records & Tuples evolve or get withdrawn in TC39",
  ],
  parts: [
    part(
      "01",
      "Temporal — fixing Date",
      3,
      p(
        "`Date` is mutable, 0-indexed for months, and poor at time zones. `Temporal` (Stage 3, shipping in browsers/Node behind flags or polyfills) provides immutable `PlainDate`, `PlainDateTime`, `ZonedDateTime`, and `Instant` types."
      ),
      code(
        `// Temporal API preview (Stage 3):
// const today = Temporal.PlainDate.from('2025-06-15');
// const nextWeek = today.add({ days: 7 });
// console.log(nextWeek.toString()); // '2025-06-22'
console.log('Temporal replaces mutable Date with immutable value types');`,
        `Temporal replaces mutable Date with immutable value types`
      )
    ),
    part(
      "02",
      "Pattern matching, Signals, and Pipeline operator",
      3,
      p(
        "Several high-interest proposals are in Stages 1–2 as library authors and engine teams refine their ergonomics:"
      ),
      table(
        ["Proposal", "Status", "Problem it solves"],
        ["`Temporal`", "Stage 3", "Immutable, timezone-aware dates and durations"],
        ["Pipeline (`|>`) ", "Stage 2", "Chaining nested transformations cleanly (`x |> f(%) |> g(%)`)"],
        ["Pattern Matching", "Stage 1/2", "Structural `match (val) { when { ok: true, data }: ... }`"],
        ["Signals", "Stage 1", "Shared reactive state primitive across frameworks (Angular, Vue, Solid, Preact)"],
        ["Records & Tuples", "Withdrawn / Evolved", "Replaced by Composites / deep-equality research due to GC/proxy complexity"]
      ),
      note(
        "Proposals can change or be withdrawn",
        "Even widely discussed proposals like Records & Tuples (`#{}` / `#[]`) can be withdrawn or reshaped when engine implementation reveals hidden costs."
      )
    ),
  ],
  mistakes: [
    {
      title: "Shipping Stage 1–2 syntax in production libraries without caution",
      body: "Stage 1 and Stage 2 syntax can still change incompatibly (as happened with decorators and pipeline syntax). Only rely on Stage 3+ for long-lived code.",
    },
  ],
  exercises: [
    ex(
      "m51-e3",
      "code",
      "Simulate a Temporal-style immutable PlainDate",
      "Write `plainDate(year, month, day)` returning a frozen `{ year, month, day, addDays(n) }` object (using UTC `Date` internally so it never mutates the original). Log `plainDate(2025, 6, 15).addDays(7)`'s `year, month, day`.",
      `function plainDate(year, month, day) { /* ... */ }`,
      `2025 6 22`,
      [
        "Store UTC timestamp `Date.UTC(year, month - 1, day)` inside `addDays(n)`.",
        "Freeze the returned object with `Object.freeze(...)`.",
      ],
      `function plainDate(year, month, day) {
  return Object.freeze({
    year,
    month,
    day,
    addDays(n) {
      const d = new Date(Date.UTC(year, month - 1, day + n));
      return plainDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
    },
  });
}
const next = plainDate(2025, 6, 15).addDays(7);
console.log(next.year, next.month, next.day);`,
      "Returning a new frozen object on addDays() mirrors Temporal's immutable design.",
      {
        starter: `function plainDate(year, month, day) {
  // return frozen { year, month, day, addDays(n) }
}`,
        packCode: `export function plainDate(year, month, day) {
  return Object.freeze({
    year,
    month,
    day,
    addDays(n) {
      const d = new Date(Date.UTC(year, month - 1, day + n));
      return plainDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
    },
  });
}`,
        tests: `const d1 = ex.plainDate(2025, 6, 15);
const d2 = d1.addDays(7);
assert.equal(d1.day, 15);
assert.equal(d2.day, 22);`,
      }
    ),
  ],
  takeaways: [
    "`Temporal` solves `Date`'s mutability, 0-indexed months, and time-zone bugs.",
    "Signals aim to unify reactive primitives across frontend frameworks.",
    "Wait until Stage 3+ before adopting experimental syntax in production.",
  ],
  next: {
    id: "m51-review",
    title: "Module 51 review",
    why: "Consolidate ES2025 and upcoming proposals with ES2025Workshop and a 15-question quiz.",
  },
});
