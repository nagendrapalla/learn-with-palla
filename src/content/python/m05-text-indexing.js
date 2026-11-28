// Module 5, Lesson 21: Text is a sequence: indexing and slicing.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m05-text-indexing", n: 21, module: 5,
  title: "Text is a sequence: indexing and slicing",
  subtitle: "Strings: creation, indexing, slicing, immutability, concatenation and repetition",
  intro: "A string is a sequence of characters, and a sequence is something whose parts you can reach by position. That one idea unlocks indexing, slicing and looping, and the same tools work on lists and tuples later in this module.",
  objectives: ["Create strings, including multi-line ones, and measure them with len", "Pick out a character by its index, counting from either end", "Take a slice with start, stop and step", "Explain why a string cannot be changed in place", "Join and repeat strings"],
  parts: [
    part("create", "Creating and measuring", 2,
      p("Lesson 9 introduced strings: single, double or triple quotes, with escapes. A few more facts: the empty string is written \"\" and is falsy, len() gives the number of characters, and for and in treat a string as a sequence."),
      code(`word = "python"
print(len(word))
for ch in word:
    print(ch, end=" ")
print()
print("th" in word)`, `6
p y t h o n 
True`, { filename: "sequence.py" }),
    ),
    part("index", "Indexing", 3,
      p("Each character has a position, called its index, and counting starts at 0. Put the index in square brackets. Negative indexes count from the end, so -1 is the last character."),
      table(["p", "y", "t", "h", "o", "n"], ["Index", "0", "1", "2", "3", "4", "5"], ["Negative", "-6", "-5", "-4", "-3", "-2", "-1"]),
      code(`word = "python"
print(word[0])
print(word[3])
print(word[-1])
print(word[len(word) - 1])`, `p
h
n
n`, { filename: "index.py", note: "word[-1] is the shorthand for the last character, and it is the same as word[len(word) - 1]." }),
      p("An index that is out of range raises an IndexError. The valid positions run from 0 to len - 1, or from -len to -1."),
      repl(`>>> "python"[6]
IndexError: string index out of range`, { verify: false, reason: "Shows an error message." }),
    ),
    part("slice", "Slicing", 4,
      p("A slice takes a piece. The form is text[start:stop:step], where the stop is not included, as with range(). Any of the three can be left out. A slice never raises an error for going past the end: it just stops there."),
      code(`word = "python"
print(word[1:4])
print(word[:2])
print(word[2:])
print(word[::2])
print(word[::-1])`, `yth
py
thon
pto
nohtyp`, { filename: "slice.py", note: "word[1:4] is the characters at 1, 2 and 3. A step of -1 walks backwards, which is the quick way to reverse a string." }),
      table(["Gives", "Example", "Result"], ["text[:n]", "The first n characters", "\"python\"[:2]", "\"py\""], ["text[n:]", "Everything from index n", "\"python\"[2:]", "\"thon\""], ["text[-n:]", "The last n characters", "\"python\"[-3:]", "\"hon\""], ["text[::-1]", "Reversed", "\"abc\"[::-1]", "\"cba\""]),
      under("A slice is a new string", p("Slicing makes a new string and leaves the original alone. That is also why a slice can safely go past the end: it only asks for what exists. The same rules hold for lists and tuples, so the habit transfers.")),
    ),
    part("immutable", "Immutable, joined and repeated", 3,
      p("Lesson 11 said that strings are immutable. You cannot assign to a character, and every operation that appears to change a string makes a new one. To change a piece, build a new string from slices."),
      code(`word = "python"
new = "P" + word[1:]
print(new)
print(word)`, `Python
python`, { filename: "rebuild.py", note: "word is unchanged. new is a fresh string made by joining a letter and a slice." }),
      code(`print("ab" + "cd")
print("ab" * 3)
print("-" * 10)`, `abcd
ababab
----------`, { filename: "joinrepeat.py" }),
      p("Joining many strings with + in a loop is easy to write but slow for large amounts. Lesson 22 shows join, the better tool."),
    ),
  ],
  mistakes: [
    t("Counting from 1", "The first character is at index 0."),
    t("Expecting the stop of a slice to be included", "word[1:4] stops before index 4."),
    t("Assigning to a character", "word[0] = \"P\" is a TypeError. Build a new string."),
    t("Going past the end with an index", "word[10] is an IndexError, while the slice word[10:] is just the empty string."),
    t("Forgetting that len is one more than the last index", "The last valid index is len(word) - 1."),
  ],
  exercises: [
    ex("predict-index", "predict", "Pick the characters", "What does this print?",
      `s = "garden"
print(s[0], s[-1], s[2])`, "g n r", ["The index 2 is the third character."],
      `s = "garden"
print(s[0], s[-1], s[2])`, "g is first, n is last, and the character at index 2 is r.", { filename: "e1.py" }),
    ex("predict-slice", "predict", "Slice it", "What does this print?",
      `s = "abcdefgh"
print(s[2:5])
print(s[-3:])
print(s[::3])`, `cde
fgh
adg`, ["The stop of a slice is not included.", "A step of 3 takes every third character."],
      `s = "abcdefgh"
print(s[2:5])
print(s[-3:])
print(s[::3])`, "s[2:5] is the characters at 2, 3 and 4. s[-3:] is the last three. s[::3] takes indexes 0, 3 and 6.", { filename: "e2.py" }),
    ex("fix-index", "fix", "Past the end", "This should print the last character of the word, but it stops with an IndexError. Fix it without using a number.",
      `word = "level"
print(word[5])`, "l", ["The word has five characters, with indexes 0 to 4.", "A negative index counts from the end."],
      `word = "level"
print(word[-1])`, "word[-1] is always the last character, whatever the length.", { filename: "e3.py", verify: false, reason: "Starting code fails on purpose." }),
    ex("complete-slice", "complete", "A slice with a step", "Replace the underscores so the program prints the text reversed: nohtyp.",
      `print("python"[___])`, "nohtyp", ["Leave start and stop empty, and use a negative step."],
      `print("python"[::-1])`, "A step of -1 walks from the end to the start.", { filename: "e4.py" }),
    ex("build-initials", "build", "First and last letters", "Store the word \"architecture\" in a variable. Print its first letter, its last letter and its length, in that order, on one line separated by spaces. It should print a e 12.",
      `word = "architecture"
# first, last, length`, "a e 12", ["Use index 0 and index -1, and len.", "print takes several values."],
      `word = "architecture"
print(word[0], word[-1], len(word))`, "Negative indexing avoids having to work out the last position.", { filename: "e5.py" }),
    ex("challenge-palindrome", "challenge", "Is it a palindrome?", "A palindrome reads the same backwards. Print True if the text in the variable is a palindrome and False if it is not, using a slice. Try it with \"racecar\".",
      `text = "racecar"
# compare with its reverse`, "True", ["Compare the text with text[::-1]."],
      `text = "racecar"
print(text == text[::-1])`, "== compares the two strings, and the reversed copy is equal to the original only for a palindrome.", { filename: "e6.py" }),
  ],
  takeaways: ["A string is a sequence. len, for, in, indexing and slicing all work on it.", "Indexes start at 0, and negative ones count from the end.", "text[start:stop:step] never includes stop, and text[::-1] reverses.", "Strings are immutable: build a new one from slices instead of changing in place.", "+ joins and * repeats."],
  next: { id: "m05-text-methods", connection: "You can reach every character. Next you learn the methods that clean, search and transform text." },
  references: [{ title: "Python tutorial: strings", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/introduction.html#text", note: "Indexing and slicing text." }, { title: "Common sequence operations", author: "Python Software Foundation", url: "https://docs.python.org/3/library/stdtypes.html#common-sequence-operations", note: "What every sequence supports." }],
});
