// Java course, Module 3, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m03-interview",
  module: 3,
  title: "Module 3 interview questions",
  about: "operators, precedence, short-circuit logic and bitwise shifts",
  basic: [
    a("What is the difference between `/` and `%` on Java integers?", "basic", [
      "`/` computes the integer quotient truncated toward zero (`7 / 2 == 3`, `-7 / 2 == -3`). `%` computes the remainder carrying the sign of the dividend (`-7 % 2 == -1`).",
    ]),
    a("What is the difference between `++x` and `x++`?", "basic", [
      "Both add `1` to `x`. Inside a larger expression, prefix `++x` increments first and evaluates to the new value; postfix `x++` evaluates to the old value first and increments immediately afterward.",
    ], code(`public class PrePost {\n    public static void main(String[] args) {\n        int x = 5;\n        System.out.println(x++ + " then " + x);\n    }\n}`, "5 then 6", { filename: "PrePost.java" })),
    a("Why does `1 + 2 + \"3\"` print `\"33\"` while `\"1\" + 2 + 3` prints `\"123\"`?", "basic", [
      "`+` associates left to right. When both left operands are numbers (`1 + 2`), Java performs addition (`3`) before concatenating `\"3\"`. Once the left operand becomes a `String` (`\"1\" + 2`), every subsequent `+` performs string concatenation.",
    ]),
    a("Why can you not write `1 <= x <= 10` in Java?", "basic", [
      "Because `1 <= x` evaluates to a `boolean`, and Java cannot compare a `boolean` against `10` (`true <= 10` is a compile error). Combine relational checks with `&&`: `x >= 1 && x <= 10`.",
    ]),
    a("Does Java have an exponentiation operator like `**`?", "basic", [
      "No. `^` in Java is bitwise XOR (`2 ^ 3 == 1`). Use `Math.pow(base, exp)` for powers.",
    ]),
  ],
  intermediate: [
    a("What is short-circuit evaluation in `&&` and `||`, and why do we rely on it?", "intermediate", [
      "`&&` stops immediately if its left side is `false`; `||` stops immediately if its left side is `true`. That lets us write guards like `ptr != null && !ptr.isEmpty()` or `d != 0 && 10 / d > 1` safely without crashing.",
    ]),
    a("How do `&` and `|` behave on `boolean` values compared to `&&` and `||`?", "intermediate", [
      "On booleans, single `&` and `|` still return the logical AND/OR result, **without** short-circuiting—both sides always execute. Use `&&` and `||` unless you intentionally want both side effects to run.",
    ]),
    a("What is the difference between `>>` and `>>>`?", "intermediate", [
      "`>>` is an arithmetic signed right shift: it copies the sign bit (MSB) from the left, keeping negative numbers negative (`-8 >> 1 == -4`). `>>>` is an unsigned logical right shift: it always shifts `0`s into the left bits, making even negative bit patterns non-negative (`-8 >>> 1` is positive).",
    ], code(`public class SignedUnsigned {\n    public static void main(String[] args) {\n        System.out.println((-8 >> 1) + " vs " + (-8 >>> 1));\n    }\n}`, "-4 vs 2147483644", { filename: "SignedUnsigned.java" })),
    a("Why does `(low + high) >>> 1` avoid overflow in binary search?", "intermediate", [
      "If `low + high` exceeds `Integer.MAX_VALUE`, bit 31 flips to `1` (making the signed `int` wrap negative). Dividing by `2` keeps the negative sign, whereas `>>> 1` treats the 32-bit pattern as unsigned and shifts bit 31 down with a `0` fill, recovering the exact midpoint.",
    ]),
    a("How does the ternary `? :` determine its return type when branches differ, like `flag ? 5 : 5.0`?", "intermediate", [
      "The ternary operator applies binary numeric promotion across both value branches at compile time: `int` (`5`) and `double` (`5.0`) unify to `double`, so even when `flag` is `true` the expression evaluates to `5.0`.",
    ]),
  ],
  advanced: [
    a("Why does `if (flag = false)` compile when `if (num = 0)` does not?", "advanced", [
      "Assignment returns the assigned value. For `num = 0` that value is `int`, which `if` rejects. For `flag = false`, the assigned value *is* a `boolean`, so `javac` allows `if (flag = false)` cleanly—always use `==` (or just `!flag`) in conditions.",
    ]),
    a("What does `1 << 32` evaluate to in Java and why?", "advanced", [
      "`1`, not `0`. Per JLS §15.19, when the left operand is a 32-bit `int`, only the lowest 5 bits (`& 0x1f`, mod 32) of the right-hand shift amount are used (`32 % 32 == 0`). For `long`, the lowest 6 bits (`mod 64`) are used.",
    ]),
    a("Why is `i = i++;` effectively a no-op?", "advanced", [
      "In Java, operands evaluate left to right. `i++` places `i`'s original value (`3`) on the operand stack as the expression result, then increments `i` in its local slot to `4`, and finally `=` writes the saved stack value (`3`) back into `i`.",
    ]),
    a("Why do expressions like `a + b;` fail to compile as standalone lines while `a++;` compiles?", "advanced", [
      "Java separates general expressions from **statement expressions** (JLS §14.8). Only assignments, pre/post increments/decrements, method invocations and object creations (`new`) may end with `;` as standalone statements.",
    ]),
  ],
  takeaways: [
    "Remember left-to-right operand evaluation, `%` sign matching dividend, and `>>>` vs `>>`.",
    "Always parenthesize bitwise masks `(x & MASK) != 0` and ternary concatenations.",
  ],
  next: {
    id: "m04-overview",
    label: "Next: Module 4 — Conditional Statements and Loops",
    connection: "Now put these boolean and numeric expressions to work steering decisions and loops.",
  },
  references: [
    { title: "The Java Language Specification — Expressions (§15)", author: "Oracle", year: 2023, note: "Authoritative rules for precedence, promotion, shifts and evaluation order." },
  ],
});

