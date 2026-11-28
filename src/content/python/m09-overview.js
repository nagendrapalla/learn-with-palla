import { overview } from "./_kit.js";

export default overview({
  id: "m09-overview", module: 9,
  title: "Module 9: File Handling",
  subtitle: "Reading, writing and organising files",
  intro: "Module 9 teaches a program to remember. By the end you can read and write text and binary files, work with paths and folders, and save and load data in CSV and JSON, handling the failures that files bring.",
  objectives: ["Open, read, write and append text files, and close them with with", "Build and inspect paths and folders with pathlib", "Read and write binary files, and move around in a file", "Work with CSV and JSON", "Handle missing, unreadable and damaged files"],
  fits: "Programs that forget everything when they end are limited. Files are the simplest way for a program to keep its data, and to read other people’s.",
  before: ["m08-review"], beforeNotes: ["Modules come first: this module uses pathlib, csv and json from the standard library."],
  ids: ["m09-text-files", "m09-paths-folders", "m09-binary-position", "m09-csv-json", "m09-review", "m09-interview"],
  notes: ["open, modes, read, write, append, with and encodings.", "Paths, pathlib, folders, glob and checking what exists.", "Bytes, binary files, tell and seek, and copying in chunks.", "CSV, JSON, and handling file errors.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Where the files go", "The examples create files in the folder where you run them. Practise in a folder you can delete, and be careful with write mode, which erases a file that already exists."],
  takeaways: ["Module 9 has four lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and several come with tests in the practice pack."],
  next: { id: "m09-text-files", connection: "Start with the basic round trip: open, read, write and close a text file." },
});
