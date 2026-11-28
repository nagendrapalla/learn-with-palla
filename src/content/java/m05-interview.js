// Java course, Module 5, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m05-interview",
  module: 5,
  title: "Module 5 interview questions",
  about: "array memory layout, bounds, Arrays utilities, 2D copies and varargs",
  basic: [
    a("Where do Java arrays live in memory, and how is `length` accessed?", "basic", [
      "All arrays in Java (even `int[]`) are heap-allocated objects, while the local array variable on the stack holds a reference pointing to that heap object. Length is a `final int` field accessed as `arr.length` without parentheses.",
    ]),
    a("What values fill a newly created array `new int[4]` or `new String[4]`?", "basic", [
      "Java automatically initializes heap array slots: `0` for numeric primitives (`0.0` for floats/doubles), `'\\u0000'` for `char`, `false` for `boolean`, and `null` for object references.",
    ]),
    a("Why does `arr1.equals(arr2)` return `false` even when both arrays hold `{1, 2, 3}`?", "basic", [
      "Arrays do not override `Object.equals()`, so `.equals()` falls back to `==` reference identity. Use `Arrays.equals(arr1, arr2)` for 1D arrays and `Arrays.deepEquals(m1, m2)` for multidimensional arrays.",
    ]),
    a("How do `String[] args` in Java differ from `argv` in C or `sys.argv` in Python?", "basic", [
      "Java excludes the program/launcher and class name: `args[0]` is always the **first argument typed after the class name** (`args.length == 0` if none are given).",
    ]),
  ],
  intermediate: [
    a("What happens if you pass an unsorted array to `Arrays.binarySearch`?", "intermediate", [
      "It does **not** sort or throw—it performs binary search assuming ascending order and silently returns an unpredictable index (positive or negative). Always sort first or ensure sorted invariants.",
    ], code(`import java.util.Arrays;\npublic class SearchDemo {\n    public static void main(String[] args) {\n        int[] a = {30, 10, 20};\n        Arrays.sort(a);\n        System.out.println(Arrays.binarySearch(a, 20));\n    }\n}`, "1", { filename: "SearchDemo.java" })),
    a("What is a jagged array in Java?", "intermediate", [
      "A 2D array `int[][]` is an array of references to separate 1D `int[]` arrays, so rows do not need equal lengths (`new int[][]{{1}, {2, 3, 4}}`). Always iterate inner columns with `grid[r].length`.",
    ]),
    a("Why is `grid.clone()` or `Arrays.copyOf(grid, grid.length)` shallow on a 2D array?", "intermediate", [
      "Cloning the outer `int[][]` allocates a new array of row references pointing to the **same** inner `int[]` row objects. Mutating `copy[0][0]` mutates `grid[0][0]`. To deep-copy, allocate a new `int[grid.length][]` and clone each `grid[r]` row individually.",
    ]),
    a("What are the two rules for declaring a varargs method?", "intermediate", [
      "A method can have at most **one** varargs parameter (`Type... name`), and it must be the **last** parameter in the list.",
    ]),
  ],
  advanced: [
    a("Why does declaring both `void show(int[] a)` and `void show(int... a)` fail to compile?", "advanced", [
      "At the bytecode and signature level, `int...` desugars directly to `int[]` marked with the `ACC_VARARGS` flag, so both methods produce identical erased descriptors `(int[])void`.",
    ]),
    a("How does `System.arraycopy` differ from `Arrays.copyOf`?", "advanced", [
      "`Arrays.copyOf` allocates a new target array for you and delegates to `System.arraycopy` (a JVM intrinsic backed by optimized memory copy). `System.arraycopy` writes into an existing pre-allocated destination array at arbitrary source/destination offsets.",
    ]),
    a("Can passing `null` to a varargs method surprise you?", "advanced", [
      "Yes: calling `f()` passes an empty `new int[0]` array, whereas calling `f(null)` (when there is a single `T...` parameter) passes `null` as the array reference itself—causing a `NullPointerException` on `args.length` unless guarded.",
    ]),
  ],
  takeaways: [
    "Know stack reference vs heap array, `Arrays.equals` vs `deepEquals`, and shallow vs deep 2D copies.",
    "Varargs (`T... x`) must sit last and compile down to `T[]`.",
  ],
  next: {
    id: "m06-overview",
    label: "Next: Module 6 — Classes, Objects and Constructors",
    connection: "Step into object-oriented Java: modeling your own types, pass-by-value references, static initialization and records.",
  },
  references: [
    { title: "The Java Language Specification — Arrays (§10) & Methods (§8.4.1)", author: "Oracle", year: 2023, note: "Array memory model, defaults and varargs." },
  ],
});

