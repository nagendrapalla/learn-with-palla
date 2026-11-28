// Module 29, Lesson 152: Running other programs with subprocess.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m29-subprocess", n: 152, module: 29,
  title: "Running other programs: subprocess",
  subtitle: "subprocess.run and Popen, capturing output, exit codes, timeouts, pipes, environment and shell safety",
  intro: "Sometimes the best tool for a job is another program: git, ffmpeg, a compiler, another Python script. The subprocess module starts one, feeds it input, collects its output and exit code, and enforces a time limit. It is also where one of the most common security mistakes is made, building a shell command out of text you do not control. This lesson shows how to do it correctly.",
  objectives: ["Run a program with subprocess.run, and capture its output", "Read exit codes, and raise on failure with check=True", "Set a timeout, and handle TimeoutExpired", "Send input, and connect programs with pipes", "Explain why a list of arguments is safer than a shell string"],
  parts: [
    part("run", "subprocess.run", 4,
      p("subprocess.run(args) starts the program, waits, and returns a CompletedProcess with returncode, stdout and stderr. Pass the command as a list: the first item is the program, the rest are its arguments. capture_output=True collects the output, and text=True decodes it into strings. The examples start the Python interpreter itself, sys.executable, so that they work on any machine."),
      code(`import subprocess
import sys

result = subprocess.run(
    [sys.executable, "-c", "print('hi'); import sys; sys.exit(3)"],
    capture_output=True, text=True,
)
print(repr(result.stdout), result.returncode)

try:
    subprocess.run([sys.executable, "-c", "import sys; sys.exit(1)"], check=True)
except subprocess.CalledProcessError as error:
    print("failed with", error.returncode)

shout = subprocess.run(
    [sys.executable, "-c", "import sys; print(sys.stdin.read().upper())"],
    input="abc", capture_output=True, text=True,
)
print(shout.stdout.strip())`, `'hi\\n' 3
failed with 1
ABC`, { filename: "run_demo.py", note: "An exit code of 0 means success, and anything else means failure. check=True turns a failure into an exception. input sends text to the program’s standard input." }),
    ),
    part("timeout", "Timeouts, Popen and pipes", 4,
      p("A program may hang, so give run a timeout. When it expires, the child is killed and TimeoutExpired is raised. For more control, subprocess.Popen starts a program without waiting, and gives you its pipes: you can read its output as it comes, write to it, and call terminate or kill. A process stopped by a signal has a negative returncode."),
      code(`import subprocess
import sys

try:
    subprocess.run([sys.executable, "-c", "import time; time.sleep(5)"], timeout=0.2)
except subprocess.TimeoutExpired:
    print("timed out")

child = subprocess.Popen([sys.executable, "-c", "import time; time.sleep(5)"])
child.terminate()
print(child.wait())

pipeline = subprocess.Popen(
    [sys.executable, "-c", "print('a'); print('b')"],
    stdout=subprocess.PIPE, text=True,
)
lines = [line.strip() for line in pipeline.stdout]
pipeline.wait()
print(lines)`, `timed out
-15
['a', 'b']`, { filename: "popen_demo.py", note: "terminate sent SIGTERM, which is signal 15, so the exit code is minus 15. On Windows the number is different. Reading pipeline.stdout line by line gave the output as it was produced." }),
    ),
    part("safety", "Arguments, not shell strings", 4,
      p("With shell=True the command is a string that a shell interprets, so characters such as ;, &, | and $ have meaning. If any part comes from a user, they can add commands of their own, a vulnerability called shell injection. A list of arguments without a shell sends each item to the program as one argument, whatever characters it holds. When you must build a command line as text, shlex.quote escapes a value, and shlex.split splits a string the way a shell would."),
      code(`import shlex
import subprocess
import sys

name = "report; rm -rf /"

safe = subprocess.run(
    [sys.executable, "-c", "import sys; print(sys.argv[1])", name],
    capture_output=True, text=True,
)
print(safe.stdout.strip())

print(shlex.split("echo 'a b' c"))
print(shlex.quote(name))`, `report; rm -rf /
['echo', 'a b', 'c']
'report; rm -rf /'`, { filename: "shell_safety.py", note: "The dangerous-looking text reached the program as one plain argument, and nothing was run. With shell=True and the same text in a string, a shell would have treated the semicolon as the end of a command." }),
      warn("Avoid shell=True", "Use a list of arguments. If you cannot avoid a shell, quote every variable part with shlex.quote, and never put untrusted text in the command."),
    ),
  ],
  mistakes: [
    t("shell=True with text from a user", "It allows shell injection. Pass a list."),
    t("No timeout", "A hung program hangs yours. Pass timeout."),
    t("Ignoring the exit code", "A failing program may print nothing wrong. Use check=True, or test returncode."),
    t("Forgetting text=True", "stdout is bytes. Decode it, or ask for text."),
    t("Reading a pipe and waiting at the same time", "A full pipe can block both programs. Use communicate, or run."),
  ],
  exercises: [
    ex("predict-run", "predict", "Output and code", "What does this print?",
      `import subprocess
import sys

r = subprocess.run([sys.executable, "-c", "print(6 * 7)"], capture_output=True, text=True)
print(r.stdout.strip(), r.returncode)`, "42 0", ["The child printed 42 and ended normally."],
      `import subprocess
import sys

r = subprocess.run([sys.executable, "-c", "print(6 * 7)"], capture_output=True, text=True)
print(r.stdout.strip(), r.returncode)`, "The captured output ends with a newline, and the exit code is zero for success.", { filename: "e1.py" }),
    ex("predict-check", "predict", "A failing program", "What does this print?",
      `import subprocess
import sys

try:
    subprocess.run([sys.executable, "-c", "raise SystemExit(2)"], check=True)
except subprocess.CalledProcessError as e:
    print(e.returncode)`, "2", ["check=True raises on a non-zero exit code."],
      `import subprocess
import sys

try:
    subprocess.run([sys.executable, "-c", "raise SystemExit(2)"], check=True)
except subprocess.CalledProcessError as e:
    print(e.returncode)`, "The exception carries the exit code of the child.", { filename: "e2.py" }),
    ex("fix-shell", "fix", "A shell string", "This builds a shell command from text, which allows injection. Change it to pass a list, so that the whole name is printed as one argument.",
      `import subprocess
import sys

name = "a; b"
r = subprocess.run(f'{sys.executable} -c "import sys; print(sys.argv[1])" {name}', shell=True, capture_output=True, text=True)
print(r.stdout.strip())`, "a; b", ["No shell, and each argument a separate list item."],
      `import subprocess
import sys

name = "a; b"
r = subprocess.run([sys.executable, "-c", "import sys; print(sys.argv[1])", name], capture_output=True, text=True)
print(r.stdout.strip())`, "With a list there is no shell, so the text is just an argument.", { filename: "e3.py", verify: false, reason: "The starting code does not print the same text." }),
    ex("complete-timeout", "complete", "Limit the time", "Replace the underscores with the run argument that limits the time in seconds. It should print slow.",
      `import subprocess
import sys

try:
    subprocess.run([sys.executable, "-c", "import time; time.sleep(5)"], ___=0.2)
except subprocess.TimeoutExpired:
    print("slow")`, "slow", ["It is the name of the exception without the Expired."],
      `import subprocess
import sys

try:
    subprocess.run([sys.executable, "-c", "import time; time.sleep(5)"], timeout=0.2)
except subprocess.TimeoutExpired:
    print("slow")`, "run kills the child when the time is up, and raises TimeoutExpired.", { filename: "e4.py" }),
    ex("build-run-python", "build", "Run code in a fresh interpreter", "Write run_python(code, timeout=5) that runs the given Python source text in a new interpreter, using sys.executable and -c, and returns a tuple (output, errors, exit_code) with text output. If the time runs out, return (\"\", \"timeout\", None).",
      `import subprocess
import sys

def run_python(code, timeout=5):
    ...

print(run_python("print(1 + 1)"))`, "('2\\n', '', 0)", ["capture_output and text.", "Catch TimeoutExpired."],
      `import subprocess
import sys

def run_python(code, timeout=5):
    """Run source text in a fresh interpreter. Return (stdout, stderr, exit_code)."""
    try:
        result = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, timeout=timeout)
    except subprocess.TimeoutExpired:
        return "", "timeout", None
    return result.stdout, result.stderr, result.returncode

print(run_python("print(1 + 1)"))`, "A fresh interpreter has its own state, so the code cannot change the one that called it. The list form means that the source is one argument.", { filename: "e5.py", starter: `import subprocess\nimport sys\n\n\ndef run_python(code, timeout=5):\n    """Run source text in a fresh interpreter. Return (stdout, stderr, exit_code)."""\n    ...`, tests: `def test_output(self):\n    self.assertEqual(ex.run_python("print(1 + 1)"), ("2\\n", "", 0))\n\ndef test_error(self):\n    out, err, code = ex.run_python("raise SystemExit(4)")\n    self.assertEqual(code, 4)\n\ndef test_stderr(self):\n    out, err, code = ex.run_python("import sys; print('x', file=sys.stderr)")\n    self.assertEqual(err, "x\\n")\n\ndef test_timeout(self):\n    self.assertEqual(ex.run_python("import time; time.sleep(5)", timeout=0.2), ("", "timeout", None))` }),
    ex("challenge-pipe", "challenge", "Two programs, one pipe", "Write pipe_through(text) that starts a child interpreter that reads all of its input and prints it reversed by line order, and a second child that reads the first child’s output and uppercases it, connecting them with a pipe, as a shell would with |. Feed text to the first and return the final output as text. pipe_through(\"a\\nb\\nc\\n\") is \"C\\nB\\nA\\n\".",
      `import subprocess
import sys

REVERSE = "import sys; print(''.join(reversed(sys.stdin.readlines())), end='')"
UPPER = "import sys; print(sys.stdin.read().upper(), end='')"

def pipe_through(text):
    ...

print(repr(pipe_through("a\\nb\\nc\\n")))`, "'C\\nB\\nA\\n'", ["The second child’s stdin is the first child’s stdout.", "Close the first child’s stdout in the parent after connecting."],
      `import subprocess
import sys

REVERSE = "import sys; print(''.join(reversed(sys.stdin.readlines())), end='')"
UPPER = "import sys; print(sys.stdin.read().upper(), end='')"

def pipe_through(text):
    """Pipe text through two child programs, like a shell pipeline."""
    first = subprocess.Popen([sys.executable, "-c", REVERSE], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
    second = subprocess.Popen([sys.executable, "-c", UPPER], stdin=first.stdout, stdout=subprocess.PIPE, text=True)
    first.stdout.close()
    first.stdin.write(text)
    first.stdin.close()
    output = second.stdout.read()
    first.wait()
    second.wait()
    second.stdout.close()
    return output

print(repr(pipe_through("a\\nb\\nc\\n")))`, "The parent closes its copy of the first child’s output, so the second child alone holds it, and sees the end of the data when the first child ends.", { filename: "e6.py", starter: `import subprocess\nimport sys\n\nREVERSE = "import sys; print(''.join(reversed(sys.stdin.readlines())), end='')"\nUPPER = "import sys; print(sys.stdin.read().upper(), end='')"\n\n\ndef pipe_through(text):\n    """Pipe text through two child programs, like a shell pipeline."""\n    ...`, tests: `def test_pipeline(self):\n    self.assertEqual(ex.pipe_through("a\\nb\\nc\\n"), "C\\nB\\nA\\n")\n\ndef test_empty(self):\n    self.assertEqual(ex.pipe_through(""), "")\n\ndef test_single_line(self):\n    self.assertEqual(ex.pipe_through("hello\\n"), "HELLO\\n")` }),
  ],
  takeaways: ["subprocess.run starts a program, waits, and returns the output and the exit code.", "Pass a list of arguments, with no shell, and the arguments cannot become commands.", "check=True raises on failure, and timeout kills a program that hangs.", "Popen gives pipes and control, to read as output arrives and to connect programs.", "Exit codes: zero is success, and a negative code means a signal."],
  next: { id: "m29-signals-system", connection: "The last lesson of the module covers signals, the environment, event-driven I/O with selectors, and the facts a program can ask about its system." },
  references: [{ title: "subprocess: subprocess management", author: "Python Software Foundation", url: "https://docs.python.org/3/library/subprocess.html", note: "run, Popen and the security considerations." }, { title: "shlex", author: "Python Software Foundation", url: "https://docs.python.org/3/library/shlex.html", note: "split and quote." }],
});
