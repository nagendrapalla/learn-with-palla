import { review, q, qs } from "./_kit.js";

export default review({
  id: "m30-review", module: 30,
  title: "Module 30 review: check yourself and build a safe account service",
  intro: "You have finished the four lessons of Module 30. This page pulls them together: a recap, a small account service that uses salted hashes, signed expiring tokens, parameterized queries and path checks, a real-world case about tarfile, and a quiz.",
  objectives: ["Recall the main ideas of Module 30 without looking back", "Build a service that uses the safe tool for each kind of input", "See how Python changed the default of tarfile extraction, and why", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m30-hashing-passwords", "m30-tokens-signing", "m30-injection", "m30-safe-loading"],
  notes: ["Salted slow hashes for passwords, compare_digest, and secrets for tokens.", "HMAC proves origin and integrity. Verify first, and include an expiry.", "Parameters, resolved paths, escaping, literal_eval and validation.", "Archive filters, secrets out of code, size limits, dependencies, and layers."],
  project: {
    short: "a safe account service", block: {
      title: "Safe account service",
      goal: "Write a service that registers users, logs them in to get a signed token that expires, and serves files from one folder, and show that it refuses forged tokens, expired tokens, injection and path traversal.",
      requirements: ["Starts with a docstring, and each function and class has one", "Passwords are stored with a random salt and pbkdf2_hmac, and compared with compare_digest", "Queries use placeholders", "Tokens are text with an expiry, signed with an HMAC, and checked before the expiry is read", "Reading a file resolves the path and checks that it is inside the folder", "Every refusal is a ValueError, and main prints what happened to nine attempts, with the time given as a parameter, so that the output is the same every run"],
      steps: ["Write derive, sign and unsign.", "Write the Service class with an in-memory SQLite table.", "Write register, login and whoami, with the expiry as a parameter.", "Write read_file with the path check.", "Write main with the nine attempts, and compare with the sample."],
      starter: { filename: "vault.py", code: `"""..."""\nimport hashlib\nimport hmac\nimport os\nimport pathlib\nimport sqlite3\nimport tempfile\n\nKEY = os.urandom(32)\nITERATIONS = 1000\n\n\ndef derive(password, salt):\n    ...\n` },
      stretch: ["Add a limit to failed logins, with a delay or a counter.", "Rotate the key by accepting a list of keys when verifying.", "Add a one-time token that is refused the second time it is used."],
      solution: { filename: "vault.py", output: `whoami -> ada
expired -> refused: expired
wrong password -> refused: bad login
unknown user -> refused: bad login
injection -> refused: bad login
forged token -> refused: bad signature
read -> hello
traversal -> refused: path escapes the folder
bad name -> refused: bad name`, code: `"""A small account service that uses the safe tools: salted hashes, signed tokens, parameters and path checks."""
import hashlib
import hmac
import os
import pathlib
import sqlite3
import tempfile

KEY = os.urandom(32)  # signing key, made fresh for each run
ITERATIONS = 1000     # low, so that the example is quick


def derive(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password.encode(), salt, ITERATIONS)


def sign(text):
    return text + "." + hmac.new(KEY, text.encode(), hashlib.sha256).hexdigest()


def unsign(signed):
    text, dot, signature = signed.rpartition(".")
    expected = hmac.new(KEY, text.encode(), hashlib.sha256).hexdigest()
    if not dot or not hmac.compare_digest(signature, expected):
        raise ValueError("bad signature")
    return text


class Service:
    """Accounts in SQLite, with logins that give signed, expiring tokens."""

    def __init__(self, folder):
        self.folder = pathlib.Path(folder).resolve()
        self.db = sqlite3.connect(":memory:")
        self.db.execute("create table users (name text primary key, salt blob, key blob)")

    def register(self, name, password):
        if not name.isalnum() or not 3 <= len(name) <= 12:
            raise ValueError("bad name")
        salt = os.urandom(16)
        self.db.execute("insert into users values (?, ?, ?)", (name, salt, derive(password, salt)))

    def login(self, name, password, now):
        row = self.db.execute("select salt, key from users where name = ?", (name,)).fetchone()
        salt, key = row if row else (b"\\0" * 16, b"\\0" * 32)  # same work for unknown users
        if not hmac.compare_digest(derive(password, salt), key) or row is None:
            raise ValueError("bad login")
        return sign(f"{name}|{now + 60}")

    def whoami(self, token, now):
        name, expiry = unsign(token).split("|")
        if now >= int(expiry):
            raise ValueError("expired")
        return name

    def read_file(self, token, relative, now):
        self.whoami(token, now)
        target = (self.folder / relative).resolve()
        if not target.is_relative_to(self.folder):
            raise ValueError("path escapes the folder")
        return target.read_text()


def attempt(label, function, *args):
    try:
        print(label, "->", function(*args))
    except ValueError as error:
        print(label, "-> refused:", error)


def main():
    folder = tempfile.mkdtemp()
    (pathlib.Path(folder) / "notes.txt").write_text("hello")
    service = Service(folder)
    service.register("ada", "correct horse")

    token = service.login("ada", "correct horse", now=100)
    attempt("whoami", service.whoami, token, 130)
    attempt("expired", service.whoami, token, 200)
    attempt("wrong password", service.login, "ada", "nope", 100)
    attempt("unknown user", service.login, "zed", "x", 100)
    attempt("injection", service.login, "x' OR '1'='1", "x", 100)
    attempt("forged token", service.whoami, token.replace("ada", "bob"), 130)
    attempt("read", service.read_file, token, "notes.txt", 130)
    attempt("traversal", service.read_file, token, "../../etc/passwd", 130)
    attempt("bad name", service.register, "a;b", "pw")


if __name__ == "__main__":
    main()` },
      solutionNote: "Each kind of input meets its own safe tool: the password, a salted slow hash; the token, a signature; the name, a parameter; the path, a resolve-and-check. The login does the same work for unknown users, so that the time does not reveal which names exist. The iteration count is low so that the example is quick, and real services should follow current guidance. There are many correct answers.",
    },
  },
  real: {
    lead: "Archives are an old way of carrying files, and an old way of attacking programs that unpack them. The way Python addressed the problem shows how a safe default is introduced into a language used by millions. This module helps in four everyday ways.",
    helps: [
      { title: "Safer programs", text: "You know the pattern behind most attacks, and the safe tool for each." },
      { title: "Better reviews", text: "You can read code and see where untrusted input meets something dangerous." },
      { title: "Better design", text: "Layers, least privilege and limits make failures small." },
      { title: "Careful dependencies", text: "You treat installed code and downloaded files as untrusted until checked." },
    ],
    title: "tarfile gets safe extraction",
    text: ["A tar archive can contain members with names that climb out of the destination folder, absolute paths, and links that point elsewhere. For years, extracting an archive from an untrusted source with extractall was unsafe unless the caller checked every member.", "PEP 706 proposed a remedy: extraction filters, functions that look at each member and either accept it, change it, or refuse it. The data filter refuses names that escape the destination, absolute paths and special files, and removes risky permission bits. Python added the filter parameter in 3.12, and the Python 3.14 release notes state that the default extraction filter is now data.", "The change shows a pattern in language design. A dangerous default cannot be changed overnight without breaking programs that rely on it, so the safe option is added first, a warning is given, and the default is changed after some years, in a release where the change is announced."],
    takeaway: "Prefer the safe option now, and do not wait for the default to change. Say filter=\"data\" explicitly, so that your code is safe on every version that supports it.",
    tryIt: ["Run the tarfile example from Lesson 157, and confirm that nothing is written outside the folder.", "Look at tarfile.data_filter and tarfile.tar_filter in the documentation, and compare what they refuse.", "Search a program that you know for extractall, and see whether it passes a filter."],
  },
  takeaways: ["Treat all input as untrusted, and use the safe API for each kind.", "Passwords: salted and slow. Tokens: signed and expiring. Comparisons: constant time.", "Injection is data treated as code, and it has a fix for every case.", "Archives, secrets, limits and dependencies all need care.", "Use several layers, and prefer the safe option explicitly."],
  next: { id: "m30-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas." },
  references: [
    { title: "PEP 706: filter for tarfile.extractall", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0706/", note: "The proposal for extraction filters." },
    { title: "What’s New In Python 3.14", author: "Python Software Foundation", url: "https://docs.python.org/3/whatsnew/3.14.html", note: "The default extraction filter." },
  ],
  quiz: [
    q("concept", "Which is right for storing a password?", ["Plain SHA-256", "A salted slow hash", "MD5", "Base64"], 1, "pbkdf2_hmac or scrypt, or a vetted library."),
    q("concept", "What is a salt?", ["A secret key", "A random value, unique for each password", "A hash", "A token"], 1, "Stored beside the hash."),
    q("concept", "Which module makes unguessable tokens?", ["random", "secrets", "math", "uuid1"], 1, "random is predictable."),
    q("concept", "How do you prevent SQL injection?", ["Escape quotes by hand", "Parameterized queries", "Longer queries", "Lower case"], 1, "Placeholders for values."),
    q("concept", "What does html.escape do?", ["Removes tags", "Turns special characters into entities", "Encrypts", "Compresses"], 1, "So that text shows as text."),
    q("concept", "Which is safe for reading a literal from text?", ["eval", "ast.literal_eval", "exec", "compile"], 1, "Only literals are accepted."),
    q("concept", "What does an HMAC need?", ["A salt", "A secret key", "A password", "An iteration count"], 1, "Message and key."),
    qs("A token is read, and its expiry is checked, then its signature.", "What is wrong?", ["Nothing", "The signature must be checked first", "The expiry is not needed", "HMAC is slow"], 1, "The payload is attacker-controlled before the check."),
    qs("A file server joins a user-supplied name to its folder.", "What stops ../../etc/passwd?", ["Replacing .. in the text", "Resolving the path and checking is_relative_to", "Lower case", "A longer name"], 1, "Check the resolved path."),
    qs("A service logs every request body.", "What is the danger?", ["Disk space only", "Passwords and tokens end up in logs", "Speed", "None"], 1, "Mask or leave out secrets."),
    qs("A login takes much longer for known user names.", "What does it leak?", ["Nothing", "Which names exist", "The salt", "The key"], 1, "Do the same work for unknown users."),
    q("advanced", "What do the Python 3.14 release notes say about the tarfile extraction filter?", ["It is removed", "The default is now data", "It is optional and unchanged", "It applies only to zip"], 1, "Added as a parameter in 3.12."),
    q("advanced", "What does filter=\"data\" refuse?", ["Text files", "Members that escape the destination, absolute paths and special files", "Compressed files", "Small files"], 1, "Among other dangers."),
    q("advanced", "Why accept a list of keys when verifying a signature?", ["Speed", "So that keys can be rotated without invalidating live tokens", "Security by obscurity", "It is required by hmac"], 1, "Newest first."),
    q("advanced", "What is defence in depth?", ["One strong layer", "Several independent layers", "Hiding the code", "Long passwords"], 1, "If one fails, another holds."),
  ],
});
