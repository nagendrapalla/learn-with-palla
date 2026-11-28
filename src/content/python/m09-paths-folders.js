// Module 9, Lesson 47: Paths, folders and finding files.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m09-paths-folders", n: 47, module: 9,
  title: "Paths, folders and finding files",
  subtitle: "File paths and basic directory operations",
  intro: "A file name is not enough: the program needs to know where the file is. Paths describe that, and they differ between Windows and the rest. Python’s pathlib module gives you one tidy way to build them, check them and walk through folders on any system.",
  objectives: ["Tell absolute paths from relative ones, and say what the current folder is", "Build paths with pathlib and the / operator", "Check whether a path exists, and whether it is a file or a folder", "Create folders, list their contents and find files by pattern", "Take a path apart into name, stem, suffix and parent"],
  parts: [
    part("paths", "Absolute and relative", 3,
      p("An absolute path starts from the root of the drive, such as /home/asha/notes.txt or C:\\Users\\asha\\notes.txt. A relative path starts from the current working folder, the folder in which the program is run, such as data/notes.txt. Relative paths make a project portable, because they do not depend on a username or a drive letter."),
      p("Windows separates the parts of a path with a backslash, and macOS and Linux with a forward slash. Joining text by hand would break on the other system. pathlib hides the difference."),
      code(`from pathlib import Path

folder = Path("data")
file = folder / "notes" / "today.txt"
print(file)
print(file.name, file.stem, file.suffix)
print(file.parent)`, `data/notes/today.txt
today.txt today .txt
data/notes`, { filename: "path.py", note: "On Windows the first line would show backslashes. The / operator joins the parts with the right separator for the system." }),
      code(`from pathlib import Path

print(Path.cwd().is_absolute())
print(Path("a/b.txt").is_absolute())
print(Path("a/b.txt").resolve().is_absolute())`, `True
False
True`, { filename: "absolute.py", note: "Path.cwd() is the current working folder. resolve() turns a relative path into an absolute one." }),
    ),
    part("check", "Checking and creating", 3,
      code(`from pathlib import Path

reports = Path("reports")
print(reports.exists())
reports.mkdir(exist_ok=True)
print(reports.exists(), reports.is_dir(), reports.is_file())

(reports / "jan.txt").write_text("sales\\n", encoding="utf-8")
print((reports / "jan.txt").is_file())
print((reports / "jan.txt").read_text(encoding="utf-8"), end="")`, `False
True True False
True
sales`, { filename: "check.py", note: "mkdir(exist_ok=True) does not complain if the folder is already there. For small files, read_text and write_text save the open and the with." }),
      ul(t("exists()", "is there anything at this path?"), t("is_file(), is_dir()", "what kind is it?"), t("mkdir(parents=True, exist_ok=True)", "makes the folder, and any missing parents."), t("unlink(), rmdir()", "delete a file, or an empty folder. There is no undo, so be careful.")),
    ),
    part("list", "Looking inside a folder", 4,
      p("iterdir() yields the items in a folder, and glob(pattern) yields those matching a pattern, where * stands for any characters. rglob searches the folders below as well. The order is not guaranteed, so sort when it matters."),
      code(`from pathlib import Path

root = Path("project")
(root / "docs").mkdir(parents=True, exist_ok=True)
for name in ["a.txt", "b.txt", "c.csv"]:
    (root / name).write_text("x", encoding="utf-8")
(root / "docs" / "d.txt").write_text("x", encoding="utf-8")

print(sorted(p.name for p in root.iterdir()))
print(sorted(p.name for p in root.glob("*.txt")))
print(sorted(p.name for p in root.rglob("*.txt")))`, `['a.txt', 'b.txt', 'c.csv', 'docs']
['a.txt', 'b.txt']
['a.txt', 'b.txt', 'd.txt']`, { filename: "list.py" }),
      p("The older os module does similar jobs with text paths: os.listdir, os.getcwd, os.path.join and os.remove. You will see it in a lot of existing code, and pathlib is the cleaner choice for new code."),
      under("Be careful with deleting", p("Deleting a file with Python does not go through the recycle bin. When you write code that removes things, test it first on a folder of copies, print the paths it would delete before you delete them, and never build a path to delete from text that someone else typed without checking it. Module 30 comes back to that.")),
    ),
  ],
  mistakes: [
    t("Hard-coding a path with backslashes", "Use pathlib and /."),
    t("Assuming the current folder is the program’s folder", "It is where the program was started. Build paths from __file__ when needed."),
    t("Forgetting that a path may not exist", "Check, or handle FileNotFoundError."),
    t("Relying on the order of iterdir", "Sort the results."),
    t("Deleting with a path built from user input", "Validate it first."),
  ],
  exercises: [
    ex("predict-parts", "predict", "Take the path apart", "What does this print?",
      `from pathlib import Path

p = Path("photos/2024/trip.tar.gz")
print(p.name, p.stem, p.suffix, p.parent)`, "trip.tar.gz trip.tar .gz photos/2024", ["The suffix is only the last extension."],
      `from pathlib import Path

p = Path("photos/2024/trip.tar.gz")
print(p.name, p.stem, p.suffix, p.parent)`, "name is the last part, suffix is the final extension, and stem is the name without it.", { filename: "e1.py" }),
    ex("predict-glob", "predict", "Which files match?", "The folder has a.txt, b.py and c.txt. What does this print?",
      `from pathlib import Path

print(sorted(p.name for p in Path(".").glob("*.txt")))`, "['a.txt', 'c.txt']", ["The star matches any characters."],
      `from pathlib import Path

print(sorted(p.name for p in Path(".").glob("*.txt")))`, "The pattern *.txt matches the two files that end in .txt.", { filename: "e2.py", files: { "a.txt": "x", "b.py": "x", "c.txt": "x" } }),
    ex("fix-join", "fix", "Build the path properly", "This builds a path by joining text with a slash, which breaks on some systems. Rewrite it with pathlib so that it prints the path data/report.txt.",
      `folder = "data"
print(folder + "/" + "report.txt")`, "data/report.txt", ["Path objects join with the / operator."],
      `from pathlib import Path

print(Path("data") / "report.txt")`, "pathlib uses the separator that suits the system it runs on.", { filename: "e3.py" }),
    ex("complete-exists", "complete", "Make it only if it is not there", "Replace the underscores so that the folder is created if needed, without an error if it already exists. It should print True.",
      `from pathlib import Path

d = Path("cache")
d.mkdir(___=True)
d.mkdir(___=True)
print(d.is_dir())`, "True", ["The keyword argument that tolerates an existing folder."],
      `from pathlib import Path

d = Path("cache")
d.mkdir(exist_ok=True)
d.mkdir(exist_ok=True)
print(d.is_dir())`, "Without exist_ok=True the second mkdir would raise a FileExistsError.", { filename: "e4.py" }),
    ex("build-extension", "build", "Count by extension", "Write count_by_suffix(folder) that returns a dictionary of how many files in a folder have each suffix, for example {'.txt': 2, '.py': 1}. Check it with the pack’s tests.",
      `from pathlib import Path

def count_by_suffix(folder):
    ...`, undefined, ["Loop over Path(folder).iterdir(), and skip anything that is not a file.", "Count with the get pattern from Module 5."],
      `from pathlib import Path

def count_by_suffix(folder):
    """Return how many files of each suffix a folder holds."""
    counts = {}
    for item in Path(folder).iterdir():
        if item.is_file():
            counts[item.suffix] = counts.get(item.suffix, 0) + 1
    return counts`, "The dictionary pattern from Lesson 30 works here: the suffix is the key and the count is the value.", { filename: "e5.py", starter: `from pathlib import Path\n\n\ndef count_by_suffix(folder):\n    """Return how many files of each suffix a folder holds."""\n    ...`, tests: `import tempfile\nfrom pathlib import Path\n\ndef test_counts(self):\n    with tempfile.TemporaryDirectory() as d:\n        for name in ["a.txt", "b.txt", "c.py"]:\n            (Path(d) / name).write_text("x", encoding="utf-8")\n        (Path(d) / "sub").mkdir()\n        self.assertEqual(ex.count_by_suffix(d), {".txt": 2, ".py": 1})\n\ndef test_empty(self):\n    with tempfile.TemporaryDirectory() as d:\n        self.assertEqual(ex.count_by_suffix(d), {})` }),
    ex("challenge-tree", "challenge", "Find the biggest file", "Create three files with the sizes 1, 5 and 3 characters in a folder, and print the name of the biggest one using stat().st_size or len of the text, with max and a key function. It should print big.txt.",
      `from pathlib import Path

folder = Path("sizes")
folder.mkdir(exist_ok=True)
for name, text in [("small.txt", "a"), ("big.txt", "abcde"), ("mid.txt", "abc")]:
    (folder / name).write_text(text, encoding="utf-8")
# the biggest file`, "big.txt", ["Path has stat().st_size, which is the size in bytes.", "max accepts key=."],
      `from pathlib import Path

folder = Path("sizes")
folder.mkdir(exist_ok=True)
for name, text in [("small.txt", "a"), ("big.txt", "abcde"), ("mid.txt", "abc")]:
    (folder / name).write_text(text, encoding="utf-8")
biggest = max(folder.iterdir(), key=lambda p: p.stat().st_size)
print(biggest.name)`, "stat().st_size gives the size in bytes, and max with a key picks the file with the largest.", { filename: "e6.py" }),
  ],
  takeaways: ["An absolute path starts at the root, and a relative path starts at the current working folder.", "pathlib.Path builds paths with /, and takes them apart with name, stem, suffix and parent.", "exists, is_file and is_dir check. mkdir(parents=True, exist_ok=True) creates folders.", "iterdir, glob and rglob list and find files. Sort the results.", "Deleting has no undo. Be careful."],
  next: { id: "m09-binary-position", connection: "You can find and read text files. Next you look at files that are not text, and at moving around inside a file." },
  references: [{ title: "pathlib: object-oriented filesystem paths", author: "Python Software Foundation", url: "https://docs.python.org/3/library/pathlib.html", note: "Path, its methods and glob patterns." }],
});
