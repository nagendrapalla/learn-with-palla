// Module 2, Lesson 11: Some objects change, some never do.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m02-mutability-and-identity", n: 11, module: 2,
  title: "Some objects change, some never do",
  subtitle: "Mutable and immutable objects, identity and id()",
  intro: "Every value in Python is an object, and objects come in two kinds: those that can be changed after they are made, and those that cannot. Knowing which is which explains a whole family of surprises, such as why changing one list can change another. This lesson shows the difference and the tools for seeing it.",
  objectives: ["Say what mutable and immutable mean, and give examples of each", "Explain why an immutable value is never changed, only replaced", "Show that two names can point at the same object", "Use id() and is to test identity, and == to test equal values", "Predict the effect of changing a shared mutable object"],
  parts: [
    part("two-kinds", "Two kinds of object", 2,
      p("An immutable object cannot be altered once it exists. Numbers, text, booleans, None and tuples (Module 5) are immutable. A mutable object can be changed in place. Lists, dictionaries and sets (Module 5) are mutable."),
      table(["Examples", "Changed in place?"], ["Immutable", "int, float, bool, str, None, tuple", "No"], ["Mutable", "list, dict, set", "Yes"]),
      p("With an immutable value, an operation that seems to change it actually makes a new object. Text shows this clearly: you cannot change a character, and a method such as upper gives you a new string."),
      code(`word = "python"
print(word.upper())
print(word)`, `PYTHON
python`, { filename: "immutable.py", note: "word is unchanged. upper() returned a new piece of text, which print showed and then forgot." }),
      repl(`>>> word = "python"
>>> word[0] = "P"
TypeError: 'str' object does not support item assignment`, { verify: false, reason: "Shows an error message." }),
    ),
    part("sharing", "Two names, one object", 3,
      p("Assignment never copies a value. It makes the name point at an object. So after b = a, there are two names for the same object. For an immutable object that is harmless, because nobody can change it. For a mutable one it matters a great deal."),
      code(`a = [1, 2]
b = a
b.append(3)
print(a)
print(b)`, `[1, 2, 3]
[1, 2, 3]`, { filename: "shared.py", note: "append changes the list in place. a and b are two names for that one list, so both show the change. Lists are covered in Module 5." }),
      p("If you want a separate copy that you can change without affecting the original, make one explicitly. For a list, the copy method does it."),
      code(`a = [1, 2]
b = a.copy()
b.append(3)
print(a)
print(b)`, `[1, 2]
[1, 2, 3]`, { filename: "copied.py" }),
      p("An immutable value gives no such surprise. Reassigning a name moves only that name, and the other name still points at the old object."),
      code(`x = 5
y = x
y = y + 1
print(x, y)`, "5 6", { filename: "rebinding.py" }),
      analogy("Two names for one list are like two people holding a link to the same shared document: when one edits it, the other sees the change. The analogy breaks because for an immutable value such as a number, there is no way to edit it, so sharing is always safe."),
    ),
    part("identity", "Identity and id()", 3,
      p("Every object has an identity, a number that is unique for as long as the object exists. id() shows it, and the operator is asks whether two names refer to the very same object. That is a different question from ==, which asks whether two values are equal."),
      code(`a = [1, 2]
b = [1, 2]
c = a

print(a == b)
print(a is b)
print(a is c)
print(id(a) == id(c))`, `True
False
True
True`, { filename: "identity.py", note: "a and b hold equal lists but are two separate objects. a and c are one object." }),
      table(["Asks", "Use it for"], ["==", "Do the two values have the same content?", "Almost all comparisons"], ["is", "Are they the very same object?", "Checking for None, and sharing"]),
      p("Do not print id() values or rely on them: they differ from run to run and between systems. Use them to ask whether two names match, and to see that Python really is sharing."),
      under("Small numbers and short text are sometimes shared", p("CPython reuses some immutable objects, such as small integers, to save memory. That means a is b can be True for two separate assignments of the same small number, and False for large ones. This is an implementation detail: never use is to compare numbers or text. Use == for values, and is only for None. Module 23 looks at how this works.")),
    ),
  ],
  mistakes: [
    t("Copying a list with b = a", "That creates a second name, not a copy. Use a.copy() when you want one."),
    t("Using is to compare numbers or text", "It may work for small values and fail for others. Use ==."),
    t("Expecting a method on text to change the text", "Methods such as upper return a new string. Assign the result if you want to keep it."),
    t("Printing id() to compare two objects", "Compare with is. The numbers themselves mean nothing."),
  ],
  exercises: [
    ex("predict-share", "predict", "A shared list", "What does this print?",
      `a = [1]
b = a
a.append(2)
print(b)`, "[1, 2]", ["Does the second line copy the list, or give it another name?"],
      `a = [1]
b = a
a.append(2)
print(b)`, "b = a gives the same list a second name, so a change made through a shows through b as well.", { filename: "e1.py" }),
    ex("predict-numbers", "predict", "A number is not shared", "What does this print?",
      `a = 10
b = a
a = a + 5
print(a, b)`, "15 10", ["a + 5 makes a new number. It does not change 10."],
      `a = 10
b = a
a = a + 5
print(a, b)`, "Integers are immutable. a + 5 produces a new object, and a is moved to it, while b still points at 10.", { filename: "e2.py" }),
    ex("fix-copy", "fix", "Keep the original", "This program should print [1, 2] and then [1, 2, 3], but it prints [1, 2, 3] twice. Fix it by making a real copy.",
      `original = [1, 2]
extra = original
extra.append(3)
print(original)
print(extra)`, `[1, 2]
[1, 2, 3]`, ["extra = original is just another name.", "A list has a copy method."],
      `original = [1, 2]
extra = original.copy()
extra.append(3)
print(original)
print(extra)`, "copy() makes a new list with the same items. Changing it no longer affects the original.", { filename: "e3.py", verify: false, reason: "Starting code prints the wrong thing on purpose." }),
    ex("complete-is", "complete", "Same object or same value?", "Replace the underscores so the program prints True and then False.",
      `a = [1, 2]
b = [1, 2]
print(a ___ b)
print(a ___ b)`, `True
False`, ["Use == for equal content, and the other operator for the very same object."],
      `a = [1, 2]
b = [1, 2]
print(a == b)
print(a is b)`, "The lists have equal contents, so == is True. They are two separate objects, so is is False.", { filename: "e4.py" }),
    ex("build-tags", "build", "Two tag lists", "Create a list tags holding \"new\" and \"sale\". Make a separate copy called backup, then add \"clearance\" to tags only. Print backup and then tags.",
      `# make tags, copy it to backup, add to tags only`, `['new', 'sale']
['new', 'sale', 'clearance']`, ["Use copy() to make backup, then append to tags."],
      `tags = ["new", "sale"]
backup = tags.copy()
tags.append("clearance")
print(backup)
print(tags)`, "Because backup is a real copy, adding to tags leaves it alone.", { filename: "e5.py" }),
    ex("challenge-text", "challenge", "Does upper change the text?", "Print the text name after calling upper on it, then print the result of upper on its own line. Predict what each prints before you run it. Use name = \"ada\".",
      `name = "ada"
# call upper, then print name, then print the upper version`, `ada
ADA`, ["upper returns a new string and does not change the original.", "Print name first, and then name.upper()."],
      `name = "ada"
name.upper()
print(name)
print(name.upper())`, "The first call throws away its result, so name is unchanged. The second prints the new string, ADA.", { filename: "e6.py" }),
  ],
  takeaways: ["Immutable objects (numbers, text, booleans, None, tuples) never change. An operation on them makes a new object.", "Mutable objects (lists, dictionaries, sets) can be changed in place.", "Assignment gives an object another name, and does not copy it. Use copy() for an independent copy of a list.", "== compares values, is compares identity, and id() shows an object’s identity.", "Never rely on small numbers or short text being the same object."],
  next: { id: "m02-review", connection: "That is the last lesson of the module. Next you review it, take the quiz, see the ideas in a real project, and build a small program." },
  references: [{ title: "Data model: objects, values and types", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/datamodel.html#objects-values-and-types", note: "Identity, type and value, and mutability." }, { title: "Built-in functions: id", author: "Python Software Foundation", url: "https://docs.python.org/3/library/functions.html#id", note: "What id returns." }],
});
