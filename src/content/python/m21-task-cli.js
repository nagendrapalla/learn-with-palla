// Module 21, Project 7: CLI task management tool.
import { project, p, h3, ul, ol, t, note, warn, code, table } from "./_kit.js";

export default project({
  id: "m21-task-cli", n: 119, base: 112, module: 21,
  title: "Project 7: a task manager for the command line",
  subtitle: "CLI task management tool",
  intro: "Tools such as git and pip are used as a command followed by a subcommand and some options. This project builds a task manager in that style: tasks add, tasks list, tasks done and tasks remove, which remembers the tasks in a file between runs. It is a project about the front of a program, how people talk to it, as much as the back. You use argparse with subcommands, an Enum for priorities, a dataclass for tasks, and exit codes that a script could rely on.",
  uses: "Modules 12, 17, 18 and 19: classes, enums, dataclasses, argparse, json, pathlib and exit codes",
  minutes: 45,
  objectives: ["Design a command-line interface with subcommands, options and a global option", "Use argparse to convert and check arguments, including a type function of your own", "Store tasks in JSON, and convert an Enum to and from text", "Return an exit code, and send errors to standard error", "Keep the logic in functions that do not read sys.argv, so they can be tested", "Demonstrate a command-line program with a scripted session"],
  plan: [
    p("A command-line tool is used by people who type, and by scripts that call it. Both need it to behave in the usual way: help text that is correct, a nonzero exit code when something went wrong, and errors that go to standard error."),
    h3("The interface"),
    code("tasks [--file FILE] add TITLE [-p low|normal|high]\ntasks [--file FILE] list [--all]\ntasks [--file FILE] done ID\ntasks [--file FILE] remove ID", undefined, { lang: "text", filename: "the commands", verify: false, reason: "The shape of the commands, not a program." }),
    p("--file comes before the subcommand, because it belongs to the whole program. Each subcommand has its own arguments, which argparse checks for you, along with --help for every one."),
    h3("The pieces"),
    table(["Job"], ["Priority", "An Enum of LOW, NORMAL and HIGH, with a parse method that turns text such as high into a member, and complains clearly about anything else. argparse uses it as the type of --priority."], ["Task", "A dataclass of id, title, priority and done, with to_dict and from_dict for the JSON file, and line for the text that list shows."], ["load and save", "Read and write the file. A file that does not exist yet means an empty list of tasks."], ["build_parser", "Declares the commands and their arguments."], ["run(args)", "Carries out one command, and returns the text to print. It raises TaskError for a request that cannot be done."], ["main(argv)", "Parses argv, prints the result, and returns an exit code: 0 for success, 1 for a TaskError. argparse itself exits with 2 for a bad command line."]),
    note("Why main takes argv", "main(argv) does not read sys.argv. The script passes sys.argv[1:] to it, and a test, or a demonstration, passes a list of its own. That is what makes the scripted session below possible, and what lets you write unit tests with no process at all."),
  ],
  project: {
    title: "Task manager",
    goal: "A command-line task manager with four subcommands that keeps its tasks in a JSON file, orders the list by priority, treats missing tasks as errors with exit code 1, and refuses a bad priority through argparse. A scripted session in a temporary folder demonstrates all of it.",
    requirements: ["Starts with a docstring, and every class and function has one", "A global --file option, and the subcommands add, list, done and remove, each with its own arguments, made with add_subparsers", "Priority is an Enum, and add takes -p or --priority with a type function of your own that gives a clear message for a bad value", "Task is a dataclass, and the file is JSON, with the priority saved by name", "list shows the tasks that are not done, by priority with the highest first, and then by id, and --all includes the finished ones", "done and remove with an unknown id print an error to standard error and return 1", "A demo function runs a scripted session in a temporary folder, and the program runs it when it is given no arguments"],
    steps: ["Write Priority and Task, and test the round trip through a dictionary.", "Write load and save, and try them in a temporary folder.", "Write build_parser, and try --help for each command.", "Write run for each command, and main with the exit codes.", "Write the demo, and compare the session with the sample."],
    starter: { filename: "tasks.py", code: `"""..."""\nimport argparse\nimport json\nimport sys\nfrom dataclasses import dataclass\nfrom enum import Enum\nfrom pathlib import Path\n\n\nclass Priority(Enum):\n    LOW = 1\n    NORMAL = 2\n    HIGH = 3\n` },
    stretch: ["Add a due date to a task, with --due, and an overdue marker in the list.", "Add an edit command that changes a title.", "Make --file default to a file in the user’s home folder, with Path.home().", "Write unit tests that call main with a list and a temporary file."],
    solution: { filename: "tasks.py", output: `$ tasks add 'Write report' --priority high
added 1: Write report
$ tasks add 'Buy milk'
added 2: Buy milk
$ tasks add 'Call Asha' -p low
added 3: Call Asha
$ tasks done 2
done 2: Buy milk
$ tasks list
[ ] 1 HIGH   Write report
[ ] 3 LOW    Call Asha
$ tasks list --all
[ ] 1 HIGH   Write report
[x] 2 NORMAL Buy milk
[ ] 3 LOW    Call Asha
$ tasks remove 9
error: no task with id 9
exit code 1
$ tasks add 'Pay rent' -p urgent
usage: tasks add [-h] [-p PRIORITY] title
tasks add: error: argument -p/--priority: priority must be low, normal or high, not 'urgent'
exit code 2`, code: `"""A command-line task manager that keeps its tasks in a JSON file."""
import argparse
import contextlib
import json
import shlex
import sys
import tempfile
from dataclasses import dataclass
from enum import Enum
from pathlib import Path


class Priority(Enum):
    LOW = 1
    NORMAL = 2
    HIGH = 3

    @classmethod
    def parse(cls, text):
        try:
            return cls[text.upper()]
        except KeyError:
            raise argparse.ArgumentTypeError(f"priority must be low, normal or high, not {text!r}") from None


class TaskError(Exception):
    """Something that the user asked for cannot be done."""


@dataclass
class Task:
    id: int
    title: str
    priority: Priority = Priority.NORMAL
    done: bool = False

    def to_dict(self):
        return {"id": self.id, "title": self.title, "priority": self.priority.name, "done": self.done}

    @classmethod
    def from_dict(cls, data):
        return cls(data["id"], data["title"], Priority[data["priority"]], data["done"])

    def line(self):
        mark = "x" if self.done else " "
        return f"[{mark}] {self.id} {self.priority.name:6} {self.title}"


def load(path):
    """Read the tasks from the file. A file that is not there yet means no tasks."""
    if not path.exists():
        return []
    return [Task.from_dict(item) for item in json.loads(path.read_text(encoding="utf-8"))]


def save(path, tasks):
    path.write_text(json.dumps([task.to_dict() for task in tasks], indent=2), encoding="utf-8")


def find(tasks, task_id):
    for task in tasks:
        if task.id == task_id:
            return task
    raise TaskError(f"no task with id {task_id}")


def build_parser():
    parser = argparse.ArgumentParser(prog="tasks", description="A small task manager")
    parser.add_argument("--file", default="tasks.json", help="where the tasks are kept")
    commands = parser.add_subparsers(dest="command", required=True)

    add = commands.add_parser("add", help="add a task")
    add.add_argument("title")
    add.add_argument("-p", "--priority", type=Priority.parse, default=Priority.NORMAL)

    show = commands.add_parser("list", help="show the tasks that are not done")
    show.add_argument("--all", action="store_true", help="include the tasks that are done")

    done = commands.add_parser("done", help="mark a task as done")
    done.add_argument("id", type=int)

    remove = commands.add_parser("remove", help="delete a task")
    remove.add_argument("id", type=int)
    return parser


def run(args):
    """Carry out one command, and return the text to show."""
    path = Path(args.file)
    tasks = load(path)
    if args.command == "add":
        task = Task(max((t.id for t in tasks), default=0) + 1, args.title, args.priority)
        tasks.append(task)
        save(path, tasks)
        return f"added {task.id}: {task.title}"
    if args.command == "list":
        shown = [t for t in tasks if args.all or not t.done]
        shown.sort(key=lambda t: (-t.priority.value, t.id))
        return "\\n".join(t.line() for t in shown) or "nothing to do"
    task = find(tasks, args.id)
    if args.command == "done":
        task.done = True
        save(path, tasks)
        return f"done {task.id}: {task.title}"
    tasks.remove(task)
    save(path, tasks)
    return f"removed {task.id}: {task.title}"


def main(argv):
    """Parse the command line, run the command, and return an exit code."""
    args = build_parser().parse_args(argv)
    try:
        print(run(args))
    except TaskError as error:
        print(f"error: {error}", file=sys.stderr)
        return 1
    return 0


def demo():
    """Run a scripted session in a temporary folder, so that no file is left behind."""
    session = [
        ["add", "Write report", "--priority", "high"],
        ["add", "Buy milk"],
        ["add", "Call Asha", "-p", "low"],
        ["done", "2"],
        ["list"],
        ["list", "--all"],
        ["remove", "9"],
        ["add", "Pay rent", "-p", "urgent"],
    ]
    with tempfile.TemporaryDirectory() as folder:
        path = Path(folder) / "tasks.json"
        for argv in session:
            print("$ tasks", shlex.join(argv))
            try:
                with contextlib.redirect_stderr(sys.stdout):
                    code = main(["--file", str(path), *argv])
            except SystemExit as error:
                code = error.code
            if code:
                print("exit code", code)


if __name__ == "__main__":
    if len(sys.argv) > 1:
        sys.exit(main(sys.argv[1:]))
    demo()` },
    solutionNote: "Each subcommand’s arguments are checked before run is called, so run only has to deal with what argparse cannot know, such as an id that does not exist. The error goes to standard error, so that a script can capture the normal output and still see a failure in the exit code. In the demo, redirect_stderr sends the error lines to the same place as the rest, so that they appear in the sample. There are many correct answers.",
  },
  extend: ["Read the Python documentation for argparse subparsers, and add command aliases.", "Install the tool, with a pyproject.toml that defines a console script, so that you can type tasks instead of python tasks.py.", "Replace argparse with a third-party library, such as click or typer, and compare the code."],
  extendNote: ["Exit codes", "By convention an exit code of 0 means success, and anything else means a failure. Scripts rely on it: tasks done 3 && echo finished only prints after a success. A tool that always exits with 0 cannot be used in a script."],
  takeaways: ["A command-line interface is a design, with commands, options and errors that behave as users expect.", "argparse subparsers give each command its own arguments and help, and a type function checks a value for you.", "Return an exit code, and send errors to standard error, so that scripts can use the tool.", "Let main take argv, and tests and demonstrations can drive the whole program.", "An Enum saved by name in JSON is readable, and can be loaded back with Priority[name]."],
  next: { id: "m21-file-sync", connection: "The last project works on whole folders of files: finding what has changed, and copying only that, as a backup tool does." },
  references: [{ title: "argparse: sub-commands", author: "Python Software Foundation", url: "https://docs.python.org/3/library/argparse.html#sub-commands", note: "add_subparsers, and how to give each command its own arguments." }, { title: "argparse: type", author: "Python Software Foundation", url: "https://docs.python.org/3/library/argparse.html#type", note: "Using a function to convert and check an argument." }],
});
