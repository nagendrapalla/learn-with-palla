// Module 21, Project 8: File synchronization utility.
import { project, p, h3, ul, ol, t, note, warn, code, table } from "./_kit.js";

export default project({
  id: "m21-file-sync", n: 120, base: 112, module: 21,
  title: "Project 8: a file synchronizer that copies only what changed",
  subtitle: "File synchronization utility",
  intro: "Backup tools and deployment scripts have one job in common: make one folder match another, and do the least work that it takes. Copying everything every time is slow, and a tool that deletes files by mistake is worse than none. This project writes a one-way synchronizer. It plans before it acts, compares files by their content and not just by name, offers a dry run, and treats deletion as something that has to be asked for.",
  uses: "Modules 9, 15, 18 and 20: pathlib, shutil, tempfile, logging, hashing, dataclasses and testing with temporary folders",
  minutes: 45,
  objectives: ["Compare two folders by the names and the content of their files", "Hash a file in blocks, so that a large file does not fill memory", "Separate planning from acting, so that a dry run is free", "Treat a destructive action as an option that is off by default", "Copy files with their times using shutil.copy2, and create folders as needed", "Test a file tool in temporary folders that vanish afterwards"],
  plan: [
    p("A tool that changes files must earn trust. The way to do it is to make the dangerous parts small, visible and optional."),
    h3("What the tool must do"),
    ul("A file in the source that is not in the target is copied.", "A file in both, whose content differs, is updated.", "A file in the target that is not in the source is deleted, but only when the user asks for it with delete=True.", "A file in both, with the same content, is left alone. That is what keeps a second run fast, and the target’s dates unchanged.", "With dry_run=True nothing at all is changed, and the tool only says what it would do."),
    h3("Compare by content"),
    p("Two files with the same name and the same size can still differ, and a file whose date has changed can still be identical. The reliable test is a hash of the content. hashlib.sha256 reads the file in blocks and gives a short fingerprint, and equal fingerprints mean equal content, for every practical purpose. Reading in blocks, with the walrus operator in a while loop, means that a file of any size can be hashed in a small amount of memory."),
    h3("The pieces"),
    table(["Job"], ["file_hash(path)", "The fingerprint of a file, read in blocks."], ["listing(root)", "A dictionary of relative name to path, for every file below a folder, in name order. Relative names use forward slashes, so that the two trees can be compared on any system."], ["Action", "A frozen dataclass of a kind, which is copy, update or delete, and a name."], ["plan(source, target, delete)", "Compares the two listings, and returns the list of actions. It changes nothing."], ["apply(source, target, actions)", "Carries the actions out, creating folders as needed, and logs each one."], ["sync(...)", "Plans, then either describes the plan, for a dry run, or applies it."]),
    note("Plan first, act second", "Because plan returns data and touches nothing, the dry run is simply a decision not to call apply. The same trick made the file organizer of Module 10 safe, and it is the most useful habit for any tool that changes things that cannot easily be put back."),
  ],
  project: {
    title: "File synchronizer",
    goal: "A one-way folder synchronizer built from plan and apply, which copies new files, updates changed ones, deletes extra ones only on request, offers a dry run, and logs what it does. A scripted session in temporary folders shows each case, including the second run that finds nothing to do.",
    requirements: ["Starts with a docstring, and every class and function has one", "file_hash reads the file in blocks of 65536 bytes, and uses sha256", "listing gives relative names with forward slashes, in a stable order", "Action is a frozen dataclass, and plan returns a list of them without changing any file", "apply uses shutil.copy2 and creates missing folders, and deletes only for the delete action", "sync has delete and dry_run options, both off by default, and logs nothing to do when the folders already match", "The session uses temporary folders, so that nothing is left behind"],
    steps: ["Write file_hash and listing, and try them on a small folder.", "Write Action and plan, and print the plan for two folders that you made by hand.", "Write apply and sync, and run a first sync on an empty target.", "Run it again, and check that it does nothing.", "Change a file, add one and remove one, and watch the three kinds of action."],
    starter: { filename: "file_sync.py", code: `"""..."""\nimport hashlib\nimport logging\nimport shutil\nimport sys\nimport tempfile\nfrom dataclasses import dataclass\nfrom pathlib import Path\n\nlogging.basicConfig(level=logging.INFO, format="%(message)s", stream=sys.stdout)\n\n\ndef file_hash(path, chunk=65536):\n    ...\n` },
    stretch: ["Add argparse, with source and target arguments and --delete and --dry-run options, so that the tool can be used from the terminal.", "Skip files whose size and modification time are the same, to avoid hashing them, and compare how much faster that is.", "Support a list of patterns to ignore, such as *.tmp, with fnmatch.", "Write unit tests that make small folders in a temporary directory and check each kind of action."],
    solution: { filename: "file_sync.py", output: `-- first run, as a dry run
would copy a.txt
would copy docs/b.txt
would copy docs/c.txt
-- first run, for real
copy   a.txt
copy   docs/b.txt
copy   docs/c.txt
-- second run
nothing to do
-- after changes, without delete
update a.txt
copy   d.txt
-- after changes, with delete
delete docs/c.txt
identical: True`, code: `"""Mirror one folder into another, copying only what is new or changed."""
import hashlib
import logging
import shutil
import sys
import tempfile
from dataclasses import dataclass
from pathlib import Path

logging.basicConfig(level=logging.INFO, format="%(message)s", stream=sys.stdout)


def file_hash(path, chunk=65536):
    """Return the SHA-256 of a file, reading it in blocks so that a big file is no problem."""
    digest = hashlib.sha256()
    with path.open("rb") as file:
        while block := file.read(chunk):
            digest.update(block)
    return digest.hexdigest()


def listing(root):
    """Return {relative name: path} for every file below root, in name order."""
    files = [path for path in root.rglob("*") if path.is_file()]
    return {path.relative_to(root).as_posix(): path for path in sorted(files, key=lambda p: p.relative_to(root).as_posix())}


@dataclass(frozen=True)
class Action:
    """One thing that the sync will do: copy, update or delete."""

    kind: str
    name: str


def plan(source, target, delete=False):
    """Work out what to do, without touching any file."""
    wanted, present = listing(source), listing(target)
    actions = []
    for name, path in wanted.items():
        if name not in present:
            actions.append(Action("copy", name))
        elif file_hash(path) != file_hash(present[name]):
            actions.append(Action("update", name))
    if delete:
        actions.extend(Action("delete", name) for name in present if name not in wanted)
    return actions


def apply(source, target, actions):
    """Carry out the actions."""
    for action in actions:
        if action.kind == "delete":
            (target / action.name).unlink()
        else:
            destination = target / action.name
            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source / action.name, destination)
        logging.info("%-6s %s", action.kind, action.name)


def sync(source, target, delete=False, dry_run=False):
    """Make target match source. Return the number of changes."""
    actions = plan(source, target, delete)
    if not actions:
        logging.info("nothing to do")
    elif dry_run:
        for action in actions:
            logging.info("would %s %s", action.kind, action.name)
    else:
        apply(source, target, actions)
    return len(actions)


def same(source, target):
    return {n: file_hash(p) for n, p in listing(source).items()} == {n: file_hash(p) for n, p in listing(target).items()}


def main():
    with tempfile.TemporaryDirectory() as folder:
        source, target = Path(folder, "source"), Path(folder, "backup")
        (source / "docs").mkdir(parents=True)
        target.mkdir()
        (source / "a.txt").write_text("alpha")
        (source / "docs" / "b.txt").write_text("beta")
        (source / "docs" / "c.txt").write_text("gamma")

        print("-- first run, as a dry run")
        sync(source, target, dry_run=True)
        print("-- first run, for real")
        sync(source, target)
        print("-- second run")
        sync(source, target)

        (source / "a.txt").write_text("alpha, changed")
        (source / "d.txt").write_text("delta")
        (source / "docs" / "c.txt").unlink()

        print("-- after changes, without delete")
        sync(source, target)
        print("-- after changes, with delete")
        sync(source, target, delete=True)
        print("identical:", same(source, target))


if __name__ == "__main__":
    main()` },
    solutionNote: "plan is a pure comparison, so it is easy to test, and a dry run is only a decision not to call apply. The walrus operator in file_hash reads blocks until read returns an empty bytes object. Deleting is behind a flag that is off by default, because a mistake in a flag that copies is an annoyance, and a mistake in one that deletes is a loss. There are many correct answers.",
  },
  extend: ["Make the sync two-way, and decide what to do when both sides have changed a file. That is the hard part of every real synchronizer.", "Keep a log of the deleted files in a trash folder, so that a deletion can be undone.", "Run the tool on a schedule, using your system’s scheduler, and send the log to a file."],
  extendNote: ["Before you point it at real files", "Test every file tool on a copy of your data, in a folder that you made for the purpose. Run the dry run first, read what it says, and only then do it for real. And keep a real backup, because a tool that you wrote yourself yesterday has not yet earned your trust."],
  takeaways: ["Plan first and act second: a plan is data, so a dry run is free.", "Compare files by a hash of their content, read in blocks.", "Make destructive actions optional, and off by default.", "Use relative names with forward slashes, so that two trees can be compared anywhere.", "Test file tools in temporary folders, which disappear when the test is done."],
  next: { id: "m21-interview", connection: "That completes the projects. The last page of the module, and of Level 2, has the questions that interviewers ask, with answers." },
  references: [{ title: "hashlib: secure hashes and message digests", author: "Python Software Foundation", url: "https://docs.python.org/3/library/hashlib.html", note: "sha256 and updating a hash in blocks." }, { title: "shutil.copy2", author: "Python Software Foundation", url: "https://docs.python.org/3/library/shutil.html#shutil.copy2", note: "Copying a file with its metadata." }],
});
