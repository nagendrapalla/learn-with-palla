import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m23-state-machines",
  n: 89,
  module: 23,
  title: "Generators for state machines and async foundations",
  subtitle: "State machine pattern, cooperative yielding and historical role in async.",
  intro:
    "Because a generator freezes its program counter and local variables between .next() calls, it naturally models finite state machines—and before ES2017 introduced async/await, libraries like co used generators + yield Promise to write linear async code.",
  objectives: [
    "Implement a finite state machine cleanly as a generator",
    "Understand cooperative yielding for chunked workloads",
    "Explain how a tiny generator runner executes yielded Promises (the ancestor of async/await)",
  ],
  parts: [
    part(
      "01",
      "Finite state machines with generators",
      3,
      p(
        "Instead of a big `switch (this.state)` block, each `yield` represents a distinct state, and the next transition is obvious from reading top to bottom."
      ),
      code(
        `function* trafficLight() {
  while (true) {
    yield "GREEN";
    yield "YELLOW";
    yield "RED";
  }
}

const light = trafficLight();
console.log(light.next().value);
console.log(light.next().value);
console.log(light.next().value);
console.log(light.next().value);`,
        `GREEN
YELLOW
RED
GREEN`
      )
    ),
    part(
      "02",
      "Input-driven state transitions",
      2,
      p(
        "By inspecting the value passed into `yield`, a generator state machine can branch dynamically based on external events."
      ),
      code(
        `function* doorLock(pin) {
  let state = "LOCKED";
  while (true) {
    const input = yield state;
    if (state === "LOCKED" && input === pin) state = "UNLOCKED";
    else if (input === "lock") state = "LOCKED";
  }
}

const door = doorLock("1234");
console.log(door.next().value);
console.log(door.next("0000").value);
console.log(door.next("1234").value);
console.log(door.next("lock").value);`,
        `LOCKED
LOCKED
UNLOCKED
LOCKED`
      )
    ),
    part(
      "03",
      "How generators inspired async/await",
      3,
      p(
        "Before `async`/`await` arrived in ES2017, a small runner function would call `gen.next(val)`, wait for the yielded `Promise` to resolve, and feed the resolved value back into `gen.next(resolved)`."
      ),
      code(
        `function runAsync(genFn) {
  const gen = genFn();
  function step(nextArg) {
    const { value, done } = gen.next(nextArg);
    if (done) return Promise.resolve(value);
    return Promise.resolve(value).then(step);
  }
  return step();
}

const fetchNumber = (n) => Promise.resolve(n);

const total = await runAsync(function* () {
  const a = yield fetchNumber(10);
  const b = yield fetchNumber(32);
  return a + b;
});

console.log(total);`,
        `42`
      ),
      note(
        "Use native async/await in modern code",
        "Native async/await is faster, built into the engine, and handles stack traces cleanly. Understanding the generator runner demystifies how await pauses and resumes."
      )
    ),
  ],
  mistakes: [
    {
      title: "Forgetting to prime a state-machine generator with an initial .next()",
      body: "A generator does not reach its first yield until you call .next() once to enter the body.",
    },
    {
      title: "Using generator runners instead of async/await for new async code",
      body: "Use async/await for Promises; reserve generators (and async generators function*) for lazy pull-based sequences and streams.",
    },
  ],
  exercises: [
    ex(
      "m23-e3",
      "code",
      "Toggle switch state machine",
      "Write `function* toggleMachine(initial = 'OFF')` that yields its current state (`'OFF'` or `'ON'`) and flips state whenever `'toggle'` is passed to `.next('toggle')` (ignoring any other input).",
      `function* toggleMachine(initial = "OFF") {
  // your code here
}

const sw = toggleMachine();
console.log(sw.next().value);
console.log(sw.next("toggle").value);
console.log(sw.next("noop").value);
console.log(sw.next("toggle").value);`,
      `OFF
ON
ON
OFF`,
      [
        "Track `let state = initial;` inside `while (true)`.",
        "Assign `const action = yield state;` and flip `state` only when `action === 'toggle'`.",
      ],
      `export function* toggleMachine(initial = "OFF") {
  let state = initial;
  while (true) {
    const action = yield state;
    if (action === "toggle") {
      state = state === "OFF" ? "ON" : "OFF";
    }
  }
}

const sw = toggleMachine();
console.log(sw.next().value);
console.log(sw.next("toggle").value);
console.log(sw.next("noop").value);
console.log(sw.next("toggle").value);`,
      "Each next(action) resumes after yield state, inspects action, and yields the updated state on the next iteration.",
      {
        starter: `export function* toggleMachine(initial = "OFF") {
  // TODO
}`,
        packCode: `export function* toggleMachine(initial = "OFF") {
  let state = initial;
  while (true) {
    const action = yield state;
    if (action === "toggle") {
      state = state === "OFF" ? "ON" : "OFF";
    }
  }
}`,
        tests: `const sw = ex.toggleMachine("OFF");
assert.equal(sw.next().value, "OFF");
assert.equal(sw.next("toggle").value, "ON");
assert.equal(sw.next("ignore").value, "ON");
assert.equal(sw.next("toggle").value, "OFF");`,
      }
    ),
  ],
  takeaways: [
    "Generators express sequential state machines cleanly without manual state enums.",
    "Calling .next(input) feeds events into a paused generator state machine.",
    "Generator + Promise runners were the direct conceptual ancestor of async/await.",
  ],
  next: {
    id: "m23-review",
    title: "Module 23 review: infinite Fibonacci generator",
    why: "Consolidate generators, yield*, and state machines with a mini project and quiz.",
  },
});
