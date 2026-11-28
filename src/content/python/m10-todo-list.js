// Module 10, Project 5: To-do list application.
import { project, p, h3, ul, ol, t, note, code, table } from "./_kit.js";

export default project({
  id: "m10-todo-list", n: 54, base: 49, module: 10,
  title: "Project 5: a to-do list that saves itself",
  subtitle: "To-do list application",
  intro: "A to-do list you use from the command line: add tasks, tick them off, clear what is finished, and have the list waiting for you the next time you start. It is a gentle step up from the contact book, with a simpler file format that you design yourself.",
  uses: "Modules 4, 5, 6 and 9: lists, functions and text files",
  minutes: 30,
  objectives: ["Model a list of tasks as a list of dictionaries", "Design and parse a tiny text file format", "Number items for the user, and convert their choice back to a list position", "Check a user’s number before using it as an index", "Separate saving and loading from the commands"],
  plan: [
    h3("The data"),
    p("A list of tasks, in the order they were added. Each task is a dictionary with a text and a done flag: {\"text\": \"Buy milk\", \"done\": False}."),
    h3("The file format"),
    p("Not every file needs to be CSV or JSON. A text file with one task per line, a 0 or a 1 for done, a bar, and then the text, is easy to read and to parse: 0|Buy milk. Splitting on the first bar only means that the text itself may contain a bar."),
    h3("Numbers for people, positions for the computer"),
    p("People count from 1, and lists from 0. The program shows 1. Buy milk, and converts the typed 1 into the index 0 on the way in. Always check that the number is in range before you use it."),
    note("Why a list and not a dictionary?", "Order matters here, and the user refers to items by their position. A list gives you both for free."),
  ],
  project: {
    title: "To-do list",
    goal: "A command-line to-do list with add, done, list, clear and quit, saved to todo.txt after every change and loaded at the start.",
    requirements: ["Starts with a docstring, and each function has one", "Tasks are a list of dictionaries, saved in todo.txt as done-flag, a bar, and the text", "add TEXT … adds a task (the text is everything after add), and done N marks task N as done", "list shows tasks as 1. [ ] text or 2. [x] text", "clear removes finished tasks and says how many", "A number that is not in the list prints No such item: N, and anything that is not a number prints Please give an item number"],
    steps: ["Write load and save for the file format.", "Write the commands as functions on the list of tasks.", "Write the loop and the conversions between the numbers the user types and list positions.", "Add the checks for bad numbers.", "Run it twice, to check that the list is kept."],
    starter: { filename: "todo.py", code: `"""..."""\n\nPATH = "todo.txt"\n\n# Each task is a dictionary: {"text": "Buy milk", "done": False}\n` },
    stretch: ["Add an undo command that restores the last cleared tasks.", "Give each task an optional due date, and add a due command that lists what is overdue.", "Sort the list so that unfinished tasks come first, without changing the saved order."],
    solution: { filename: "todo.py", stdin: "add Buy milk\nadd Write report\nadd Call mum\ndone 2\nlist\nclear\nlist\ndone 9\ndone x\nquit\n", output: "Added: Buy milk\nAdded: Write report\nAdded: Call mum\nDone: Write report\n1. [ ] Buy milk\n2. [x] Write report\n3. [ ] Call mum\nCleared 1 done item(s)\n1. [ ] Buy milk\n2. [ ] Call mum\nNo such item: 9\nPlease give an item number", code: `"""A to-do list that is saved to a text file."""

PATH = "todo.txt"


def load(path=PATH):
    """Return the saved tasks, or an empty list if there is no file."""
    tasks = []
    try:
        with open(path, encoding="utf-8") as f:
            for line in f:
                flag, text = line.rstrip("\\n").split("|", 1)
                tasks.append({"text": text, "done": flag == "1"})
    except FileNotFoundError:
        pass
    return tasks


def save(tasks, path=PATH):
    """Write the tasks to the file, one per line."""
    with open(path, "w", encoding="utf-8") as f:
        for task in tasks:
            f.write(f"{int(task['done'])}|{task['text']}\\n")


def show(tasks):
    """Print the numbered list."""
    for number, task in enumerate(tasks, start=1):
        mark = "x" if task["done"] else " "
        print(f"{number}. [{mark}] {task['text']}")


def main():
    tasks = load()
    while True:
        words = input().split()
        if not words:
            continue
        command, rest = words[0], words[1:]
        if command == "quit":
            break
        elif command == "add" and rest:
            tasks.append({"text": " ".join(rest), "done": False})
            save(tasks)
            print("Added:", " ".join(rest))
        elif command == "done" and rest:
            try:
                number = int(rest[0])
            except ValueError:
                print("Please give an item number")
                continue
            if 1 <= number <= len(tasks):
                tasks[number - 1]["done"] = True
                save(tasks)
                print("Done:", tasks[number - 1]["text"])
            else:
                print("No such item:", number)
        elif command == "list":
            show(tasks)
        elif command == "clear":
            before = len(tasks)
            tasks[:] = [task for task in tasks if not task["done"]]
            save(tasks)
            print(f"Cleared {before - len(tasks)} done item(s)")
        else:
            print("Unknown command")


if __name__ == "__main__":
    main()` },
    solutionNote: "split(\"|\", 1) cuts on the first bar only. tasks[:] = … replaces the contents of the list in place, so the same list object is kept. Checking 1 <= number <= len(tasks) before indexing avoids an IndexError, and also stops 0 from silently meaning the last item. There are many correct answers.",
  },
  extend: ["Store the tasks as JSON instead, and compare how much simpler or harder the code is.", "Let the user edit a task’s text.", "Support several lists, each in its own file, chosen with a command-line argument."],
  takeaways: ["Choose the structure that keeps order, and design a file format that is simple to parse.", "Convert between human numbering (from 1) and list positions (from 0), and check the range.", "Keep load and save separate from the commands.", "Replace a list’s contents in place with tasks[:] = …, when other names refer to the same list."],
  next: { id: "m10-expense-tracker", connection: "Next you work with numbers that matter: money, in a CSV file that a spreadsheet can open." },
  references: [{ title: "Python tutorial: reading and writing files", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files", note: "Text files." }],
});
