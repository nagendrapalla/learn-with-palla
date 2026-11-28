import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m33-interview", module: 33,
  title: "Module 33 interview questions: Python Version Evolution",
  about: "Python versions and their history",
  basic: [
    a("What was the biggest change from Python 2 to Python 3?", "basic", ["Text. In Python 3, str is Unicode text and bytes is a separate type, so the two cannot be mixed by accident. Others: print became a function, / became true division, and range, zip and map became lazy."]),
    a("When did Python 2 reach its end of life?", "basic", ["On 1 January 2020, after which the core team no longer maintained it, including for security problems."]),
    a("What is a PEP?", "basic", ["A Python Enhancement Proposal: a public document that describes a change to the language, the libraries or the process, with its motivation, design and the alternatives. PEP 1 defines the process."]),
    a("How do you check the Python version in code?", "basic", ["sys.version_info, which compares with a tuple, for example sys.version_info >= (3, 12)."], code("import sys\n\nprint(sys.version_info >= (3, 8))", "True")),
    a("What does the walrus operator do?", "basic", ["It assigns a value inside an expression, with :=. It arrived in Python 3.8, from PEP 572."]),
  ],
  intermediate: [
    a("What did Python 3.10 add that changed how you write branching code?", "intermediate", ["Structural pattern matching, with match and case, which takes values apart: sequences, mappings and class instances, with guards and alternatives. Also the X | Y syntax for union types."]),
    a("What are ExceptionGroup and except*?", "intermediate", ["Added in 3.11, from PEP 654. An ExceptionGroup carries several errors at once, as concurrent tasks can produce, and except* handles the errors of one type from a group, so several clauses can each take their part."]),
    a("What is new in f-strings in 3.12?", "intermediate", ["They are parsed with the ordinary grammar of the language, so they can reuse the same quote character inside the braces, span lines and contain comments. This is PEP 701."]),
    a("What is the deprecation process?", "intermediate", ["A feature is first documented as deprecated, and issues a DeprecationWarning when used, for some releases, before it is removed. This gives users time to change, and the warnings can be turned into errors in tests."]),
    a("How often is Python released, and how long is a release supported?", "intermediate", ["A feature release every year, in October, since PEP 602, and each is supported for about five years: two of bug fixes, and then security fixes."]),
  ],
  advanced: [
    a("What are template strings?", "advanced", ["Added in 3.14 by PEP 750. A t-string looks like an f-string with a t prefix, but gives a Template object that keeps the literal parts and the interpolated values apart, so that a library can escape or process the values properly, for HTML or SQL, before joining them."]),
    a("What is the status of free-threaded Python?", "advanced", ["It was an experimental build in 3.13, from PEP 703, and the 3.14 release notes say that it is officially supported, with a single-thread cost of roughly 5 to 10 percent. The standard build still has the GIL."]),
    a("What did Python 3.15 add?", "advanced", ["Its release notes list explicit lazy imports (PEP 810), a frozendict built-in (PEP 814), a sentinel built-in (PEP 661), unpacking in comprehensions (PEP 798), UTF-8 as the default encoding (PEP 686), and a dedicated profiling package with a sampling profiler (PEP 799)."]),
    a("How do you upgrade a program to a new Python version safely?", "advanced", ["Read the deprecations and removals in the release notes. Run the tests with deprecation warnings as errors on the current version and fix them. Run the tests on both versions in CI. Update dependencies. Upgrade gradually, and be able to go back. State python_requires."]),
    a("Why is Python careful about breaking changes after the 2 to 3 move?", "advanced", ["The migration took more than a decade and a great deal of work from the community. Since then, changes arrive in each release, with deprecation first, and removals are announced and documented, so that users can plan."]),
  ],
  takeaways: ["Tell the story from Python 2 to the present.", "Name the main features of each group of releases.", "Read a PEP, and know how Python is governed and released.", "Use warnings to find deprecations before an upgrade.", "State and check minimum versions."],
  references: [{ title: "Python 3 release notes", author: "Python Software Foundation", url: "https://docs.python.org/3/whatsnew/index.html", note: "What’s New for every release." }, { title: "PEP 1", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0001/", note: "The PEP process." }],
});
