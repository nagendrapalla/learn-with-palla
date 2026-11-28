import { overview } from "./_kit.js";

export default overview({
  id: "m22-overview", module: 22,
  title: "Module 22: Python Internals and Execution Model",
  subtitle: "Compilation, the syntax tree, bytecode, frames, namespaces and the import system",
  intro: "Module 22 opens the box. By the end you can follow a program from source text to a running result, read and rewrite its syntax tree, disassemble a function, walk the call stack, state the exact order in which names and attributes are found, and trace an import from the cache to the loader.",
  objectives: ["Describe the stages from source text to execution in CPython", "Parse, walk and transform a syntax tree with the ast module", "Read a code object and the output of dis, and say what a stack machine is", "Walk frames and namespaces, and state the lookup order for names and attributes", "Follow an import through sys.modules, finders and loaders", "Say which of these details are CPython’s and may change"],
  fits: "Levels 1 and 2 taught you to use Python. Level 3 teaches you why it behaves as it does. The execution model is the base for everything after it: memory, concurrency, performance and the language’s advanced features all depend on what you learn here.",
  before: ["m21-overview"], beforeNotes: ["Level 2 comes first. This module relies on functions, classes, generators and the standard library."],
  ids: ["m22-execution-pipeline", "m22-ast", "m22-bytecode", "m22-frames-namespaces", "m22-import-system", "m22-review", "m22-interview"],
  notes: ["Tokens, tree, bytecode and the interpreter loop; compile, exec and eval.", "The ast module: parse, walk, visit and transform.", "Code objects, dis and the stack machine.", "Frames, the call stack, namespaces, lookup order and the object model.", "sys.modules, finders, loaders, specs and importlib.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Practice packs", "Most exercises come with tests in the practice pack. Write your answers in exercises.py, and run python -m unittest -v. Some details here, such as bytecode, change between Python versions, and the lessons say so."],
  takeaways: ["Module 22 has five lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m22-execution-pipeline", connection: "Start with the path from text to a running program." },
});
