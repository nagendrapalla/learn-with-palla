// Java course, Module 2, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m02-interview",
  module: 2,
  title: "Module 2 interview questions",
  about: "primitive types, var, IEEE 754 floats, casting and overflow",
  basic: [
    a("What are Java's eight primitive data types?", "basic", [
      "Four integer types: `byte` (8-bit), `short` (16-bit), `int` (32-bit), `long` (64-bit). Two floating-point types: `float` (32-bit) and `double` (64-bit). Plus `char` (16-bit unsigned UTF-16 code unit) and `boolean` (`true`/`false`).",
      "`String` is a class (reference type), not a primitive.",
    ]),
    a("Why does `var` not make Java dynamically typed?", "basic", [
      "`var` (Java 10+) performs **compile-time** type inference for local variables based on their non-null initializer. Once `javac` infers `int` or `String`, the variable keeps that static type permanently and rejects incompatible reassignments.",
    ], code(`public class VarTyped {\n    public static void main(String[] args) {\n        var count = 5;\n        System.out.println(count + 2);\n    }\n}`, "7", { filename: "VarTyped.java" })),
    a("What is the difference between `'A'` and `\"A\"` in Java?", "basic", [
      "`'A'` is a primitive `char` literal (16-bit numeric code unit 65). `\"A\"` is a `String` object containing one character. They are incompatible types and behave differently with `+`: `'A' + 1` is `66`, whereas `\"A\" + 1` is `\"A1\"`.",
    ]),
    a("Why does `0.1 + 0.2 == 0.3` evaluate to `false`?", "basic", [
      "`float` and `double` store binary floating-point approximations (IEEE 754). Neither `0.1` nor `0.2` is exact in binary, so tiny rounding error makes `0.1 + 0.2` equal `0.30000000000000004`. Compare doubles within an epsilon, and use `BigDecimal` or integer minor units for money.",
    ]),
    a("Can you use `1` or `0` inside `if (1)` in Java?", "basic", [
      "No. Java has no integer-to-boolean truthiness conversion. Conditions in `if`, `while` and `for` strictly require a `boolean` (`true` or `false`).",
    ]),
  ],
  intermediate: [
    a("What is Java's definite assignment rule for local variables?", "intermediate", [
      "Unlike class or instance fields (which receive default values like `0`, `false` or `null`), local variables inside methods have no defaults. `javac` enforces that every execution path assigns a value to a local variable before it is ever read.",
    ]),
    a("Why does `byte b = 10 + 20;` compile while `byte a = 10; byte b = 20; byte c = a + b;` fails?", "intermediate", [
      "`10 + 20` is a compile-time constant expression whose value (`30`) fits in `byte`, so `javac` narrows it automatically. For variables `a + b`, binary numeric promotion widens both `byte` operands to `int`, yielding an `int` that cannot fit back into `byte` without an explicit `(byte)` cast.",
    ]),
    a("What happens on integer overflow in Java, and how can you detect it?", "intermediate", [
      "Standard `+`, `-`, `*` operators wrap silently using two's complement arithmetic (so `Integer.MAX_VALUE + 1 == Integer.MIN_VALUE`). To fail loudly instead, call `Math.addExact`, `Math.subtractExact`, `Math.multiplyExact`, or `Math.toIntExact`, which throw `ArithmeticException`.",
    ], code(`public class WrapCheck {\n    public static void main(String[] args) {\n        System.out.println(Integer.MAX_VALUE + 1);\n    }\n}`, "-2147483648", { filename: "WrapCheck.java" })),
    a("What is the difference between `(int) 3.9` and `Math.round(3.9)`?", "intermediate", [
      "`(int) 3.9` narrows by truncating toward zero (`3`, and `-3.9` becomes `-3`). `Math.round(3.9)` returns `4L` by rounding to the nearest integer (`floor(x + 0.5)`).",
    ]),
    a("What does `1.0 / 0.0` vs `1 / 0` do in Java?", "intermediate", [
      "Integer `1 / 0` throws `ArithmeticException` at runtime. Floating-point `1.0 / 0.0` follows IEEE 754 and returns `Double.POSITIVE_INFINITY` (while `0.0 / 0.0` returns `Double.NaN`).",
    ]),
  ],
  advanced: [
    a("Why is `long -> float` classified as an implicit widening conversion even though `float` uses 32 bits and `long` uses 64 bits?", "advanced", [
      "Java classifies widening by value magnitude range: `float` covers up to ~3.4 x 10^38, exceeding `Long.MAX_VALUE`. However, `float` only has a 24-bit significand, so large `long` values can lose lower-order precision silently without a compiler error.",
    ]),
    a("Why does `Double.NaN == Double.NaN` return `false`?", "advanced", [
      "By the IEEE 754 specification, any equality comparison (`==`, `<`, `>`) involving `NaN` evaluates to `false` (and `!=` evaluates to `true`). Always use `Double.isNaN(x)` or `Double.isFinite(x)`.",
    ]),
    a("Can a `byte` compound assignment `b += 1;` compile when `b = b + 1;` fails?", "advanced", [
      "Yes. By JLS §15.26.2, compound assignment `E1 op= E2` is equivalent to `E1 = (T) ((E1) op (E2))` where `T` is the type of `E1`, inserting an implicit narrowing cast automatically (which can wrap silently if `b` exceeds 127).",
    ]),
    a("What limitations apply to `var` even inside a method body?", "advanced", [
      "`var` requires a single-variable declaration with an immediate non-null initializer (`var x;` and `var x = null;` fail). Array shorthand `var a = {1, 2};` also fails without `new int[]{1, 2}`, and `var` cannot infer lambda expressions directly without a target functional interface.",
    ]),
    a("Can `char` hold every Unicode character in one variable?", "advanced", [
      "A single `char` holds one 16-bit UTF-16 code unit (`U+0000` to `U+FFFF`, the Basic Multilingual Plane). Supplementary Unicode characters above `U+FFFF` (such as most emojis) require a surrogate pair of two `char`s inside a `String` or an `int` Unicode code point.",
    ]),
  ],
  takeaways: [
    "Keep primitive bit-widths, definite assignment, and `var`'s static type inference crisp.",
    "Remember IEEE 754 quirks (`0.1 + 0.2`, `NaN`), sub-`int` numeric promotion, and silent integer overflow.",
  ],
  next: {
    id: "m03-overview",
    label: "Next: Module 3 — Operators and Expressions",
    connection: "Now that you understand values and types, Module 3 explores every operator Java applies to them.",
  },
  references: [
    { title: "The Java Language Specification (§4, §5, §15.26.2)", author: "Oracle", year: 2023, note: "Primitive types, conversions, and compound assignment casting." },
  ],
});

