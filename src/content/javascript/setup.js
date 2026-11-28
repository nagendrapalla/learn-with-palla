// JavaScript course: Set up JavaScript on your computer (the "Start here" page).
import { makeJavaScriptPage, osTabs, sh, code, p, lead, h3, ul, t, note, under, pack, ex, table } from "./_kit.js";

const hello = `const name = "JavaScript";
console.log(\`Hello, \${name}!\`);`;

export default makeJavaScriptPage({
  id: "setup",
  number: 0,
  module: 0,
  kind: "setup",
  eyebrow: "Start here",
  packSlug: "setup",
  packTitle: "Set up JavaScript on your computer",
  title: "Set up JavaScript on your computer",
  subtitle: "Install Node.js, choose an editor and run your first script",
  introduction:
    "Every lesson in this course ends with practice you run on your own computer. This page gets you ready: install Node.js 20 LTS or newer, check that node works in your terminal, and run a .mjs file you wrote yourself.",
  minutes: 15,
  objectives: [
    "Install Node.js 20 LTS or newer on Windows, macOS or Linux",
    "Check which version of Node.js is active from your terminal",
    "Run a .mjs file from the terminal and use the interactive node REPL",
    "Open the browser DevTools Console for quick experiments",
    "Know what the exercises, hints and JavaScript practice packs look like",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Why you practise on your own computer",
      blocks: [
        lead("Reading about JavaScript teaches you very little. Running it, reading error stack traces, and changing a line to see what happens teaches you a lot. That is why each lesson here is short and ends with exercises you run yourself."),
        p("You will copy code from the page, save it in a `.mjs` file, and run it with `node` in your terminal (or paste browser examples into your browser DevTools Console). Nothing runs inside this website, so there is nothing to wait for and nothing to sign in to."),
        ul(
          t("What you need", "A computer running Windows, macOS or Linux, any modern browser, an internet connection for the install, and about fifteen minutes."),
          t("Which version", "The course targets modern ECMAScript (ES2024/ES2025) on Node.js 20 LTS or newer. Features from newer editions carry a badge such as “ES 2024+”."),
          t("What it costs", "Nothing. Node.js, VS Code and browser DevTools are all free."),
        ),
      ],
    },
    {
      id: "install",
      short: "Install",
      title: "Install Node.js",
      minutes: 5,
      blocks: [
        p("JavaScript runs in two places: inside your web browser and on your computer via [Node.js](https://nodejs.org/). Installing Node.js lets you run `.mjs` scripts from your terminal and run the automated tests in every practice pack."),
        osTabs({
          windows: [
            p("Download the **LTS** installer from [nodejs.org](https://nodejs.org/) and run it with default options, or install via WinGet in PowerShell:"),
            sh("winget install OpenJS.NodeJS.LTS", "Installs Node.js LTS via WinGet."),
            p("After installation, close and reopen your terminal so `node` is on your `PATH`."),
          ],
          macos: [
            p("Download the **LTS** `.pkg` installer from [nodejs.org](https://nodejs.org/), or install with Homebrew in Terminal:"),
            sh("brew install node@22", "Installs Node.js via Homebrew."),
          ],
          linux: [
            p("We recommend installing Node.js LTS via [nvm](https://github.com/nvm-sh/nvm) or your distribution's package manager (for example NodeSource on Ubuntu/Debian):"),
            sh("curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash\nnvm install --lts", "Installs nvm and the latest Node.js LTS release."),
          ],
        }),
        note("Use .mjs files for ES modules", "Saving your practice files with the `.mjs` extension tells Node.js to treat them as modern ES modules (`import`/`export`, top-level `await`, strict mode by default) without needing a `package.json` file."),
      ],
    },
    {
      id: "check",
      short: "Check",
      title: "Check that it works",
      minutes: 2,
      blocks: [
        p("Open a terminal and ask `node` for its version. You want v20.0.0 or newer (v22 or v24 LTS is ideal)."),
        sh("node --version", "Exact version number depends on the machine.", { output: "v22.x.x", outputLabel: "You should see something like" }),
        p("You can also run a one-liner directly with `-e` to confirm JavaScript executes:"),
        sh('node -e "console.log(2 + 3)"', "Runs a quick expression in Node.js.", { output: "5", outputLabel: "You should see" }),
      ],
    },
    {
      id: "editor",
      short: "Editor",
      title: "Choose an editor",
      minutes: 1,
      blocks: [
        p("JavaScript files are plain text, so any text editor works. A code editor adds syntax highlighting, instant error underlines, and a built-in terminal."),
        ul(
          t("Visual Studio Code", "A free, fast editor ([download](https://code.visualstudio.com/)) with built-in JavaScript support and an integrated terminal (`Ctrl+``)."),
          t("Any editor you already like", "If it saves plain `.mjs` files, it works. Run `node file.mjs` from your terminal."),
        ),
        note("One habit worth starting now", "Create a folder called `js-practice` and keep your files inside it. Always open your terminal in that folder when running scripts."),
      ],
    },
    {
      id: "first-file",
      short: "First file",
      title: "Run your first JavaScript file",
      minutes: 3,
      blocks: [
        p("In your `js-practice` folder, create a file named `hello.mjs` with these two lines:"),
        code(hello, "Hello, JavaScript!", { filename: "hello.mjs" }),
        p("Open a terminal in that folder and run it with `node`:"),
        sh("node hello.mjs", "Runs hello.mjs shown above."),
        {
          type: "trace",
          caption: "JavaScript executes top to bottom, one statement at a time",
          code: 'const name = "Asha";\nconst greeting = `Hello, ${name}`;\nconsole.log(greeting);\nconsole.log(greeting.length);',
          steps: [
            { line: 1, vars: {}, out: "" },
            { line: 2, vars: { name: '"Asha"' }, out: "" },
            { line: 3, vars: { name: '"Asha"', greeting: '"Hello, Asha"' }, out: "" },
            { line: 4, vars: { name: '"Asha"', greeting: '"Hello, Asha"' }, out: "Hello, Asha\n" },
            { line: 4, vars: { name: '"Asha"', greeting: '"Hello, Asha"' }, out: "Hello, Asha\n11\n", done: true },
          ],
        },
        h3("The interactive prompt (Node REPL & Browser Console)"),
        p("Run `node` with no filename in your terminal to open an interactive Read-Eval-Print Loop (REPL). Type an expression and press Enter; type `.exit` (or press `Ctrl+D`) to leave. In any browser, press `F12` (or `Cmd+Option+J` on macOS) and open the **Console** tab for the same experience inside a web page."),
        under("What happens when you run node hello.mjs",
          p("Node.js embeds Google's **V8** JavaScript engine (the same engine inside Chrome). V8 parses your source code into an Abstract Syntax Tree, compiles it to Ignition bytecode, and runs it — optimising hot functions on the fly with its JIT compiler."),
          p("You will explore how V8 executes code in Module 1 and in depth in Module 31."),
        ),
      ],
    },
    {
      id: "practice",
      short: "Practice",
      title: "How practice works in this course",
      minutes: 4,
      blocks: [
        p("Every lesson ends with six exercises across five kinds. Try these four now to confirm your Node.js setup and practice-pack workflow work."),
        ul(
          t("Predict", "Read the code and decide what it prints (or whether it throws) before running it."),
          t("Fix the bug", "The code throws an error or prints the wrong result. Read the message and fix it."),
          t("Complete the code", "Most of the script is written. Fill in the missing piece."),
          t("Build", "Write a function or script from a clear specification."),
          t("Challenge", "A slightly harder problem combining the lesson's ideas."),
        ),
        ex(
          "predict-math", "predict", "Which operator goes first?",
          "Do not run this yet. Decide what it prints, then save it as `predict-math.mjs` and run `node predict-math.mjs`.",
          "console.log(2 + 3 * 4);", "14",
          ["Multiplication is performed before addition, just as in arithmetic."],
          "console.log(2 + 3 * 4);",
          "3 * 4 evaluates to 12 first, then 2 + 12 gives 14.",
          { filename: "predict-math.mjs" },
        ),
        ex(
          "fix-syntax", "fix", "A missing closing quote",
          "Save this as `broken.mjs` and run `node broken.mjs`. Read the SyntaxError and fix it so it prints `Hello, JavaScript!`.",
          'console.log("Hello, JavaScript!);', "Hello, JavaScript!",
          ["Read the error: SyntaxError: Invalid or unexpected token points to the unclosed string literal."],
          'console.log("Hello, JavaScript!");',
          "Every string literal opened with `\"` must be closed with a matching `\"`.",
          { filename: "broken.mjs", verify: false, reason: "Starter code has a deliberate SyntaxError." },
        ),
        ex(
          "complete-name", "complete", "Fill the gap",
          "Replace `___` so the script prints `Hello, Asha!`.",
          'const name = "Asha";\nconsole.log(`Hello, ${___}!`);', "Hello, Asha!",
          ["Put the variable name `name` inside `${...}`."],
          'const name = "Asha";\nconsole.log(`Hello, ${name}!`);',
          "Template literals interpolate expressions inside `${...}`.",
          { filename: "gap.mjs", verify: false, reason: "Placeholder ___ is not defined on purpose." },
        ),
        ex(
          "build-greet", "build", "Write a greeting function",
          "Complete `greet(name)` so it returns `\"Hello, <name>!\"` (for example, `greet(\"Asha\")` returns `\"Hello, Asha!\"`). Download the practice pack below to run the built-in Node tests.",
          'function greet(name) {\n  return "";\n}\n\nconsole.log(greet("Asha"));',
          "Hello, Asha!",
          ["Use a template literal: `` `Hello, ${name}!` ``."],
          'function greet(name) {\n  return `Hello, ${name}!`;\n}\n\nconsole.log(greet("Asha"));',
          "Returning a string instead of logging directly lets both your script and the test suite verify the result.",
          {
            filename: "greet-demo.mjs",
            starter: 'export function greet(name) {\n  // Return "Hello, " followed by name and "!"\n  return "";\n}',
            packCode: 'export function greet(name) {\n  return `Hello, ${name}!`;\n}',
            tests: 'assert.equal(ex.greet("Asha"), "Hello, Asha!");\nassert.equal(ex.greet("Ravi"), "Hello, Ravi!");',
          },
        ),
        h3("JavaScript practice packs (zero dependencies)"),
        p("Practice packs hold `exercises.mjs` (functions to complete) and `test.mjs` (using Node's built-in `node:test` and `node:assert/strict`). Unzip the folder, open a terminal inside it, and run:"),
        pack("setup", "Setup practice pack", "One starter exercise and its built-in Node tests to verify your setup works."),
        sh("node --test test.mjs", "Runs the learner's downloaded pack; the answer key is verified separately."),
      ],
    },
    {
      id: "trouble",
      short: "If it fails",
      title: "If something does not work",
      minutes: 1,
      blocks: [
        table(
          ["Where", "What to try"],
          ["“node: command not found”", "Close and reopen your terminal after installing Node.js so PATH updates."],
          ["“Cannot use import statement outside a module”", "Rename the file from `.js` to `.mjs` so Node treats it as an ES module."],
          ["Node version is older than 20", "Install the latest LTS release from nodejs.org or via `nvm install --lts`."],
        ),
      ],
    },
  ],
  takeaways: [
    "Node.js 20 LTS or newer lets you run JavaScript scripts and built-in tests directly from your terminal.",
    "Use the `.mjs` extension for ES modules (`import`/`export`, strict mode by default).",
    "Run scripts with `node file.mjs`, or start `node` with no arguments for the interactive REPL.",
    "Course practice packs use Node's built-in `node --test test.mjs` — zero npm packages required.",
  ],
  next: { id: "m01-overview", connection: "With Node.js installed and your first script running, start Module 1 to learn what JavaScript is and how the engine runs it." },
  references: [
    { title: "Node.js Official Downloads", author: "OpenJS Foundation", url: "https://nodejs.org/", note: "Official LTS installers for Windows, macOS and Linux." },
    { title: "Node.js Test Runner (node:test)", author: "Node.js Documentation", url: "https://nodejs.org/api/test.html", note: "Built-in zero-dependency test runner used by practice packs." },
    { title: "MDN: First steps with JavaScript", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/What_is_JavaScript", note: "Browser and language fundamentals." },
  ],
});
