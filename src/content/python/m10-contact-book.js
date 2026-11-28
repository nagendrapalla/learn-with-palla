// Module 10, Project 4: Contact book application.
import { project, p, h3, ul, ol, t, note, code, table } from "./_kit.js";

export default project({
  id: "m10-contact-book", n: 53, base: 49, module: 10,
  title: "Project 4: a contact book that remembers",
  subtitle: "Contact book application",
  intro: "A contact book that keeps its entries between runs. You add, find, list and delete contacts, and when you close the program and open it again, they are all still there. The new ingredient is persistence: saving the data to a file and loading it back.",
  uses: "Modules 5, 7 and 9: dictionaries, exceptions and files",
  minutes: 30,
  objectives: ["Save a dictionary to a JSON file and load it back", "Handle the first run, when there is no file yet", "Search without caring about upper or lower case", "Keep file handling in two small functions", "Delete safely"],
  plan: [
    h3("The data and the file"),
    p("A dictionary maps each name to a phone number: {\"Asha\": \"555-1234\"}. On disk it is a JSON file, contacts.json, which is human-readable, and a good file format for data with this shape."),
    h3("Two functions that deal with the disk"),
    ul("load(path) returns the dictionary from the file, or an empty dictionary if the file does not exist yet, or is damaged.", "save(path, contacts) writes the dictionary out."),
    p("Everything else works on the dictionary in memory, and calls save after each change."),
    h3("Finding a name"),
    p("Nobody remembers whether they typed Asha or asha. Store the name as it is typed, and compare with lower() when you search."),
    note("Save after every change", "If the program saves only when it ends and it crashes, everything done in that session is lost. Saving after each change costs very little for a small file."),
  ],
  project: {
    title: "Contact book",
    goal: "A command-line contact book with add, find, list, delete and quit, which saves to contacts.json after each change and loads it on start.",
    requirements: ["Starts with a docstring, and each function has one", "load() returns an empty dictionary if contacts.json is missing or invalid JSON", "save() writes the dictionary with json.dump and indent=2, using encoding=\"utf-8\"", "add NAME NUMBER adds or replaces a contact, find TEXT lists contacts whose name contains the text, ignoring case, list shows all sorted by name, and delete NAME removes one", "Prints Not found when find matches nothing, or delete names someone who is not there", "Handles unknown commands with Unknown command"],
    steps: ["Write load and save, and test them by hand.", "Write the commands as functions that take the dictionary.", "Write the loop, and call save after every command that changes anything.", "Run it twice: add contacts, quit, and run again to check they were kept."],
    starter: { filename: "contacts.py", code: `"""..."""\n\nimport json\n\nPATH = "contacts.json"\n` },
    stretch: ["Store more than a number for each contact: an email and a city, as a nested dictionary.", "Export the contacts to a CSV file that a spreadsheet can open.", "Ask for confirmation before delete, and keep a backup copy of the file before each save."],
    solution: { filename: "contacts.py", stdin: "add Asha 555-1234\nadd Ravi 555-9876\nfind AS\nfind zed\ndelete Ravi\ndelete Ravi\nlist\nbad\nquit\n", output: "Saved Asha\nSaved Ravi\nAsha: 555-1234\nNot found\nDeleted Ravi\nNot found\nAsha: 555-1234\nUnknown command", code: `"""A contact book that is saved to a JSON file."""

import json

PATH = "contacts.json"


def load(path=PATH):
    """Return the saved contacts, or an empty dictionary if there are none."""
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return {}


def save(contacts, path=PATH):
    """Write the contacts to the file."""
    with open(path, "w", encoding="utf-8") as f:
        json.dump(contacts, f, indent=2)


def find(contacts, text):
    """Return the contacts whose name contains the text, ignoring case."""
    wanted = text.lower()
    return {name: number for name, number in contacts.items() if wanted in name.lower()}


def show(contacts):
    """Print contacts in alphabetical order."""
    for name in sorted(contacts):
        print(f"{name}: {contacts[name]}")


def main():
    contacts = load()
    while True:
        words = input().split()
        if not words:
            continue
        command, rest = words[0], words[1:]
        if command == "quit":
            break
        elif command == "add" and len(rest) == 2:
            contacts[rest[0]] = rest[1]
            save(contacts)
            print("Saved", rest[0])
        elif command == "find" and rest:
            matches = find(contacts, rest[0])
            show(matches) if matches else print("Not found")
        elif command == "delete" and rest:
            if contacts.pop(rest[0], None) is None:
                print("Not found")
            else:
                save(contacts)
                print("Deleted", rest[0])
        elif command == "list":
            show(contacts)
        else:
            print("Unknown command")


if __name__ == "__main__":
    main()` },
    solutionNote: "load covers the first run (no file) and a damaged file with one except clause. find builds a new dictionary with a comprehension, so the same show function prints search results and the whole book. pop(name, None) both removes and tells you whether the name was there. There are many correct answers.",
  },
  extend: ["Handle two contacts with the same name, for example by storing a list of numbers for each name.", "Protect the file: write to a temporary file, then replace the real one.", "Let the user choose which file to open with a command-line argument."],
  takeaways: ["Keep the disk work in a load function and a save function, and the rest in memory.", "A missing file on the first run is normal, so handle it quietly.", "Save after each change, so that a crash loses nothing.", "Compare names with lower() so that searches forgive capital letters."],
  next: { id: "m10-todo-list", connection: "Next another record-keeping program, with a twist: items that can be marked done, and a list that is kept in a simple text format." },
  references: [{ title: "json: JSON encoder and decoder", author: "Python Software Foundation", url: "https://docs.python.org/3/library/json.html", note: "dump and load." }],
});
