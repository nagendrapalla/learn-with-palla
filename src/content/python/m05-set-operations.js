// Module 5, Lesson 29: Combining sets: union, intersection and difference.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m05-set-operations", n: 29, module: 5,
  title: "Combining sets: union, intersection and difference",
  subtitle: "Union, intersection, difference, symmetric difference and frozen sets",
  intro: "The reason sets exist is to ask questions about groups: who is in either list, who is in both, who is in one but not the other. Each question has an operator, and each reads as it does in school mathematics.",
  objectives: ["Combine sets with union, intersection, difference and symmetric difference", "Use both the operators and the methods", "Test subsets, supersets and disjoint sets", "Update a set in place with |=, &= and -=", "Use a frozenset when a set must be unchangeable"],
  parts: [
    part("ops", "The four operations", 4,
      table(["Question", "Operator", "Result for a = {1, 2, 3}, b = {3, 4}"],
        ["Union", "In either", "a | b", "{1, 2, 3, 4}"], ["Intersection", "In both", "a & b", "{3}"], ["Difference", "In a but not in b", "a - b", "{1, 2}"], ["Symmetric difference", "In one but not both", "a ^ b", "{1, 2, 4}"]),
      code(`a = {1, 2, 3}
b = {3, 4}
print(sorted(a | b))
print(sorted(a & b))
print(sorted(a - b))
print(sorted(a ^ b))`, `[1, 2, 3, 4]
[3]
[1, 2]
[1, 2, 4]`, { filename: "ops.py", note: "These are the same symbols as the bitwise operators of Lesson 14, applied to sets. sorted gives a predictable order for display." }),
      p("Each operation has a method too: a.union(b), a.intersection(b), a.difference(b) and a.symmetric_difference(b). The methods accept any iterable, such as a list, while the operators need two sets."),
      code(`print(sorted({1, 2}.union([2, 9])))`, "[1, 2, 9]", { filename: "methods.py" }),
    ),
    part("real", "A real question", 3,
      p("Suppose you have the students who signed up for two courses, and want to know who takes both, who takes only the first, and everybody."),
      code(`python = {"Asha", "Ravi", "Mei", "Joe"}
java = {"Mei", "Joe", "Zara"}

print("Both:", sorted(python & java))
print("Only Python:", sorted(python - java))
print("Everyone:", sorted(python | java))
print("One course only:", sorted(python ^ java))`, `Both: ['Joe', 'Mei']
Only Python: ['Asha', 'Ravi']
Everyone: ['Asha', 'Joe', 'Mei', 'Ravi', 'Zara']
One course only: ['Asha', 'Ravi', 'Zara']`, { filename: "courses.py" }),
    ),
    part("compare", "Comparing, and updating in place", 3,
      p("Sets can be compared too. <= asks whether one is a subset of another, >= whether it is a superset, and isdisjoint whether they share nothing."),
      code(`small = {1, 2}
big = {1, 2, 3}
print(small <= big, big >= small)
print(small < big, small < small)
print(small.isdisjoint({7, 8}))`, `True True
True False
True`, { filename: "compare.py", note: "< means a proper subset, so a set is not a proper subset of itself." }),
      p("The update forms change a set in place: |= adds the items of another, &= keeps only the common ones, and -= removes the ones in another."),
      code(`s = {1, 2, 3}
s |= {4}
s -= {1}
s &= {2, 3, 4, 5}
print(sorted(s))`, "[2, 3, 4]", { filename: "inplace.py" }),
    ),
    part("frozen", "Frozen sets", 2,
      p("A set can change, so it cannot be an item of another set or a dictionary key. A frozenset is the unchangeable version: it has all the reading operations and none of the changing ones, and it is hashable."),
      code(`group = frozenset({"a", "b"})
groups = {group: "first group"}
print(groups[frozenset({"b", "a"})])
print(group | {"c"} == frozenset({"a", "b", "c"}))`, `first group
True`, { filename: "frozen.py", note: "The order of the items does not matter for equality. Operations on a frozenset give a new frozenset." }),
    ),
  ],
  mistakes: [
    t("Using + to combine sets", "Sets do not support +. Use |."),
    t("Confusing - with ^", "a - b keeps what is only in a. a ^ b keeps what is in exactly one of them."),
    t("Expecting a printed order", "Wrap in sorted() when you display a set."),
    t("Using a set as a dictionary key", "A set is mutable. Use frozenset."),
  ],
  exercises: [
    ex("predict-ops", "predict", "Who is left?", "What does this print?",
      `a = {1, 2, 3, 4}
b = {3, 4, 5}
print(sorted(a & b), sorted(a - b), sorted(b - a), sorted(a ^ b))`, "[3, 4] [1, 2] [5] [1, 2, 5]", ["Work out each operation separately."],
      `a = {1, 2, 3, 4}
b = {3, 4, 5}
print(sorted(a & b), sorted(a - b), sorted(b - a), sorted(a ^ b))`, "The sets share 3 and 4. a has 1 and 2 on its own, b has 5 on its own, and together those three are the symmetric difference.", { filename: "e1.py" }),
    ex("predict-subset", "predict", "Subset questions", "What does this print?",
      `a = {1, 2}
b = {1, 2, 3}
print(a <= b, a == b, b < a, a.isdisjoint({3}))`, "True False False True", ["isdisjoint is True when there is nothing in common."],
      `a = {1, 2}
b = {1, 2, 3}
print(a <= b, a == b, b < a, a.isdisjoint({3}))`, "a is a subset of b, the two are not equal, b is not a subset of a, and a and {3} share nothing.", { filename: "e2.py" }),
    ex("fix-plus", "fix", "No plus for sets", "This stops with a TypeError. Fix it so that it prints [1, 2, 3, 4].",
      `a = {1, 2}
b = {3, 4}
print(sorted(a + b))`, "[1, 2, 3, 4]", ["Which operator gives the union?"],
      `a = {1, 2}
b = {3, 4}
print(sorted(a | b))`, "| is the union operator for sets.", { filename: "e3.py", verify: false, reason: "Starting code fails on purpose." }),
    ex("complete-common", "complete", "What they share", "Replace the underscore so the program prints the courses that both people have taken.",
      `ann = {"python", "sql", "git"}
bob = {"sql", "git", "css"}
print(sorted(ann ___ bob))`, "['git', 'sql']", ["Intersection uses the same symbol as bitwise AND."],
      `ann = {"python", "sql", "git"}
bob = {"sql", "git", "css"}
print(sorted(ann & bob))`, "& keeps what is in both sets.", { filename: "e4.py" }),
    ex("build-missing", "build", "What is missing?", "A form needs the fields name, email and phone. A user filled in name and phone. Print the sorted list of the fields that are still missing, using a set difference. It should print ['email'].",
      `required = {"name", "email", "phone"}
filled = {"name", "phone"}
# difference`, "['email']", ["Take what is required and remove what is filled."],
      `required = {"name", "email", "phone"}
filled = {"name", "phone"}
print(sorted(required - filled))`, "required - filled leaves the required fields that are not in filled.", { filename: "e5.py" }),
    ex("challenge-anagram", "challenge", "Same letters?", "Print True if the two words use exactly the same set of letters, and False otherwise, with one comparison of sets. Use \"listen\" and \"silent\". (Be careful: this ignores how many times a letter appears.)",
      `a = "listen"
b = "silent"
# compare the sets of letters`, "True", ["set(a) gives the set of letters of a.", "Two sets are equal when they have the same items."],
      `a = "listen"
b = "silent"
print(set(a) == set(b))`, "Both words use the letters e, i, l, n, s and t. Because sets ignore repeats, \"aab\" and \"abb\" would also compare equal, so for a real anagram check you would compare sorted letters instead.", { filename: "e6.py" }),
  ],
  takeaways: ["| union, & intersection, - difference and ^ symmetric difference answer questions about groups.", "Each has a method that accepts any iterable.", "<=, >= and isdisjoint compare sets, and |=, &= and -= update them in place.", "A frozenset is immutable and hashable, so it can be a dictionary key or a set member.", "Wrap a set in sorted() to display it in order."],
  next: { id: "m05-dict-basics", connection: "Sets answer questions about membership. Next you meet the collection that connects a key to a value." },
  references: [{ title: "Built-in types: set types", author: "Python Software Foundation", url: "https://docs.python.org/3/library/stdtypes.html#set-types-set-frozenset", note: "Every set operation and method." }],
});
