import { overview } from "./_kit.js";

export default overview({
  id: "m47-overview",
  module: 47,
  title: "Module 47: ECMAScript 2016–2018",
  subtitle: "Array.includes, **, async/await, SharedArrayBuffer, object rest/spread and async iteration.",
  intro:
    "After ES2015's massive drop, TC39 switched to smaller yearly releases. ES2016–2018 delivered `async`/`await`, `Array.prototype.includes`, object rest/spread, `for await...of`, `Promise.finally`, and `SharedArrayBuffer` (plus its dramatic Spectre pause and COOP/COEP return).",
  fits:
    "Builds directly on Module 46's Promises and iterators to show how yearly ECMAScript releases polished asynchronous code and object ergonomics.",
  objectives: [
    "Use ES2016 (`Array.includes`, `**`) and ES2017 (`async`/`await`, `Object.entries`/`values`, `padStart`/`padEnd`)",
    "Apply ES2018 (`for await...of`, async generators, object rest/spread, `Promise.finally`, regex named captures)",
    "Explain `SharedArrayBuffer`, `Atomics`, Spectre mitigations, and COOP/COEP cross-origin isolation",
  ],
  ids: [
    "m47-es2016-2017",
    "m47-es2018",
    "m47-sharedarraybuffer",
    "m47-review",
    "m47-interview",
  ],
  notes: {
    "m47-es2016-2017": "Array.includes, exponentiation, async/await, padStart/padEnd and Object.entries/values.",
    "m47-es2018": "for-await-of, async generators, object rest/spread, Promise.finally and regex named captures.",
    "m47-sharedarraybuffer": "SAB initial ship, Spectre removal, re-enabling and COOP/COEP requirements.",
    "m47-review": "Recap, FeatureQuiz mini project, real-world case and 15-question quiz.",
    "m47-interview": "Q&A on async/await significance, ES2017 and ES2018 features.",
  },
  aside: [
    "The train model",
    "Since 2016, ECMAScript ships on a yearly 'train': only features that reach Stage 4 before the cutoff ride that year's release.",
  ],
  takeaways: [
    "ES2016 was intentionally tiny (`includes` and `**`), proving the annual release train worked.",
    "ES2017 `async`/`await` turned Promise chains into readable sequential-looking functions.",
    "ES2018 brought `...` rest/spread to objects, `Promise.prototype.finally`, and `for await...of`.",
  ],
  next: {
    id: "m47-es2016-2017",
    title: "ES2016 and ES2017: includes, ** and async/await",
    why: "Start with the first two annual releases and the syntax that transformed async JavaScript.",
  },
});
