// Module 5, Lesson 22: Text methods: cleaning, searching and changing text.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m05-text-methods", n: 22, module: 5,
  title: "Text methods: cleaning, searching and changing text",
  subtitle: "String methods",
  intro: "A method is a function that belongs to a value, called with a dot. Strings have around fifty of them, and a dozen cover most real work: changing case, trimming spaces, finding, replacing, splitting and joining. Because strings are immutable, every method returns a new string and leaves the original alone.",
  objectives: ["Call a method, and chain several", "Change case and trim whitespace", "Search with in, find, count, startswith and endswith", "Replace text, and split and join it", "Check what kind of characters a string holds"],
  parts: [
    part("calling", "Calling a method", 2,
      p("A method is called as value.method(arguments). The result is a new value, so you assign it or use it straight away. Calls can be chained, and each works on the result of the one before."),
      code(`name = "  ada Lovelace  "
print(name.strip())
print(name.strip().title())
print(name)`, `ada Lovelace
Ada Lovelace
  ada Lovelace  `, { filename: "chain.py", note: "name is unchanged after both calls, which is the immutability from Lesson 11." }),
    ),
    part("case", "Case and whitespace", 2,
      table(["Does", "Example", "Result"],
        ["upper()", "All capitals", "\"hi\".upper()", "\"HI\""], ["lower()", "All lower case", "\"HI\".lower()", "\"hi\""], ["title()", "Each word capitalised", "\"a tale\".title()", "\"A Tale\""], ["capitalize()", "First letter only", "\"a tale\".capitalize()", "\"A tale\""], ["strip()", "Remove spaces at both ends", "\" x \".strip()", "\"x\""], ["lstrip(), rstrip()", "Remove at the left or the right", "\" x \".rstrip()", "\" x\""]),
      p("lower() is the usual way to make a comparison ignore case, and strip() is how you clean what a person typed."),
      code(`answer = " YES\\n"
print(answer.strip().lower() == "yes")`, "True", { filename: "clean.py" }),
    ),
    part("search", "Searching", 3,
      code(`text = "the cat sat on the mat"
print(text.count("the"))
print(text.find("cat"))
print(text.find("dog"))
print(text.startswith("the"), text.endswith("mat"))`, `2
4
-1
True True`, { filename: "search.py", note: "find returns the index of the first match, or -1 if there is none. index does the same but raises a ValueError instead of returning -1." }),
      p("For a plain yes-or-no, use in. Use find when you need the position."),
    ),
    part("replace", "Replace, split and join", 4,
      code(`text = "red, green, blue"
print(text.replace(", ", " | "))
colours = text.split(", ")
print(colours)
print("-".join(colours))`, `red | green | blue
['red', 'green', 'blue']
red-green-blue`, { filename: "splitjoin.py", note: "split turns a string into a list of pieces. join does the reverse: it is called on the separator, and given the list." }),
      p("split() with no argument splits on any run of whitespace, and ignores the ends, which makes it the right tool for counting words."),
      code(`sentence = "  the  quick brown   fox "
words = sentence.split()
print(words)
print(len(words))`, `['the', 'quick', 'brown', 'fox']
4`, { filename: "words.py" }),
      p("join is also the right way to build a long string from many parts. Gathering the parts and joining them once is much faster than adding them one at a time inside a loop."),
    ),
    part("check", "What kind of text is it?", 2,
      code(`print("2024".isdigit())
print("abc".isalpha())
print("abc123".isalnum())
print("   ".isspace())
print("Hello".isupper(), "HELLO".isupper())`, `True
True
True
True
False True`, { filename: "checks.py", note: "These are useful before you convert: check isdigit before you call int." }),
    ),
  ],
  mistakes: [
    t("Expecting a method to change the string", "upper() returns a new string. Assign it: name = name.upper()."),
    t("Forgetting the brackets", "name.upper is the method itself and not its result. Write name.upper()."),
    t("Using find in a condition", "find returns -1 when nothing is found, and -1 is truthy. Use in for yes or no."),
    t("Calling join on the list", "It is separator.join(list), not list.join(separator)."),
    t("Comparing without matching case", "Normalise with lower() first when case should not matter."),
  ],
  exercises: [
    ex("predict-chain", "predict", "Chain of methods", "What does this print?",
      `s = "  Python Is Fun  "
print(s.strip().lower().replace(" ", "-"))`, "python-is-fun", ["Work left to right, one method at a time."],
      `s = "  Python Is Fun  "
print(s.strip().lower().replace(" ", "-"))`, "strip removes the outer spaces, lower makes it lower case, and replace turns each space into a hyphen.", { filename: "e1.py" }),
    ex("predict-find", "predict", "Where is it?", "What does this print?",
      `s = "banana"
print(s.find("an"), s.rfind("an"), s.count("an"), s.find("x"))`, "1 3 2 -1", ["find looks from the left, and rfind from the right."],
      `s = "banana"
print(s.find("an"), s.rfind("an"), s.count("an"), s.find("x"))`, "an appears at index 1 and at index 3, so find gives 1, rfind gives 3 and count gives 2. x is not there, which is -1.", { filename: "e2.py" }),
    ex("fix-upper", "fix", "The unchanged name", "This should print JULIA, but it prints julia. Fix it.",
      `name = "julia"
name.upper()
print(name)`, "JULIA", ["upper does not change name. What does it return?"],
      `name = "julia"
name = name.upper()
print(name)`, "Strings are immutable, so the new string has to be assigned to a name.", { filename: "e3.py", verify: false, reason: "Starting code prints the wrong thing on purpose." }),
    ex("complete-split", "complete", "Split on commas", "Replace the underscores so the program prints the number of items in the list.",
      `data = "a,b,c,d"
items = data.___(",")
print(len(items))`, "4", ["The method that turns a string into a list of pieces."],
      `data = "a,b,c,d"
items = data.split(",")
print(len(items))`, "split(\",\") cuts the string at every comma and returns a list of four items.", { filename: "e4.py" }),
    ex("build-slug", "build", "A web address from a title", "Turn the title \"  The Python Course  \" into a slug: trimmed, in lower case, with hyphens instead of spaces. It should print the-python-course.",
      `title = "  The Python Course  "
# trim, lower, replace`, "the-python-course", ["Chain strip, lower and replace."],
      `title = "  The Python Course  "
print(title.strip().lower().replace(" ", "-"))`, "This is how many websites build the readable part of a web address.", { filename: "e5.py" }),
    ex("challenge-initials", "challenge", "Initials", "Print the initials of the full name \"grace brewster hopper\" in capitals, joined with dots and no spaces: G.B.H.",
      `name = "grace brewster hopper"
# split, take first letters, join`, "G.B.H", ["Split the name into words, then take [0] of each. You can write the three letters out for now.", "join puts a separator between the pieces."],
      `name = "grace brewster hopper"
words = name.split()
print(".".join([words[0][0], words[1][0], words[2][0]]).upper())`, "words[0][0] is the first letter of the first word. You will do this with a loop once lists are familiar, and with a comprehension later.", { filename: "e6.py" }),
  ],
  takeaways: ["A method is called with a dot. Strings are immutable, so methods return new strings.", "upper, lower, title and strip change case and trim. Chain them left to right.", "in, find, count, startswith and endswith search. find returns -1 for no match.", "replace changes text, split cuts it into a list, and separator.join(list) joins it back.", "isdigit, isalpha and friends check what the text contains."],
  next: { id: "m05-formatting", connection: "You can transform text. Next you learn to build text from values, with f-strings and format specifiers." },
  references: [{ title: "String methods", author: "Python Software Foundation", url: "https://docs.python.org/3/library/stdtypes.html#string-methods", note: "The full list of string methods." }],
});
