import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m10-interview", module: 10,
  title: "Module 10 interview questions: Beginner Python Projects",
  about: "beginner Python and small programs",
  basic: [
    a("Reverse a string.", "basic", ["Slice it with a step of -1. In an interview, mention that strings are immutable, so you are making a new one."], code("print(\"python\"[::-1])", "nohtyp")),
    a("Check whether a word is a palindrome.", "basic", ["Compare the word with its reverse. Normalise first if case or spaces should not matter."], code("def is_palindrome(word):\n    word = word.lower()\n    return word == word[::-1]\n\nprint(is_palindrome(\"Level\"), is_palindrome(\"Python\"))", "True False")),
    a("Write FizzBuzz for 1 to 15.", "basic", ["Loop over the numbers. Test for multiples of both 3 and 5 first, since the narrowest condition has to come first, then 3, then 5, and print the number otherwise."], code("for n in range(1, 16):\n    if n % 15 == 0:\n        print(\"FizzBuzz\")\n    elif n % 3 == 0:\n        print(\"Fizz\")\n    elif n % 5 == 0:\n        print(\"Buzz\")\n    else:\n        print(n)", "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz")),
    a("Count how many times each word appears in a sentence.", "basic", ["Split into words, and count with a dictionary and get. A Counter from the collections module does the same, and Module 13 covers it."], code("counts = {}\nfor word in \"the cat and the hat\".split():\n    counts[word] = counts.get(word, 0) + 1\nprint(counts)", "{'the': 2, 'cat': 1, 'and': 1, 'hat': 1}")),
    a("Find the largest number in a list without using max.", "basic", ["Keep the biggest seen so far, starting from the first item, and update it in a loop."], code("nums = [4, 9, 2, 7]\nbiggest = nums[0]\nfor n in nums:\n    if n > biggest:\n        biggest = n\nprint(biggest)", "9")),
  ],
  intermediate: [
    a("Remove duplicates from a list and keep the order.", "intermediate", ["A set removes duplicates but loses the order. A dictionary keeps the order of first appearance: list(dict.fromkeys(items))."], code("print(list(dict.fromkeys([3, 1, 3, 2, 1])))", "[3, 1, 2]")),
    a("Find the first repeated item in a list.", "intermediate", ["Keep a set of what you have seen. For each item, if it is already in the set, return it, and otherwise add it. Membership in a set is fast, so the whole job is one pass."], code("seen = set()\nfor n in [3, 7, 1, 7, 3]:\n    if n in seen:\n        print(n)\n        break\n    seen.add(n)", "7")),
    a("How would you handle bad input in a program that asks for a number?", "intermediate", ["Wrap the conversion in try and except ValueError inside a loop, and ask again until it works, telling the person what was wrong. Catch only the exception you expect."]),
    a("How do you make a program that uses random numbers testable?", "intermediate", ["Let the test supply the random value, for example through an argument, or fix the seed with random.seed. In the guessing game, the secret comes from the command line when it is given."]),
    a("How do you keep a program’s data between runs?", "intermediate", ["Save it to a file, usually JSON or CSV, load it at the start and handle the first run, when the file does not exist, and save after every change so that a crash loses nothing."]),
    a("Why is a dictionary of functions often better than a long if-elif chain?", "intermediate", ["Adding a case is adding one entry, the lookup tells you at once when the key is unknown, and the table can be read and tested as data."]),
  ],
  advanced: [
    a("How would you structure a program of a few hundred lines?", "advanced", ["Split it into small functions that each do one job and take their data as parameters, group related ones in modules, keep input and output at the edges and the logic in the middle, and guard the script part with if __name__ == \"__main__\" so that the rest can be imported and tested."]),
    a("What can go wrong when a program moves or deletes files, and how do you protect against it?", "advanced", ["It can overwrite or lose data, or act on the wrong folder. Show a plan before acting, ask for confirmation, never overwrite, skip and report conflicts, test on a folder of copies and keep planning separate from doing."]),
    a("How do you decide what data structure to use for a program?", "advanced", ["Look at how the data is accessed. A dictionary suits lookups by name or id, a list suits ordered items that grow, a set suits uniqueness and fast membership, and a tuple suits fixed groups. Write down the operations first, since each one is a way of reading or changing the data."]),
    a("Why avoid eval for a calculator?", "advanced", ["eval runs whatever text it is given as Python, so a calculator built on it will run any code the user types. Parsing the input yourself is safe and teaches you more."]),
    a("How would you go about debugging a program that gives the wrong answer?", "advanced", ["Reproduce it with the smallest input that fails. Read the traceback or the output, and form a guess. Check it by printing values, or by stepping through with the debugger (Module 20), and fix one thing at a time. Then add a test, so that it cannot come back."]),
  ],
  takeaways: ["Know the classic small problems: reverse, palindrome, FizzBuzz, counting, maximum, duplicates.", "Plan data, steps and failures before writing code.", "Keep data, logic and input and output apart, and put the logic in functions.", "Protect real files with plans, confirmations and no overwriting.", "Make programs testable, and explain your choices."],
  references: [{ title: "The Python tutorial", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/", note: "The whole Beginner level, from the official source." }],
});
