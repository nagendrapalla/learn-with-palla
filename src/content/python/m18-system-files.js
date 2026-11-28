// Module 18, Lesson 96: sys, os, pathlib, shutil and tempfile.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m18-system-files", n: 96, module: 18,
  title: "Talking to the system: sys, os, pathlib, shutil and tempfile",
  subtitle: "The sys, os, pathlib, shutil and tempfile modules",
  intro: "Python’s standard library is often described as batteries included, and this module is a guided tour of the batteries you will reach for most. This first lesson covers the ones that deal with your computer: the interpreter itself, environment variables, files and folders, copying and moving, and temporary space. Every example works on a throwaway folder, so you can run them safely.",
  objectives: ["Read information from the interpreter with sys, and end a program with sys.exit", "Read environment variables with os", "Work with paths and folders using pathlib", "Copy, move and delete trees of files with shutil", "Use tempfile for temporary files and folders that clean up after themselves"],
  parts: [
    part("sys", "sys: the interpreter", 3,
      p("The sys module is how a program talks to the Python interpreter that runs it. You met sys.argv in Module 1. These are the other members that you will use most."),
      code(`import sys

print(sys.version_info >= (3, 11))
print(type(sys.path).__name__, type(sys.modules).__name__)

sys.stdout.write("to standard output\\n")
sys.stderr.write("to standard error\\n")

try:
    sys.exit(3)
except SystemExit as error:
    print("exit code", error.code)`, `True
list dict
to standard output
exit code 3`, { filename: "sys_demo.py", note: "sys.path is the list of folders that import searches, and sys.modules holds every module already loaded. sys.exit raises SystemExit, which is why a try block can catch it. Anything written to standard error is not shown in the output above." }),
      p("A nonzero exit code tells the program that started yours, such as a shell or a build tool, that something went wrong. sys.exit(0) or a normal end means success."),
    ),
    part("os", "os: the operating system", 3,
      p("The os module gives access to the operating system. For environment variables, os.environ behaves like a dictionary. For paths, the modern tool is pathlib, but os.path and os.listdir are everywhere in older code, so read them."),
      code(`import os

print(os.environ.get("LWP_SURELY_NOT_SET", "default"))
print(os.getenv("LWP_SURELY_NOT_SET") is None)
print(os.path.join("folder", "file.txt") == os.sep.join(["folder", "file.txt"]))
print(os.path.splitext("report.final.pdf"))
print(os.path.basename("/a/b/c.txt"), os.path.dirname("/a/b/c.txt"))`, `default
True
True
('report.final', '.pdf')
c.txt /a/b`, { filename: "os_demo.py", note: "os.environ.get gives a default when a variable is missing, and os[...] would raise KeyError. os.path.join uses the separator of your system, so the same code works on Windows and Linux." }),
      warn("Never build paths by gluing text", "\"folder\" + \"/\" + name breaks on Windows, where the separator is a backslash. Use os.path.join or, better, pathlib."),
    ),
    part("pathlib", "pathlib: paths as objects", 4,
      p("pathlib treats a path as an object, so you combine parts with the / operator and ask questions with methods and properties. It replaces most of os.path, and it reads and writes small files too."),
      code(`import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as folder:
    root = Path(folder)
    (root / "notes").mkdir()
    (root / "notes" / "a.txt").write_text("hello")
    (root / "notes" / "b.md").write_text("# hi")

    print(sorted(p.name for p in (root / "notes").iterdir()))
    print(sorted(p.name for p in root.rglob("*.txt")))

    path = root / "notes" / "a.txt"
    print(path.suffix, path.stem, path.parent.name, path.exists())
    print(path.stat().st_size, path.read_text())`, `['a.txt', 'b.md']
['a.txt']
.txt a notes True
5 hello`, { filename: "pathlib_demo.py", note: "iterdir lists a folder, and rglob searches it and its subfolders for a pattern. stat gives the size and times, and read_text and write_text handle small text files in one call." }),
      table(["Does"], ["p / \"name\"", "Joins a path and a name"], ["p.exists(), p.is_file(), p.is_dir()", "Asks about the path"], ["p.name, p.stem, p.suffix, p.parent", "The parts of the path"], ["p.mkdir(parents=True, exist_ok=True)", "Makes a folder, and its parents"], ["p.glob(\"*.py\"), p.rglob(\"*.py\")", "Matches files in a folder, or in all subfolders"]),
    ),
    part("shutil", "shutil: copying, moving, deleting", 3,
      p("pathlib can create and remove single files and folders. For whole trees, shutil is the tool: it copies files and folders with their contents, moves them, deletes folders that are not empty, and can make an archive."),
      code(`import shutil
import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as folder:
    root = Path(folder)
    (root / "src").mkdir()
    (root / "src" / "a.txt").write_text("data")

    shutil.copy(root / "src" / "a.txt", root / "copy.txt")
    shutil.copytree(root / "src", root / "backup")
    shutil.move(root / "copy.txt", root / "moved.txt")
    shutil.rmtree(root / "src")

    print(sorted(p.name for p in root.iterdir()))`, "['backup', 'moved.txt']", { filename: "shutil_demo.py", note: "rmtree deletes a folder and everything in it, with no recycle bin, so double-check the path you give it." }),
    ),
    part("tempfile", "tempfile: temporary space", 3,
      p("Programs often need a scratch file or folder. tempfile creates them in a safe, unique place and, when used with with, removes them when you are done. It is the right tool for tests, and for intermediate results."),
      code(`import os
import tempfile

with tempfile.TemporaryDirectory() as folder:
    print(os.path.isdir(folder))
print(os.path.exists(folder))

with tempfile.NamedTemporaryFile("w+", suffix=".txt") as file:
    file.write("scratch")
    file.seek(0)
    print(file.read(), file.name.endswith(".txt"))`, `True
False
scratch True`, { filename: "tempfile_demo.py", note: "After the with block the folder is gone. Never invent a temporary file name yourself, because two programs could pick the same one." }),
    ),
  ],
  mistakes: [
    t("Building paths with + and a slash", "It breaks on another operating system. Use pathlib’s / or os.path.join."),
    t("Reading os.environ[\"NAME\"] for an optional setting", "It raises KeyError when the variable is not set. Use os.environ.get with a default."),
    t("shutil.rmtree on the wrong path", "It deletes without asking, and without a trash folder. Print the path first, and test on a temporary folder."),
    t("Choosing temporary file names by hand", "Use tempfile, which makes a unique, safe name and cleans up."),
    t("Calling sys.exit inside a library function", "It stops the whole program, and is surprising. Raise an exception and let the main program decide."),
  ],
  exercises: [
    ex("predict-path", "predict", "The parts of a path", "What does this print?",
      `from pathlib import Path

p = Path("/data/reports/summary.final.csv")
print(p.name)
print(p.stem, p.suffix)
print(p.parent.name)
print(p.with_suffix(".txt").name)`, "summary.final.csv\nsummary.final .csv\nreports\nsummary.final.txt", ["The suffix is the last dot and what follows, and the stem is the rest of the name."],
      `from pathlib import Path

p = Path("/data/reports/summary.final.csv")
print(p.name)
print(p.stem, p.suffix)
print(p.parent.name)
print(p.with_suffix(".txt").name)`, "pathlib only treats the last dot as the suffix, so the stem keeps summary.final. with_suffix swaps only the last one.", { filename: "e1.py" }),
    ex("predict-env", "predict", "A missing variable", "What does this print?",
      `import os

print(os.environ.get("LWP_NOPE", "fallback"))
try:
    os.environ["LWP_NOPE"]
except KeyError:
    print("KeyError")`, "fallback\nKeyError", ["get returns the default, and indexing raises an error."],
      `import os

print(os.environ.get("LWP_NOPE", "fallback"))
try:
    os.environ["LWP_NOPE"]
except KeyError:
    print("KeyError")`, "os.environ is like a dictionary, so a missing key raises KeyError, and get gives the default.", { filename: "e2.py" }),
    ex("fix-join", "fix", "A path that only works on Linux", "This builds a path with a slash and text, which breaks on Windows. Rewrite the line with pathlib, so that the program prints notes then a.txt, one per line, with the same names.",
      `folder = "notes"
name = "a.txt"
full = folder + "/" + name
print(full.split("/")[0])
print(full.split("/")[1])`, "notes\na.txt", ["Make Path objects and join them with the / operator.", "p.parent.name and p.name give the parts."],
      `from pathlib import Path

full = Path("notes") / "a.txt"
print(full.parent.name)
print(full.name)`, "pathlib builds the path with the right separator for the system, and gives the parts as properties.", { filename: "e3.py", verify: false, reason: "The starting code works, but only reliably on one kind of system." }),
    ex("complete-tempfile", "complete", "Clean up after yourself", "Replace the underscores with the module that makes a temporary folder that is deleted at the end of the with block. It should print True and then False.",
      `import os
import ___

with ___.TemporaryDirectory() as folder:
    print(os.path.isdir(folder))
print(os.path.isdir(folder))`, "True\nFalse", ["It is the module named after temporary files."],
      `import os
import tempfile

with tempfile.TemporaryDirectory() as folder:
    print(os.path.isdir(folder))
print(os.path.isdir(folder))`, "The folder exists inside the block, and is removed when the block ends.", { filename: "e4.py" }),
    ex("build-count-files", "build", "Count the files by extension", "Write count_by_suffix(folder) that takes a path to a folder and returns a dictionary of file suffix to the number of files with it, searching all subfolders. Files with no suffix are counted under an empty text. Use pathlib.",
      `import tempfile
from pathlib import Path

def count_by_suffix(folder):
    ...

with tempfile.TemporaryDirectory() as folder:
    root = Path(folder)
    (root / "sub").mkdir()
    for name in ["a.py", "sub/b.py", "c.txt", "README"]:
        (root / name).write_text("")
    print(sorted(count_by_suffix(folder).items()))`, "[('', 1), ('.py', 2), ('.txt', 1)]", ["Path(folder).rglob(\"*\") gives everything below the folder.", "Skip folders with is_file()."],
      `import tempfile
from collections import Counter
from pathlib import Path

def count_by_suffix(folder):
    """Count the files below folder by their suffix."""
    return dict(Counter(path.suffix for path in Path(folder).rglob("*") if path.is_file()))

with tempfile.TemporaryDirectory() as folder:
    root = Path(folder)
    (root / "sub").mkdir()
    for name in ["a.py", "sub/b.py", "c.txt", "README"]:
        (root / name).write_text("")
    print(sorted(count_by_suffix(folder).items()))`, "A Counter over the suffixes does the counting. Folders are skipped, because only files are counted. The result is sorted here only so that the printed order is the same on every machine.", { filename: "e5.py", starter: `from pathlib import Path\n\n\ndef count_by_suffix(folder):\n    """Count the files below folder by their suffix."""\n    ...`, tests: `def test_counts(self):\n    import tempfile\n    from pathlib import Path\n    with tempfile.TemporaryDirectory() as folder:\n        root = Path(folder)\n        (root / "sub").mkdir()\n        (root / "a.py").write_text("")\n        (root / "sub" / "b.py").write_text("")\n        (root / "c.txt").write_text("")\n        (root / "README").write_text("")\n        self.assertEqual(ex.count_by_suffix(folder), {".py": 2, ".txt": 1, "": 1})\n\ndef test_empty_folder(self):\n    import tempfile\n    with tempfile.TemporaryDirectory() as folder:\n        self.assertEqual(ex.count_by_suffix(folder), {})` }),
    ex("challenge-backup", "challenge", "Back up a folder safely", "Write backup(source, destination) that copies the folder source to a new folder destination, using shutil. If destination already exists it must raise FileExistsError. The demonstration copies a folder with one file and prints what it finds in the copy.",
      `import shutil
import tempfile
from pathlib import Path

def backup(source, destination):
    ...

with tempfile.TemporaryDirectory() as folder:
    root = Path(folder)
    (root / "src").mkdir()
    (root / "src" / "a.txt").write_text("data")
    backup(root / "src", root / "copy")
    print((root / "copy" / "a.txt").read_text())`, "data", ["shutil.copytree refuses to copy onto an existing folder, and raises FileExistsError."],
      `import shutil
import tempfile
from pathlib import Path

def backup(source, destination):
    """Copy the folder source to the new folder destination."""
    shutil.copytree(source, destination)

with tempfile.TemporaryDirectory() as folder:
    root = Path(folder)
    (root / "src").mkdir()
    (root / "src" / "a.txt").write_text("data")
    backup(root / "src", root / "copy")
    print((root / "copy" / "a.txt").read_text())`, "copytree already raises FileExistsError when the destination exists, so the function only has to let it through.", { filename: "e6.py", starter: `import shutil\n\n\ndef backup(source, destination):\n    """Copy the folder source to the new folder destination."""\n    ...`, tests: `def test_copies_files(self):\n    import tempfile\n    from pathlib import Path\n    with tempfile.TemporaryDirectory() as folder:\n        root = Path(folder)\n        (root / "src").mkdir()\n        (root / "src" / "a.txt").write_text("data")\n        ex.backup(root / "src", root / "copy")\n        self.assertEqual((root / "copy" / "a.txt").read_text(), "data")\n\ndef test_refuses_existing_destination(self):\n    import tempfile\n    from pathlib import Path\n    with tempfile.TemporaryDirectory() as folder:\n        root = Path(folder)\n        (root / "src").mkdir()\n        (root / "copy").mkdir()\n        with self.assertRaises(FileExistsError):\n            ex.backup(root / "src", root / "copy")` }),
  ],
  takeaways: ["sys is the interpreter: argv, path, modules, stdout, stderr and exit.", "os.environ reads environment variables, and get gives a default for a missing one.", "pathlib treats paths as objects: join with /, ask with methods, search with glob and rglob.", "shutil copies, moves and deletes whole trees, and rmtree has no undo.", "tempfile makes unique temporary files and folders, and removes them when used with with."],
  next: { id: "m18-time-dates", connection: "You can reach the system. Next you work with dates, times and calendars." },
  references: [{ title: "pathlib: object-oriented filesystem paths", author: "Python Software Foundation", url: "https://docs.python.org/3/library/pathlib.html", note: "The Path class and its methods." }, { title: "shutil: high-level file operations", author: "Python Software Foundation", url: "https://docs.python.org/3/library/shutil.html", note: "copy, copytree, move and rmtree." }, { title: "tempfile: generate temporary files and directories", author: "Python Software Foundation", url: "https://docs.python.org/3/library/tempfile.html", note: "TemporaryDirectory and NamedTemporaryFile." }],
});
