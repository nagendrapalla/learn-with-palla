import { review, q, qs } from "./_kit.js";

export default review({
  id: "m06-review", module: 6,
  title: "Module 6 review: check yourself and build a report card",
  intro: "You have finished the five lessons of Module 6. This page pulls them together: a recap, a program built from small functions, a real-world case about what goes wrong between two pieces of code, and a quiz.",
  objectives: ["Recall the main ideas of Module 6 without looking back", "Build a program from small functions that each do one thing", "See how a mismatch between two parts of a program lost a spacecraft", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m06-defining-functions", "m06-arguments", "m06-return-and-scope", "m06-lambdas-builtins", "m06-recursion"],
  notes: ["def defines, a call runs, parameters take values in and return sends one out. Print to show, return to give.", "Positional, keyword and default arguments. Never use a list as a default: use None.", "Return a tuple for several values. Names made in a function are local, and global is rarely needed.", "A lambda is one expression. Built-ins such as sum, max, any and zip replace loops. A docstring is the first statement.", "A recursive function needs a base case and a smaller problem, and the limit is about 1000 calls."],
  project: {
    short: "a report card", block: {
      title: "Report card",
      goal: "Write a program with two small functions, average(scores) and letter(score), and use them to print a report line for each student, in alphabetical order.",
      requirements: ["Starts with a docstring, and each function has a docstring too", "average returns the mean of a list of numbers", "letter returns A for 90 or more, B for 80, C for 70, D for 60 and F below that", "Prints each student on one line: name, the average to one decimal place, and the letter", "Uses the data given in the starter, a dictionary of lists"],
      steps: ["Write average and test it with a list of your own.", "Write letter with an if-elif chain, narrowest test first.", "Loop over the sorted names of the dictionary.", "For each, compute the average and print the line with an f-string."],
      starter: { filename: "report.py", code: `"""..."""\n\nstudents = {\n    "Asha": [80, 90, 70],\n    "Ravi": [60, 75, 65],\n    "Mei": [95, 92, 98],\n}\n` },
      stretch: ["Add a function best(students) that returns the name of the student with the highest average.", "Give letter a second parameter, the pass mark, with a default.", "Print the class average at the end."],
      solution: { filename: "report.py", output: "Asha: 80.0 B\nMei: 95.0 A\nRavi: 66.7 D", code: `"""Print an average and a letter grade for each student."""

students = {
    "Asha": [80, 90, 70],
    "Ravi": [60, 75, 65],
    "Mei": [95, 92, 98],
}


def average(scores):
    """Return the mean of a list of numbers."""
    return sum(scores) / len(scores)


def letter(score):
    """Return the letter grade for a score."""
    if score >= 90:
        return "A"
    elif score >= 80:
        return "B"
    elif score >= 70:
        return "C"
    elif score >= 60:
        return "D"
    return "F"


for name in sorted(students):
    mean = average(students[name])
    print(f"{name}: {mean:.1f} {letter(mean)}")` },
      solutionNote: "Each function does one job and can be tested alone. Because the grade is based on the unrounded mean, Ravi’s 66.67 gets a D even though it prints as 66.7. There are many correct answers.",
    },
  },
  real: {
    lead: "Functions are the joints of a program, and the places where two pieces of code meet are where mistakes hide. This module helps in four everyday ways.",
    helps: [
      { title: "Small, testable pieces", text: "A function with clear inputs and a return value can be tested on its own, which is how professional code is checked." },
      { title: "Clear contracts", text: "Parameter names, defaults and a docstring say what a function expects and gives back, so callers do not have to guess." },
      { title: "No hidden state", text: "Passing values in and returning them out keeps functions predictable and free of surprising side effects." },
      { title: "Reuse", text: "One function used in ten places means one place to fix." },
    ],
    title: "Mars Climate Orbiter",
    text: ["NASA’s Mars Climate Orbiter was launched on 11 December 1998. It was meant to study the Martian weather and to relay messages from a lander. Nine months later, on 23 September 1999, contact with it was lost as it arrived at Mars.", "The investigation found that the spacecraft had been lost because of a navigation error. Software on the ground produced figures in English units, while the software on board the spacecraft worked in metric units. Neither side converted, so the calculations of the spacecraft’s path were wrong, and it passed too close to the planet and was destroyed in its atmosphere.", "Each piece of software did its own job correctly. The failure was in the agreement between them: what a number meant, and in which units. That is exactly what a function’s name, parameters and docstring are for, and what a test at the boundary would check."],
    takeaway: "Most serious bugs live between two pieces of code, not inside one. Make the contract explicit: name the parameters clearly, state the units in the docstring, and test the boundary.",
    tryIt: ["Pick a function you have written, and add a docstring that states what each parameter means and in which units.", "Rename a vague parameter such as x or value to say what it holds, for example weight_kg.", "Write a test that calls the function with a value on each side of a boundary."],
  },
  takeaways: ["A function is defined once and called many times, takes parameters and returns a result.", "Choose positional, keyword or default arguments for clarity, and never use a mutable default.", "Names in a function are local. Return values rather than reaching for global.", "Built-ins replace loops, lambdas serve as short keys, and a docstring documents a function.", "Most bugs are at the boundaries between functions, so make each contract explicit."],
  next: { id: "m06-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  references: [{ title: "Mars Climate Orbiter", author: "NASA Science", url: "https://science.nasa.gov/mission/mars-climate-orbiter/", note: "The mission page, with the cause of the loss." }],
  quiz: [
    q("concept", "What does a function without a return statement return?", ["0", "None", "An empty string", "An error"], 1, "A function that reaches its end without a return, or has a bare return, gives back None."),
    q("concept", "What is the difference between a parameter and an argument?", ["There is none", "A parameter is a name in the definition, and an argument is the value passed in a call", "An argument is a name in the definition", "A parameter is always a default"], 1, "In def f(x), x is a parameter. In f(5), 5 is an argument."),
    q("concept", "Which call is a syntax error?", ["f(1, b=2)", "f(a=1, 2)", "f(a=1, b=2)", "f(1, 2)"], 1, "A positional argument cannot follow a keyword argument."),
    q("concept", "When is a default argument value evaluated?", ["On every call", "Once, when the def runs", "Never", "When it is first used"], 1, "The default is created once and reused, which is why a list default is shared between calls."),
    q("concept", "What does lambda x: x + 1 do?", ["Defines a function with no name that returns x + 1", "Adds 1 to a global", "Is a syntax error", "Creates a loop"], 0, "A lambda is a small anonymous function whose value is its expression."),
    q("concept", "Where does a docstring go?", ["After the function body", "As the first statement of the function", "In a comment above it", "In the parameters"], 1, "The first statement, if it is a string, becomes the docstring, available as __doc__."),
    q("concept", "What is the base case of a recursive function?", ["The line that calls itself", "The situation simple enough to answer directly", "The first call", "The return value"], 1, "The base case ends the recursion by returning an answer without another call."),
    qs("A function prints its result with print instead of returning it.", "What happens when you write total = f(2, 3)?", ["total holds the result", "total is None", "A SyntaxError", "total holds the printed text"], 1, "The function returned nothing, so total is None, and the printed text is gone."),
    qs("A function def add_item(item, items=[]) is called twice with different items and no list.", "What happens?", ["Each call starts with an empty list", "The same list is reused, so the second call also holds the first item", "A TypeError", "The default is ignored"], 1, "The default list is created once. Use None and build the list inside."),
    qs("You write count += 1 inside a function to change a module-level variable, and get an UnboundLocalError.", "What is the likely fix?", ["Remove the function", "Declare global count at the top of the function, or better, pass the value in and return it", "Use ==", "Rename the function"], 1, "Assigning makes count local, and it has no value yet. global count fixes it, though passing values in and out is usually cleaner."),
    qs("You need the largest word by length in a list.", "Which one-liner works?", ["max(words, key=len)", "sort(words, len)", "words.max(len)", "len(max(words))"], 0, "max accepts a key function. len(max(words)) would return the length of the alphabetically last word."),
    qs("A recursive function runs forever and ends with a RecursionError.", "What is the most likely cause?", ["A missing base case, or a problem that does not get smaller", "Too many parameters", "A global variable", "A lambda"], 0, "Each call needs to move toward the base case. Otherwise the stack fills until the limit."),
    q("advanced", "A module-level x is 5. A function f assigns x = 10 (with no global statement), and f() is called. What does print(x) show afterwards?", ["10", "5", "None", "An error"], 1, "The assignment inside f creates a local x. The global x is unchanged."),
    q("advanced", "Why did the Mars Climate Orbiter fail?", ["A syntax error", "One piece of software used English units where another expected metric, and nothing converted between them", "A recursion limit", "The code ran out of memory"], 1, "Each part worked on its own, but the interface between them was not agreed or checked, and the navigation was wrong."),
    q("advanced", "How does a recursive function relate to a loop?", ["They are unrelated", "A simple recursion can be rewritten as a loop, often more cheaply", "Loops cannot do what recursion does", "Recursion is always faster"], 1, "Anything done with simple recursion can be done with a loop. Recursion earns its place for naturally nested problems."),
  ],
});
