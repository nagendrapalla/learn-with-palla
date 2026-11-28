import { Blocks } from "../lesson-engine/ArticleLesson.jsx";
import { LessonContext } from "../lesson-engine/context.js";
import "../lesson-engine/article.css";

// Development only (/__blocks): every block of the hands-on lessons on one page, to look at while building.
// It is not part of the production build.
const blocks = [
  { type: "p", lead: true, text: "A short lead paragraph introduces the idea in plain words." },
  { type: "h3", text: "Code with output" },
  { type: "code", filename: "greet.py", code: 'def greet(name):\n    """Say hello."""\n    return f"Hello, {name}!"  # f-string\n\nfor n in ["Asha", "Ravi"]:\n    print(greet(n), len(n), 3.5)', output: "Hello, Asha! 4 3.5\nHello, Ravi! 4 3.5", since: "3.8" },
  { type: "code", lang: "bash", code: "$ python3 -m venv .venv\n$ source .venv/bin/activate" },
  { type: "code", lang: "repl", code: ">>> x = [1, 2, 3]\n>>> sum(x)\n6" },
  { type: "code", code: 'match command:\n    case "go":\n        print("going")\n    case _:\n        print("?")', since: "3.10" },
  { type: "code", lang: "java", filename: "Greet.java", code: '@SuppressWarnings("unused")\npublic class Greet {\n    public static void main(String[] args) {\n        var names = List.of("Asha", "Ravi"); // Java\n        names.forEach(n -> System.out.println("Hello, " + n));\n    }\n}', output: "Hello, Asha\nHello, Ravi", since: "21" },
  { type: "code", lang: "jshell", code: 'jshell> int x = 2 + 3;\nx ==> 5\njshell> "Java".toUpperCase()\n$2 ==> "JAVA"' },
  { type: "aside", tone: "warn", title: "Watch out", text: "A warning in the amber style." },
  { type: "exercise", id: "e1", n: 1, total: 2, kind: "predict", title: "What prints?", prompt: "Decide first, then run it.", code: "print(len('abc') * 2)", expected: "6", hints: ["len gives the number of characters.", "Multiply that by two."], solution: { code: "print(len('abc') * 2)", output: "6", explanation: "len('abc') is 3, so the answer is 6." } },
  { type: "exercise", id: "e2", n: 2, total: 2, kind: "challenge", title: "A harder one", prompt: "Write a function that counts vowels.", hints: ["Loop over the text."], solution: { code: "def vowels(t):\n    return sum(c in 'aeiou' for c in t.lower())" } },
  { type: "internals", title: "How Python finds a name", blocks: [{ type: "p", text: "Python looks in the local scope, then the enclosing scopes, then globals, then built-ins." }, { type: "code", code: "x = 1\nprint(x)" }] },
  { type: "qa", items: [
    { q: "What is the difference between a list and a tuple?", level: "basic", a: ["A list can change after it is created; a tuple cannot.", "Tuples can be dictionary keys when their items are hashable."] },
    { q: "What does the GIL do?", level: "advanced", a: "It lets only one thread run Python bytecode at a time in the standard build.", code: { code: "import threading\nprint(threading.active_count())", output: "1" } },
  ] },
  { type: "project", title: "Number guessing game", goal: "Build a game where the computer picks a number and you guess it.", requirements: ["Pick a random number from 1 to 100", "Tell the player higher or lower", "Count the guesses"], steps: ["Pick the number", "Read a guess", "Compare and respond", "Loop until correct"], starter: { filename: "guess.py", code: "import random\n\nsecret = random.randint(1, 100)\n" }, stretch: ["Limit the guesses", "Ask to play again"], solution: { code: "import random\nsecret = random.randint(1, 100)\nprint('done')" } },
  { type: "pack", slug: "setup", title: "Module practice pack", text: "Starter files and tests." },
  { type: "trace", caption: "Step through", code: "total = 0\nfor n in [1, 2]:\n    total = total + n\nprint(total)", steps: [
    { line: 1, vars: {}, out: "" }, { line: 2, vars: { total: "0" }, out: "" }, { line: 3, vars: { total: "0", n: "1" }, out: "" }, { line: 2, vars: { total: "1", n: "1" }, out: "" }, { line: 3, vars: { total: "1", n: "2" }, out: "" }, { line: 4, vars: { total: "3", n: "2" }, out: "" }, { line: 4, vars: { total: "3", n: "2" }, out: "3\n", done: true } ] },
  { type: "os", tabs: [{ os: "windows", blocks: [{ type: "p", text: "Windows steps." }] }, { os: "macos", blocks: [{ type: "p", text: "macOS steps." }] }, { os: "linux", blocks: [{ type: "p", text: "Linux steps." }] }] },
];

export default function BlocksPreview() {
  return (
    <LessonContext.Provider value={{ lesson: { title: "Preview" }, day: "preview" }}>
      <div className="art-layout"><article className="art" style={{ maxWidth: 820, margin: "0 auto", padding: 24 }}><Blocks blocks={blocks} /></article></div>
    </LessonContext.Provider>
  );
}
