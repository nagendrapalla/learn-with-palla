// Module 30, Lesson 156: Injection, validation and safe handling of input.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m30-injection", n: 156, module: 30,
  title: "Injection and untrusted input: SQL, paths, HTML and eval",
  subtitle: "Common vulnerabilities, SQL injection and parameterized queries, path traversal, output escaping, eval and input validation",
  intro: "Most attacks on programs have one shape: text that was meant to be data is treated as code, or as a path, or as markup. The text came from outside, from a form, a file name, a header, a message, and the program passed it to something that gives characters special meaning. Python gives you a safe tool for every case in this lesson. The skill is to recognise the pattern, and to reach for the tool every time.",
  objectives: ["Explain the pattern behind injection attacks", "Prevent SQL injection with parameterized queries", "Prevent path traversal by resolving and checking paths", "Escape output for HTML", "Explain why eval and exec of input are dangerous, and use ast.literal_eval and validation instead"],
  parts: [
    part("sql", "SQL injection", 4,
      p("If you build a query by putting user text into a string, the user can change the query. The name x' OR '1'='1 turns a lookup of one row into a lookup of every row. The cure is a parameterized query: write the query with placeholders, and pass the values separately, so that the database never reads them as SQL. In sqlite3 the placeholder is ?."),
      code(`import sqlite3

db = sqlite3.connect(":memory:")
db.execute("create table users (name text, secret text)")
db.execute("insert into users values ('ada', 's1'), ('bo', 's2')")

name = "x' OR '1'='1"

unsafe = db.execute(f"select * from users where name = '{name}'").fetchall()
safe = db.execute("select * from users where name = ?", (name,)).fetchall()

print(len(unsafe), len(safe))`, "2 0", { filename: "sql_injection.py", note: "The unsafe query returned every row, because the quote in the name closed the string, and the rest became part of the query. The safe query looked for a user whose name is that odd text, and found none." }),
      warn("Placeholders are for values only", "A table or column name cannot be a parameter. If it must vary, choose it from a fixed list that you wrote, and never from the input."),
    ),
    part("paths", "Path traversal and HTML escaping", 4,
      p("A file name from a user can contain .. to climb out of the folder you meant, as in ../../etc/passwd. The defence is to resolve the final path, which removes the .. and follows links, and then check that it is still inside the base folder, with is_relative_to. For output, text placed in HTML must be escaped, so that a script tag in a comment shows as text and does not run. html.escape does that."),
      code(`import html
import pathlib

def safe_join(base, name):
    base = pathlib.Path(base).resolve()
    target = (base / name).resolve()
    if not target.is_relative_to(base):
        raise ValueError("path escapes the base folder")
    return target

print(safe_join("/tmp", "reports/a.txt"))
try:
    safe_join("/tmp", "../etc/passwd")
except ValueError as error:
    print(error)

comment = '<script>alert("x")</script>'
print(html.escape(comment))`, `/tmp/reports/a.txt
path escapes the base folder
&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;`, { filename: "paths_html.py", since: "3.9", note: "is_relative_to arrived in Python 3.9. Checking the resolved path is better than searching the text for .., since links and encodings can hide it. On Windows the base would be a different folder." }),
    ),
    part("eval", "eval, exec and validation", 4,
      p("eval and exec run text as Python code. If the text comes from outside, that is the end of any security the program had. When you only need to read a literal, such as a list or a dictionary of plain values, ast.literal_eval accepts only literals and raises ValueError for anything else. Better still, validate input against what you expect: a type, a range, a length, an allowed set, and reject all else."),
      code(`import ast

print(ast.literal_eval("[1, {'a': (2, 3)}]"))

try:
    ast.literal_eval("__import__('os').getcwd()")
except ValueError:
    print("rejected: not a literal")

def parse_age(text):
    if not text.isdigit() or len(text) > 3:
        raise ValueError("age must be 1 to 3 digits")
    age = int(text)
    if not 0 <= age <= 150:
        raise ValueError("age out of range")
    return age

print(parse_age("42"))
for bad in ("-1", "abc", "1000"):
    try:
        parse_age(bad)
    except ValueError as error:
        print(bad, "->", error)`, `[1, {'a': (2, 3)}]
rejected: not a literal
42
-1 -> age must be 1 to 3 digits
abc -> age must be 1 to 3 digits
1000 -> age must be 1 to 3 digits`, { filename: "validation.py", note: "literal_eval parsed the data and refused the call. The age function checks the shape first, then the range, and says what was wrong. Allow what you expect, instead of trying to list everything bad." }),
      table(["Safe tool"], ["SQL", "Parameterized queries"], ["Shell commands", "A list of arguments, no shell"], ["HTML", "html.escape, or a template engine that escapes by default"], ["File paths", "resolve, then is_relative_to the base"], ["Python data", "ast.literal_eval or json.loads"], ["Any input", "Validate type, length, range and allowed values"]),
    ),
  ],
  mistakes: [
    t("Building SQL with f-strings or format", "Use placeholders for values."),
    t("Checking a path by looking for ..", "Resolve it, and check that it is inside the base."),
    t("Putting user text straight into HTML", "Escape it, or use a template engine that does so by default."),
    t("eval on input", "It runs code. Use literal_eval or a proper parser."),
    t("Validating by listing bad things", "Attackers find what you forgot. Allow only what you expect."),
  ],
  exercises: [
    ex("predict-sql", "predict", "A parameter", "What does this print?",
      `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("create table t (v text)")
db.execute("insert into t values (?)", ("it's",))
print(db.execute("select v from t").fetchall())`, "[(\"it's\",)]", ["The quote is just data."],
      `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("create table t (v text)")
db.execute("insert into t values (?)", ("it's",))
print(db.execute("select v from t").fetchall())`, "A value passed as a parameter is stored as it is, quote and all, and never read as SQL.", { filename: "e1.py" }),
    ex("predict-escape", "predict", "Escaping", "What does this print?",
      `import html

print(html.escape("a < b & c"))`, "a &lt; b &amp; c", ["Less-than and ampersand are special in HTML."],
      `import html

print(html.escape("a < b & c"))`, "The special characters became entities, so the text shows as text.", { filename: "e2.py" }),
    ex("fix-sql", "fix", "An injectable query", "This builds the query from the name. Change it to use a placeholder, so that it prints 0 for the odd name.",
      `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("create table u (name text)")
db.execute("insert into u values ('ada')")
name = "x' OR '1'='1"
print(len(db.execute(f"select * from u where name = '{name}'").fetchall()))`, "0", ["Use ? and a tuple of values."],
      `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("create table u (name text)")
db.execute("insert into u values ('ada')")
name = "x' OR '1'='1"
print(len(db.execute("select * from u where name = ?", (name,)).fetchall()))`, "The placeholder keeps the name as data, so no row matches.", { filename: "e3.py", verify: false, reason: "The starting code prints 1, as the lesson explains." }),
    ex("complete-literal", "complete", "Parse a literal safely", "Replace the underscores with the ast function that evaluates only literals. It should print [1, 2, 3].",
      `import ast

print(ast.___("[1, 2, 3]"))`, "[1, 2, 3]", ["literal and eval."],
      `import ast

print(ast.literal_eval("[1, 2, 3]"))`, "literal_eval accepts strings, numbers, tuples, lists, dictionaries, sets, booleans and None, and nothing else.", { filename: "e4.py" }),
    ex("build-safe-path", "build", "Stay inside the folder", "Write inside(base, name) that returns True if the path base/name, after resolving, is inside the base folder, and False if it escapes. inside(\"/tmp\", \"a/b\") is True, and inside(\"/tmp\", \"../x\") is False. Use pathlib.",
      `import pathlib

def inside(base, name):
    ...

print(inside("/tmp", "a/b"), inside("/tmp", "../x"), inside("/tmp", "a/../b"))`, "True False True", ["resolve both, then is_relative_to."],
      `import pathlib

def inside(base, name):
    """True if base/name stays inside base after resolving."""
    root = pathlib.Path(base).resolve()
    target = (root / name).resolve()
    return target.is_relative_to(root)

print(inside("/tmp", "a/b"), inside("/tmp", "../x"), inside("/tmp", "a/../b"))`, "a/../b resolves to b, which is inside, and ../x resolves to a path outside. Resolving first is what makes the check reliable.", { filename: "e5.py", starter: `import pathlib\n\n\ndef inside(base, name):\n    """True if base/name stays inside base after resolving."""\n    ...`, tests: `def test_inside(self):\n    import tempfile\n    base = tempfile.mkdtemp()\n    self.assertTrue(ex.inside(base, "a/b"))\n    self.assertTrue(ex.inside(base, "a/../b"))\n\ndef test_escape(self):\n    import tempfile\n    base = tempfile.mkdtemp()\n    self.assertFalse(ex.inside(base, "../x"))\n    self.assertFalse(ex.inside(base, "a/../../x"))\n\ndef test_absolute_name_escapes(self):\n    import tempfile\n    base = tempfile.mkdtemp()\n    self.assertFalse(ex.inside(base, "/etc/passwd"))\n\ndef test_symlink_out(self):\n    import os, tempfile\n    base = tempfile.mkdtemp()\n    outside = tempfile.mkdtemp()\n    os.symlink(outside, os.path.join(base, "link"))\n    self.assertFalse(ex.inside(base, "link/file"))` }),
    ex("challenge-validate", "challenge", "Validate a sign-up form", "Write validate_signup(form) for a dictionary with the keys username, age and email, which returns a dictionary of cleaned values, or raises ValueError with a message naming the first bad field. username: 3 to 20 characters, only ASCII letters, digits and underscore. age: digits only, 13 to 120, returned as an int. email: exactly one @, with text on both sides, no spaces, and a dot in the part after the @. Allow what you expect and reject the rest.",
      `import re

def validate_signup(form):
    ...

print(validate_signup({"username": "ada_1", "age": "36", "email": "ada@example.org"}))
try:
    validate_signup({"username": "a; drop", "age": "36", "email": "x@y.z"})
except ValueError as error:
    print(error)`, "{'username': 'ada_1', 'age': 36, 'email': 'ada@example.org'}\nusername", ["A regular expression with fullmatch for the username.", "The message can be just the name of the field."],
      `import re

USERNAME = re.compile(r"[A-Za-z0-9_]{3,20}")

def validate_signup(form):
    """Return cleaned values, or raise ValueError naming the first bad field."""
    username = form.get("username", "")
    if not USERNAME.fullmatch(username):
        raise ValueError("username")
    age = form.get("age", "")
    if not (age.isascii() and age.isdigit()) or not 13 <= int(age) <= 120:
        raise ValueError("age")
    email = form.get("email", "")
    name, at, domain = email.partition("@")
    if not (name and at and domain and "@" not in domain and " " not in email and "." in domain):
        raise ValueError("email")
    return {"username": username, "age": int(age), "email": email}

print(validate_signup({"username": "ada_1", "age": "36", "email": "ada@example.org"}))
try:
    validate_signup({"username": "a; drop", "age": "36", "email": "x@y.z"})
except ValueError as error:
    print(error)`, "Each field is checked against what is allowed, not against a list of bad things. fullmatch makes sure that the whole text matches, where match would accept a good start with a bad end.", { filename: "e6.py", starter: `import re\n\n\ndef validate_signup(form):\n    """Return cleaned values, or raise ValueError naming the first bad field."""\n    ...`, tests: `def _form(self, **kw):\n    f = {"username": "ada_1", "age": "36", "email": "ada@example.org"}\n    f.update(kw)\n    return f\n\ndef test_good(self):\n    self.assertEqual(ex.validate_signup(self._form()), {"username": "ada_1", "age": 36, "email": "ada@example.org"})\n\ndef test_bad_username(self):\n    for bad in ("a; drop", "ab", "x" * 21, "ünï", "a b"):\n        with self.assertRaisesRegex(ValueError, "username"):\n            ex.validate_signup(self._form(username=bad))\n\ndef test_bad_age(self):\n    for bad in ("12", "121", "abc", "-5", "3.5", ""):\n        with self.assertRaisesRegex(ValueError, "age"):\n            ex.validate_signup(self._form(age=bad))\n\ndef test_bad_email(self):\n    for bad in ("nobody", "a@b", "@x.y", "a@@x.y", "a b@x.y", "a@x.y z"):\n        with self.assertRaisesRegex(ValueError, "email"):\n            ex.validate_signup(self._form(email=bad))\n\ndef test_username_trailing_newline(self):\n    with self.assertRaisesRegex(ValueError, "username"):\n        ex.validate_signup(self._form(username="ada\\n"))` }),
  ],
  takeaways: ["Injection is data treated as code: SQL, shell, HTML, paths and Python.", "Parameterized queries keep values out of the SQL, and placeholders are for values only.", "Resolve a path, then check that it is inside the base folder.", "Escape text for HTML, or use a template engine that escapes by default.", "Never eval input. Use literal_eval or a parser, and validate by allowing only what you expect."],
  next: { id: "m30-safe-loading", connection: "The last lesson covers loading data and code from outside safely: archives, YAML-like formats, secrets in the environment and dependencies." },
  references: [{ title: "sqlite3: DB-API 2.0 interface, placeholders", author: "Python Software Foundation", url: "https://docs.python.org/3/library/sqlite3.html#sqlite3-placeholders", note: "Parameterized queries." }, { title: "OWASP Top Ten", author: "OWASP", url: "https://owasp.org/www-project-top-ten/", note: "The most common kinds of web vulnerability." }],
});
