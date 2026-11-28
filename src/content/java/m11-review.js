// Java course, Module 11 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m11-review",
  module: 11,
  title: "Module 11 review: generics, PECS and typed stack",
  intro:
    "Check that you can write generic classes and methods, apply PECS (? extends vs ? super), explain invariance, and trace type erasure and bridge methods.",
  objectives: [
    "Summarise all four lessons of Module 11 from memory",
    "Build GenericStack.java supporting push, pop, peek and PECS pushAll/popAll helpers",
    "Explain why Java chose type erasure rather than C#-style runtime reification",
    "Score at least 12 out of 15 on the Module 11 assessment",
  ],
  ids: [
    "m11-generic-basics",
    "m11-bounds-wildcards",
    "m11-pecs-capture",
    "m11-erasure-restrictions",
  ],
  notes: [
    "Generic classes/methods (<T>) check types in javac, work only with reference types, and pair with <>.",
    "<T extends Bound> unlocks bound methods (class first before & interfaces); generics are invariant; List<?> accepts any List.",
    "PECS: Producer Extends (? extends T) for reading, Consumer Super (? super T) for writing, plus helper capture for List<?>.",
    "Type erasure compiles T to Object/bound, adds synthetic bridge methods, bans new T[] / instanceof List<String>, and motivates @SafeVarargs.",
  ],
  project: {
    short: "Type-Safe Generic Stack",
    block: {
      title: "GenericStackApp.java",
      goal: "Build a `TypedStack<E>` backed by an `ArrayList<E>` supporting `push(E)`, `pop()`, `isEmpty()`, PECS `pushAll(List<? extends E> src)`, and `popAll(List<? super E> dst)`.",
      requirements: [
        "Implement `class TypedStack<E>` with `push`, `pop` (throwing `IllegalStateException` if empty), and `isEmpty`",
        "Implement `pushAll(List<? extends E> src)` (producer extends)",
        "Implement `popAll(List<? super E> dst)` (consumer super)",
        "Demonstrate pushing `List<Integer>` into `TypedStack<Number>` and popping into `List<Object>`",
      ],
      steps: [
        "Back `TypedStack<E>` with a `private final List<E> items = new ArrayList<>();`.",
        "Add `pushAll` looping `for (E item : src) push(item);`.",
        "Add `popAll` looping `while (!isEmpty()) dst.add(pop());`.",
      ],
      starter: {
        filename: "GenericStackApp.java",
        code: `import java.util.*;\n\nclass TypedStack<E> {\n    // TODO: push, pop, pushAll(? extends E), popAll(? super E)\n}\n\npublic class GenericStackApp {\n    public static void main(String[] args) {\n        // TODO: push ints into TypedStack<Number> and pop into List<Object>\n    }\n}\n`,
      },
      stretch: [
        "Add `E peek()` throwing `IllegalStateException` when empty.",
        "Support constructing `TypedStack` directly from `List<? extends E>`.",
      ],
      solution: {
        filename: "GenericStackApp.java",
        stdin: "",
        output: "Popped to Object list: [20, 10]",
        code: `import java.util.*;\n\nclass TypedStack<E> {\n    private final List<E> items = new ArrayList<>();\n\n    void push(E item) { items.add(item); }\n    boolean isEmpty() { return items.isEmpty(); }\n\n    E pop() {\n        if (items.isEmpty()) throw new IllegalStateException("Stack empty");\n        return items.remove(items.size() - 1);\n    }\n\n    void pushAll(List<? extends E> src) {\n        for (E e : src) push(e);\n    }\n\n    void popAll(List<? super E> dst) {\n        while (!isEmpty()) dst.add(pop());\n    }\n}\n\npublic class GenericStackApp {\n    public static void main(String[] args) {\n        TypedStack<Number> stack = new TypedStack<>();\n        List<Integer> ints = List.of(10, 20);\n        stack.pushAll(ints);\n        List<Object> out = new ArrayList<>();\n        stack.popAll(out);\n        System.out.println("Popped to Object list: " + out);\n    }\n}`,
      },
      solutionNote:
        "Notice how pushAll accepts List<Integer> for a TypedStack<Number> and popAll writes into List<Object>—neither would compile without PECS wildcards!",
    },
  },
  real: {
    lead: "Understanding type erasure and heap pollution explains why JDK APIs like Collections and List look the way they do.",
    helps: [
      t("Preserve binary compatibility across JDK upgrades", "When Java 5 added generics in 2004, existing Java 1.4 libraries kept working alongside newly compiled generic callers because erased bytecode signatures matched."),
      t("Avoid subtle runtime ClassCastException on heap pollution", "Avoiding raw types and applying @SafeVarargs properly keeps casts inside javac instead of failing in production."),
    ],
    title: "How Java 5 introduced Generics without breaking 9 years of pre-2004 JVM bytecode",
    text: "Unlike C#, which modified its VM runtime (CLR) for reified generics, Java 5 introduced generics with **migration compatibility** via type erasure so existing non-generic `.class` files, libraries like `ArrayList`, and running JVMs continued working seamlessly. Every generic feature we use today—bounded wildcards, bridge methods, and `@SafeVarargs`—follows directly from that single compatibility engineering trade-off.",
    takeaway: "Use parameterized types everywhere, reserve raw types for zero new code, and follow PECS on API boundaries.",
    tryIt: [
      "Compile a tiny generic class and run `javap -p MySubclass` to observe the compiler-generated synthetic bridge method.",
    ],
  },
  quiz: [
    q("concept", "Why are Java generics **invariant** (`List<Integer>` is NOT a subtype of `List<Number>`)?", [
      "To prevent inserting a Double through a List<Number> alias into a List<Integer> at compile time.",
      "Because Integer does not extend Number.",
      "Because generics do not support inheritance.",
      "Because List is final.",
    ], 0, "Invariance stops runtime type corruption before it can occur."),
    q("concept", "According to PECS, which wildcard belongs on a `List` parameter you only **read** `Number` items from?", [
      "List<? extends Number>",
      "List<? super Number>",
      "List<Number>",
      "List<Object>",
    ], 0, "Producer Extends: ? extends Number lets List<Integer> and List<Double> produce Number values safely."),
    q("concept", "Which keyword is used for *both* class and interface constraints in `<T ...>` type parameter bounds?", [
      "extends",
      "implements",
      "super",
      "permits",
    ], 0, "Type parameter bounds always use extends (with any class bound placed first before & interfaces)."),
    q("concept", "What does `new ArrayList<String>().getClass() == new ArrayList<Integer>().getClass()` evaluate to at runtime?", [
      "true, because type arguments are erased in compiled bytecode.",
      "false, because String != Integer.",
      "Compile error.",
      "Throws ClassCastException.",
    ], 0, "Type erasure strips <String> and <Integer>, leaving the single runtime ArrayList class."),
    q("concept", "Which expression is **legal** in Java?", [
      "obj instanceof List<?>",
      "obj instanceof List<String>",
      "new T()",
      "new T[10]",
    ], 0, "Unbounded wildcard List<?> makes no uncheckable element-type assumption at runtime."),
    q("concept", "What does `@SafeVarargs` promise to the Java compiler?", [
      "The generic varargs method will not corrupt or leak its underlying array to cause heap pollution.",
      "All arguments are non-null automatically.",
      "The method is thread-safe.",
      "The array becomes immutable at runtime.",
    ], 0, "Apply @SafeVarargs only on static, final, or private methods that neither store invalid types into nor return the varargs array."),
    q("concept", "In multiple bounds `<T extends A & B>`, what rule applies if `A` or `B` is a class?", [
      "At most one bound may be a class, and it must appear first.",
      "Classes must appear last.",
      "You can list two classes with &.",
      "Only interfaces are allowed.",
    ], 0, "Single class inheritance allows at most one class bound, placed first."),

    qs("You write `void addItem(List<? extends Number> list)` and try `list.add(5);`.",
      "Why does `javac` refuse `list.add(5)`?", [
        "list might be a List<Double> at runtime, so adding Integer into ? extends Number is unsafe (use ? super Integer instead).",
        "Number is abstract.",
        "Integer does not extend Number.",
        "5 is not autoboxed inside wildcards.",
      ], 0, "You cannot add non-null items into a ? extends T producer."),
    qs("You write `List<Object> dest = new ArrayList<>();` and pass `dest` to `void fill(List<? super Integer> target)`.",
      "What type does `target.get(0)` return inside `fill`?", [
        "Object, because the lower-bounded list might hold Objects or Numbers.",
        "Integer",
        "Number",
        "Compile error: cannot call get() on ? super",
      ], 0, "Only Object is guaranteed as a common supertype when reading from ? super Integer."),
    qs("Two overloaded methods `void log(List<String> a)` and `void log(List<Integer> b)` sit in the same class.",
      "What happens at compile time?", [
        "Compile error: both methods erase to log(List) with identical bytecode signatures.",
        "javac picks the right overload per argument.",
        "It fails only at runtime.",
        "Works cleanly on Java 21+.",
      ], 0, "Type erasure collapses both signatures into log(List)."),
    qs("A class writes `Box<String> b = new Box(\"text\");` forgetting the `<>` diamond.",
      "What does `javac` warn about?", [
        "Unchecked / raw-type usage because new Box(\"text\") drops type arguments instead of inferring <String>.",
        "Nothing; Java infers <> automatically even without <>.",
        "Syntax error.",
        "String becomes Object.",
      ], 0, "Write new Box<>(\"text\") to invoke diamond inference cleanly."),
    qs("You pass `List<String>` through an old raw `List` helper that inserts `Integer 42`.",
      "When does `ClassCastException` occur?", [
      "Later when generic code reads an item out of the List<String> and hits the compiler-inserted (String) cast.",
      "Immediately inside raw.add(42).",
      "Never; 42 turns into \"42\".",
      "At compile time.",
    ], 0, "Heap pollution fails lazily when generic code extracts the corrupted element."),

    q("advanced", "Why does `javac` emit synthetic **bridge methods** for generic subclasses?", [
      "So overriding a generic method (e.g. compareTo(Integer) overriding Comparable<Integer>.compareTo(Object)) still dispatches dynamically after type erasure.",
      "To convert primitives into wrappers automatically.",
      "To enforce PECS at runtime.",
      "To support multiple class inheritance.",
    ], 0, "Bridge methods forward erased Object-typed virtual calls onto the typed subclass override."),
    q("advanced", "How do you swap two items inside `List<?> list` without raw-type casts?", [
      "Delegate to a private helper `<T> void swapHelper(List<T> list, int i, int j)` using wildcard capture.",
      "Use list.set(i, (Object) list.get(j)).",
      "You cannot swap items in List<?>.",
      "Cast list to List<Object>.",
    ], 0, "Wildcard capture binds ? to a temporary type parameter T inside a helper method."),
    q("advanced", "Why can't you declare a `static T instance;` field inside `class Box<T>`?", [
      "A static field is shared across all Box instances (Box<String> and Box<Integer> share one class at runtime), so T has no meaning at static scope.",
      "Generics forbid all static members.",
      "Static fields cannot hold Objects.",
      "javac disables static in generic files.",
    ], 0, "Static fields and methods cannot reference the class-level type parameter T (declare `<U> static` methods instead)."),
  ],
  takeaways: [
    "Apply PECS (`? extends` producer, `? super` consumer), keep raw types out, and remember everything erases at compile time.",
  ],
  next: {
    id: "m11-interview",
    label: "Next: Module 11 interview questions",
    connection: "Practise explaining invariance, PECS, type erasure, bridge methods and heap pollution out loud.",
  },
  references: [
    { title: "Effective Java (3rd ed.), Chapter 5 — Generics (Items 26–33)", author: "Joshua Bloch", year: 2018, note: "Raw types, @SafeVarargs, PECS and heterogeneous containers." },
  ],
});

