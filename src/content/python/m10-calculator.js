// Module 10, Project 1: Calculator application.
import { project, p, h3, ul, ol, t, note, code, table } from "./_kit.js";

export default project({
  id: "m10-calculator", n: 50, base: 49, module: 10,
  title: "Project 1: a calculator that never crashes",
  subtitle: "Calculator application",
  intro: "Build a calculator that reads a line such as 12 + 7, works it out and carries on asking, and that deals politely with every kind of bad input instead of crashing. It is a small program, and it pulls together loops, functions, dictionaries, strings and exceptions.",
  uses: "Modules 4, 6 and 7: loops, functions and exceptions",
  minutes: 25,
  objectives: ["Break a program into small functions", "Use a dictionary of operations in place of a long if chain", "Parse a line of text into parts", "Handle bad input and division by zero with exceptions", "Test the program with a prepared list of inputs"],
  plan: [
    p("Before you write any code, decide what the program has to do, and what can go wrong. A few minutes here save a lot of rewriting."),
    h3("What the user types"),
    ul("A line with three parts separated by spaces: a number, an operator and a number, such as 12 + 7.", "The word quit, to stop."),
    h3("What can go wrong"),
    ul("The line does not have three parts.", "A part that should be a number is not.", "The operator is not one the program knows.", "The second number is 0 and the operator is a division."),
    h3("The pieces"),
    table(["Job"], ["parse(line)", "Split the line, and convert the numbers. Raises ValueError if it is not valid."], ["calculate(a, op, b)", "Look up the operator, do the sum, and raise for an unknown operator."], ["main()", "The loop: ask, parse, calculate, print, and handle each kind of error."]),
    note("A dictionary instead of if, elif", "Keep the operators in a dictionary that maps each symbol to a small function. Adding a new operator then means adding one line, and the lookup tells you at once when an operator is unknown."),
  ],
  project: {
    title: "Calculator",
    goal: "A command-line calculator that keeps asking for sums in the form number operator number, prints the result, handles all the bad input described in the plan, and stops when the user types quit.",
    requirements: ["Starts with a docstring, and every function has one", "Supports + - * and /, held in a dictionary", "Prints the result in the form 12 + 7 = 19, without a trailing .0 for whole results", "Prints Please type: number operator number for a line that is not valid", "Prints Unknown operator followed by the operator, and Cannot divide by zero, for those cases", "Loops until the user types quit, and then prints Goodbye"],
    steps: ["Write calculate(a, op, b) with the dictionary of operations, and try it at the prompt.", "Write parse(line) and check it with good and bad lines.", "Write the main loop, and print the heading before it starts.", "Add the exception handling, one kind of error at a time.", "Run it with the sample input and compare."],
    starter: { filename: "calculator.py", code: `"""..."""\n\nOPERATIONS = {\n    "+": lambda a, b: a + b,\n    # add -, *, and / here\n}\n` },
    stretch: ["Add ** for powers and % for remainders.", "Let the user type several numbers, such as 1 + 2 + 3.", "Keep the last result in a variable called ans that can be used in the next line."],
    solution: { filename: "calculator.py", stdin: "12 + 7\n8 / 0\n5 x 3\n2 * 3.5\noops\nquit\n", output: "Calculator: type 12 + 7, or quit\n12 + 7 = 19\nCannot divide by zero\nUnknown operator x\n2 * 3.5 = 7\nPlease type: number operator number\nGoodbye", code: `"""A command-line calculator that handles bad input without crashing."""

OPERATIONS = {
    "+": lambda a, b: a + b,
    "-": lambda a, b: a - b,
    "*": lambda a, b: a * b,
    "/": lambda a, b: a / b,
}


def parse(line):
    """Return (a, operator, b) from a line such as '12 + 7'."""
    parts = line.split()
    if len(parts) != 3:
        raise ValueError("expected three parts")
    return float(parts[0]), parts[1], float(parts[2])


def calculate(a, op, b):
    """Apply the operator to the two numbers."""
    if op not in OPERATIONS:
        raise KeyError(op)
    return OPERATIONS[op](a, b)


def main():
    print("Calculator: type 12 + 7, or quit")
    while True:
        line = input().strip()
        if line == "quit":
            break
        try:
            a, op, b = parse(line)
            result = calculate(a, op, b)
        except ValueError:
            print("Please type: number operator number")
        except KeyError as error:
            print("Unknown operator", error.args[0])
        except ZeroDivisionError:
            print("Cannot divide by zero")
        else:
            print(f"{line} = {result:g}")
    print("Goodbye")


if __name__ == "__main__":
    main()` },
    solutionNote: "Each kind of mistake raises its own exception, so the loop can answer each one differently. The format :g prints 19.0 as 19, and 7.0 as 7. Because the work is in functions, parse and calculate could be tested without the loop. There are many correct answers.",
  },
  extend: ["Put parse and calculate in their own module, calc.py, and import them into a small main file.", "Write tests for calculate and parse in the style of the practice packs.", "Support brackets and precedence. This is a real challenge, and a good reason to read about how expressions are parsed."],
  extendNote: ["Do not reach for eval", "eval would work out any text as Python, and a calculator built on it would be short, and would run whatever the user types. Parsing the input yourself is safer and teaches more."],
  takeaways: ["Plan the inputs, the failures and the pieces before writing code.", "A dictionary of functions replaces a long if chain.", "Raise a different exception for each kind of problem, and handle each in the loop.", "Keep the logic in functions, and the loop thin."],
  next: { id: "m10-guessing-game", connection: "A program that reads input and calculates is the base of every project. Next you add something unpredictable: a game of chance." },
  references: [{ title: "Python tutorial: errors and exceptions", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/errors.html", note: "Handling several kinds of exception." }],
});
