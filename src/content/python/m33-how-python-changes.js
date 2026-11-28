// Module 33, Lesson 171: PEPs, governance, deprecation and upgrading.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m33-how-python-changes", n: 171, module: 33,
  title: "How Python changes: PEPs, governance, deprecation and upgrading safely",
  subtitle: "Python Enhancement Proposals, who decides, the annual release cycle, deprecation warnings, the warnings module and a safe way to upgrade",
  intro: "Every feature in this module began as a written proposal, argued in public, and accepted or rejected by named people. Knowing that process helps you in three ways. You can read a PEP to learn why something works as it does. You can see changes coming, since deprecations are announced before removals. And you can plan an upgrade, with tools that turn warnings into errors in your tests, so that an old call does not surprise you in production.",
  objectives: ["Explain what a PEP is, and name the kinds of PEP", "Describe how decisions are made, and the annual release cycle", "Read and trigger deprecation warnings with the warnings module", "Turn warnings into errors in tests", "Follow a safe procedure to upgrade to a new Python version"],
  parts: [
    part("peps", "PEPs and the people", 3,
      p("A Python Enhancement Proposal is a document that describes a change to the language, its libraries or its process. PEP 1 defines the process. The kinds are Standards Track, for new features; Informational, for guidance; and Process, for changes to how Python is run. A PEP states the motivation, the design, the alternatives that were rejected, and the objections, which makes it the best place to learn why a feature looks as it does. Until 2018, Guido van Rossum, the creator of the language, had the final say, as the benevolent dictator for life. After he stepped down, the community chose a Steering Council of five people, elected by the core developers, whose rules are in PEP 13."),
      table(["Examples from this course"], ["PEP 8", "The style guide, which you have followed since Level 1"], ["PEP 484", "Type hints"], ["PEP 572", "The walrus operator"], ["PEP 634", "Structural pattern matching"], ["PEP 703", "Making the GIL optional"], ["PEP 750", "Template strings"]),
      note("Read the source", "A PEP is at peps.python.org/pep-NNNN, where NNNN is the four-digit number. The Rationale and Rejected Ideas sections are the most useful."),
    ),
    part("cycle", "Releases and deprecation", 4,
      p("Since PEP 602, a new feature release of Python appears every year, in October, and each is supported for about five years: two years of regular bug fixes, then security fixes only. Features are not removed suddenly. They are first deprecated: the documentation says so, and the code issues a DeprecationWarning when the feature is used, for at least some releases, before it is removed. The warnings module is how Python, and your own code, raises such warnings, and the standard way to mark a function is the warnings.deprecated decorator, added in Python 3.13."),
      code(`import warnings

@warnings.deprecated("use new_total instead")
def old_total(items):
    return sum(items)

def new_total(items):
    return sum(items)

with warnings.catch_warnings(record=True) as caught:
    warnings.simplefilter("always")
    result = old_total([1, 2, 3])

print(result)
print(caught[0].category.__name__)
print(str(caught[0].message))

def legacy():
    warnings.warn("legacy() is slow, use fast()", DeprecationWarning, stacklevel=2)
    return 1

with warnings.catch_warnings(record=True) as caught:
    warnings.simplefilter("always")
    legacy()
print(len(caught), caught[0].category.__name__)`, `6
DeprecationWarning
use new_total instead
1 DeprecationWarning`, { filename: "deprecation_demo.py", since: "3.13", note: "The decorator warns each time the function is called, and the message tells the caller what to do. stacklevel=2 makes the warning point at the caller’s line, and not at the line inside legacy. catch_warnings recorded the warnings so the example could show them." }),
    ),
    part("upgrade", "Upgrading safely", 4,
      p("By default, Python shows few deprecation warnings, since they are meant for developers, so they pass unseen. The way to find them is to ask for them, and to treat them as errors in your tests. With python -W error::DeprecationWarning, or the filterwarnings setting of your test runner, any use of a deprecated feature fails the test, and tells you what to change, a release before it would have broken."),
      code(`import warnings

def uses_deprecated():
    warnings.warn("old way", DeprecationWarning)
    return "done"

with warnings.catch_warnings():
    warnings.simplefilter("error", DeprecationWarning)
    try:
        uses_deprecated()
    except DeprecationWarning as error:
        print("test would fail:", error)

print(uses_deprecated.__name__)`, `test would fail: old way
uses_deprecated`, { filename: "warnings_as_errors.py", note: "With the filter set to error, the warning became an exception, and the test failed at the line that needs to change. The last line ran with the ordinary filter in place again, because catch_warnings restored it." }),
      ul(
        t("1. Read the release notes", "Start with the deprecations and removals of the new version."),
        t("2. Run your tests with warnings as errors, on the current version", "Fix the deprecations first, while your code still works."),
        t("3. Run the tests on the new version in your continuous integration, next to the old one", "Support both for a while."),
        t("4. Update dependencies", "Libraries need to support the new version too. Check their release notes."),
        t("5. Upgrade, and watch", "Roll out gradually, and keep the ability to go back."),
        t("6. Set python_requires", "State the versions that your package supports, so that installers choose well."),
      ),
    ),
  ],
  mistakes: [
    t("Ignoring deprecation warnings", "They are the notice that a removal is coming. Fix them while it is easy."),
    t("Upgrading Python without running the tests with warnings as errors first", "The breakage arrives all at once."),
    t("Staying on an unsupported version", "It no longer receives security fixes. Plan upgrades inside the support window."),
    t("Writing warnings without stacklevel", "The warning points at your library, and the user cannot tell which of their lines is at fault."),
    t("Deciding from a blog post about a feature, without reading the PEP", "The PEP says what was decided, and why, and what was rejected."),
  ],
  exercises: [
    ex("predict-warning", "predict", "Recording a warning", "What does this print?",
      `import warnings

with warnings.catch_warnings(record=True) as caught:
    warnings.simplefilter("always")
    warnings.warn("careful", UserWarning)

print(len(caught), caught[0].category.__name__, str(caught[0].message))`, "1 UserWarning careful", ["catch_warnings(record=True) gives a list."],
      `import warnings

with warnings.catch_warnings(record=True) as caught:
    warnings.simplefilter("always")
    warnings.warn("careful", UserWarning)

print(len(caught), caught[0].category.__name__, str(caught[0].message))`, "The warning was recorded in the list instead of being shown, with its category and message.", { filename: "e1.py" }),
    ex("predict-error-filter", "predict", "A warning that is an error", "What does this print?",
      `import warnings

with warnings.catch_warnings():
    warnings.simplefilter("error")
    try:
        warnings.warn("x", DeprecationWarning)
    except DeprecationWarning:
        print("raised")`, "raised", ["The filter error turns it into an exception."],
      `import warnings

with warnings.catch_warnings():
    warnings.simplefilter("error")
    try:
        warnings.warn("x", DeprecationWarning)
    except DeprecationWarning:
        print("raised")`, "With the error filter, warn raises the warning class as an exception.", { filename: "e2.py" }),
    ex("fix-stacklevel", "fix", "Point at the caller", "The warning from old_api reports the line inside old_api, which tells the caller nothing. Add stacklevel so that it reports the line in the caller, and the program prints True.",
      `import warnings

def old_api():
    warnings.warn("old_api is deprecated", DeprecationWarning)

with warnings.catch_warnings(record=True) as caught:
    warnings.simplefilter("always")
    old_api()

print(caught[0].lineno == 8)`, "True", ["stacklevel=2 means one level up the stack."],
      `import warnings

def old_api():
    warnings.warn("old_api is deprecated", DeprecationWarning, stacklevel=2)

with warnings.catch_warnings(record=True) as caught:
    warnings.simplefilter("always")
    old_api()

print(caught[0].lineno == 8)`, "With stacklevel=2 the reported line is the call to old_api, in the caller’s code.", { filename: "e3.py", verify: false, reason: "The starting code prints False." }),
    ex("complete-filter", "complete", "Make the warning fatal", "Replace the underscores with the warnings filter action that turns a warning into an exception. It should print raised.",
      `import warnings

warnings.simplefilter("___")
try:
    warnings.warn("x")
except UserWarning:
    print("raised")`, "raised", ["The action is the same word as a mistake."],
      `import warnings

warnings.simplefilter("error")
try:
    warnings.warn("x")
except UserWarning:
    print("raised")`, "The error action raises the warning as an exception.", { filename: "e4.py" }),
    ex("build-deprecate", "build", "A deprecating decorator", "Write deprecated(message) as a decorator factory: it wraps a function so that each call issues a DeprecationWarning with the message, at the caller’s line, and then returns the function’s result. The wrapper keeps the function’s name. This is what warnings.deprecated does, and writing it works on older Python versions too.",
      `import functools
import warnings

def deprecated(message):
    ...

@deprecated("use new() instead")
def old(x):
    return x + 1

with warnings.catch_warnings(record=True) as caught:
    warnings.simplefilter("always")
    result = old(1)
print(result, len(caught), str(caught[0].message), old.__name__)`, "2 1 use new() instead old", ["A decorator with an argument has three levels of function.", "functools.wraps keeps the name."],
      `import functools
import warnings

def deprecated(message):
    """Decorator: warn on every call of the function."""
    def decorate(function):
        @functools.wraps(function)
        def wrapper(*args, **kwargs):
            warnings.warn(message, DeprecationWarning, stacklevel=2)
            return function(*args, **kwargs)
        return wrapper
    return decorate

@deprecated("use new() instead")
def old(x):
    return x + 1

with warnings.catch_warnings(record=True) as caught:
    warnings.simplefilter("always")
    result = old(1)
print(result, len(caught), str(caught[0].message), old.__name__)`, "The factory takes the message, the decorator takes the function, and the wrapper takes the call. stacklevel=2 points the warning at the line that called the deprecated function.", { filename: "e5.py", starter: `import functools\nimport warnings\n\n\ndef deprecated(message):\n    """Decorator: warn on every call of the function."""\n    ...`, tests: `def test_warns_and_returns(self):\n    import warnings\n    @ex.deprecated("use new() instead")\n    def old(x):\n        return x + 1\n    with warnings.catch_warnings(record=True) as caught:\n        warnings.simplefilter("always")\n        result = old(1)\n    self.assertEqual(result, 2)\n    self.assertEqual(len(caught), 1)\n    self.assertIs(caught[0].category, DeprecationWarning)\n    self.assertEqual(str(caught[0].message), "use new() instead")\n\ndef test_keeps_name(self):\n    @ex.deprecated("x")\n    def named():\n        pass\n    self.assertEqual(named.__name__, "named")\n\ndef test_points_at_caller(self):\n    import warnings\n    @ex.deprecated("x")\n    def f():\n        pass\n    with warnings.catch_warnings(record=True) as caught:\n        warnings.simplefilter("always")\n        f()\n    self.assertTrue(caught[0].filename.endswith("test_exercises.py"))` }),
    ex("challenge-upgrade-check", "challenge", "Run code with warnings as errors", "Write find_deprecations(function) that calls the function with all DeprecationWarning and PendingDeprecationWarning made into errors, and returns the list of their messages that were raised: an empty list if the function ran cleanly, and a list with one message if it raised one. Other exceptions are not caught. This is the check to run before an upgrade.",
      `import warnings

def find_deprecations(function):
    ...

def clean():
    return 1

def noisy():
    warnings.warn("use the new way", DeprecationWarning)

print(find_deprecations(clean), find_deprecations(noisy))`, "[] ['use the new way']", ["simplefilter(\"error\", DeprecationWarning).", "Catch the warning class, not Exception."],
      `import warnings

def find_deprecations(function):
    """Messages of deprecation warnings that the function raises when they are errors."""
    with warnings.catch_warnings():
        warnings.simplefilter("error", DeprecationWarning)
        warnings.simplefilter("error", PendingDeprecationWarning)
        try:
            function()
        except (DeprecationWarning, PendingDeprecationWarning) as warning:
            return [str(warning)]
    return []

def clean():
    return 1

def noisy():
    warnings.warn("use the new way", DeprecationWarning)

print(find_deprecations(clean), find_deprecations(noisy))`, "Making deprecations fatal means the first one stops the function, so this reports one message at a time. A test runner configured the same way would show each failing test in turn.", { filename: "e6.py", starter: `import warnings\n\n\ndef find_deprecations(function):\n    """Messages of deprecation warnings that the function raises when they are errors."""\n    ...\n\n\ndef clean():\n    return 1\n\n\ndef noisy():\n    warnings.warn("use the new way", DeprecationWarning)`, tests: `def test_clean(self):\n    self.assertEqual(ex.find_deprecations(ex.clean), [])\n\ndef test_noisy(self):\n    self.assertEqual(ex.find_deprecations(ex.noisy), ["use the new way"])\n\ndef test_pending(self):\n    import warnings\n    def pending():\n        warnings.warn("soon", PendingDeprecationWarning)\n    self.assertEqual(ex.find_deprecations(pending), ["soon"])\n\ndef test_other_errors_propagate(self):\n    def boom():\n        raise KeyError("k")\n    with self.assertRaises(KeyError):\n        ex.find_deprecations(boom)\n\ndef test_filters_restored(self):\n    import warnings\n    before = list(warnings.filters)\n    ex.find_deprecations(ex.noisy)\n    self.assertEqual(list(warnings.filters), before)` }),
  ],
  takeaways: ["A PEP is a public proposal that records the design, the reasons and the alternatives. PEP 1 defines the process.", "Since 2018, a Steering Council of five people, under PEP 13, decides, in place of a single leader.", "Since PEP 602 a release appears every year in October, supported for about five years.", "Features are deprecated, with warnings, before they are removed.", "Run tests with deprecation warnings as errors, read the release notes, and upgrade within the support window."],
  next: { id: "m33-review", connection: "That completes the lessons. The review checks the module with a mini project, a real-world case and a quiz." },
  references: [{ title: "PEP 1: PEP purpose and guidelines", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0001/", note: "How PEPs work." }, { title: "PEP 602: annual release cycle for Python", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0602/", note: "The yearly cadence and the support period." }, { title: "warnings: warning control", author: "Python Software Foundation", url: "https://docs.python.org/3/library/warnings.html", note: "warn, filters and the deprecated decorator." }],
});
