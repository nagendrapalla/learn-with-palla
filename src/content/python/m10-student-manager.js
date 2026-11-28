// Module 10, Project 3: Student management system.
import { project, p, h3, ul, ol, t, note, code, table } from "./_kit.js";

export default project({
  id: "m10-student-manager", n: 52, base: 49, module: 10,
  title: "Project 3: a student management system",
  subtitle: "Student management system",
  intro: "Keep a record of students and their grades, with commands to add, list, look up and remove them, and to see the class average. Most business software, however large, is at heart this: a collection of records, and a set of operations on them.",
  uses: "Modules 5, 6 and 7: dictionaries, functions and exceptions",
  minutes: 30,
  objectives: ["Choose a data structure for a collection of records", "Write one function for each operation", "Build a command loop that dispatches to functions", "Compute totals and averages from stored data", "Handle commands that name a student who does not exist"],
  plan: [
    p("Start with the data, because every operation is a way of reading or changing it."),
    h3("The data"),
    p("A dictionary maps each student’s name to a list of their grades: {\"Asha\": [80, 90], \"Ravi\": [70]}. Looking up a student by name is the common operation, and a dictionary does that directly."),
    h3("The commands"),
    table(["Does"], ["add NAME GRADE …", "Add a student with grades, or add grades to an existing one"], ["list", "Show every student with their average, in alphabetical order"], ["avg NAME", "Show one student’s average"], ["remove NAME", "Delete a student"], ["class", "Show the average of all the grades"], ["quit", "Stop"]),
    note("One function for each command", "A function such as add_student(students, name, grades) takes the dictionary as a parameter and changes it, so that nothing depends on a global variable, and each can be tested alone."),
  ],
  project: {
    title: "Student manager",
    goal: "A menu-driven program that keeps a dictionary of students and grades in memory, and responds to the commands in the plan until the user types quit.",
    requirements: ["Starts with a docstring, and every function has one", "Stores grades as a dictionary of lists, and passes it to the functions that use it", "Implements add, list, avg, remove, class and quit", "Prints a student’s average with one decimal place", "Prints Unknown student NAME for avg or remove of a name that is not stored, and Unknown command for anything else", "Rejects a grade that is not a number between 0 and 100 with Invalid grade"],
    steps: ["Write add_student and average, and try them at the prompt.", "Write the other operations, one at a time.", "Write the loop: read a line, split it into words, and call the right function.", "Add the error messages.", "Run it with the sample commands."],
    starter: { filename: "students.py", code: `"""..."""\n\n# students maps each name to a list of grades.\n` },
    stretch: ["Save the students to a JSON file when the program ends, and load them when it starts.", "Add a top command that shows the student with the highest average.", "Add letter grades, using the function from the Module 6 review."],
    solution: { filename: "students.py", stdin: "add Asha 80 90\nadd Ravi 70\nadd Asha 100\nlist\navg Asha\navg Zed\nclass\nremove Ravi\nadd Mei 150\nhello\nlist\nquit\n", output: "Added Asha\nAdded Ravi\nAdded Asha\nAsha: 90.0\nRavi: 70.0\nAsha: 90.0\nUnknown student Zed\nClass average: 85.0\nRemoved Ravi\nInvalid grade\nUnknown command\nAsha: 90.0", code: `"""Keep a record of students and their grades."""


def average(grades):
    """Return the mean of a list of grades."""
    return sum(grades) / len(grades)


def add_student(students, name, grades):
    """Add grades for a student, creating the student if needed."""
    students.setdefault(name, []).extend(grades)


def show_all(students):
    """Print each student and their average, in alphabetical order."""
    for name in sorted(students):
        print(f"{name}: {average(students[name]):.1f}")


def class_average(students):
    """Return the mean of every grade of every student."""
    every_grade = [g for grades in students.values() for g in grades]
    return average(every_grade)


def parse_grades(words):
    """Convert words to grades, or raise ValueError."""
    grades = [float(word) for word in words]
    if not all(0 <= g <= 100 for g in grades):
        raise ValueError("grade out of range")
    return grades


def main():
    students = {}
    while True:
        words = input().split()
        if not words:
            continue
        command, rest = words[0], words[1:]
        if command == "quit":
            break
        elif command == "add" and rest:
            try:
                add_student(students, rest[0], parse_grades(rest[1:]))
                print("Added", rest[0])
            except ValueError:
                print("Invalid grade")
        elif command == "list":
            show_all(students)
        elif command == "avg" and rest:
            if rest[0] in students:
                print(f"{rest[0]}: {average(students[rest[0]]):.1f}")
            else:
                print("Unknown student", rest[0])
        elif command == "class":
            print(f"Class average: {class_average(students):.1f}")
        elif command == "remove" and rest:
            if students.pop(rest[0], None) is None:
                print("Unknown student", rest[0])
            else:
                print("Removed", rest[0])
        else:
            print("Unknown command")


if __name__ == "__main__":
    main()` },
    solutionNote: "setdefault gives a new student an empty list, and extend adds the grades, so add works for both new and existing students. The class average flattens every list of grades into one with a nested comprehension. There are many correct answers.",
  },
  extend: ["Move the operations into a module, students_lib.py, and test them with unittest.", "Store each student as a dictionary with a name, grades and an email, and print a table with aligned columns.", "Read the commands from a file instead of the keyboard, to run a whole session as a script."],
  takeaways: ["Choose the data structure first, since every command is a way of reading or changing it.", "One small function per operation, taking the data as a parameter.", "A command loop splits a line and dispatches to a function.", "Check names before you use them, and say what was wrong."],
  next: { id: "m10-contact-book", connection: "This program forgets everything when it stops. Next you make one that remembers, by saving to a file." },
  references: [{ title: "Python tutorial: dictionaries", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/datastructures.html#dictionaries", note: "The data structure behind the project." }],
});
