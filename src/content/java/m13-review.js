// Java course, Module 13 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m13-review",
  module: 13,
  title: "Module 13 review: lambdas, functional interfaces and pipeline filter",
  intro:
    "Check that you can write target-typed lambdas, trace effectively final capture, avoid primitive autoboxing, compose Predicate/Function pipelines and choose the right method-reference form.",
  objectives: [
    "Summarise all four lessons of Module 13 from memory",
    "Build CommandRouter.java mapping command keywords to functional handlers via Map + lambdas",
    "Explain why invokedynamic / LambdaMetafactory outperformed anonymous inner classes in Java 8",
    "Score at least 12 out of 15 on the Module 13 assessment",
  ],
  ids: [
    "m13-lambdas-target-typing",
    "m13-capture-and-standard-fi",
    "m13-primitives-composition",
    "m13-method-refs-indify",
  ],
  notes: [
    "@FunctionalInterface enforces 1 abstract method; target typing binds lambdas, and lambdas keep lexical `this`.",
    "Captured local variables must be effectively final; java.util.function supplies Predicate, Function, Consumer, Supplier, Operators.",
    "Primitive interfaces (IntPredicate, ToIntFunction) eliminate boxing; f.andThen(g) runs f first while f.compose(g) runs g first.",
    "Four method-reference forms (static, bound, unbound, constructor) link efficiently via invokedynamic + LambdaMetafactory.",
  ],
  project: {
    short: "Functional Text Pipeline",
    block: {
      title: "TextPipelineApp.java",
      goal: "Build a composable text-transform pipeline where a user supplies rule names (`trim`, `upper`, `bang`) and `TextPipelineApp` chains `UnaryOperator<String>` steps via `.andThen(...)` to transform input lines read with `Scanner`.",
      requirements: [
        "Store named `UnaryOperator<String>` transforms inside a `Map<String, UnaryOperator<String>>` using method references (`String::trim`, `String::toUpperCase`) and lambdas",
        "Compose chosen steps in sequence starting from `UnaryOperator.identity()` using `.andThen(...)`",
        "Read pipeline step names on line 1 (space-separated) and text lines until `done`",
        "Print each transformed line cleanly",
      ],
      steps: [
        "Populate `Map<String, UnaryOperator<String>> ops` with `trim`, `lower`, `upper`, and `bang` (`s -> s + \"!\"`).",
        "Reduce the requested step names using `Function<String, String> pipeline = Function.identity();` and `pipeline = pipeline.andThen(ops.get(step));`.",
        "Apply `pipeline.apply(line)` across all subsequent input lines until `done`.",
      ],
      starter: {
        filename: "TextPipelineApp.java",
        code: `import java.util.*;\nimport java.util.function.*;\n\npublic class TextPipelineApp {\n    public static void main(String[] args) {\n        // TODO: compose named String transforms dynamically using andThen()\n    }\n}\n`,
      },
      stretch: [
        "Add `Predicate<String>` filter steps (e.g. `nonblank`) to skip lines failing predicates.",
        "Report unknown step names politely instead of NPE.",
      ],
      solution: {
        filename: "TextPipelineApp.java",
        stdin: "trim upper bang\n  hello java  \n  core  \ndone\n",
        output: "HELLO JAVA!\nCORE!",
        code: `import java.util.*;\nimport java.util.function.*;\n\npublic class TextPipelineApp {\n    public static void main(String[] args) {\n        Map<String, Function<String, String>> ops = Map.of(\n            "trim", String::trim,\n            "upper", String::toUpperCase,\n            "lower", String::toLowerCase,\n            "bang", s -> s + "!"\n        );\n        try (Scanner in = new Scanner(System.in)) {\n            String[] steps = in.nextLine().trim().split("\\\\s+");\n            Function<String, String> pipeline = Function.identity();\n            for (String step : steps) {\n                Function<String, String> fn = ops.get(step);\n                if (fn == null) throw new IllegalArgumentException("Unknown step: " + step);\n                pipeline = pipeline.andThen(fn);\n            }\n            while (in.hasNextLine()) {\n                String line = in.nextLine();\n                if (line.equals("done")) break;\n                System.out.println(pipeline.apply(line));\n            }\n        }\n    }\n}`,
      },
      solutionNote:
        "Function.identity() gives an empty starting transform that composes smoothly left-to-right with andThen(fn).",
    },
  },
  real: {
    lead: "Implementing Java 8 lambdas as invokedynamic call sites rather than anonymous inner classes saved gigabytes of bytecode across the ecosystem.",
    helps: [
      t("Avoid JAR bloat and slow class loading", "Every anonymous inner class writes a new Foo$1.class file; invokedynamic delays adapter generation to first execution."),
      t("Zero heap allocation for stateless lambdas", "LambdaMetafactory returns a single cached instance when a lambda captures zero local variables."),
    ],
    title: "Why Brian Goetz and the OpenJDK team built lambdas on invokedynamic + LambdaMetafactory",
    text: "When designing Java 8 lambdas, OpenJDK architects rejected naive desugaring into anonymous inner classes because generating thousands of synthetic `.class` files slows startup and increases Metaspace consumption—while locking Java permanently into a suboptimal binary representation. As detailed in *Translation of Lambda Expressions*, compiling lambdas via `invokedynamic` and `LambdaMetafactory` kept `.class` files lean, allowed JVM-version-specific optimization strategies, and eliminated heap allocations for stateless lambdas.",
    takeaway: "Use method references and non-capturing lambdas freely—they incur minimal memory overhead and let HotSpot inline them cleanly.",
    tryIt: [
      "Run `javap -c -p` on a tiny class using `Runnable r = () -> {};` to see `invokedynamic` calling `LambdaMetafactory.metafactory`!",
    ],
  },
  quiz: [
    q("concept", "What defines a `@FunctionalInterface` in Java?", [
      "An interface with exactly one abstract method (SAM), regardless of default, static, private or Object methods.",
      "An interface with zero methods.",
      "Any class marked final.",
      "An interface with no default methods.",
    ], 0, "Only abstract methods (excluding public Object methods like equals) count toward the single abstract method rule."),
    q("concept", "Inside a lambda expression, what does the keyword `this` refer to?", [
      "The enclosing class instance (unlike anonymous inner classes, where `this` is the inner class instance).",
      "The lambda object itself.",
      "null always.",
      "this is illegal inside lambdas.",
    ], 0, "Lambdas use lexical scoping, so `this` means the same thing inside and immediately outside the lambda."),
    q("concept", "Which `java.util.function` interface takes `T` and returns `boolean`?", [
      "Predicate<T>",
      "Function<T, Boolean>",
      "Consumer<T>",
      "Supplier<Boolean>",
    ], 0, "Predicate<T>.test(T) returns primitive boolean without boxing Boolean."),
    q("concept", "Which interface eliminates autoboxing when transforming a `String` into a primitive `int`?", [
      "ToIntFunction<String>",
      "IntFunction<String>",
      "Function<String, Integer>",
      "IntSupplier",
    ], 0, "ToIntFunction<T>.applyAsInt(T) returns primitive int; IntFunction<R> takes int and returns R."),
    q("concept", "If `f` adds `1` and `g` multiplies by `2`, what does `f.andThen(g).apply(5)` return vs `f.compose(g).apply(5)`?", [
      "andThen returns 12; compose returns 11.",
      "andThen returns 11; compose returns 12.",
      "Both return 12.",
      "Both return 11.",
    ], 0, "f.andThen(g) runs f(5)=6 then g(6)=12; f.compose(g) runs g(5)=10 then f(10)=11."),
    q("concept", "Which kind of method reference is `String::toUpperCase`?", [
      "Unbound instance method reference (first parameter becomes the receiver)",
      "Static method reference",
      "Bound instance method reference",
      "Constructor reference",
    ], 0, "String::toUpperCase is an instance method referenced on the class name, so the argument becomes the target String."),
    q("concept", "How does Java compile lambdas into bytecode under the hood?", [
      "Using invokedynamic linking to LambdaMetafactory at runtime rather than generating anonymous .class files.",
      "Always generating an anonymous Foo$1.class file per lambda.",
      "Interpreting strings via JShell.",
      "Expanding lambdas into static switch statements.",
    ], 0, "invokedynamic + LambdaMetafactory decouples lambda syntax from concrete adapter class generation."),

    qs("You write `var fn = (String s) -> s.length();` inside `main`.",
      "What does `javac` report?", [
        "Compile error: cannot infer type for local variable fn (lambda expression needs an explicit target interface type).",
        "Infers Function<String, Integer> automatically.",
        "Throws RuntimeException.",
        "Compiles with a warning.",
      ], 0, "Provide a functional interface type on the left (`Function<String, Integer> fn = ...`)."),
    qs("Inside `list.forEach(item -> total += item);`, `total` is a local `int total = 0;` variable declared in `main`.",
      "Why does `javac` reject `total += item`?", [
        "Captured local variables must be final or effectively final; use a normal loop or Stream reduction instead.",
        "forEach forbids int arithmetic.",
        "total must be static.",
        "+= cannot be used inside any block.",
      ], 0, "Lambdas copy captured locals by value and reject reassigned local variables."),
    qs("A class writes `String s = null; Supplier<Integer> len = s::length;`.",
      "When does `NullPointerException` happen?", [
        "Immediately when s::length is evaluated (even before calling len.get()), because bound references evaluate their receiver upfront.",
        "Only when len.get() is called.",
        "Never; bound references ignore null.",
        "At compile time.",
      ], 0, "Bound method references capture the non-null receiver object when created (JLS §15.13.3)."),
    qs("Code tries `(var x, y) -> x + y` in Java 21.",
      "What does `javac` do?", [
        "Compile error: cannot mix 'var' and implicitly typed parameters in a lambda.",
        "Compiles cleanly.",
        "Infers Object for y.",
        "Works only with BinaryOperator.",
      ], 0, "Use `(var x, var y)` on every parameter or omit `var` on all parameters (`(x, y)`)."),
    qs("You write `Predicate<String> p = s -> s != null; Predicate<String> q = s -> !s.isEmpty();` and call `p.and(q).test(null)`.",
      "Does `q` throw `NullPointerException`?", [
        "No; Predicate.and short-circuits when p.test(null) returns false.",
        "Yes; Predicate.and evaluates both predicates eagerly.",
        "Throws IllegalArgumentException.",
        "Returns true.",
      ], 0, "Predicate.and and Predicate.or preserve && and || short-circuiting."),

    q("advanced", "Can an `@FunctionalInterface` declare `boolean equals(Object obj);` in addition to its SAM method?", [
      "Yes! Public methods matching java.lang.Object signatures do not count toward the abstract method limit.",
      "No; that creates two abstract methods and fails compilation.",
      "Only if equals has a default body.",
      "Only on Comparator.",
    ], 0, "For example java.util.Comparator<T> declares both compare(T, T) and equals(Object) and is still @FunctionalInterface."),
    q("advanced", "Why does a stateless non-capturing lambda `x -> x + 1` typically perform zero heap allocation across repeated loop calls?", [
      "LambdaMetafactory caches and reuses a single singleton instance for the linked invokedynamic CallSite.",
      "Because javac converts lambdas into primitives.",
      "Because JIT moves lambdas onto the stack automatically in every case.",
      "Because lambdas run only once per JVM.",
    ], 0, "Stateless lambdas have no captured fields to hold per invocation, so one linked instance serves all calls."),
    q("advanced", "Why is `prefix::concat` a `UnaryOperator<String>` while `String::concat` is a `BinaryOperator<String>`?", [
      "prefix::concat binds the receiver upfront leaving 1 parameter; String::concat expects the receiver as parameter 0 plus 1 argument.",
      "prefix::concat is static while String::concat is dynamic.",
      "String::concat returns void.",
      "They are interchangeable for both interfaces.",
    ], 0, "Unbound instance method references insert the receiver type as the first parameter of the SAM."),
  ],
  takeaways: [
    "Respect target typing, effectively final capture, zero-boxing primitive variants, and method-reference arities.",
  ],
  next: {
    id: "m13-interview",
    label: "Next: Module 13 interview questions",
    connection: "Practise explaining @FunctionalInterface, effectively final capture, lexical `this` and invokedynamic cleanly.",
  },
  references: [
    { title: "Translation of Lambda Expressions", author: "Brian Goetz / OpenJDK", year: 2013, note: "invokedynamic, LambdaMetafactory and capture semantics." },
  ],
});

