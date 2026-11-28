// Module 10, Project 2: Number guessing game.
import { project, p, h3, ul, ol, t, note, code, table } from "./_kit.js";

export default project({
  id: "m10-guessing-game", n: 51, base: 49, module: 10,
  title: "Project 2: a number guessing game",
  subtitle: "Number guessing game",
  intro: "The computer thinks of a number between 1 and 100, and the player has a limited number of tries to find it, with a hint of higher or lower after every wrong guess. Games like this are a classic first project because they use randomness, loops, conditions and input, and because you can improve them forever.",
  uses: "Modules 4, 6 and 7: loops, functions and exceptions",
  minutes: 25,
  objectives: ["Use the random module", "Build a loop with a limit, and end it early with break", "Give feedback with if, elif and else", "Make a program testable by letting a test choose the secret", "Handle a guess that is not a number"],
  plan: [
    p("A game has a state, the things that change as it goes, and rules that change them. Write them down first."),
    h3("State"),
    ul("The secret number.", "How many tries have been used, and how many are allowed."),
    h3("One turn"),
    ol("Ask for a guess, and read it.", "If it is not a whole number, say so, and do not use up a try.", "Compare it with the secret: too low, too high or correct.", "Stop when the guess is right, or the tries have run out."),
    note("Testing a program that uses chance", "A game with a random secret is hard to check, since you never know what it picked. The trick is to let the secret come from outside when you want to: here, from an optional command-line argument. Run it as python guess.py 42 and the secret is 42, every time. Without the argument, it chooses at random."),
  ],
  project: {
    title: "Guessing game",
    goal: "A game in which the player has up to 7 tries to guess a secret number from 1 to 100, told higher or lower after each wrong guess. The secret is random, unless a number is given on the command line.",
    requirements: ["Starts with a docstring, and each function has one", "Takes the secret from sys.argv[1] when it is given, and from random.randint(1, 100) otherwise", "Gives at most 7 tries, and tells the player how many are left", "Prints Too low or Too high after a wrong guess", "Ignores, and does not count, an input that is not a whole number, and prints Please type a whole number", "Prints You got it in N tries on success, or Out of tries, the number was N when the tries run out"],
    steps: ["Write get_secret() using sys.argv or random.", "Write the loop for the turns, with a counter of tries.", "Add the comparison and the messages.", "Add the check for input that is not a number.", "Run it with a known secret, such as python guess.py 42, and play it through."],
    starter: { filename: "guess.py", code: `"""..."""\n\nimport random\nimport sys\n\nMAX_TRIES = 7\n` },
    stretch: ["Let the player choose the range, for example 1 to 1000, and adjust the number of tries to match.", "Ask Play again? at the end, and keep a count of the games won.", "Make the computer play instead: write a loop that guesses by halving the range, and count how few tries it needs."],
    solution: { filename: "guess.py", args: ["42"], stdin: "50\nabc\n25\n42\n", output: "I am thinking of a number from 1 to 100.\nGuess (7 left):\nToo high\nGuess (6 left):\nPlease type a whole number\nGuess (6 left):\nToo low\nGuess (5 left):\nYou got it in 3 tries", code: `"""A number guessing game with a limited number of tries."""

import random
import sys

MAX_TRIES = 7


def get_secret():
    """Use the number given on the command line, or choose one at random."""
    if len(sys.argv) > 1:
        return int(sys.argv[1])
    return random.randint(1, 100)


def play(secret):
    """Run one game, and return True if the player wins."""
    print("I am thinking of a number from 1 to 100.")
    tries = 0
    while tries < MAX_TRIES:
        print(f"Guess ({MAX_TRIES - tries} left):")
        try:
            guess = int(input())
        except ValueError:
            print("Please type a whole number")
            continue
        tries += 1
        if guess < secret:
            print("Too low")
        elif guess > secret:
            print("Too high")
        else:
            print(f"You got it in {tries} tries")
            return True
    print(f"Out of tries, the number was {secret}")
    return False


if __name__ == "__main__":
    play(get_secret())` },
    solutionNote: "continue skips the rest of the turn, so a bad input does not count as a try. play returns True or False, which a longer program could use to keep score. Running it as python guess.py 42 fixes the secret, which is how the sample run above was checked. There are many correct answers.",
  },
  extend: ["Write a function that decides the hint, hint(guess, secret), so that it can be tested alone.", "Save the best score to a file, and show it at the start of the next game.", "Use binary search to make the computer solve the game, and prove that seven tries are always enough for 1 to 100."],
  takeaways: ["List the state and the steps of one turn before you code.", "A loop with a counter gives a limit, and continue skips a turn without counting it.", "Let a test pick the secret: take it from outside when given, and from random otherwise.", "Return a result from play, so that the caller can decide what to do next."],
  next: { id: "m10-student-manager", connection: "Games keep a little state. Next you manage a collection of records, in a program with a menu." },
  references: [{ title: "random: generate pseudo-random numbers", author: "Python Software Foundation", url: "https://docs.python.org/3/library/random.html", note: "randint and the other functions." }],
});
