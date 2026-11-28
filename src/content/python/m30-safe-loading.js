// Module 30, Lesson 157: Archives, secrets, dependencies and defence in depth.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m30-safe-loading", n: 157, module: 30,
  title: "Loading from outside safely: archives, secrets, dependencies and defence in depth",
  subtitle: "Extracting archives, tarfile filters, handling secrets and configuration, limiting input size, dependency risk and layered defence",
  intro: "The last security lesson is about things that arrive from outside and are not just a string: archives that contain many files, libraries that you install, secrets that your program must hold. The same principle holds for all of them. Treat what arrives as untrusted until you have checked it, limit what it can do, and assume that some single defence will fail, so that you have more than one.",
  objectives: ["Extract archives without letting names escape the target folder", "Use tarfile extraction filters", "Keep secrets out of source code and logs", "Limit input size to resist resource attacks", "Describe the risks of dependencies, and the idea of defence in depth"],
  parts: [
    part("archives", "Archives: names that escape", 4,
      p("An archive can contain a member whose name is ../../something, or an absolute path, or a link that points outside. Extracting it blindly writes files where the archive wants. PEP 706 added extraction filters to tarfile: filter=\"data\" refuses members that are absolute, that escape the destination, that are special files, and drops dangerous permission bits. From Python 3.14, the data filter is the default. For a zip file, check each name with the same resolve-and-compare test that you used for paths."),
      code(`import io
import os
import tarfile
import tempfile

buffer = io.BytesIO()
with tarfile.open(fileobj=buffer, mode="w") as archive:
    evil = tarfile.TarInfo("../evil.txt")
    evil.size = 3
    archive.addfile(evil, io.BytesIO(b"abc"))

buffer.seek(0)
folder = tempfile.mkdtemp()
with tarfile.open(fileobj=buffer) as archive:
    try:
        archive.extractall(folder, filter="data")
    except tarfile.FilterError as error:
        print(type(error).__name__)

print(os.listdir(folder), os.path.exists(os.path.join(os.path.dirname(folder), "evil.txt")))`, `OutsideDestinationError
[] False`, { filename: "tar_filter.py", since: "3.12", note: "The filter refused the member that tried to leave the folder, and nothing was written, inside or outside. The filter parameter exists from 3.12, and was added to some earlier security releases as well." }),
    ),
    part("secrets", "Secrets, size limits and logging", 4,
      ul(
        t("Keep secrets out of the code", "Read them from environment variables or a secret store, never from source files that are committed."),
        t("Keep secrets out of logs and errors", "Do not print tokens, passwords or full request bodies. Mask them."),
        t("Give programs the least they need", "A key that can only read cannot be used to delete."),
        t("Limit the size of input", "A request or file with no limit can use all the memory or time. Read at most a fixed number of bytes, and reject the rest."),
        t("Set timeouts on everything that waits", "Network calls, subprocesses and locks, as earlier modules showed."),
      ),
      code(`import io
import os

def get_secret(name):
    value = os.environ.get(name)
    if value is None:
        raise RuntimeError(f"{name} is not set")
    return value

def mask(secret):
    return secret[:2] + "*" * (len(secret) - 2) if len(secret) > 2 else "**"

os.environ["DEMO_API_KEY"] = "abcdef123456"
key = get_secret("DEMO_API_KEY")
print("using key", mask(key))

def read_limited(stream, limit):
    data = stream.read(limit + 1)
    if len(data) > limit:
        raise ValueError("input too large")
    return data

print(read_limited(io.BytesIO(b"small"), 10))
try:
    read_limited(io.BytesIO(b"x" * 100), 10)
except ValueError as error:
    print(error)`, `using key ab**********
b'small'
input too large`, { filename: "secrets_limits.py", note: "Reading one byte more than the limit is how you find out that the input was too big, without reading all of it." }),
    ),
    part("depth", "Dependencies and defence in depth", 4,
      p("Every package you install is code that runs with your program’s rights. Install only what you need, from the official index, pin versions so that a surprise update cannot change what you run, check for known vulnerabilities with a tool such as pip-audit, and update regularly. Typosquatted names, packages that look like popular ones, are a known trick, so check names with care. And remember that no single defence is complete. Validation, parameterized queries, least privilege, timeouts and logging each catch what the others miss: that is defence in depth."),
      table(["Protects against"], ["Validate input", "Malformed and unexpected data"], ["Safe APIs (parameters, no shell)", "Injection, even when validation misses something"], ["Least privilege", "Damage after something goes wrong"], ["Limits and timeouts", "Resource exhaustion"], ["Logging without secrets", "Leaks, and gives evidence"], ["Updates and audits", "Known flaws in dependencies"]),
      note("You are not the last line", "Aim to write code that is safe even if another layer fails: use a parameterized query even though the input was validated."),
    ),
  ],
  mistakes: [
    t("extractall on an untrusted archive without a filter", "Names and links can write outside the folder. Use filter=\"data\"."),
    t("Secrets in source code or in git history", "Use the environment or a secret store, and rotate a key that leaked."),
    t("Logging whole requests", "They hold tokens and passwords. Log what you need, and mask the rest."),
    t("Unlimited input", "One large upload can use all the memory. Set a limit."),
    t("Installing unpinned, unchecked packages", "Pin versions and audit. Check names for look-alikes."),
  ],
  exercises: [
    ex("predict-mask", "predict", "A masked secret", "What does this print?",
      `secret = "hunter2xyz"
print(secret[:2] + "*" * (len(secret) - 2))`, "hu********", ["Two letters, then stars."],
      `secret = "hunter2xyz"
print(secret[:2] + "*" * (len(secret) - 2))`, "The secret has ten characters, so there are eight stars after the first two.", { filename: "e1.py" }),
    ex("predict-limit", "predict", "One byte more", "What does this print?",
      `import io

data = io.BytesIO(b"x" * 50).read(10 + 1)
print(len(data) > 10)`, "True", ["Reading limit + 1 shows that there was more."],
      `import io

data = io.BytesIO(b"x" * 50).read(10 + 1)
print(len(data) > 10)`, "If eleven bytes could be read, the input is larger than ten.", { filename: "e2.py" }),
    ex("fix-secret", "fix", "A secret in the code", "This program has its API key written in the source. Change it to read the key from the environment variable API_KEY, with the value set earlier in the program for the demonstration, so that it prints found.",
      `key = "sk-live-123456"
print("found" if key else "missing")`, "found", ["os.environ.get reads the variable."],
      `import os

os.environ["API_KEY"] = "sk-test-value"
key = os.environ.get("API_KEY")
print("found" if key else "missing")`, "In a real deployment the variable is set outside the program, so that the key is never in the source code.", { filename: "e3.py", verify: false, reason: "Both versions print the same." }),
    ex("complete-filter", "complete", "The safe extraction filter", "Replace the underscores with the name of the tarfile filter that refuses unsafe members. It should print True.",
      `import tarfile

print(callable(getattr(tarfile, "___" + "_filter")))`, "True", ["The name of the filter is data."],
      `import tarfile

print(callable(getattr(tarfile, "data" + "_filter")))`, "tarfile.data_filter is the function behind filter=\"data\".", { filename: "e4.py", since: "3.12" }),
    ex("build-limit", "build", "Read with a limit", "Write read_limited(stream, limit) that reads at most limit bytes from a binary stream and returns them, raising ValueError(\"input too large\") if the stream has more than limit bytes. read_limited(io.BytesIO(b\"abc\"), 3) is b\"abc\", and with limit 2 it raises.",
      `import io

def read_limited(stream, limit):
    ...

print(read_limited(io.BytesIO(b"abc"), 3))`, "b'abc'", ["Read limit + 1."],
      `import io

def read_limited(stream, limit):
    """Read at most limit bytes, or raise ValueError if there are more."""
    data = stream.read(limit + 1)
    if len(data) > limit:
        raise ValueError("input too large")
    return data

print(read_limited(io.BytesIO(b"abc"), 3))`, "Only limit + 1 bytes are ever read, so a huge input cannot use up memory.", { filename: "e5.py", starter: `import io\n\n\ndef read_limited(stream, limit):\n    """Read at most limit bytes, or raise ValueError if there are more."""\n    ...`, tests: `def test_exact(self):\n    import io\n    self.assertEqual(ex.read_limited(io.BytesIO(b"abc"), 3), b"abc")\n\ndef test_under(self):\n    import io\n    self.assertEqual(ex.read_limited(io.BytesIO(b"a"), 5), b"a")\n\ndef test_over(self):\n    import io\n    with self.assertRaisesRegex(ValueError, "too large"):\n        ex.read_limited(io.BytesIO(b"abcd"), 3)\n\ndef test_reads_little(self):\n    import io\n    class Counting(io.BytesIO):\n        total = 0\n        def read(self, n=-1):\n            data = super().read(n)\n            Counting.total += len(data)\n            return data\n    try:\n        ex.read_limited(Counting(b"x" * 100000), 10)\n    except ValueError:\n        pass\n    self.assertLessEqual(Counting.total, 11)` }),
    ex("challenge-zip", "challenge", "A safe zip extractor", "Write safe_names(zip_bytes, folder) that opens a zip archive from bytes and returns the list of member names that can be extracted into the folder safely, in order, skipping directories and any name that is absolute or that, after resolving against the folder, would land outside it. Do not extract anything. Use pathlib.",
      `import io
import pathlib
import zipfile

def safe_names(zip_bytes, folder):
    ...

buffer = io.BytesIO()
with zipfile.ZipFile(buffer, "w") as z:
    z.writestr("ok.txt", "1")
    z.writestr("sub/ok2.txt", "2")
    z.writestr("../evil.txt", "x")
    z.writestr("/abs.txt", "x")
print(safe_names(buffer.getvalue(), "/tmp/target"))`, "['ok.txt', 'sub/ok2.txt']", ["ZipFile.namelist, and name.endswith(\"/\") for directories.", "Resolve (root / name) and use is_relative_to."],
      `import io
import pathlib
import zipfile

def safe_names(zip_bytes, folder):
    """Names in a zip that would stay inside the folder if extracted."""
    root = pathlib.Path(folder).resolve()
    safe = []
    with zipfile.ZipFile(io.BytesIO(zip_bytes)) as archive:
        for name in archive.namelist():
            if name.endswith("/") or pathlib.PurePosixPath(name).is_absolute():
                continue
            if (root / name).resolve().is_relative_to(root):
                safe.append(name)
    return safe

buffer = io.BytesIO()
with zipfile.ZipFile(buffer, "w") as z:
    z.writestr("ok.txt", "1")
    z.writestr("sub/ok2.txt", "2")
    z.writestr("../evil.txt", "x")
    z.writestr("/abs.txt", "x")
print(safe_names(buffer.getvalue(), "/tmp/target"))`, "Every name is judged by where it would land. Absolute names are refused explicitly, because joining an absolute path replaces the base.", { filename: "e6.py", starter: `import io\nimport pathlib\nimport zipfile\n\n\ndef safe_names(zip_bytes, folder):\n    """Names in a zip that would stay inside the folder if extracted."""\n    ...`, tests: `def _zip(self, names):\n    import io, zipfile\n    buf = io.BytesIO()\n    with zipfile.ZipFile(buf, "w") as z:\n        for n in names:\n            z.writestr(n, "x")\n    return buf.getvalue()\n\ndef test_filters_bad_names(self):\n    data = self._zip(["ok.txt", "sub/ok2.txt", "../evil.txt", "/abs.txt"])\n    self.assertEqual(ex.safe_names(data, "/tmp/target"), ["ok.txt", "sub/ok2.txt"])\n\ndef test_nested_escape(self):\n    data = self._zip(["a/../../evil.txt", "a/../fine.txt"])\n    self.assertEqual(ex.safe_names(data, "/tmp/target"), ["a/../fine.txt"])\n\ndef test_empty(self):\n    self.assertEqual(ex.safe_names(self._zip([]), "/tmp/target"), [])\n\ndef test_nothing_written(self):\n    import os, tempfile\n    folder = tempfile.mkdtemp()\n    ex.safe_names(self._zip(["ok.txt"]), folder)\n    self.assertEqual(os.listdir(folder), [])` }),
  ],
  takeaways: ["Archive members can have names that escape the folder, so use tarfile’s filter=\"data\", and check names in zips.", "Keep secrets in the environment or a secret store, and out of code, logs and errors.", "Limit input sizes, and set timeouts, so that one request cannot use all your resources.", "Dependencies are code that you run: install little, pin versions, and audit them.", "Defence in depth: several layers, so that one failure is not the end."],
  next: { id: "m30-review", connection: "That completes the lessons. The review checks the module with a mini project, a real-world case and a quiz." },
  references: [{ title: "PEP 706: filter for tarfile.extractall", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0706/", note: "Extraction filters." }, { title: "tarfile: extraction filters", author: "Python Software Foundation", url: "https://docs.python.org/3/library/tarfile.html#tarfile-extraction-filter", note: "The data and tar filters." }],
});
