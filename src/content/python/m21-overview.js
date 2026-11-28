import { overview } from "./_kit.js";

export default overview({
  id: "m21-overview", module: 21,
  title: "Module 21: Intermediate Python Projects",
  subtitle: "Eight larger programs that combine everything in Level 2",
  intro: "This is where Level 2 comes together. You will build eight programs that are bigger than anything so far: a client for a web API, an inventory, a library, a bank, a log analyser, a multi-file application, a command-line tool and a file synchronizer. Each one uses classes, exceptions, the standard library and the habits of testing, and each is built from a design and not from a first idea.",
  objectives: ["Design a program from its rules and its pieces before writing it", "Combine classes, decorators, generators, type hints and the standard library", "Organise code in several modules and a package", "Build a command-line interface that behaves as users expect", "Make programs that change things safe, with plans, dry runs and rollbacks", "Test programs with fixed inputs, temporary folders and local servers"],
  fits: "Level 2 gave you the features of professional Python. This module has no new features. Its job is to give you practice in using them together, which is a different skill from knowing each one, and to show what a finished, tested program looks like.",
  before: ["m20-review"], beforeNotes: ["Finish Module 20 first. The projects use classes, decorators, generators, type hints, logging and testing together."],
  ids: ["m21-api-client", "m21-inventory", "m21-library", "m21-banking", "m21-log-analyzer", "m21-multi-file", "m21-task-cli", "m21-file-sync", "m21-interview"],
  notes: ["A client for a JSON API, with named errors, a retry decorator and a local server.", "Records and rules in classes, with JSON storage.", "Books, members and loans, with an exception for each rule.", "Exact money, an abstract base class, and transfers that roll back.", "A generator pipeline, with regular expressions, Counter and argparse.", "A package of modules, with a short main script.", "Subcommands, an Enum, exit codes and a scripted session.", "Plan, then act: a dry run, a hash and an optional delete.", "The questions asked at the end of Level 2, with answers."],
  aside: ["How to use these projects", "Read the plan, close the page, and try to build the program yourself first. Only open the sample solution when you are stuck, or when yours works and you want to compare. The sample output on each page is what the sample solution printed when it was run, so you can compare your own."],
  takeaways: ["Module 21 has eight projects and an interview-questions page.", "Each project has a plan, a sample solution that was run and checked, and ideas for extending it."],
  next: { id: "m21-api-client", connection: "Start with a program that talks to another program over the network." },
});
