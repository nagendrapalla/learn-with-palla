// Module 21, Project 4: Banking application.
import { project, p, h3, ul, ol, t, note, warn, code, table } from "./_kit.js";

export default project({
  id: "m21-banking", n: 116, base: 112, module: 21,
  title: "Project 4: a bank that never loses a cent",
  subtitle: "Banking application",
  intro: "Of all the programs that you could write, one that handles money is where mistakes cost the most. This project is a small bank with two kinds of account, and transfers that either happen completely or not at all. It brings together inheritance with an abstract base class, properties to protect the balance, the decimal module so that cents are exact, and a context manager that undoes a transfer that fails halfway.",
  uses: "Modules 12, 15, 17 and 18: inheritance, abstract classes, properties, context managers, exceptions and decimal",
  minutes: 45,
  objectives: ["Design a base class with an abstract property, and two subclasses that fill it in", "Protect a balance with a read-only property, so that it changes only through methods", "Use Decimal for money, and see why floats are the wrong tool", "Write a context manager that rolls back state when an error occurs", "Raise errors for invalid amounts and for overdrawn accounts", "Make a transfer atomic: all of it happens, or none of it does"],
  plan: [
    p("A bank has two ideas in it that are worth the effort of getting right: that money is exact, and that a transfer is one indivisible act."),
    h3("Money must be exact"),
    p("In floating point, 0.1 + 0.2 is not 0.3, and a bank that adds up cents in floats will, sooner or later, be a cent out. The decimal module does arithmetic in base ten, so that 0.10 + 0.20 is exactly 0.30. The program keeps every amount as a Decimal with two places, made by a helper called money, which also rounds in the way that a customer expects."),
    h3("The accounts"),
    table(["Rule"], ["Account (abstract)", "Holds the owner, a private balance and a history. deposit and withdraw check the amount, and a withdrawal may not take the balance below the account’s floor, which each subclass defines."], ["CheckingAccount", "Its floor is minus the overdraft limit, so it may go a little below zero."], ["SavingsAccount", "Its floor is zero, and it can add interest at a rate."]),
    h3("A transfer is all or nothing"),
    p("A transfer takes money out of one account and puts it into another. If the first step works and the second fails, the money would vanish. A context manager called transaction notes the balances and histories at the start, and puts them back if anything inside the with block raises an error, then lets the error continue. transfer is then three lines."),
    note("Why not just check first?", "Checking the balance before withdrawing is a good idea, but it is not enough. Any later step might still fail, such as a deposit to an account that is closed. Rolling back covers every case, including the ones that you did not think of."),
  ],
  project: {
    title: "Bank",
    goal: "An Account base class with CheckingAccount and SavingsAccount, exact Decimal money, a read-only balance, a statement, and a transfer function that rolls back if it fails. A scripted run shows a good transfer, a transfer that is refused, an invalid amount, and interest.",
    requirements: ["Starts with a docstring, and every class and function has one", "money(value) returns a Decimal with two places, rounded half up", "BankError is the base of InsufficientFunds and InvalidAmount", "Account is an abstract class with an abstract property floor, a read-only balance property, deposit, withdraw and statement", "CheckingAccount takes an overdraft limit, and SavingsAccount takes an interest rate and has add_interest", "transaction(*accounts) is a context manager made with @contextmanager that restores balances and histories on error, and transfer uses it", "A refused transfer leaves both balances as they were"],
    steps: ["Write money, the exceptions and the abstract Account.", "Write the two subclasses, each defining floor.", "Write transaction and transfer, and test a transfer that fails.", "Add statement and add_interest.", "Run the script, and compare the sample."],
    starter: { filename: "bank.py", code: `"""..."""\nfrom abc import ABC, abstractmethod\nfrom contextlib import contextmanager\nfrom decimal import ROUND_HALF_UP, Decimal\n\n\ndef money(value):\n    ...\n\n\nclass BankError(Exception):\n    ...\n` },
    stretch: ["Add a method that charges a monthly fee, and let the checking account be the only one that has it.", "Record each entry in the history with a timestamp that is passed in.", "Save and load the accounts as JSON, with the amounts as text.", "Write unit tests, including a test that proves that a failed transfer changes nothing."],
    solution: { filename: "bank.py", output: `-20.00 320.00
InsufficientFunds - Asha: balance -20.00, asked for 100.00
InvalidAmount - 0.00
-20.00 320.00
interest: 6.40
deposit    120.00
deposit      6.40
balance    326.40`, code: `"""A small bank: accounts, transfers that roll back, and a statement."""
from abc import ABC, abstractmethod
from contextlib import contextmanager
from decimal import ROUND_HALF_UP, Decimal


def money(value):
    """Return value as a Decimal with two places."""
    return Decimal(str(value)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


class BankError(Exception):
    """The base of every error raised by the bank."""


class InsufficientFunds(BankError):
    """A withdrawal would take the account below its limit."""


class InvalidAmount(BankError):
    """An amount was zero or negative."""


class Account(ABC):
    """An account with a balance that can only change through methods."""

    def __init__(self, owner, opening=0):
        self.owner = owner
        self._balance = money(opening)
        self._history = []

    @property
    def balance(self):
        return self._balance

    @property
    @abstractmethod
    def floor(self):
        """The lowest balance that the account may reach."""

    def deposit(self, amount):
        amount = self._check(amount)
        self._balance += amount
        self._history.append(("deposit", amount))

    def withdraw(self, amount):
        amount = self._check(amount)
        if self._balance - amount < self.floor:
            raise InsufficientFunds(f"{self.owner}: balance {self._balance}, asked for {amount}")
        self._balance -= amount
        self._history.append(("withdraw", amount))

    @staticmethod
    def _check(amount):
        amount = money(amount)
        if amount <= 0:
            raise InvalidAmount(str(amount))
        return amount

    def statement(self):
        lines = [f"{kind:8} {amount:>8}" for kind, amount in self._history]
        return "\\n".join(lines + [f"balance  {self._balance:>8}"])


class CheckingAccount(Account):
    """An account that may go below zero, up to an overdraft limit."""

    def __init__(self, owner, opening=0, overdraft=0):
        super().__init__(owner, opening)
        self.overdraft = money(overdraft)

    @property
    def floor(self):
        return -self.overdraft


class SavingsAccount(Account):
    """An account that cannot go below zero, and that earns interest."""

    def __init__(self, owner, opening=0, rate="0.02"):
        super().__init__(owner, opening)
        self.rate = Decimal(rate)

    @property
    def floor(self):
        return Decimal("0.00")

    def add_interest(self):
        interest = money(self._balance * self.rate)
        self.deposit(interest)
        return interest


@contextmanager
def transaction(*accounts):
    """Restore the balances of the accounts if anything inside the block fails."""
    saved = [(account, account._balance, list(account._history)) for account in accounts]
    try:
        yield
    except Exception:
        for account, balance, history in saved:
            account._balance = balance
            account._history = history
        raise


def transfer(source, target, amount):
    with transaction(source, target):
        source.withdraw(amount)
        target.deposit(amount)


def main():
    asha = CheckingAccount("Asha", 100, overdraft=50)
    ravi = SavingsAccount("Ravi", 200)

    transfer(asha, ravi, 120)
    print(asha.balance, ravi.balance)

    for amount in [100, 0]:
        try:
            transfer(asha, ravi, amount)
        except BankError as error:
            print(type(error).__name__, "-", error)
    print(asha.balance, ravi.balance)

    print("interest:", ravi.add_interest())
    print(ravi.statement())


if __name__ == "__main__":
    main()` },
    solutionNote: "The balance has no setter, so the only way to change it is through deposit and withdraw, which apply the rules. transaction reaches into the private attributes on purpose, because it is part of the same module and its job is to restore them. Decimal(str(value)) is used, and not Decimal(value), so that a float such as 0.1 is read as the text that the programmer typed. There are many correct answers.",
  },
  extend: ["Add a Customer class that owns several accounts, and a total across them.", "Make transfer between two different currencies, with an exchange rate passed in.", "Add a log of every operation using the logging module, and send errors to a separate handler."],
  extendNote: ["This is a lesson, not a bank", "A real banking system needs a database with real transactions, audit trails, security and the law. The idea of rolling back is the same, and a database such as the sqlite3 module offers provides it with commit and rollback."],
  takeaways: ["Use Decimal for money, built from text, and round in one place.", "An abstract property lets each subclass state its own rule, and the base class applies it.", "A read-only property and methods that check, protect an object’s state.", "A context manager can roll back on an error, and let the error continue.", "Make multi-step changes atomic, so that no failure leaves a half-done result."],
  next: { id: "m21-log-analyzer", connection: "A bank handles a few records carefully. Next, a tool that handles a great many lines quickly, with generators and regular expressions: a log analyser." },
  references: [{ title: "decimal: decimal fixed-point and floating-point arithmetic", author: "Python Software Foundation", url: "https://docs.python.org/3/library/decimal.html", note: "Decimal, quantize and rounding modes." }, { title: "contextlib.contextmanager", author: "Python Software Foundation", url: "https://docs.python.org/3/library/contextlib.html#contextlib.contextmanager", note: "Writing a context manager as a generator." }],
});
