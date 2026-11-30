// Module 10, Project 12: Reconcile two exports.
import { project, p, h3, ul, note, table } from "./_kit.js";

export default project({
  id: "m10-reconcile-exports", n: 185, base: 173, module: 10,
  title: "Project 12: reconcile two exports and list the mismatches",
  subtitle: "Reconcile two exports",
  intro: "Finance has two lists of the same payments: one exported from the bank and one from the ledger. They should agree, and they do not. Find what is only in the bank, only in the ledger and in both with different amounts, using sets, dictionaries and whole cents so that the money never drifts.",
  uses: "Modules 2, 5, 6 and 9: numbers, sets and dictionaries, functions and CSV",
  minutes: 35,
  objectives: ["Read two CSV files into dictionaries keyed by reference", "Use set operations to find what is in one file only and in both", "Compare amounts safely by converting to whole cents", "Print a clear reconciliation report", "Explain why floats are risky for money"],
  plan: [
    h3("The two files"),
    p("bank.csv and ledger.csv both have a ref and an amount. Every payment should be in both with the same amount."),
    h3("Three questions"),
    table(["Question"], ["In the bank only", "keys of the bank minus keys of the ledger."], ["In the ledger only", "keys of the ledger minus keys of the bank."], ["Different amounts", "keys in both whose amounts are not equal."]),
    note("Compare cents, not floats", "80.50 and 80.05 are close as text and as floats, and a float can also be off by a tiny fraction. Convert each amount to whole cents with round(amount * 100) and compare the integers."),
  ],
  project: {
    title: "Reconcile two exports",
    goal: "A script that reads bank.csv and ledger.csv and prints how many payments matched, what is only in the bank, what is only in the ledger and what differs in amount.",
    requirements: ["Starts with a docstring, and each function has one", "Stores each file as a dictionary from ref to amount in whole cents", "Finds the three groups with set operations on the keys", "Prints Matched, then the three lists, each sorted by ref", "Shows each difference as bank minus ledger, to two decimals"],
    steps: ["Write read_amounts and check one value.", "Use & and - on the key sets to find the groups.", "Compare the amounts of the shared refs.", "Print the report with a small money() helper.", "Change one amount in a file and check that the report changes."],
    starter: { filename: "reconcile_exports.py", code: "\"\"\"Reconcile a bank export against a ledger export and list the mismatches.\"\"\"\n\nimport csv\nfrom pathlib import Path\n\nBANK = Path(\"bank.csv\")\nLEDGER = Path(\"ledger.csv\")\nBANK.write_text(\n    \"ref,amount\\nA100,250.00\\nA101,80.50\\nA102,1200.00\\nA103,45.99\\nA105,19.00\\n\",\n    encoding=\"utf-8\",\n)\nLEDGER.write_text(\n    \"ref,amount\\nA100,250.00\\nA101,80.05\\nA102,1200.00\\nA104,310.00\\nA105,19.00\\n\",\n    encoding=\"utf-8\",\n)\n\n\n# Write your functions below, then call main().\n" },
    stretch: ["Exit with a non-zero status when anything does not match.", "Write the mismatches to mismatches.csv.", "Treat amounts within one cent as equal and say so."],
    solution: { filename: "reconcile_exports.py", output: "Matched: 3\nIn the bank only:\n  A103 45.99\nIn the ledger only:\n  A104 310.00\nDifferent amounts:\n  A101 bank 80.50, ledger 80.05, difference 0.45", code: "\"\"\"Reconcile a bank export against a ledger export and list the mismatches.\"\"\"\n\nimport csv\nfrom pathlib import Path\n\nBANK = Path(\"bank.csv\")\nLEDGER = Path(\"ledger.csv\")\nBANK.write_text(\n    \"ref,amount\\nA100,250.00\\nA101,80.50\\nA102,1200.00\\nA103,45.99\\nA105,19.00\\n\",\n    encoding=\"utf-8\",\n)\nLEDGER.write_text(\n    \"ref,amount\\nA100,250.00\\nA101,80.05\\nA102,1200.00\\nA104,310.00\\nA105,19.00\\n\",\n    encoding=\"utf-8\",\n)\n\n\ndef read_amounts(path):\n    \"\"\"Return {ref: amount in cents}, using whole cents so that money never drifts.\"\"\"\n    with open(path, encoding=\"utf-8\", newline=\"\") as f:\n        return {row[\"ref\"]: round(float(row[\"amount\"]) * 100) for row in csv.DictReader(f)}\n\n\ndef money(cents):\n    return f\"{cents / 100:.2f}\"\n\n\ndef main():\n    bank, ledger = read_amounts(BANK), read_amounts(LEDGER)\n\n    only_bank = sorted(bank.keys() - ledger.keys())\n    only_ledger = sorted(ledger.keys() - bank.keys())\n    different = sorted(ref for ref in bank.keys() & ledger.keys() if bank[ref] != ledger[ref])\n    matched = len(bank.keys() & ledger.keys()) - len(different)\n\n    print(f\"Matched: {matched}\")\n    print(\"In the bank only:\")\n    for ref in only_bank:\n        print(f\"  {ref} {money(bank[ref])}\")\n    print(\"In the ledger only:\")\n    for ref in only_ledger:\n        print(f\"  {ref} {money(ledger[ref])}\")\n    print(\"Different amounts:\")\n    for ref in different:\n        print(f\"  {ref} bank {money(bank[ref])}, ledger {money(ledger[ref])}, difference {money(bank[ref] - ledger[ref])}\")\n\n\nmain()" },
    solutionNote: "Set operations on the keys answer the first two questions in one line each, and comparing whole cents answers the third without floating-point surprises. The report only prints; the finding is done before. There are many correct answers.",
  },
  extend: ["Match on date as well as reference.", "Report the total of each mismatch group.", "Read the two files with pandas, merge them on ref and compare the result."],
  takeaways: ["Reconciling is three set questions: only here, only there, in both.", "Compare money as whole cents, never as floats.", "Separate finding the mismatches from printing them.", "A clear report is the product: say exactly what does not match."],
  references: [{ title: "Built-in types: set", author: "Python Software Foundation", url: "https://docs.python.org/3/library/stdtypes.html#set-types-set-frozenset", note: "Union, intersection and difference." }],
});
