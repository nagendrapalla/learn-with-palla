// Module 18, Lesson 98: math, random, secrets, statistics and uuid.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m18-math-random", n: 98, module: 18,
  title: "Numbers and chance: math, random, secrets, statistics and uuid",
  subtitle: "The math, random, secrets, statistics and uuid modules",
  intro: "Five small modules cover most numerical work that is not heavy science. math has the functions beyond plain arithmetic, random makes pseudo-random choices for games and simulations, secrets makes unpredictable values for security, statistics summarises data, and uuid makes unique identifiers. The most important thing in this lesson is the difference between random and secrets, because choosing the wrong one for a password or a token is a real security mistake.",
  objectives: ["Use math for square roots, rounding, combinations and safe float comparison", "Use random for choices, samples and repeatable sequences with a seed", "Explain why secrets, and not random, is the tool for tokens and passwords", "Summarise data with statistics", "Make unique identifiers with uuid"],
  parts: [
    part("math", "math", 3,
      p("math has the functions that the operators do not: roots, logarithms, trigonometry, factorials and counting. A very useful one is isclose, because floating-point numbers are not exact."),
      code(`import math

print(math.sqrt(16), math.floor(2.7), math.ceil(2.1))
print(math.gcd(12, 18), math.factorial(5), math.comb(5, 2), math.prod([2, 3, 4]))
print(round(math.pi, 4), math.hypot(3, 4))

print(0.1 + 0.2 == 0.3)
print(math.isclose(0.1 + 0.2, 0.3))
print(math.inf > 10**100, math.isnan(math.nan))`, `4.0 2 3
6 120 10 24
3.1416 5.0
False
True
True True`, { filename: "math_demo.py", note: "0.1 + 0.2 is not exactly 0.3 in binary floating point, so == fails and isclose works. comb(5, 2) counts the ways to choose 2 from 5." }),
    ),
    part("random", "random: pseudo-random choices", 4,
      p("The random module makes numbers that look random but come from a formula, a pseudo-random generator, which starts from a seed. The same seed gives the same sequence, which is how you make a simulation or a test repeatable. It is excellent for games, shuffling and sampling, and unsuitable for anything secret."),
      code(`import random

random.seed(1)
first = random.random()
random.seed(1)
second = random.random()
print(first == second)

items = ["a", "b", "c", "d"]
print(random.choice(items) in items)
print(set(random.sample(items, 2)) <= set(items))
shuffled = items[:]
random.shuffle(shuffled)
print(sorted(shuffled) == items)
print(1 <= random.randint(1, 6) <= 6)
print(0 <= random.random() < 1)`, `True
True
True
True
True
True`, { filename: "random_demo.py", note: "The values of random calls change on every run, so the example prints only checks that always hold. choice picks one item, sample picks several without repeats, shuffle reorders a list in place, and randint includes both ends." }),
    ),
    part("secrets", "secrets: randomness you can trust", 4,
      p("PEP 506 explains the danger. The default generator in random is the Mersenne Twister, and its internal state can be rebuilt from its outputs. Someone who sees enough values can predict the next ones. So a password, a reset link or a session token made with random can be guessed. The secrets module, added in Python 3.6, takes its randomness from the operating system, and is the right tool."),
      code(`import secrets

token = secrets.token_hex(16)
print(len(token))
print(len(secrets.token_bytes(8)))
print(len(secrets.token_urlsafe(8)) >= 8)

alphabet = "abc123"
print(len(secrets.choice(alphabet)))

print(secrets.compare_digest("abc", "abc"), secrets.compare_digest("abc", "abd"))`, `32
8
True
1
True False`, { filename: "secrets_demo.py", note: "token_hex(16) gives 16 random bytes as 32 hexadecimal characters. compare_digest checks two values in a time that does not reveal where they differ, which matters when comparing secrets." }),
      warn("Never use random for secrets", "A token, a password, an API key or a reset code must come from secrets. random is fine for a dice game and not fit for a lock."),
    ),
    part("statistics", "statistics and uuid", 3,
      p("statistics gives the usual summaries without any set-up: the mean, median, mode and the spread of a list of numbers."),
      code(`import statistics

data = [2, 4, 4, 4, 5, 5, 7, 9]
print(statistics.mean(data), statistics.median(data), statistics.mode(data))
print(statistics.pstdev(data), round(statistics.stdev(data), 2))
print(round(statistics.fmean([1, 2, 3, 4]), 2))`, `5 4.5 4
2.0 2.14
2.5`, { filename: "statistics_demo.py", note: "pstdev treats the data as a whole population, and stdev as a sample from a larger one, so stdev is a little bigger." }),
      p("uuid makes universally unique identifiers, which are useful for records that must have a unique label without asking a central place. uuid4 is random, and uuid5 is computed from a name and a namespace, so the same name always gives the same identifier."),
      code(`import uuid

record_id = uuid.uuid4()
print(len(str(record_id)), record_id.version)
print(uuid.uuid5(uuid.NAMESPACE_DNS, "example.com"))
print(uuid.uuid5(uuid.NAMESPACE_DNS, "example.com") == uuid.uuid5(uuid.NAMESPACE_DNS, "example.com"))`, `36 4
cfbff0d1-9375-5685-968c-48ce8b15ae17
True`, { filename: "uuid_demo.py" }),
    ),
  ],
  mistakes: [
    t("Comparing floats with ==", "Use math.isclose, or round both sides."),
    t("Using random for a password or token", "Use secrets. Anything that protects something must be unpredictable."),
    t("Expecting a random sequence to repeat without a seed", "Call random.seed(value) first when you need the same sequence again, such as in a test."),
    t("Calling random.choice on an empty list", "It raises an IndexError. Check the list first."),
    t("Using stdev when you have the whole population", "pstdev is for a whole population, and stdev is for a sample."),
  ],
  exercises: [
    ex("predict-isclose", "predict", "Equal, or close enough?", "What does this print?",
      `import math

print(0.1 * 3 == 0.3)
print(math.isclose(0.1 * 3, 0.3))
print(math.comb(6, 3), math.factorial(4))`, "False\nTrue\n20 24", ["Floating-point numbers cannot store 0.1 exactly."],
      `import math

print(0.1 * 3 == 0.3)
print(math.isclose(0.1 * 3, 0.3))
print(math.comb(6, 3), math.factorial(4))`, "0.1 * 3 is 0.30000000000000004, which is not equal to 0.3 but is close. There are 20 ways to choose 3 from 6.", { filename: "e1.py" }),
    ex("predict-stats", "predict", "Summaries", "What does this print?",
      `import statistics

data = [1, 2, 2, 3, 10]
print(statistics.mean(data), statistics.median(data), statistics.mode(data))`, "3.6 2 2", ["The median is the middle value, and the mode is the most common."],
      `import statistics

data = [1, 2, 2, 3, 10]
print(statistics.mean(data), statistics.median(data), statistics.mode(data))`, "The big value 10 pulls the mean up to 3.6, while the median stays at 2. That is why the median is better when there are outliers.", { filename: "e2.py" }),
    ex("fix-token", "fix", "A token that anyone could guess", "This makes a reset code with random. Change it to use the right module, so that the code is 32 characters of hexadecimal and the program prints 32.",
      `import random

code = "".join(random.choice("0123456789abcdef") for _ in range(32))
print(len(code))`, "32", ["The module for security-grade randomness has a function that returns hexadecimal text.", "token_hex(16) gives 32 characters."],
      `import secrets

code = secrets.token_hex(16)
print(len(code))`, "secrets draws on the operating system’s source of randomness, which cannot be predicted from earlier values.", { filename: "e3.py", verify: false, reason: "Both versions print 32, but only the second is safe." }),
    ex("complete-seed", "complete", "A repeatable shuffle", "Replace the underscore so that both shuffles of the same list give the same order. It should print True.",
      `import random

def mixed():
    random.___(42)
    items = list(range(10))
    random.shuffle(items)
    return items

print(mixed() == mixed())`, "True", ["The function that starts the generator from a known state."],
      `import random

def mixed():
    random.seed(42)
    items = list(range(10))
    random.shuffle(items)
    return items

print(mixed() == mixed())`, "Seeding the generator before each shuffle gives the same sequence of random numbers, so the same order.", { filename: "e4.py" }),
    ex("build-summary", "build", "A five-number summary", "Write summary(numbers) that returns a dictionary with the keys min, max, mean and median for a non-empty list of numbers, with the mean rounded to two places. summary([1, 2, 3, 10]) has a mean of 4 and a median of 2.5.",
      `import statistics

def summary(numbers):
    ...

print(summary([1, 2, 3, 10]))`, "{'min': 1, 'max': 10, 'mean': 4, 'median': 2.5}", ["min and max are built in, and statistics has mean and median."],
      `import statistics

def summary(numbers):
    """Return the min, max, mean and median of a list of numbers."""
    return {
        "min": min(numbers),
        "max": max(numbers),
        "mean": round(statistics.mean(numbers), 2),
        "median": statistics.median(numbers),
    }

print(summary([1, 2, 3, 10]))`, "Each value comes from a tool that does one thing, and the dictionary names them.", { filename: "e5.py", starter: `import statistics\n\n\ndef summary(numbers):\n    """Return the min, max, mean and median of a list of numbers."""\n    ...`, tests: `def test_summary(self):\n    self.assertEqual(ex.summary([1, 2, 3, 10]), {"min": 1, "max": 10, "mean": 4.0, "median": 2.5})\n\ndef test_single_value(self):\n    self.assertEqual(ex.summary([7]), {"min": 7, "max": 7, "mean": 7, "median": 7})\n\ndef test_rounding(self):\n    self.assertEqual(ex.summary([1, 2, 2])["mean"], 1.67)` }),
    ex("challenge-password", "challenge", "A password generator", "Write make_password(length=12) that returns a password of that length, made only from letters and digits, using secrets, and that always has at least one letter and at least one digit. Raise ValueError for a length below 4. The demonstration prints the length and the checks.",
      `import secrets
import string

def make_password(length=12):
    ...

password = make_password()
print(len(password), any(c.isdigit() for c in password), any(c.isalpha() for c in password))`, "12 True True", ["Pick the required characters first, then fill the rest from the full alphabet.", "random.shuffle is not safe here, so use secrets.SystemRandom().shuffle to mix them."],
      `import secrets
import string

def make_password(length=12):
    """Return a random password of letters and digits, with both kinds present."""
    if length < 4:
        raise ValueError("a password needs at least 4 characters")
    alphabet = string.ascii_letters + string.digits
    chars = [secrets.choice(string.ascii_letters), secrets.choice(string.digits)]
    chars += [secrets.choice(alphabet) for _ in range(length - 2)]
    secrets.SystemRandom().shuffle(chars)
    return "".join(chars)

password = make_password()
print(len(password), any(c.isdigit() for c in password), any(c.isalpha() for c in password))`, "Every character is chosen with secrets, and even the shuffle uses a generator that takes its randomness from the operating system.", { filename: "e6.py", starter: `import secrets\nimport string\n\n\ndef make_password(length=12):\n    """Return a random password of letters and digits, with both kinds present."""\n    ...`, tests: `def test_length(self):\n    self.assertEqual(len(ex.make_password(20)), 20)\n\ndef test_has_both_kinds(self):\n    for _ in range(50):\n        password = ex.make_password(6)\n        self.assertTrue(any(c.isdigit() for c in password))\n        self.assertTrue(any(c.isalpha() for c in password))\n\ndef test_only_letters_and_digits(self):\n    self.assertTrue(ex.make_password(30).isalnum())\n\ndef test_too_short(self):\n    with self.assertRaises(ValueError):\n        ex.make_password(3)` }),
  ],
  takeaways: ["math has roots, rounding, counting and isclose, which is the safe way to compare floats.", "random is pseudo-random, repeatable with a seed, and right for games and simulations.", "secrets is the module for tokens, passwords and keys, because its values cannot be predicted.", "statistics gives mean, median, mode and spread, and pstdev and stdev differ by population and sample.", "uuid4 is random and uuid5 is derived from a name, and both give unique identifiers."],
  next: { id: "m18-data-formats", connection: "You can calculate and choose. Next you meet the modules that store and exchange data: enum, dataclasses, json and csv." },
  references: [{ title: "PEP 506: adding a secrets module to the standard library", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0506/", note: "Why random is not for security, and what secrets provides." }, { title: "secrets: generate secure random numbers for managing secrets", author: "Python Software Foundation", url: "https://docs.python.org/3/library/secrets.html", note: "token_hex, token_urlsafe, choice and compare_digest." }, { title: "statistics: mathematical statistics functions", author: "Python Software Foundation", url: "https://docs.python.org/3/library/statistics.html", note: "mean, median, mode, pstdev and stdev." }],
});
