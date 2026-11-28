// Module 7, Lesson 39: Raising your own exceptions.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m07-raise-custom", n: 39, module: 7,
  title: "Raising your own exceptions",
  subtitle: "The raise statement and custom exceptions",
  intro: "Catching exceptions is half the story. The other half is raising them yourself, when your function is given something it cannot work with. A function that refuses bad input loudly is far easier to use than one that quietly returns nonsense.",
  objectives: ["Raise a built-in exception with a clear message", "Re-raise an exception from a handler", "Define a custom exception class", "Use a family of custom exceptions", "Test that a function raises, with assertRaises"],
  parts: [
    part("raise", "The raise statement", 3,
      p("raise followed by an exception, usually with a message, stops the function at that point, exactly as if Python had raised it. The caller can catch it or let it travel upward."),
      code(`def set_age(age):
    if age < 0:
        raise ValueError("age cannot be negative")
    return age

try:
    set_age(-5)
except ValueError as error:
    print("Rejected:", error)`, "Rejected: age cannot be negative", { filename: "raise.py", note: "Pick the built-in type that fits: ValueError for a value that is wrong, TypeError for the wrong type." }),
      p("A good message says what was wrong and, where it helps, what the value was: f\"age must be 0 or more, not {age}\". It is read by a person in a hurry."),
      p("A bare raise inside an except block re-raises the exception being handled. It is useful when you want to do something, such as report the problem, and still let the error continue upward."),
      code(`def read(text):
    try:
        return int(text)
    except ValueError:
        print("log: bad input", text)
        raise

try:
    read("x")
except ValueError:
    print("the caller still sees the error")`, `log: bad input x
the caller still sees the error`, { filename: "reraise.py" }),
    ),
    part("custom", "Custom exceptions", 4,
      p("When none of the built-in types describes your problem well, define a new one. An exception is a class, and the simplest custom exception is a class that inherits from Exception, with nothing else in it. You will learn class syntax in Module 12. For now, use the pattern: class Name(Exception): followed by a docstring."),
      code(`class InsufficientFundsError(Exception):
    """Raised when an account does not have enough money."""

def withdraw(balance, amount):
    if amount > balance:
        raise InsufficientFundsError(f"balance {balance}, requested {amount}")
    return balance - amount

try:
    withdraw(50, 80)
except InsufficientFundsError as error:
    print("Cannot withdraw:", error)`, "Cannot withdraw: balance 50, requested 80", { filename: "custom.py", note: "By convention the name of an exception class ends in Error." }),
      p("A custom exception can inherit from a more specific built-in, so that code written for the built-in still works. A NegativeAmountError that inherits from ValueError is caught by an except ValueError, and also by its own name."),
      code(`class NegativeAmountError(ValueError):
    """Raised when an amount is below zero."""

try:
    raise NegativeAmountError("amount is -5")
except ValueError as error:
    print(type(error).__name__, "-", error)`, "NegativeAmountError - amount is -5", { filename: "inherit.py" }),
    ),
    part("family", "A family of your own", 3,
      p("A larger program usually defines one base exception for the whole application, and others that inherit from it. Callers can then catch the base class to handle any of your errors, or a child to handle one."),
      code(`class ShopError(Exception):
    """Base class for errors in the shop program."""

class OutOfStockError(ShopError):
    """The item is not in stock."""

class UnknownItemError(ShopError):
    """The item does not exist."""

stock = {"tea": 0}

def buy(item):
    if item not in stock:
        raise UnknownItemError(item)
    if stock[item] == 0:
        raise OutOfStockError(item)

for item in ["tea", "milk"]:
    try:
        buy(item)
    except ShopError as error:
        print(type(error).__name__, error)`, `OutOfStockError tea
UnknownItemError milk`, { filename: "family.py", note: "One handler for ShopError catches both children." }),
      under("Chaining one error to another", p("Inside an except block you can raise a different exception and keep the original as its cause, with raise NewError(\"message\") from error. The traceback then shows both. Module 17 covers exception chaining in full.")),
    ),
  ],
  mistakes: [
    t("Raising a type with no message", "raise ValueError says little. Say what was wrong."),
    t("Using Exception for everything", "A specific type lets callers handle specific problems."),
    t("Returning an error code instead of raising", "Callers forget to check codes, and an exception cannot be ignored by accident."),
    t("Writing raise inside a handler to re-raise but naming a new one", "A bare raise re-raises the original."),
    t("Naming a custom exception without Error", "The suffix tells readers what the class is for."),
  ],
  exercises: [
    ex("predict-raise", "predict", "What does the caller see?", "What does this print?",
      `def half(n):
    if n % 2:
        raise ValueError("odd number")
    return n // 2

for n in [4, 7]:
    try:
        print(half(n))
    except ValueError as error:
        print("error:", error)`, `2
error: odd number`, ["Follow the loop for each value in turn."],
      `def half(n):
    if n % 2:
        raise ValueError("odd number")
    return n // 2

for n in [4, 7]:
    try:
        print(half(n))
    except ValueError as error:
        print("error:", error)`, "4 is even, so half returns 2. 7 is odd, so half raises, and the handler prints the message.", { filename: "e1.py" }),
    ex("predict-inherit", "predict", "Caught by the parent?", "What does this print?",
      `class AppError(Exception):
    pass

class DbError(AppError):
    pass

try:
    raise DbError("down")
except AppError:
    print("app problem")`, "app problem", ["DbError inherits from AppError."],
      `class AppError(Exception):
    pass

class DbError(AppError):
    pass

try:
    raise DbError("down")
except AppError:
    print("app problem")`, "A handler for a parent class catches its children, as with the built-in exceptions.", { filename: "e2.py" }),
    ex("fix-silent", "fix", "Fail loudly", "This function quietly returns None for a bad input. Change it so that it raises a ValueError with the message not a percentage for an input outside 0 to 100, and make the print run in a try so that the message shows.",
      `def percent(n):
    if 0 <= n <= 100:
        return n

print(percent(150))`, "not a percentage", ["raise ValueError(\"not a percentage\") in the else path.", "Catch it where it is called, and print the error."],
      `def percent(n):
    if 0 <= n <= 100:
        return n
    raise ValueError("not a percentage")

try:
    print(percent(150))
except ValueError as error:
    print(error)`, "Raising makes the bad input impossible to miss, where returning None would let it travel on as if it were a value.", { filename: "e3.py", verify: false, reason: "Starting code prints the wrong thing on purpose." }),
    ex("complete-custom", "complete", "Define the exception", "Replace the underscore so that the custom exception inherits from the right class and is caught.",
      `class EmptyBasketError(___):
    """The basket has no items."""

try:
    raise EmptyBasketError("nothing to buy")
except EmptyBasketError as error:
    print(error)`, "nothing to buy", ["Most custom exceptions inherit from the class that is the parent of ordinary errors."],
      `class EmptyBasketError(Exception):
    """The basket has no items."""

try:
    raise EmptyBasketError("nothing to buy")
except EmptyBasketError as error:
    print(error)`, "Inheriting from Exception makes it an ordinary error that except Exception will also catch.", { filename: "e4.py" }),
    ex("build-withdraw", "build", "A bank rule", "Define InsufficientFundsError(Exception), and write withdraw(balance, amount) that raises it if the amount is more than the balance, and otherwise returns the new balance. Check it with the pack’s tests.",
      `class InsufficientFundsError(Exception):
    ...

def withdraw(balance, amount):
    ...`, undefined, ["Compare amount with balance, and raise before you change anything."],
      `class InsufficientFundsError(Exception):
    """The account does not hold enough money."""

def withdraw(balance, amount):
    """Return the balance after taking out amount."""
    if amount > balance:
        raise InsufficientFundsError(f"balance {balance}, requested {amount}")
    return balance - amount`, "The check comes before the subtraction, so the function never returns an impossible balance.", { filename: "e5.py", starter: `class InsufficientFundsError(Exception):\n    """The account does not hold enough money."""\n\n\ndef withdraw(balance, amount):\n    """Return the balance after taking out amount."""\n    ...`, tests: `def test_normal(self):\n    self.assertEqual(ex.withdraw(100, 30), 70)\n\ndef test_exact(self):\n    self.assertEqual(ex.withdraw(50, 50), 0)\n\ndef test_too_much_raises(self):\n    with self.assertRaises(ex.InsufficientFundsError):\n        ex.withdraw(10, 20)` }),
    ex("challenge-reraise", "challenge", "Log and pass it on", "Write read_age(text) that converts text to an int. If that fails, print log: bad age followed by the text, and then re-raise the error. Call it with abc inside a try, and print caught after the error reaches you. It should print the two lines log: bad age abc and caught.",
      `def read_age(text):
    ...

try:
    read_age("abc")
except ValueError:
    print("caught")`, `log: bad age abc
caught`, ["A bare raise inside the except block re-raises the same error."],
      `def read_age(text):
    try:
        return int(text)
    except ValueError:
        print("log: bad age", text)
        raise

try:
    read_age("abc")
except ValueError:
    print("caught")`, "The function reports the problem and still lets the caller decide what to do, which is how logging layers work in real programs.", { filename: "e6.py" }),
  ],
  takeaways: ["raise ExceptionType(\"clear message\") stops a function with an error of your choosing.", "A bare raise in an except block re-raises the exception being handled.", "Define a custom exception as a class that inherits from Exception, or from a closer built-in. Name it …Error.", "A base exception for your application lets callers catch all your errors, or one kind.", "Test that a function raises with assertRaises."],
  next: { id: "m07-best-practices", connection: "You can catch and raise. The last lesson is about doing both well, and about the habits that separate robust error handling from error hiding." },
  references: [{ title: "Python tutorial: raising and user-defined exceptions", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/errors.html#raising-exceptions", note: "raise and custom exception classes." }],
});
