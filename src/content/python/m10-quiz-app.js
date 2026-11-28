// Module 10, Project 8: Basic quiz application.
import { project, p, h3, ul, ol, t, note, code, table } from "./_kit.js";

export default project({
  id: "m10-quiz-app", n: 57, base: 49, module: 10,
  title: "Project 8: a quiz that marks itself",
  subtitle: "Basic quiz application",
  intro: "The last project of the Beginner level is a quiz: it asks a list of questions, checks each answer, keeps the score, and ends with a message. It brings together data, functions, loops, strings and formatting, and, as a program for other people to use, it asks you to think about how it feels to use.",
  uses: "Modules 4, 5 and 6: loops, data structures and functions",
  minutes: 30,
  objectives: ["Keep the content of a program as data, apart from the code that uses it", "Compare answers fairly, ignoring case and stray spaces", "Keep a score, and turn it into a percentage and a message", "Write a function that does one turn and returns the result", "Format output so that it is pleasant to read"],
  plan: [
    h3("Data first"),
    p("The questions are data, not code. A list of dictionaries, each with a question and an answer, means that adding a question is adding a line, with no change to the program. Later you could load the list from a file with no change to the quiz at all."),
    h3("One turn"),
    ol("Show the question and its number.", "Read the answer, and tidy it: strip spaces, and compare in lower case.", "Compare with the right answer, tell the player, and add to the score if it was right."),
    h3("The result"),
    p("A score such as 3 out of 4 is clearer with a percentage, and a message that depends on it: Excellent for 90 or more, Good effort for 60 or more, and Keep practising below that."),
    note("Be fair about answers", "If the answer is tuple and the player types Tuple or  tuple, they know the answer. Normalising what you compare is a small step that makes a program feel fair."),
  ],
  project: {
    title: "Quiz application",
    goal: "A quiz that asks each question in turn, tells the player whether the answer was right, keeps the score, and ends with the score, the percentage and a message.",
    requirements: ["Starts with a docstring, and each function has one", "Holds the questions as a list of dictionaries with question and answer", "Prints Question N of M: followed by the question, and Correct! or Wrong. The answer is X", "Ignores case and surrounding spaces when comparing", "Ends with Score: S out of M (P%), with the percentage rounded to a whole number, and the matching message", "Has a function ask(number, total, item) that does one turn and returns True or False"],
    steps: ["Write the list of questions: at least four.", "Write ask() for a single question, and try it on its own.", "Write the loop that keeps the score.", "Write the percentage and the message.", "Play it through, answering some right and some wrong."],
    starter: { filename: "quiz.py", code: `"""..."""\n\nQUESTIONS = [\n    {"question": "Which keyword defines a function?", "answer": "def"},\n    # add at least three more\n]\n` },
    stretch: ["Shuffle the questions with random.shuffle, and let the player choose how many to answer.", "Load the questions from a JSON file, so that the quiz can be changed without touching the code.", "Add multiple choice questions, and keep a high score in a file."],
    solution: { filename: "quiz.py", stdin: "def\n2\n  Tuple \n3\n", output: "Question 1 of 4: Which keyword defines a function?\nCorrect!\nQuestion 2 of 4: What does len(\"abc\") return?\nWrong. The answer is 3\nQuestion 3 of 4: Which is immutable, a list or a tuple?\nCorrect!\nQuestion 4 of 4: What does [1, 2, 3][-1] give?\nCorrect!\nScore: 3 out of 4 (75%)\nGood effort!", code: `"""A short quiz that marks itself."""

QUESTIONS = [
    {"question": "Which keyword defines a function?", "answer": "def"},
    {"question": 'What does len("abc") return?', "answer": "3"},
    {"question": "Which is immutable, a list or a tuple?", "answer": "tuple"},
    {"question": "What does [1, 2, 3][-1] give?", "answer": "3"},
]


def ask(number, total, item):
    """Ask one question, and return True if the answer is right."""
    print(f"Question {number} of {total}: {item['question']}")
    given = input().strip().lower()
    if given == item["answer"].lower():
        print("Correct!")
        return True
    print(f"Wrong. The answer is {item['answer']}")
    return False


def message(percent):
    """Return a message that suits the score."""
    if percent >= 90:
        return "Excellent!"
    if percent >= 60:
        return "Good effort!"
    return "Keep practising!"


def main():
    score = 0
    for number, item in enumerate(QUESTIONS, start=1):
        if ask(number, len(QUESTIONS), item):
            score += 1
    percent = round(score / len(QUESTIONS) * 100)
    print(f"Score: {score} out of {len(QUESTIONS)} ({percent}%)")
    print(message(percent))


if __name__ == "__main__":
    main()` },
    solutionNote: "The answers are normalised with strip and lower, so Tuple with spaces round it still counts. ask returns a bool, so the loop only keeps the score, and the messages live in their own function. Because the questions are data, adding one needs no change to the code. There are many correct answers.",
  },
  extend: ["Time each answer with the time module, and give a bonus for speed.", "Write a second program, in a second file, that adds a question to the JSON file from the keyboard.", "Turn the quiz into a package with a module for questions, one for scoring and one for the user interface."],
  takeaways: ["Keep content as data, so that changing it does not mean changing code.", "Normalise answers before comparing them.", "A function that does one turn and returns a bool keeps the loop simple.", "Turn a raw score into a percentage and a message, so that the result means something."],
  next: { id: "m10-interview", connection: "That finishes the projects. Finish the Beginner level with the questions that interviewers ask of anyone starting out, and practise answering them out loud." },
  references: [{ title: "Python tutorial: more control flow tools", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/controlflow.html", note: "Loops and conditions." }],
});
