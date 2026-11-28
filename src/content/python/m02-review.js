import { review, q, qs } from "./_kit.js";

export default review({
  id: "m02-review", module: 2,
  title: "Module 2 review: check yourself and build a tip calculator",
  intro: "You have finished the five lessons of Module 2. This page pulls them together: a one-page recap, a small program to build, a real-world case about number types, and a quiz.",
  objectives: ["Recall the main ideas of Module 2 without looking back", "Build a program that reads numbers, converts them and prints a result", "See how a number-type mistake brought down a real system", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m02-variables", "m02-numbers", "m02-bool-text-none", "m02-types-and-conversion", "m02-mutability-and-identity"],
  notes: ["A variable is a name pointing at a value. The same name can later point at another kind of value. Constants are written in capitals by convention.", "int has no size limit, float is inexact (0.1 + 0.2), and complex is built in. Compare floats with math.isclose.", "bool is True or False, with falsy values such as 0, empty text and None. Text has quotes, escapes and raw strings. None means no value, and you test it with is.", "type() and isinstance() ask about type. int(), float(), str() and bool() convert. input() always returns text.", "Immutable objects never change, mutable ones do. Assignment shares an object, copy() duplicates it, == compares values and is compares identity."],
  project: {
    short: "a tip calculator", block: {
      title: "Tip calculator",
      goal: "Write a program that asks for a bill amount and a tip percentage, and prints the tip and the total, both rounded to two decimal places.",
      requirements: ["Starts with a docstring", "Asks for the bill, then for the tip percentage, and converts both from text to numbers", "Stores the percentage divided by 100 in a variable with a clear name", "Prints the tip and the total, each rounded to two decimal places, with a label", "Uses no single-letter names"],
      steps: ["Print the first question and read the bill with float(input()).", "Do the same for the percentage.", "Work out the tip, then the total.", "Print both with round(value, 2) and a label."],
      starter: { filename: "tip.py", code: `"""..."""\n\n# Ask for the bill and the tip percentage.\n` },
      stretch: ["Add a third question: how many people share the bill, and print each person’s share.", "Print the percentage back in the output, for example “Tip (15%)”.", "Round the total up to a whole number instead."],
      solution: { filename: "tip.py", stdin: "80\n15\n", output: "Bill amount?\nTip percentage?\nTip: 12.0\nTotal: 92.0", code: `"""Ask for a bill and a tip percentage, then print the tip and the total."""

print("Bill amount?")
bill = float(input())
print("Tip percentage?")
percent = float(input())

# Turn the percentage into a fraction once, so the sums below read clearly.
rate = percent / 100
tip = bill * rate
total = bill + tip

print("Tip:", round(tip, 2))
print("Total:", round(total, 2))` },
      solutionNote: "input() returns text, so each answer is converted with float() before it is used. Rounding is done only when printing, so no accuracy is lost in the sums. There are many correct answers.",
    },
  },
  real: {
    lead: "Number types can feel like a technicality. They have brought down real systems. This module’s ideas help in four everyday ways.",
    helps: [
      { title: "Choosing the right type", text: "Counts are int, measurements are float, and money deserves exact decimals. Choosing early prevents quiet errors later." },
      { title: "Converting on purpose", text: "Data arrives as text from files, forms and the keyboard. Knowing when and how to convert is part of nearly every program." },
      { title: "Understanding shared objects", text: "Two names for one list explains many baffling bugs, and copy() is the fix." },
      { title: "Reading error messages", text: "A TypeError or ValueError tells you exactly which conversion went wrong." },
    ],
    title: "Ariane 5, flight 501",
    text: ["On 4 June 1996 the first Ariane 5 rocket left its launch site in French Guiana. About 37 seconds later it veered off course and was destroyed. The flight carried four scientific satellites, and the loss was put at more than US$370 million.", "An inquiry board traced the failure to a number conversion in the software that kept track of the rocket’s position. A value stored as a 64-bit floating-point number was converted to a 16-bit signed integer. On the earlier Ariane 4 the value never grew large enough to matter. Ariane 5 was faster, so the value did not fit, the conversion overflowed, and the exception was not handled in a way that kept the guidance running.", "The software had been reused from Ariane 4, where its range of values was safe. The same code, with the same types, was unsafe for the new rocket."],
    takeaway: "A type has a range, and a conversion can fail or lose information. Know the range of the values you convert, and check it when the situation changes.",
    tryIt: ["Find a place in your own code where text becomes a number, and ask what happens if the text is wrong.", "For one number you store, write down the largest value it could reach. Is the type big enough?", "Check a list that is passed between two parts of a program: does a change in one part change the other?"],
  },
  takeaways: ["A variable is a name that points at a value. It can later point at another kind of value.", "int is exact and unlimited, float is approximate, and bool, str and None complete the basic types.", "type() and isinstance() ask, and int(), float() and str() convert. input() returns text.", "Mutable objects can be changed in place and are shared by assignment. Immutable ones are replaced.", "A type has a range, and a conversion can fail."],
  next: { id: "m02-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  references: [{ title: "Ariane flight V88", author: "Wikipedia", url: "https://en.wikipedia.org/wiki/Ariane_flight_V88", note: "The Ariane 5 flight 501 failure, with a link to the inquiry board’s report." }],
  quiz: [
    q("concept", "What does the line count = 5 do?", ["Makes the name count point at the value 5", "Checks whether count equals 5", "Declares count as an int that can never change", "Stores the text count in the number 5"], 0, "A single equals sign is assignment. It creates the name if needed, and points it at the value."),
    q("concept", "Which is the Python convention for a constant?", ["maxSize", "MAX_SIZE", "max-size", "Max Size"], 1, "Constants are written in capital letters with underscores. Python does not enforce it, but everyone expects it."),
    q("concept", "Why does 0.1 + 0.2 not equal 0.3 exactly?", ["Python’s addition is broken", "Floats are stored in binary, and 0.1 has no exact binary form", "Python rounds down", "The numbers are treated as text"], 1, "Some decimal fractions have no exact binary form, so a tiny error shows. Every language with standard floats does the same."),
    q("concept", "What is the type of 10 / 2?", ["int", "float", "str", "bool"], 1, "/ always gives a float in Python 3, so 10 / 2 is 5.0."),
    q("concept", "Which of these values is falsy?", ["\"0\"", "[0]", "0", "\"False\""], 2, "The number 0 is falsy. The text \"0\" and a list with one item are not empty, so they are truthy."),
    q("concept", "What does input() return?", ["A number if digits were typed", "Always text", "None", "A bool"], 1, "input() always returns a str, even when the person types digits."),
    q("concept", "Which of these is mutable?", ["A string", "An integer", "A list", "A tuple"], 2, "A list can be changed in place. The others cannot."),
    qs("A script reads age = input() and then prints age + 1.", "What happens when it runs with 30 typed?", ["It prints 31", "It prints 301", "It stops with a TypeError", "It prints 30 + 1"], 2, "age is the text \"30\". Python will not add a number to text, so it raises a TypeError. Convert with int(age).", ),
    qs("You write b = a, where a is a list, and then add an item to b.", "What happens to a?", ["Nothing, because b is a copy", "a also shows the new item, because both names point at one list", "a is deleted", "A TypeError is raised"], 1, "Assignment never copies. b is a second name for the same list, so the change shows through a. Use a.copy() for an independent list."),
    qs("A price is stored as 19.99 and the program multiplies it by 3 and prints 59.97, but sometimes you see 59.970000000000006.", "What is the best way to show a tidy value?", ["Convert it to an int", "Use round(value, 2) when printing", "Use == to compare it", "Store it as text"], 1, "Floats carry tiny errors. Round when you display the result and keep the full value for calculation."),
    qs("A variable result holds None when nothing was found.", "How should you check for it?", ["result == 0", "result is None", "result = None", "not result"], 1, "is None is the clear, conventional test. not result would also match 0 and empty text."),
    qs("You want to convert the text \"3.7\" to the whole number 3.", "Which works?", ["int(\"3.7\")", "int(float(\"3.7\"))", "str(3.7)", "bool(\"3.7\")"], 1, "int(\"3.7\") raises ValueError. Convert to a float first, then to an int, which drops the decimals."),
    q("advanced", "a = [1, 2] and b = [1, 2]. Which statements are true?", ["a == b and a is b", "a == b and a is not b", "a != b and a is b", "a != b and a is not b"], 1, "The lists have equal contents, so == is True, but they are two separate objects, so is is False."),
    q("advanced", "Why is it unsafe to compare numbers with is?", ["It always returns False", "CPython may reuse small integers, so the result depends on an implementation detail", "is only works with text", "It changes the numbers"], 1, "Small integers are sometimes shared, so is can be True for them and False for large ones. Use == for values."),
    q("advanced", "A function converts a 64-bit float to a 16-bit integer and overflows for large values. What is the lesson?", ["Floats are always safer", "A type has a range, and a conversion can fail or lose information, so check the range of the values you convert", "Python avoids this problem", "Only integers can overflow"], 1, "This is what went wrong on Ariane 5. A conversion that was safe for one set of values was unsafe for another. Python’s own int does not overflow, but converting to a fixed-size type elsewhere can."),
  ],
});
