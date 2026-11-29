import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m42-behavioural",
  n: 163,
  module: 42,
  title: "Behavioural patterns: Observer, Command, Strategy and State",
  subtitle: "Observer/pub-sub, Command queue, Strategy selection and State machine.",
  intro:
    "Behavioural patterns organize communication and control flow: **Strategy** swaps algorithms via lookup tables instead of giant `switch` blocks; **Command** encapsulates actions as `{ execute, undo }` objects; and **Observer** decouples publishers from subscribers.",
  objectives: [
    "Replace branching `if/else` or `switch` chains with Strategy maps",
    "Implement undo/redo stacks using the Command pattern",
    "Model Observer/Pub-Sub cleanly without memory leaks",
  ],
  parts: [
    part(
      "01",
      "Strategy lookup tables and undoable Commands",
      3,
      p(
        "In JavaScript, a **Strategy** is simply a map from strategy name to function. Meanwhile, a **Command** packages an action's `execute()` and `undo()` functions so an editor or transaction manager can push executed commands onto an undo stack."
      ),
      code(
        `const pricingStrategies = {
  regular: (price) => price,
  member: (price) => price * 0.9,
  vip: (price) => price * 0.75,
};

function checkout(price, tier = "regular") {
  const fn = pricingStrategies[tier] ?? pricingStrategies.regular;
  return fn(price);
}

console.log(checkout(100, "member"), checkout(100, "vip"));`,
        `90 75`
      ),
      note(
        "State pattern vs Strategy",
        "Strategy lets the caller pick an algorithm; State lets an object change its own behavior internally as its state transitions (e.g. Draft -> Published -> Archived)."
      )
    ),
  ],
  mistakes: [
    {
      title: "Using `switch` statements for extensible formatting/pricing rules",
      body: "A Strategy object/Map lets new rules be registered without editing existing switch branches.",
    },
    {
      title: "Forgetting to clear the redo stack when a new Command executes after an undo",
      body: "In undo/redo managers, executing a new command after undoing must truncate any future redo history.",
    },
  ],
  exercises: [
    ex(
      "m42-e3",
      "code",
      "Command history with undo",
      "Write `createCommandHistory()` returning `{ run(cmd), undo() }` where each `cmd` has `{ execute(), undo() }`. `run(cmd)` executes `cmd` and pushes it onto the history stack; `undo()` pops the last command and calls its `undo()` (no-op if empty).",
      `function createCommandHistory() {
  // stack of { execute, undo } commands
}`,
      `10
15
10`,
      [
        "Keep `const stack = [];`.",
        "In `run(cmd)`, call `cmd.execute()` and `stack.push(cmd)`. In `undo()`, `const cmd = stack.pop(); cmd?.undo();`.",
      ],
      `export function createCommandHistory() {
  const stack = [];
  return {
    run(cmd) {
      cmd.execute();
      stack.push(cmd);
    },
    undo() {
      const cmd = stack.pop();
      cmd?.undo();
    },
  };
}

let count = 10;
const hist = createCommandHistory();
console.log(count);
hist.run({ execute: () => { count += 5; }, undo: () => { count -= 5; } });
console.log(count);
hist.undo();
console.log(count);`,
      "Encapsulating execute/undo pairs lets any mutation support undo cleanly without coupling the history stack to specific operations.",
      {
        starter: `export function createCommandHistory() {
  // TODO
}`,
        packCode: `export function createCommandHistory() {
  const stack = [];
  return {
    run(cmd) {
      cmd.execute();
      stack.push(cmd);
    },
    undo() {
      const cmd = stack.pop();
      cmd?.undo();
    },
  };
}`,
        tests: `let v = 0;
const h = ex.createCommandHistory();
h.run({ execute: () => { v += 3; }, undo: () => { v -= 3; } });
h.run({ execute: () => { v *= 2; }, undo: () => { v /= 2; } });
assert.equal(v, 6);
h.undo();
assert.equal(v, 3);
h.undo();
assert.equal(v, 0);
h.undo();
assert.equal(v, 0);`,
      }
    ),
  ],
  takeaways: [
    "Strategy lookup objects/Maps replace rigid switch statements.",
    "Command objects (`{ execute, undo }`) make undo/redo, queuing, and logging straightforward.",
    "Observer/Pub-Sub decouples event producers from consumers.",
  ],
  next: {
    id: "m42-architecture",
    title: "MVC/MVVM concepts, layered architecture and plugin systems",
    why: "Next, structure multi-layer apps with Dependency Injection and extensible middleware plugins.",
  },
});
