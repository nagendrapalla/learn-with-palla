// Python course: Set up Python on your computer (the "Start here" page).
// Steps follow the official Python documentation for Windows, macOS and Linux (see the references).
import { makePythonPage } from "./_kit.js";

const hello = 'print("Hello, Python!")';

export default makePythonPage({
  id: "setup",
  number: 0,
  module: 0,
  kind: "setup",
  eyebrow: "Start here",
  packSlug: "setup",
  title: "Set up Python on your computer",
  subtitle: "Install Python, choose an editor and run your first file",
  introduction:
    "Every lesson in this course ends with practice you do on your own computer. This page gets you ready: install Python, check that it works, and run a file you wrote yourself.",
  minutes: 15,
  objectives: [
    "Install Python on Windows, macOS or Linux",
    "Check which version of Python you have",
    "Create a file, run it from the terminal and read its output",
    "Open the interactive prompt and leave it again",
    "Know what the exercises, hints and practice packs in this course look like",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Why you practise on your own computer",
      blocks: [
        { type: "p", lead: true, text: "Reading about code teaches you very little. Running it, changing it and breaking it teaches you a lot. That is why each lesson here is short and each one finishes with exercises for you to do." },
        { type: "p", text: "You will copy code from the page, run it in a terminal and compare what you see with the output shown under the code. Nothing runs inside this website, so there is nothing to wait for and nothing to sign in to. The code runs on your machine, with the same Python you would use at work." },
        { type: "list", items: [
          { title: "What you need", text: "A computer running Windows, macOS or Linux, an internet connection for the install, and about fifteen minutes." },
          { title: "Which Python", text: "The course is written for Python 3.12 or newer, and most lessons also run on 3.11. When a lesson needs a newer version, the code shows a badge such as “Python 3.10+”." },
          { title: "What it costs", text: "Nothing. Python and every tool on this page are free." },
        ] },
      ],
    },
    {
      id: "install",
      short: "Install",
      title: "Install Python",
      minutes: 4,
      blocks: [
        { type: "p", text: "Choose your system. The page remembers your choice, so the other system-specific steps on this page switch with it." },
        { type: "os", tabs: [
          { os: "windows", blocks: [
            { type: "p", text: "On Windows, Python is installed with the Python install manager. It is the tool the Python documentation recommends, and it gives you the python and py commands." },
            { type: "list", style: "numbered", items: [
              "Open python.org/downloads, or search for Python in the Microsoft Store. The two give you the same program.",
              "From python.org, double-click the file you downloaded and choose Install. From the Store, press Install.",
              "Open a terminal (search for Terminal or PowerShell in the Start menu) and type the command below.",
            ] },
            { type: "code", lang: "bash", code: "python", verify: false, reason: "Opens the interactive prompt, which needs a keyboard.", note: "If the manager asks whether to install a Python version, say yes. To see what is available, run py list --online. To add a version, run py install followed by the version number." },
            { type: "aside", tone: "warn", title: "If the Microsoft Store opens, or you see “command not found”", text: "Open Start, search for Manage app execution aliases, and make sure the Python entries are switched on. If they already are, switch them off and on again. Then check that py works, and that your PATH still contains %UserProfile%\\AppData\\Local\\Microsoft\\WindowsApps." },
            { type: "p", text: "The first time you install a version, the manager may offer to add a folder to your PATH. You can say no and keep using py. Adding it also makes commands that include the version number, such as python3.15, available." },
          ] },
          { os: "macos", blocks: [
            { type: "p", text: "On macOS, use the installer from python.org. It is a single package that works on Apple Silicon and Intel Macs." },
            { type: "list", style: "numbered", items: [
              "Download the macOS installer from python.org/downloads and open it.",
              "Click through the introduction, licence and installation type steps, then Install. You will be asked for your administrator password.",
              "When it finishes, open the Python folder inside Applications and double-click Install Certificates.command. A Terminal window opens, installs the security certificates Python uses for secure connections, and tells you when it is done.",
              "Open Terminal and use the python3 command, as shown in the next section.",
            ] },
            { type: "aside", title: "About the Python that is already on your Mac", text: "macOS can have a python3 of its own, installed with Apple’s developer tools. Leave it alone: other software relies on it. Once you install from python.org, the python3 in your terminal normally comes from the new install. The next section shows how to check." },
          ] },
          { os: "linux", blocks: [
            { type: "p", text: "Most Linux distributions come with Python already installed, and every other one has it as a package. Check first, as shown in the next section. If python3 is missing, install it with your package manager." },
            { type: "code", lang: "bash", code: "# Debian, Ubuntu and similar\nsudo apt update\nsudo apt install python3\n\n# Fedora, RHEL and similar\nsudo dnf install python3", verify: false, reason: "Installs system packages." },
            { type: "p", text: "If your distribution ships a Python older than 3.11, install a newer one from python.org or with your distribution’s tools, as the official documentation describes. Do not remove the Python that came with the system, because parts of the system depend on it." },
          ] },
        ] },

        { type: "h3", text: "Another way: install Python with uv" },
        { type: "p", text: "uv is a free command-line tool from Astral that downloads and manages Python versions for you, and runs your files with them. It works the same way on every system, you can keep several Python versions side by side, and a version you no longer want is easy to remove. Many developers use it as their everyday Python tool. If the steps above worked, you do not need it yet. If they did not, or you like the idea, here is the route." },
        { type: "p", text: "Step one is to install uv itself. Use the line for your system." },
        { type: "os", tabs: [
          { os: "windows", blocks: [
            { type: "code", lang: "bash", code: 'powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"', verify: false, reason: "Downloads and installs software." },
            { type: "p", text: "That downloads uv’s installer script and runs it. If you would rather use a package manager, winget does the same job:" },
            { type: "code", lang: "bash", code: "winget install --id=astral-sh.uv -e", verify: false, reason: "Installs software." },
          ] },
          { os: "macos", blocks: [
            { type: "code", lang: "bash", code: "curl -LsSf https://astral.sh/uv/install.sh | sh", verify: false, reason: "Downloads and installs software." },
            { type: "p", text: "If you use Homebrew, brew install uv does the same job." },
          ] },
          { os: "linux", blocks: [
            { type: "code", lang: "bash", code: "curl -LsSf https://astral.sh/uv/install.sh | sh", verify: false, reason: "Downloads and installs software." },
            { type: "p", text: "If curl is not installed, wget works too: wget -qO- https://astral.sh/uv/install.sh | sh" },
          ] },
        ] },
        { type: "aside", title: "A word of care", text: "Those commands download a script and run it straight away. That is the documented way to install uv, and it is worth knowing what it means. You can read the script first by opening the address in your browser or by piping it to less (or more in PowerShell) instead of running it. The installer also adds uv to your PATH, so open a new terminal window afterwards." },
        { type: "p", text: "Step two is to ask uv for Python. The first line installs the latest version. The second installs one you name. The third lists what is available and what you already have." },
        { type: "code", lang: "bash", code: "uv python install\nuv python install 3.12\nuv python list", verify: false, reason: "Downloads Python." },
        { type: "p", text: "uv gets its Python builds from a project called python-build-standalone, because Python itself does not publish ready-made binaries for every system. You do not need to manage them yourself. You will also see that you did not have to install Python before this step: uv fetches a version whenever one is needed." },
        { type: "p", text: "Step three is to run a file. uv finds a suitable Python and uses it, so you type uv run in front of the file name on every system. You will try this in the next sections." },
        { type: "code", lang: "bash", code: "uv run hello.py", verify: false, reason: "Same program as hello.py below, which is checked." },
        { type: "aside", tone: "warn", title: "Typing python after a uv install", text: "By default, uv puts only a version-numbered command on your PATH, for example python3.15, not plain python or python3. Use uv run, or the numbered command. uv can also add python and python3 with uv python install --default, but its documentation marks that option as experimental, so this course does not rely on it." },
      ],
    },
    {
      id: "check",
      short: "Check",
      title: "Check that it works",
      minutes: 2,
      blocks: [
        { type: "p", text: "Ask Python for its version. Use the command for your system: python on Windows (or py), and python3 on macOS and Linux." },
        { type: "os", tabs: [
          { os: "windows", blocks: [{ type: "code", lang: "bash", code: "python --version", output: "Python 3.x.y", outputLabel: "You should see something like", verify: false, reason: "The version number depends on the machine." }] },
          { os: "macos", blocks: [{ type: "code", lang: "bash", code: "python3 --version", output: "Python 3.x.y", outputLabel: "You should see something like", verify: false, reason: "The version number depends on the machine." }] },
          { os: "linux", blocks: [{ type: "code", lang: "bash", code: "python3 --version", output: "Python 3.x.y", outputLabel: "You should see something like", verify: false, reason: "The version number depends on the machine." }] },
        ] },
        { type: "p", text: "If you installed Python with uv, ask uv to run it instead. It works on every system." },
        { type: "code", lang: "bash", code: "uv run python --version", output: "Python 3.x.y", outputLabel: "You should see something like", verify: false, reason: "The version number depends on the machine." },
        { type: "p", text: "The numbers after the 3 will differ. What matters is the first two: 3.12 or higher is ideal, and 3.11 will do. If you see 3.10 or lower, install a newer version before you go on." },
        { type: "p", text: "Prefer to let Python answer the question? Start Python, paste the line below, and press Enter." },
        { type: "code", lang: "repl", code: ">>> import sys\n>>> sys.version_info >= (3, 11)\nTrue", note: "True means your Python is new enough. False means it is older than 3.11." },
      ],
    },
    {
      id: "editor",
      short: "Editor",
      title: "Choose an editor",
      minutes: 1,
      blocks: [
        { type: "p", text: "Python files are plain text, so any text editor can write them. A code editor adds colour, indentation help and a built-in terminal, which makes learning easier. Any of these is a fine choice, and you can change your mind later." },
        { type: "list", items: [
          { title: "Visual Studio Code", text: "A free, popular editor. Install it, then add the Python extension from the Extensions panel. It has a terminal inside, so you can write and run in one window." },
          { title: "IDLE", text: "A small editor that is part of Python on many systems. Nothing else to install, and it has its own prompt and a Run command." },
          { title: "Any editor you already like", text: "If it can save a file with a .py ending, it works. Run the file from a terminal as shown below." },
        ] },
        { type: "aside", title: "One habit worth starting now", text: "Make a folder for this course, for example python-practice, and keep every file you write inside it. You will open a terminal in that folder to run your files." },
      ],
    },
    {
      id: "first-file",
      short: "First file",
      title: "Run your first file",
      minutes: 3,
      blocks: [
        { type: "p", text: "In your python-practice folder, create a file called hello.py containing one line." },
        { type: "code", filename: "hello.py", code: hello, output: "Hello, Python!" },
        { type: "p", text: "Open a terminal in that folder, then run the file with the command for your system." },
        { type: "os", tabs: [
          { os: "windows", blocks: [{ type: "code", lang: "bash", code: "python hello.py", verify: false, reason: "Same program as hello.py above, which is checked." }] },
          { os: "macos", blocks: [{ type: "code", lang: "bash", code: "python3 hello.py", verify: false, reason: "Same program as hello.py above, which is checked." }] },
          { os: "linux", blocks: [{ type: "code", lang: "bash", code: "python3 hello.py", verify: false, reason: "Same program as hello.py above, which is checked." }] },
        ] },
        { type: "p", text: "Installed with uv? Run the file with uv run hello.py on any system, as in the install section." },
        { type: "p", text: "If you see Hello, Python! you have a working setup. The step-through below shows what Python did with a slightly longer file. Press Next to move one line at a time, or Play to watch it run." },
        {
          type: "trace",
          caption: "Python reads the file from the top and runs one line at a time",
          code: 'name = "Asha"\ngreeting = "Hello, " + name\nprint(greeting)\nprint(len(greeting))',
          steps: [
            {"line": 1, "vars": {}, "out": ""},
            {"line": 2, "vars": {"name": "'Asha'"}, "out": ""},
            {"line": 3, "vars": {"name": "'Asha'", "greeting": "'Hello, Asha'"}, "out": ""},
            {"line": 4, "vars": {"name": "'Asha'", "greeting": "'Hello, Asha'"}, "out": "Hello, Asha\n"},
            {"line": 4, "vars": {"name": "'Asha'", "greeting": "'Hello, Asha'"}, "out": "Hello, Asha\n11\n", "done": true},
          ],
        },
        { type: "p", text: "Each name on the left of an equals sign becomes a variable, which is Python remembering a value for you. Notice that a line changes nothing until it has run: the highlighted line is the one about to run. Printed text appears only when print runs." },
        { type: "h3", text: "The interactive prompt" },
        { type: "p", text: "Run Python on its own, with no file, and it waits for you at a >>> prompt. Type an expression and it shows the answer straight away. That makes it a good place to try small ideas." },
        { type: "code", lang: "repl", code: ">>> 2 + 3\n5\n>>> \"py\" * 3\n'pypypy'", note: "Do not type the >>> part. Copy sends only what you would type." },
        { type: "p", text: "To leave, type exit() and press Enter. You can also press Ctrl+D on macOS and Linux, or Ctrl+Z and then Enter on Windows." },
        { type: "internals", title: "What happens when you run python hello.py", blocks: [
          { type: "p", text: "The python command starts a program called the interpreter. It reads your file, turns the text into an internal form it can run, and then carries out the instructions one at a time, from the top. Because it works through the file on each run, you can edit a file, save it and run it again straight away, with no separate build step." },
          { type: "p", text: "You will meet this in detail in Module 1 and, much later, in the module on how Python runs your code." },
        ] },
      ],
    },
    {
      id: "environments",
      short: "Environments",
      title: "Virtual environments, briefly",
      minutes: 1,
      blocks: [
        { type: "p", text: "A virtual environment is a private folder of Python packages for one project, so projects cannot disturb each other. You do not need one for the first modules. Module 8 teaches them properly. This is only so you have seen the commands." },
        { type: "os", tabs: [
          { os: "windows", blocks: [
            { type: "code", lang: "bash", code: "python -m venv .venv\n.venv\\Scripts\\Activate.ps1\ndeactivate", verify: false, reason: "Creates a folder and changes the shell." },
            { type: "p", text: "That is the PowerShell command. In the older Command Prompt, use .venv\\Scripts\\activate.bat instead. If PowerShell refuses to run the script, allow scripts you wrote or downloaded with the first command below, then try again." },
            { type: "code", lang: "bash", code: "Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser", verify: false, reason: "Changes a Windows setting." },
          ] },
          { os: "macos", blocks: [{ type: "code", lang: "bash", code: "python3 -m venv .venv\nsource .venv/bin/activate\ndeactivate", verify: false, reason: "Creates a folder and changes the shell." }] },
          { os: "linux", blocks: [
            { type: "code", lang: "bash", code: "python3 -m venv .venv\nsource .venv/bin/activate\ndeactivate", verify: false, reason: "Creates a folder and changes the shell." },
            { type: "p", text: "On some distributions, such as Debian and Ubuntu, creating the environment can stop with a message that a package is missing. Install the package the message names (it is usually python3-venv) and run the command again." },
          ] },
        ] },
        { type: "p", text: "With uv, uv venv creates the same .venv folder in one step, and you activate it the same way. uv pip install then adds packages to it. Unlike pip, uv expects you to be inside an environment before it installs packages." },
        { type: "p", text: "While an environment is active, your prompt starts with its name, and python means the Python inside that environment. Type deactivate to leave it." },
      ],
    },
    {
      id: "practice",
      short: "Practice",
      title: "How practice works in this course",
      minutes: 4,
      blocks: [
        { type: "p", text: "Every lesson ends with six exercises that come in five kinds. Here is one of each kind you will meet, so you know what to expect. Try them now. They only need the setup you just finished." },
        { type: "list", items: [
          { title: "Predict", text: "Read the code and say what it prints before you run it. Then run it and see." },
          { title: "Fix the bug", text: "The code is broken. Find out why, and repair it." },
          { title: "Complete the code", text: "Most of the code is there. Fill in the gap." },
          { title: "Build", text: "Write a small piece from a description." },
          { title: "Challenge", text: "A harder problem that combines what you have learned." },
        ] },
        { type: "p", text: "Each exercise has hints you can open one at a time, and a solution that stays closed until you want it. Tick “I solved it” when you are done. That tick is saved in your browser, so you can see your progress when you return." },
        {
          type: "exercise", id: "predict-math", kind: "predict", title: "Which operator goes first?",
          prompt: "Do not run this yet. Decide what it prints, then save it as predict.py and run it to check.",
          code: "print(2 + 3 * 4)", filename: "predict.py", expected: "14",
          hints: ["Multiplication is done before addition, just as in school arithmetic."],
          solution: { code: "print(2 + 3 * 4)", output: "14", explanation: "3 * 4 is 12, and then 2 + 12 is 14. Without the rule that multiplication comes first, you would get 20." },
        },
        {
          type: "exercise", id: "fix-quote", kind: "fix", title: "One quote too few",
          prompt: "This file will not run. Save it as broken.py, run it, read the error message, and fix it so that it prints Hello, Python!",
          code: 'print("Hello, Python!)', filename: "broken.py", expected: "Hello, Python!",
          hints: ["Read the error: it names the line and says what Python was waiting for.", "Every opening quote needs a matching closing quote."],
          solution: { code: hello, output: "Hello, Python!", explanation: "The text started with a quote but never ended with one, so Python kept reading to the end of the line looking for it." },
        },
        {
          type: "exercise", id: "complete-name", kind: "complete", title: "Fill the gap",
          prompt: "Replace the three dots so the program prints Hello, Asha!",
          code: 'name = "Asha"\nprint("Hello, " + ... + "!")', filename: "gap.py", expected: "Hello, Asha!",
          hints: ["The gap needs the variable that holds the name, not the name in quotes."],
          solution: { code: 'name = "Asha"\nprint("Hello, " + name + "!")', output: "Hello, Asha!", explanation: "name stands for the text \"Asha\", so putting it between the two pieces of text joins them into one." },
        },
        {
          type: "exercise", id: "build-greet", kind: "build", title: "Write a greeting function",
          prompt: "Define a function greet(name) that returns the text Hello, <name>! for any name you give it. For example greet(\"Asha\") returns Hello, Asha!. Return the text; do not print it. Then download the practice pack to check your answer with a test.",
          starter: 'def greet(name):\n    """Return a greeting such as "Hello, Asha!"."""\n    ...',
          code: 'def greet(name):\n    ...\n\nprint(greet("Asha"))', filename: "greet.py", expected: "Hello, Asha!",
          hints: ["A function that gives a value back uses the return keyword.", "Join the pieces of text with +, or put the name in an f-string."],
          solution: { code: 'def greet(name):\n    """Return a greeting such as "Hello, Asha!"."""\n    return f"Hello, {name}!"\n\nprint(greet("Asha"))', output: "Hello, Asha!", explanation: "return hands the text back to whoever called the function, which is what the test needs. The f in front of the quotes lets you put the value of name inside the braces." },
          tests: 'def test_greets_by_name(self):\n    self.assertEqual(ex.greet("Asha"), "Hello, Asha!")\n\ndef test_other_names(self):\n    self.assertEqual(ex.greet("Ravi"), "Hello, Ravi!")\n\ndef test_returns_not_prints(self):\n    self.assertIsInstance(ex.greet("Mei"), str)',
        },
        { type: "h3", text: "Practice packs" },
        { type: "p", text: "Exercises that ask you to write a function come with a practice pack: a small folder holding exercises.py, where you write your answers, and test_exercises.py, which checks them. Download it, unzip it, open a terminal in the folder, and run the command below. Failing tests are normal at first. They tell you what is still missing." },
        { type: "pack", slug: "setup", title: "Setup practice pack", text: "One exercise and its tests. It is also a way to check that the testing command works on your machine." },
        { type: "os", tabs: [
          { os: "windows", blocks: [{ type: "code", lang: "bash", code: "python -m unittest -v", verify: false, reason: "Runs the learner’s own pack; the answer key is verified separately." }] },
          { os: "macos", blocks: [{ type: "code", lang: "bash", code: "python3 -m unittest -v", verify: false, reason: "Runs the learner’s own pack; the answer key is verified separately." }] },
          { os: "linux", blocks: [{ type: "code", lang: "bash", code: "python3 -m unittest -v", verify: false, reason: "Runs the learner’s own pack; the answer key is verified separately." }] },
        ] },
      ],
    },
    {
      id: "trouble",
      short: "If it fails",
      title: "If something does not work",
      minutes: 1,
      blocks: [
        { type: "table", columns: ["Where", "What to try"], rows: [
          { label: "“python” opens the Microsoft Store (Windows)", cells: ["Windows", "Open Manage app execution aliases and make sure the Python entries are on. Then try py."] },
          { label: "“command not found: python” (macOS, Linux)", cells: ["macOS and Linux", "Use python3. On many systems the name python does not exist."] },
          { label: "“uv: command not found”", cells: ["Any system", "Open a new terminal window so it picks up the PATH change the installer made. If it still fails, run the installer again."] },
          { label: "Python is older than 3.11", cells: ["Any system", "Install a newer version from python.org, then open a new terminal so it picks up the change."] },
          { label: "“can’t open file” when running a script", cells: ["Any system", "The terminal is in a different folder than the file. Change to the folder that holds the file, or give the full path."] },
          { label: "PowerShell will not run the activate script", cells: ["Windows", "Allow local scripts with the Set-ExecutionPolicy command shown in the environments section, then try again."] },
        ] },
        { type: "p", text: "Still stuck? Copy the exact error message into a web search with the words “python” and your system. Learning to read an error is a skill this course builds from the first module." },
      ],
    },
  ],
  takeaways: [
    "Python runs on your own computer: you install it once and then run files from a terminal.",
    "Use python on Windows and python3 on macOS and Linux, then check the version with --version.",
    "uv is an alternative way to install and run Python: uv python install to get a version, uv run file.py to use it.",
    "A .py file is plain text. python file.py runs it from the top, one line at a time.",
    "The >>> prompt runs one expression at a time and is good for trying ideas. exit() leaves it.",
    "Exercises come with hints, a hidden solution and, for functions, a practice pack with tests.",
  ],
  references: [
    { title: "Using Python on Windows", author: "Python Software Foundation", note: "The install manager, the py command and troubleshooting." },
    { title: "Using Python on macOS", author: "Python Software Foundation", note: "The python.org installer and installing certificates." },
    { title: "Using Python on Unix platforms", author: "Python Software Foundation", note: "Python as a package on Linux." },
    { title: "uv documentation: installation, installing Python versions and running scripts", author: "Astral", note: "The uv install commands and how uv manages Python." },
    { title: "venv: creation of virtual environments", author: "Python Software Foundation", note: "How to activate an environment in each shell." },
  ],
});
