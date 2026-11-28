// Java course, Module 13, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m13-interview",
  module: 13,
  title: "Module 13 interview questions",
  about: "lambdas, @FunctionalInterface, effectively final, boxing interfaces and invokedynamic",
  basic: [
    a("What is a functional interface in Java?", "basic", [
      "An interface with **exactly one abstract method (SAM)**, optionally marked `@FunctionalInterface` so `javac` prevents adding a second abstract method. `default`, `static`, `private` and `Object` methods like `equals(Object)` do not break the SAM count.",
    ]),
    a("Name the four core functional interfaces in `java.util.function` and their signatures.", "basic", [
      "`Predicate<T>` (`T -> boolean`, `test`), `Function<T, R>` (`T -> R`, `apply`), `Consumer<T>` (`T -> void`, `accept`), and `Supplier<T>` (`() -> T`, `get`). Plus `UnaryOperator<T>` (`T -> T`) and `BinaryOperator<T>` (`(T, T) -> T`).",
    ]),
    a("Why must local variables referenced inside a lambda be `final` or effectively final?", "basic", [
      "A lambda may outlive the stack frame where it was created (e.g., passed to another thread or returned). Java copies local variables by value into the lambda, and requiring effective finality guarantees the original variable and copy can never diverge.",
    ]),
    a("What are the four kinds of method references in Java?", "basic", [
      "1. Static (`Integer::parseInt`), 2. Bound instance (`System.out::println`), 3. Unbound instance (`String::toUpperCase` — first argument becomes receiver), and 4. Constructor / array (`ArrayList::new`, `String[]::new`).",
    ]),
  ],
  intermediate: [
    a("How does a lambda differ from an anonymous inner class?", "intermediate", [
      "First, **scoping**: inside an anonymous class, `this` refers to the anonymous class and local variables can be shadowed; inside a lambda, `this` and variable names use **lexical scope** matching the enclosing method/class. Second, **implementation**: lambdas compile via `invokedynamic` + `LambdaMetafactory` rather than writing an extra `.class` file per lambda.",
    ]),
    a("Can a lambda modify an instance field or static field of the enclosing class?", "intermediate", [
      "Yes! Only **local** variables live on the stack and require effective finality; instance and static fields live on the heap and are accessible via the captured `this` reference (though mutating shared state across threads requires synchronization).",
    ]),
    a("What is the difference between `f.andThen(g)` and `f.compose(g)`?", "intermediate", [
      "`f.andThen(g)` applies `f` first and passes the result to `g` ($g(f(x))$). `f.compose(g)` applies `g` first and passes the result to `f` ($f(g(x))$).",
    ], code(`import java.util.function.Function;\npublic class Pipe {\n    public static void main(String[] args) {\n        Function<Integer, Integer> plus1 = x -> x + 1, times2 = x -> x * 2;\n        System.out.println(plus1.andThen(times2).apply(3) + " vs " + plus1.compose(times2).apply(3));\n    }\n}`, "8 vs 7", { filename: "Pipe.java" })),
    a("Why do `IntPredicate`, `ToIntFunction` and `IntSupplier` exist alongside `Predicate<T>`?", "intermediate", [
      "Generic interfaces cannot accept primitive `int`, forcing autoboxing to `Integer` on every call. Primitive functional interfaces take and return primitives directly (`applyAsInt`, `getAsInt`), eliminating boxing allocation in hot loops and primitive streams.",
    ]),
    a("Why does `var f = x -> x + 1;` fail to compile?", "intermediate", [
      "Lambdas rely on **target typing** from an expected functional interface; `var` has no target interface to infer from.",
    ]),
  ],
  advanced: [
    a("How do `invokedynamic` and `LambdaMetafactory` execute lambdas at runtime?", "advanced", [
      "`javac` extracts the lambda body into a synthetic private method on the enclosing class and emits an `invokedynamic` instruction referencing `LambdaMetafactory.metafactory`. On first execution, the bootstrap links a runtime adapter implementing the target functional interface (reusing one singleton instance if non-capturing).",
    ]),
    a("When does `obj::method` throw `NullPointerException` if `obj` is `null`?", "advanced", [
      "**Immediately at the method-reference creation expression**, not later when the functional interface method is invoked—because bound references evaluate and capture the receiver object upfront.",
    ]),
    a("Why does `Comparator<T>` remain a `@FunctionalInterface` despite declaring both `compare(T, T)` and `equals(Object)`?", "advanced", [
      "Per JLS §9.8, abstract interface methods matching `public` methods of `java.lang.Object` (`equals`, `hashCode`, `toString`) are ignored when counting abstract SAM methods because every class inherits implementations from `Object`.",
    ]),
    a("Why did Java 11 add `(var a, var b) -> ...` (JEP 323) if `(a, b) -> ...` already inferred types?", "advanced", [
      "Java syntax allows parameter annotations (like `@Nonnull` or `@Deprecated`) only when a type or `var` precedes the parameter name, so `(var x, var y)` enables type inference together with modifiers/annotations.",
    ]),
  ],
  takeaways: [
    "Contrast anonymous classes vs lexical `invokedynamic` lambdas, effectively final stack capture, `andThen` vs `compose`, and bound vs unbound method references.",
  ],
  next: {
    id: "m14-overview",
    label: "Next: Module 14 — Stream API, Collectors and Optional",
    connection: "Put lambdas, method references and functional interfaces to work in expressive data pipelines.",
  },
  references: [
    { title: "The Java Language Specification (§9.8, §15.13, §15.27) & Lambda Translation", author: "Oracle / OpenJDK", year: 2023, note: "Functional interfaces, method references and lambda expressions." },
  ],
});

