// Java course, Module 4, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m04-interview",
  module: 4,
  title: "Module 4 interview questions",
  about: "if/else, switch expressions, for-each, while vs do-while and jumps",
  basic: [
    a("What is the difference between `while` and `do-while`?", "basic", [
      "`while` evaluates its condition *before* entering the loop body, so the body executes **zero or more** times. `do-while` runs the body first and tests the condition afterward, guaranteeing **at least one** execution.",
    ]),
    a("What is fall-through in a classic `switch` statement?", "basic", [
      "With classic `case X:` colon labels, once a case matches, execution continues straight into subsequent cases until hitting `break` or `return`. Modern arrow syntax (`case X ->`) prevents fall-through automatically.",
    ]),
    a("When should you prefer an enhanced `for-each` loop over a classic `for` loop?", "basic", [
      "Use `for (Type item : items)` whenever you want to read every element cleanly without worrying about start/end indices or off-by-one bounds. Use a classic indexed `for` loop when you need the index, walk backwards, step by more than 1, or overwrite primitive array slots.",
    ]),
    a("What is the difference between `break` and `continue`?", "basic", [
      "`break` terminates the innermost enclosing loop immediately and moves to the line after the loop. `continue` skips only the remainder of the current iteration and moves to the next iteration.",
    ]),
    a("What is a sentinel value in a loop?", "basic", [
      "A special stop input (such as `\"quit\"` or `-1`) indicating the end of input when the number of items is unknown ahead of time.",
    ]),
  ],
  intermediate: [
    a("What improvements do modern `switch` expressions (Java 14+) bring over classic `switch` statements?", "intermediate", [
      "Arrow arms (`case A, B -> ...`) allow multiple comma-separated labels, never fall through, enforce exhaustiveness at compile time when returning a value, and scope variables cleanly per arm.",
    ], code(`public class DayKind {\n    public static void main(String[] args) {\n        int d = 6;\n        String kind = switch (d) {\n            case 1, 2, 3, 4, 5 -> "Workday";\n            case 6, 7 -> "Weekend";\n            default -> "Unknown";\n        };\n        System.out.println(kind);\n    }\n}`, "Weekend", { filename: "DayKind.java" })),
    a("What is `yield` in Java, and why can't you use `return` there?", "intermediate", [
      "Inside a multi-statement `{ ... }` block of a `switch` expression, `yield value;` produces the value of that switch arm. Writing `return` would try to return from the entire enclosing method (illegal inside a switch expression).",
    ]),
    a("Why does `continue` behave differently in a `while` loop compared to a `for` loop?", "intermediate", [
      "In a `for (init; cond; update)` loop, `continue` jumps to `update` (`i++`) before checking `cond`. In a `while (cond)` loop, `continue` jumps directly back to `cond`—skipping any counter increment placed below `continue` in the body.",
    ]),
    a("Can you `switch` on `double`, `long`, or `boolean` in Java?", "intermediate", [
      "No. Java `switch` supports `byte`, `short`, `char`, `int` (plus their wrapper classes), `String`, `enum`, and pattern matching types (Java 21+). Use `if / else if` for `long`, `float`, `double`, or `boolean`.",
    ]),
    a("Why does modifying the loop variable inside `for (int x : arr)` leave `arr` unchanged?", "intermediate", [
      "The `for-each` loop variable holds a copy of each primitive value (or reference copy). Reassigning `x` changes only the local loop variable, not the element inside the array.",
    ]),
  ],
  advanced: [
    a("How do you break out of multiple nested loops cleanly in Java?", "advanced", [
      "You can either place a label before the outer loop (`outer: for (...)`) and call `break outer;`, or—often cleaner—place the nested loops inside a helper method and `return` directly as soon as the answer is found.",
    ]),
    a("What is the dangling-`else` rule in Java?", "advanced", [
      "When `{ }` braces are omitted around nested `if` statements (`if (a) if (b) s1(); else s2();`), Java always binds `else` to the nearest preceding unmatched `if` (`if (b)`), regardless of how the code is indented. Always use `{ }` braces to prevent ambiguity.",
    ]),
    a("Why must `switch` expressions be exhaustive while `switch` statements are not?", "advanced", [
      "A `switch` expression *evaluates to a value* that must exist on every path (just like ternary `? :`). `javac` therefore guarantees at compile time that every possible selector value matches a case or `default`.",
    ]),
    a("What happens if a `switch (str)` receives `null` in classic Java vs Java 21?", "advanced", [
      "Historically `switch` on `String`, wrapper, or `enum` throws `NullPointerException` when given `null`. Starting in Java 21 (JEP 441 pattern matching for `switch`), you can explicitly handle `case null -> ...` inside the switch itself.",
    ]),
  ],
  takeaways: [
    "Prefer arrow `switch` expressions with `yield` over fall-through colon cases.",
    "Always brace `if`/`else` blocks and keep `while` updates ahead of `continue`.",
  ],
  next: {
    id: "m05-overview",
    label: "Next: Module 5 — Arrays",
    connection: "Now use loops to walk fixed-length heap arrays, 2D grids and varargs.",
  },
  references: [
    { title: "The Java Language Specification — Statements (§14)", author: "Oracle", year: 2023, note: "Specifies switch expressions, yield, loops and labeled statements." },
  ],
});

