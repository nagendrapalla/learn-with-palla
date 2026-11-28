// Python course, Module 1 overview: what the module covers, in what order, and how to work through it.
import { makePythonPage } from "./_kit.js";

export default makePythonPage({
  id: "m01-overview",
  number: 0,
  module: 1,
  kind: "overview",
  eyebrow: "Module 1 · Overview",
  title: "Module 1: Introduction to Python",
  subtitle: "What you will learn, in what order, and how to practise",
  introduction:
    "Module 1 answers the first questions about Python: what it is, where it came from, how it runs your code, and how to write it the way other people do. By the end you will have written and run complete programs of your own.",
  minutes: 5,
  objectives: [
    "Explain what Python is, where it came from and where it is used",
    "Tell the language from the programs that run it, and check which one you have",
    "Run Python at the prompt and as a script, and pass it arguments",
    "Describe what happens between your file and the output",
    "Follow Python’s syntax rules and the PEP 8 style, and write a small complete program",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Where this module fits",
      blocks: [
        { type: "p", lead: true, text: "This is the first module of the Beginner level, and it assumes nothing. If you have not yet installed Python and run your first file, start with the setup page and come back." },
        { type: "pages", ids: ["setup"], notes: ["Install Python and run your first file. About 15 minutes."] },
      ],
    },
    {
      id: "lessons",
      short: "The lessons",
      title: "What is in the module",
      minutes: 2,
      blocks: [
        { type: "p", text: "Work through the pages in this order. Each lesson takes about ten minutes to read and about as long again to practise, and ends with six exercises." },
        { type: "pages", ids: [
          "m01-what-is-python", "m01-implementations-and-tools", "m01-interpreter-modes", "m01-how-python-runs", "m01-syntax-basics", "m01-style-and-first-program", "m01-review", "m01-interview",
        ], notes: [
          "Python, its history, its features and where it is used.",
          "The language versus the programs that run it, versions, editors and IDEs.",
          "The interpreter, interactive mode, script mode and running programs.",
          "Compiling to bytecode, the virtual machine and the execution process.",
          "Syntax, indentation, comments, docstrings, keywords and identifiers.",
          "PEP 8 and your first complete program.",
          "A recap, a mini project, a real-world case and a 15-question quiz.",
          "The questions asked about these ideas, with answers.",
        ] },
      ],
    },
    {
      id: "how",
      short: "How to work",
      title: "How to work through it",
      minutes: 2,
      blocks: [
        { type: "list", style: "numbered", items: [
          { title: "Read a little, then run it", text: "Each lesson has short examples. Copy them into a file or the prompt, run them, and change something." },
          { title: "Predict before you press Enter", text: "The prediction exercises are the quickest way to find out whether you understood. Decide first, then run." },
          { title: "Use hints, then solutions", text: "Open a hint when you are stuck, one at a time. Look at a solution only after a real attempt." },
          { title: "Tick what you solved", text: "“I solved it” is saved in your browser, so you can see what is left when you come back." },
          { title: "Finish with the review", text: "The review page has a mini project and a quiz. The interview page is for practising your answers out loud." },
        ] },
        { type: "aside", title: "What you will not find here yet", text: "Variables, types and operators are Module 2 and Module 3. Functions are Module 6. Where a Module 1 example borrows an idea from later, such as a function in the name card exercise, the lesson says so and tells you what to focus on." },
      ],
    },
  ],
  takeaways: [
    "Module 1 has six lessons, a review with a mini project and quiz, and an interview-questions page.",
    "Each lesson is short, with runnable examples and six exercises with hints and solutions.",
    "You need Python installed and a place to save files. The setup page covers both.",
  ],
  next: { id: "m01-what-is-python", connection: "Start with the story and the big picture: what Python is and why so many people use it." },
});
