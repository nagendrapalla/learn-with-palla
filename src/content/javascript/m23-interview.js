import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m23-interview",
  module: 23,
  title: "Module 23 interview questions",
  about: "generators, yield, next(value), yield* and async foundations",
  basic: [
    a(
      "What is a generator function in JavaScript?",
      "basic",
      "A function declared with function* that can pause execution with yield and resume later with .next(), preserving its local variables and position. Calling it returns a Generator object implementing both the iterable and iterator protocols."
    ),
    a(
      "What is the difference between yield and return in a generator?",
      "basic",
      "yield pauses the generator and emits { value, done: false }. return ends the generator and emits { value, done: true }, which for-of and spread ignore."
    ),
  ],
  intermediate: [
    a(
      "How do you pass data back into a generator?",
      "intermediate",
      "Pass an argument to gen.next(value). That value becomes the result of the yield expression where the generator was paused. The first next() call only starts the body, so its argument is ignored.",
      code(
        `function* echo() {
  const name = yield "Who?";
  yield \`Hello, \${name}\`;
}
const g = echo();
console.log(g.next().value);
console.log(g.next("Ada").value);`,
        `Who?
Hello, Ada`
      )
    ),
    a(
      "What is the difference between yield and yield*?",
      "intermediate",
      "yield emits a single value as-is. yield* delegates to another iterable or generator, forwarding every yielded value and even .return()/.throw() calls."
    ),
  ],
  advanced: [
    a(
      "How do generators relate to async/await?",
      "advanced",
      "Before ES2017 async/await, libraries like co ran a generator that yielded Promises: a driver waited for each yielded Promise to settle and fed its resolved value back into gen.next(result) (or gen.throw(err)). async/await built this pattern directly into the language."
    ),
  ],
  takeaways: [
    "Explain lazy start: calling gen() does not run the body until the first .next().",
    "Trace two-way next(value) clearly.",
    "Distinguish yield from yield* delegation.",
  ],
  next: {
    id: "m24-overview",
    title: "Module 24: ES6 Modules",
    why: "Next, organize code across files with static import/export and dynamic import().",
  },
});
