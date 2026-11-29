// Module 2, Lesson 7: A variable is a name for a value.
import { lesson, p, h3, ul, ol, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m02-variables", n: 7, module: 2,
  title: "A variable is a name for a value",
  subtitle: "Variables, assignment, dynamic typing, naming and constants",
  intro: "Almost every program remembers things: a name, a total, a score. A variable is how Python remembers a value so that you can use it later. This lesson shows how to create one, change it, name it well and mark a value as a constant.",
  objectives: ["Create a variable with assignment and read it back", "Explain that a name is a label, and that the same name can later label a different value", "Name variables clearly, following Python’s rules and conventions", "Assign several names at once, and swap two values", "Use a constant by convention, and say why Python cannot enforce one"],
  minutes: 15, practiceMinutes: 12,
  parts: [
    part("idea", "The idea in one minute", 2,
      p("A variable is a name that points at a value. You create it by assigning with a single equals sign, name on the left and value on the right. Python knows the kind of value from the value itself, so the same name can later point at something else."),
      code(`price = 20
quantity = 3
total = price * quantity
print(total)

price = "free"
print(price)`, `60
free`, { filename: "assign.py", note: "The right side is worked out first, then the name on the left is attached to the result." }),
      p("A name must exist before a line reads it, or Python stops with a NameError. To swap two values, assign both at once: a, b = b, a."),
    ),
    part("style", "Names and constants", 1,
      p("Write names in lowercase_with_underscores that say what the value is: customer_name, not x. Write a value that should never change in capitals, such as TAX_RATE. Python will not stop you changing it. The capitals are a message to the next reader."),
    ),
  ],
  practiceIntro: "This is the part that teaches. Open the practice with the button below and work through the five questions, one tab each. Run every answer on your own computer before you open the solution.",
  exercises: [
    ex("predict-swap", "predict", "Follow the values", "Work out what this prints before you run it. Write down x and y after each line.",
      `x, y = 1, 2
x, y = y, x
x = x + y
print(x, y)`, "3 1", ["After the swap x is 2 and y is 1.", "Then x becomes x + y."],
      `x, y = 1, 2
x, y = y, x
x = x + y
print(x, y)`, "The swap gives x = 2 and y = 1. Then x = 2 + 1 = 3, and y is still 1.", { filename: "e1.py" }),
    ex("fix-name", "fix", "Two bugs, one program", "This program should print the bill with tax, 33.0. It fails, and when the first problem is fixed it prints the wrong number. Find both problems and fix them.",
      `price = 10
print(total)
qty = 3
Total = price * qty
TAX_RATE = 0.1
total = Total + Total * TAX_RATE`, "33.0", ["Python runs lines in order, so a name has to exist before it is read.", "Names are case-sensitive: Total and total are different names. Pick one spelling.", "Move the print to the end."],
      `price = 10
qty = 3
TAX_RATE = 0.1
total = price * qty
total = total + total * TAX_RATE
print(total)`, "The print ran before total existed, and Total and total were two different names. One spelling, and print last.", { filename: "e2.py", verify: false, reason: "Starting code fails on purpose.", output: "33.0" }),
    ex("complete-receipt", "complete", "Finish the receipt", "Replace each underscore line so the program prints a three-line receipt: the subtotal, the tax and the total. Use the names already given.",
      `unit_price = 12
count = 5
TAX_RATE = 0.2

subtotal = ___
tax = ___
total = ___

print("Subtotal:", subtotal)
print("Tax:", tax)
print("Total:", total)`, `Subtotal: 60
Tax: 12.0
Total: 72.0`, ["subtotal is the price times the count.", "tax is the subtotal times TAX_RATE.", "total is the subtotal plus the tax."],
      `unit_price = 12
count = 5
TAX_RATE = 0.2

subtotal = unit_price * count
tax = subtotal * TAX_RATE
total = subtotal + tax

print("Subtotal:", subtotal)
print("Tax:", tax)
print("Total:", total)`, "Each line builds on the one before it. The decimal rate makes tax and total decimals, so 12.0 and 72.0 are printed.", { filename: "e3.py" }),
    ex("build-trip", "build", "Build a trip cost", "Write a program from scratch. Create these variables: distance_km = 240, fuel_per_100km = 7.5, fuel_price = 1.6 and passengers = 4. Work out the litres used (distance_km / 100 * fuel_per_100km), the total fuel cost, and the cost per passenger. Print the three results on three lines, each with a label.",
      `# distance_km, fuel_per_100km, fuel_price, passengers
# litres, total cost, cost per passenger
`, `Litres: 18.0
Total: 28.8
Each: 7.2`, ["Litres = distance_km / 100 * fuel_per_100km.", "Total = litres * fuel_price.", "Each = total / passengers.", "print(\"Litres:\", litres) prints a label and then the value."],
      `distance_km = 240
fuel_per_100km = 7.5
fuel_price = 1.6
passengers = 4

litres = distance_km / 100 * fuel_per_100km
total = litres * fuel_price
each = total / passengers

print("Litres:", litres)
print("Total:", total)
print("Each:", each)`, "Three variables hold the facts and three more hold what you worked out. Every name says what it holds, so the program reads like the sentence it solves.", { filename: "e4.py" }),
    ex("challenge-rename", "challenge", "Make it readable", "The program below works but nobody can read it. Rewrite it with clear names, put the rate in a constant, and keep the output exactly the same: 49.5. Then change only the constant to 0.2 and check that the answer changes to 54.0.",
      `a = 45
b = a * 0.1
c = a + b
print(c)`, "49.5", ["What is 45? What is 0.1? Name them for what they mean.", "Capitals for a value that should not change.", "Compute the tax first, then the total."],
      `price = 45
TAX_RATE = 0.1

tax = price * TAX_RATE
total = price + tax
print(total)`, "Same arithmetic, but now each line says what it does. A reader can see at once that 0.1 is a tax rate, and changing it is a one-line edit.", { filename: "e5.py" }),
  ],
  takeaways: ["A variable is a name that points at a value, created by assignment with =.", "A name can later point at a value of a different kind, which is dynamic typing.", "Name things clearly, in lowercase_with_underscores.", "Several names can be assigned in one line, and two values can be swapped without a spare name.", "Constants are written in CAPITALS by convention. Python does not enforce them."],
  next: { id: "m02-numbers", connection: "You can name a value. Next you meet the first kinds of value: whole numbers, decimals and complex numbers." },
  references: [{ title: "The Python tutorial: an informal introduction", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/introduction.html", note: "Numbers, text and variables." }, { title: "PEP 8: Naming Conventions", author: "Guido van Rossum, Barry Warsaw and Alyssa Coghlan", url: "https://peps.python.org/pep-0008/#naming-conventions", note: "How to name variables and constants." }],
});
