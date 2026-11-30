// Module 10, Project 14: Sample and schedule.
import { project, p, h3, ul, note, table } from "./_kit.js";

export default project({
  id: "m10-sample-and-schedule", n: 187, base: 173, module: 10,
  title: "Project 14: draw a reproducible survey sample and plan the follow-up calls",
  subtitle: "Sample and schedule",
  intro: "Forty customers could be called, and there is time for five. Draw a fair random sample that anyone can reproduce, then plan a call date for each one, one working day apart, skipping weekends. The standard library does all of it: random, datetime and pathlib.",
  uses: "The standard library modules for dates, random numbers and paths",
  minutes: 35,
  objectives: ["Draw a random sample with a seeded random.Random, so that the result can be repeated", "Do date arithmetic with date and timedelta", "Skip weekends with weekday()", "Format dates with strftime codes", "Write a result to a file with pathlib"],
  plan: [
    h3("Why a seed"),
    p("A random sample is only useful in analysis if someone else can draw the same one. A fixed seed makes the sequence of random choices repeatable: the same seed gives the same sample."),
    h3("The dates"),
    table(["Tool"], ["date(2025, 3, 7)", "A calendar date, without a time."], ["timedelta(days=1)", "A length of time you can add to a date."], ["day.weekday()", "0 for Monday up to 6 for Sunday, so 5 and 6 are the weekend."], ["f\"{day:%a %d %b %Y}\"", "Formats a date, for example Fri 07 Mar 2025."]),
    note("Use your own generator", "random.Random(2025) is a generator of its own. Calling it keeps your sample from changing because some other code also used the random module."),
  ],
  project: {
    title: "Sample and schedule",
    goal: "A script that draws five customers from forty with a fixed seed, plans a working-day call date for each, prints the plan and writes it to followups.txt.",
    requirements: ["Starts with a docstring, and each function has one", "Uses random.Random with a fixed seed, and sorts the sample", "Gives the first call on 7 March 2025, and each later call on the next working day", "Never plans a call on a Saturday or a Sunday", "Prints each customer with a date such as Fri 07 Mar 2025", "Writes customer,date lines to followups.txt and prints how many it wrote"],
    steps: ["Create the forty customer ids and draw the sample with rng.sample.", "Write next_working_day and test it on a Saturday.", "Write plan(), moving one day after each call.", "Format and print the schedule.", "Write the file with pathlib, and run the script twice to see the same output."],
    starter: { filename: "sample_and_schedule.py", code: "\"\"\"Draw a reproducible sample of customers and plan their follow-up dates.\"\"\"\n\nimport random\nfrom datetime import date, timedelta\nfrom pathlib import Path\n\nSEED = 2025\nSAMPLE_SIZE = 5\nSTART = date(2025, 3, 7)  # a Friday\n\ncustomers = [f\"C{number:03d}\" for number in range(1, 41)]\n\n\n# Write your functions below, then call main().\n" },
    stretch: ["Add a second call a week after the first.", "Skip a list of public holidays.", "Use calendar to print the month with the call days marked."],
    solution: { filename: "sample_and_schedule.py", output: "Sample: C006, C012, C031, C034, C036\nC006: Fri 07 Mar 2025\nC012: Mon 10 Mar 2025\nC031: Tue 11 Mar 2025\nC034: Wed 12 Mar 2025\nC036: Thu 13 Mar 2025\nWrote followups.txt with 5 lines", code: "\"\"\"Draw a reproducible sample of customers and plan their follow-up dates.\"\"\"\n\nimport random\nfrom datetime import date, timedelta\nfrom pathlib import Path\n\nSEED = 2025\nSAMPLE_SIZE = 5\nSTART = date(2025, 3, 7)  # a Friday\n\ncustomers = [f\"C{number:03d}\" for number in range(1, 41)]\n\n\ndef next_working_day(day):\n    \"\"\"Return the day itself, or the next Monday if it falls on a weekend.\"\"\"\n    while day.weekday() >= 5:\n        day += timedelta(days=1)\n    return day\n\n\ndef plan(sample):\n    \"\"\"Give each sampled customer a call date, one working day apart.\"\"\"\n    day = START\n    schedule = []\n    for customer in sample:\n        day = next_working_day(day)\n        schedule.append((customer, day))\n        day += timedelta(days=1)\n    return schedule\n\n\ndef main():\n    rng = random.Random(SEED)\n    sample = sorted(rng.sample(customers, SAMPLE_SIZE))\n    print(\"Sample:\", \", \".join(sample))\n\n    schedule = plan(sample)\n    for customer, day in schedule:\n        print(f\"{customer}: {day:%a %d %b %Y}\")\n\n    out = Path(\"followups.txt\")\n    out.write_text(\"\\n\".join(f\"{c},{d.isoformat()}\" for c, d in schedule) + \"\\n\", encoding=\"utf-8\")\n    print(f\"Wrote {out} with {len(schedule)} lines\")\n\n\nmain()" },
    solutionNote: "The seeded generator makes the sample repeatable, the sample is sorted so that it reads well, and a small helper moves any weekend date to Monday. Dates are added with timedelta, never counted by hand. There are many correct answers.",
  },
  extend: ["Take the seed and the sample size from the command line.", "Draw a sample that keeps the same share of each customer type.", "Save the schedule as a CSV file, with a header."],
  takeaways: ["Seed your random generator so that others can reproduce a sample.", "Add to dates with timedelta, and check weekday() for weekends.", "Format dates with strftime codes, and store them as ISO text.", "pathlib makes reading and writing small files short and clear."],
  next: { id: "m10-trust-the-cleaner", connection: "Last in this module: make a data-cleaning function trustworthy with automated tests and clear log messages." },
  references: [{ title: "random: generate pseudo-random numbers", author: "Python Software Foundation", url: "https://docs.python.org/3/library/random.html", note: "Random, sample and seeding." }],
});
