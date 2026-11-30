// Module 10, Project 7: File organizer.
import { project, p, h3, ul, ol, t, note, code, table } from "./_kit.js";

export default project({
  id: "m10-file-organizer", n: 56, base: 49, module: 10,
  title: "Project 7: a file organizer that asks before it moves",
  subtitle: "File organizer",
  intro: "Every downloads folder becomes a mess. This program sorts the files in a folder into sub-folders by type: images, documents, audio and the rest. Because it moves real files, the lesson in this project is as much about caution as about code.",
  uses: "Modules 5, 6 and 9: dictionaries, functions and pathlib",
  minutes: 30,
  objectives: ["Look inside a folder with pathlib, and tell files from folders", "Map file suffixes to categories with a dictionary", "Plan first and act second, with a preview before anything is moved", "Avoid overwriting a file that already exists", "Keep the planning separate from the doing, so that it can be tested"],
  plan: [
    p("A program that changes your files has to earn your trust. Two habits do most of the work: show what you are about to do, and never destroy anything."),
    h3("Plan, then act"),
    ul("plan(folder) looks at the files and returns a list of moves, pairs of a file and its destination folder. It changes nothing.", "move_files(folder, moves) carries the moves out. It is the only function that touches the disk.", "The main part prints the plan, and then asks to confirm."),
    h3("Never overwrite"),
    p("If a file with the same name is already in the destination, skip it and say so, instead of replacing it. Skipping is always safe, and replacing is not."),
    h3("The categories"),
    p("A dictionary from category to suffixes: {\"images\": {\".jpg\", \".png\"}, …}. A file whose suffix is not listed goes to other, and suffixes are compared in lower case so that .JPG counts too."),
    note("Try it on a folder of copies", "Before you ever point this at a real folder, test it on a folder that you made for the purpose, with files you do not mind losing. This solution comes with its own small test folder for exactly that reason."),
  ],
  project: {
    title: "File organizer",
    goal: "A program that sorts the files in a folder into sub-folders by type. It prints the plan first, and it moves the files only if the user types yes, and it never overwrites a file.",
    requirements: ["Starts with a docstring, and each function has one", "category_for(path) returns the category from the file’s suffix, ignoring case, with other for anything not listed", "plan(folder) returns a sorted list of (file name, category) for the files in the folder, ignoring sub-folders, and changes nothing", "Prints the plan as name -> category, one line each", "Moves the files only after the user types yes, and prints Moved N files", "Skips a file whose destination already exists, and says Skipped NAME (already exists)"],
    steps: ["Write category_for and test it with a few names.", "Write plan, and print its result for your test folder.", "Write move_files with the check for existing files.", "Add the confirmation.", "Run it twice: the second run should find nothing left to move."],
    starter: { filename: "organize.py", code: `"""..."""\n\nfrom pathlib import Path\n\nCATEGORIES = {\n    "images": {".jpg", ".jpeg", ".png", ".gif"},\n    "documents": {".pdf", ".txt", ".doc", ".docx"},\n    "audio": {".mp3", ".wav"},\n}\n` },
    stretch: ["Add a --dry-run command-line option that prints the plan and stops.", "Sort images into folders by year, using the file’s modification time.", "Write a log of every move, so that the program can undo them."],
    solution: { filename: "organize.py", files: { "inbox/report.pdf": "x", "inbox/photo.jpg": "x", "inbox/notes.txt": "x", "inbox/song.mp3": "x", "inbox/Image.PNG": "x", "inbox/README": "x", "inbox/archive.zip": "x", "inbox/images/old.jpg": "x" }, stdin: "yes\n", output: "Image.PNG -> images\nREADME -> other\narchive.zip -> other\nnotes.txt -> documents\nphoto.jpg -> images\nreport.pdf -> documents\nsong.mp3 -> audio\nMove these files? (yes/no)\nMoved 7 files", code: `"""Sort the files in a folder into sub-folders by type."""

from pathlib import Path

CATEGORIES = {
    "images": {".jpg", ".jpeg", ".png", ".gif"},
    "documents": {".pdf", ".txt", ".doc", ".docx"},
    "audio": {".mp3", ".wav"},
}


def category_for(path):
    """Return the category of a file from its suffix."""
    suffix = Path(path).suffix.lower()
    for category, suffixes in CATEGORIES.items():
        if suffix in suffixes:
            return category
    return "other"


def plan(folder):
    """Return the moves to make, as (name, category) pairs. Changes nothing."""
    files = [item for item in Path(folder).iterdir() if item.is_file()]
    return sorted((item.name, category_for(item)) for item in files)


def move_files(folder, moves):
    """Carry out the moves, never overwriting. Return how many were made."""
    folder = Path(folder)
    moved = 0
    for name, category in moves:
        target_folder = folder / category
        target_folder.mkdir(exist_ok=True)
        target = target_folder / name
        if target.exists():
            print(f"Skipped {name} (already exists)")
            continue
        (folder / name).rename(target)
        moved += 1
    return moved


def main(folder="inbox"):
    moves = plan(folder)
    for name, category in moves:
        print(f"{name} -> {category}")
    print("Move these files? (yes/no)")
    if input().strip().lower() == "yes":
        print(f"Moved {move_files(folder, moves)} files")
    else:
        print("Nothing was moved")


if __name__ == "__main__":
    main()` },
    solutionNote: "plan and move_files are separate, so the plan can be shown, and tested, with no risk. rename moves a file and would silently replace an existing one on some systems, which is why the program checks target.exists() first. The sub-folder images is ignored by plan, because it is not a file. There are many correct answers.",
  },
  extend: ["Run it from the command line on any folder: read the folder name from sys.argv.", "Move files into a dated folder, such as 2024-05, based on when they were last changed.", "Detect duplicates by comparing file sizes first and then contents, and report them without deleting."],
  takeaways: ["Separate planning, which changes nothing, from acting, which does.", "Show the plan, and ask before moving anything.", "Never overwrite or delete: skip, and say so.", "Compare suffixes in lower case, and put everything unknown in one category."],
  next: { id: "m10-clean-sales-csv", connection: "Next come four projects with the kind of data analysts meet every week: a messy sales export, a survey, a log file and two lists that should match." },
  references: [{ title: "pathlib: object-oriented filesystem paths", author: "Python Software Foundation", url: "https://docs.python.org/3/library/pathlib.html", note: "iterdir, rename, suffix and mkdir." }],
});
