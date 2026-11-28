// Module 21, Project 3: Library management system.
import { project, p, h3, ul, ol, t, note, warn, code, table } from "./_kit.js";

export default project({
  id: "m21-library", n: 115, base: 112, module: 21,
  title: "Project 3: a library that lends books, and charges for late ones",
  subtitle: "Library management system",
  intro: "A library has books, members and loans, and the rules that connect them: a book cannot be lent if no copy is left, a member may only borrow so many, a book is due after two weeks, and a late return costs a fine. This project turns those rules into a set of classes that work together, and into a family of exceptions, one for each rule that can be broken. It is the first project in this module in which several objects depend on each other.",
  uses: "Modules 12, 17 and 18: classes, composition, exceptions and datetime",
  minutes: 40,
  objectives: ["Split a problem into classes with clear jobs: Book, Loan and Library", "Express each business rule as a check that raises its own exception", "Work with dates and timedelta, with the date passed in so that the code can be tested", "Use composition, a Library that holds books, members and loans", "Catch a whole family of exceptions in one place, and still tell them apart", "Keep private helper methods private"],
  plan: [
    p("Before you code, list the nouns and the rules. The nouns become classes, and the rules become checks."),
    h3("The nouns"),
    ul("A Book has an ISBN, a title, an author and a number of copies that are on the shelf.", "A Loan joins one member to one book, with the date on which it is due.", "The Library holds the books, the members and the loans, and is the only one that changes them."),
    h3("The rules, and the error for each"),
    table(["Error"], ["The member must have joined", "UnknownMember"], ["The ISBN must be in the catalogue", "UnknownBook"], ["At least one copy must be on the shelf", "NoCopiesLeft"], ["A member may have at most two loans", "LoanLimitReached"], ["A book that is returned must have been borrowed", "NotBorrowed"]),
    note("Pass the date in", "checkout and give_back take the date as an argument, and do not call date.today() themselves. A function that reads the clock cannot be tested with a fixed date, and every test would depend on the day on which it is run. This is the same advice as in the testing module."),
    p("The fine is simple: half a unit for each day after the due date, and nothing for a book that comes back on time."),
  ],
  project: {
    title: "Library",
    goal: "A Library class with books, members and loans, which lends and takes back books under the rules above, reports overdue loans and the titles that are available, and raises a named exception when a rule is broken. A scripted run exercises every rule.",
    requirements: ["Starts with a docstring, and every class and method has one", "LibraryError is the base of UnknownBook, UnknownMember, NoCopiesLeft, LoanLimitReached and NotBorrowed", "Book and Loan are dataclasses, and the loan period, the fine per day and the limit are named constants", "checkout(name, isbn, on) returns the due date, and give_back(name, isbn, on) returns the fine", "overdue(on) returns a sorted list of (member, title, days late), and available() returns the sorted titles with a copy on the shelf", "The script catches LibraryError once, and prints the name of the exception with its message"],
    steps: ["Write the exception classes, the two dataclasses and the constants.", "Write Library with add_book, join and the private checks.", "Write checkout, with the checks in a sensible order, and test each failure.", "Write give_back with the fine, and overdue and available.", "Run the script, and compare the sample."],
    starter: { filename: "library.py", code: `"""..."""\nfrom dataclasses import dataclass\nfrom datetime import date, timedelta\n\nLOAN_DAYS = 14\nFINE_PER_DAY = 0.5\nMAX_LOANS = 2\n\n\nclass LibraryError(Exception):\n    ...\n\n\n@dataclass\nclass Book:\n    isbn: str\n    title: str\n    author: str\n    copies: int\n` },
    stretch: ["Let a member renew a loan once, adding another loan period.", "Add a search by title or author, ignoring case.", "Keep a history of every loan, and report the most borrowed book.", "Write a test for every rule, with fixed dates."],
    solution: { filename: "library.py", output: `due: 2025-03-15
Ravi cannot borrow 111: NoCopiesLeft (Dune)
Asha borrowed 222, due 2025-03-15
Asha cannot borrow 333: LoanLimitReached (Asha)
Mei cannot borrow 222: UnknownMember (Mei)
Ravi cannot borrow 999: UnknownBook (999)
overdue: [('Asha', 'Dune', 5), ('Asha', 'Emma', 5)]
fine: 2.5
available: ['Dune', 'Emma', 'Ulysses']
Ravi has not borrowed 222`, code: `"""A small library system: books, members, loans and fines."""
from dataclasses import dataclass
from datetime import date, timedelta

LOAN_DAYS = 14
FINE_PER_DAY = 0.5
MAX_LOANS = 2


class LibraryError(Exception):
    """The base of every error raised by the library."""


class UnknownBook(LibraryError):
    """No book has this ISBN."""


class UnknownMember(LibraryError):
    """Nobody has joined with this name."""


class NoCopiesLeft(LibraryError):
    """Every copy of the book is out on loan."""


class LoanLimitReached(LibraryError):
    """The member already has the most books that they may borrow."""


class NotBorrowed(LibraryError):
    """The member does not have this book."""


@dataclass
class Book:
    isbn: str
    title: str
    author: str
    copies: int


@dataclass
class Loan:
    isbn: str
    member: str
    due: date


class Library:
    """Books, members and the loans between them."""

    def __init__(self):
        self._books = {}
        self._members = set()
        self._loans = []

    def add_book(self, book):
        self._books[book.isbn] = book

    def join(self, name):
        self._members.add(name)

    def _book(self, isbn):
        if isbn not in self._books:
            raise UnknownBook(isbn)
        return self._books[isbn]

    def _check_member(self, name):
        if name not in self._members:
            raise UnknownMember(name)

    def _loans_of(self, name):
        return [loan for loan in self._loans if loan.member == name]

    def checkout(self, name, isbn, on):
        """Lend a book, and return the date that it is due."""
        self._check_member(name)
        book = self._book(isbn)
        if book.copies == 0:
            raise NoCopiesLeft(book.title)
        if len(self._loans_of(name)) >= MAX_LOANS:
            raise LoanLimitReached(name)
        loan = Loan(isbn, name, on + timedelta(days=LOAN_DAYS))
        self._loans.append(loan)
        book.copies -= 1
        return loan.due

    def give_back(self, name, isbn, on):
        """Take a book back, and return the fine, which is zero if it is on time."""
        self._check_member(name)
        for loan in self._loans_of(name):
            if loan.isbn == isbn:
                self._loans.remove(loan)
                self._book(isbn).copies += 1
                return max(0, (on - loan.due).days) * FINE_PER_DAY
        raise NotBorrowed(isbn)

    def overdue(self, on):
        """Return (member, title, days late) for every loan that is late."""
        late = [
            (loan.member, self._books[loan.isbn].title, (on - loan.due).days)
            for loan in self._loans
            if on > loan.due
        ]
        return sorted(late)

    def available(self):
        return sorted(book.title for book in self._books.values() if book.copies > 0)


def main():
    library = Library()
    library.add_book(Book("111", "Dune", "Frank Herbert", 1))
    library.add_book(Book("222", "Emma", "Jane Austen", 2))
    library.add_book(Book("333", "Ulysses", "James Joyce", 1))
    library.join("Asha")
    library.join("Ravi")

    start = date(2025, 3, 1)
    print("due:", library.checkout("Asha", "111", start))

    for name, isbn in [("Ravi", "111"), ("Asha", "222"), ("Asha", "333"), ("Mei", "222"), ("Ravi", "999")]:
        try:
            due = library.checkout(name, isbn, start)
            print(f"{name} borrowed {isbn}, due {due}")
        except LibraryError as error:
            print(f"{name} cannot borrow {isbn}: {type(error).__name__} ({error})")

    print("overdue:", library.overdue(date(2025, 3, 20)))
    print("fine:", library.give_back("Asha", "111", date(2025, 3, 20)))
    print("available:", library.available())

    try:
        library.give_back("Ravi", "222", date(2025, 3, 20))
    except NotBorrowed as error:
        print("Ravi has not borrowed", error)


if __name__ == "__main__":
    main()` },
    solutionNote: "Each rule has its own check and its own exception, so the script can handle all of them with one except clause, and still print which rule it was. The private helpers _book and _check_member keep the repeated checks in one place. The order of the checks in checkout decides which error a caller sees first. There are many correct answers.",
  },
  extend: ["Save the library to a JSON file, as in the inventory project, and load it again.", "Make Member a class with its own methods, and move the loan limit onto it, so that a student can borrow more than a visitor.", "Add a command-line interface with argparse subcommands, such as checkout and return."],
  extendNote: ["Money and fines", "Fines are money, so a real system would use decimal.Decimal or whole numbers of the smallest unit. The half-unit rate here is exact in floating point, which is why the example is safe."],
  takeaways: ["Nouns become classes, and rules become checks, each with an exception of its own.", "One class, the Library, owns the changes, so that the rules cannot be bypassed.", "Pass the date in, and the code is easy to test.", "A base exception lets a caller handle every rule in one place, and the subclasses say which.", "Private helpers remove repeated checks, and keep each public method short."],
  next: { id: "m21-banking", connection: "A library lends things, but money is stricter: a bank must never lose a cent, and must be able to undo a transfer that fails halfway." },
  references: [{ title: "datetime: basic date and time types", author: "Python Software Foundation", url: "https://docs.python.org/3/library/datetime.html", note: "date and timedelta." }, { title: "Python tutorial: user-defined exceptions", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/errors.html#user-defined-exceptions", note: "A family of exceptions." }],
});
