// Java course, Module 17 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m17-review",
  module: 17,
  title: "Module 17 review: Regex, Annotations and Reflection",
  intro:
    "Check that you pre-compile regex patterns safely without ReDoS traps, apply @Retention(RetentionPolicy.RUNTIME) properly, respect strong encapsulation, and combine annotations + reflection cleanly.",
  objectives: [
    "Summarise all four lessons of Module 17 from memory",
    "Build MiniValidatorApp.java combining custom @NotBlank/@Range annotations, reflection and regex",
    "Explain why Java 17/26 locked down deep reflection (--add-opens) and final-field writes",
    "Score at least 12 out of 15 on the Module 17 assessment",
  ],
  ids: [
    "m17-regex-pattern-matcher",
    "m17-annotations",
    "m17-reflection-and-encapsulation",
    "m17-proxies-methodhandles",
  ],
  notes: [
    "Compile Patterns into static final constants, distinguish matches() from find(), use reluctant/possessive quantifiers to avoid ReDoS.",
    "Default annotation @Retention is CLASS; runtime reflection requires RetentionPolicy.RUNTIME; repeatable tags use getAnnotationsByType.",
    "getMethods() fetches public inherited members while getDeclaredFields/Methods inspect own non-public members; strong encapsulation blocks cross-module setAccessible.",
    "Proxy works on interfaces via InvocationHandler; MethodHandles check access at lookup time so static final handles JIT-inline fast.",
  ],
  project: {
    short: "Annotation & Regex Record Validator",
    block: {
      title: "MiniValidatorApp.java",
      goal: "Build a pure Core Java `@Matches(regex)` + `@Positive` validation engine using `RecordComponent` and `MethodHandles`/Reflection, without external libraries.",
      requirements: [
        "Define `@Retention(RetentionPolicy.RUNTIME)` annotations `@Matches(String value)` and `@Positive`",
        "Inspect `record` components via `type.getRecordComponents()` and invoke their accessor methods",
        "Validate values against `Pattern` or `> 0` and collect human-readable error strings",
      ],
      steps: [
        "Declare `@Matches` and `@Positive` targeting record components.",
        "Implement `List<String> validate(Object recordObj)` walking `getRecordComponents()`.",
        "Run against a valid and invalid `Signup` record in `main`.",
      ],
      starter: {
        filename: "MiniValidatorApp.java",
        code: `import java.lang.annotation.*;\n\npublic class MiniValidatorApp {\n    // TODO: declare @Matches, @Positive, record Signup, and static validate(Object)\n}\n`,
      },
      stretch: [
        "Cache compiled `Pattern` instances in a `ConcurrentHashMap<String, Pattern>` so validation never recompiles regexes.",
        "Add `@MinLength(int value)`.",
      ],
      solution: {
        filename: "MiniValidatorApp.java",
        output: "Errors 1: []\nErrors 2: [user, age]",
        code: `import java.lang.annotation.*;\nimport java.lang.reflect.RecordComponent;\nimport java.util.*;\nimport java.util.regex.Pattern;\n\npublic class MiniValidatorApp {\n    @Retention(RetentionPolicy.RUNTIME) @Target(ElementType.RECORD_COMPONENT)\n    @interface Matches { String value(); }\n\n    @Retention(RetentionPolicy.RUNTIME) @Target(ElementType.RECORD_COMPONENT)\n    @interface Positive {}\n\n    record Signup(@Matches("^[a-z]{3,12}$") String user, @Positive int age) {}\n\n    static List<String> validate(Object obj) throws Exception {\n        List<String> errs = new ArrayList<>();\n        for (RecordComponent rc : obj.getClass().getRecordComponents()) {\n            Object v = rc.getAccessor().invoke(obj);\n            Matches m = rc.getAnnotation(Matches.class);\n            if (m != null && (v == null || !Pattern.matches(m.value(), v.toString()))) errs.add(rc.getName());\n            if (rc.isAnnotationPresent(Positive.class) && (!(v instanceof Integer i) || i <= 0)) errs.add(rc.getName());\n        }\n        return errs;\n    }\n\n    public static void main(String[] args) throws Exception {\n        System.out.println("Errors 1: " + validate(new Signup("alice", 25)));\n        System.out.println("Errors 2: " + validate(new Signup("A1", 0)));\n    }\n}`,
      },
      solutionNote:
        "Inspecting RecordComponents uses their public accessor methods—no setAccessible(true) needed at all!",
    },
  },
  real: {
    lead: "In older JDKs, frameworks quietly ran setAccessible(true) into java.base internals—until Java 17–26 enforced module boundaries and JEP 500 flagged final-field mutation.",
    helps: [
      t("Encapsulation keeps JVM security and upgrades safe", "Blocking silent reflective access into String, Unsafe or internal classes lets JDK engineers refactor HotSpot without breaking apps."),
      t("RecordComponent eliminates private-field hacking", "Modern records expose typed schema accessors publicly by design."),
    ],
    title: "Why Java 16–26 closed the --illegal-access door and guarded final fields",
    text: "Throughout Java 8, serializers frequently called `field.setAccessible(true)` on `java.base` internals like `String.value` and mutated `final` fields directly after construction. That broke **JMM `final` freeze guarantees**, crashed compact-string assumptions across JDK upgrades, and prevented JIT optimizations from trusting `final` values. Starting in **Java 16/17 (JEP 396/403)**, cross-module `setAccessible` throws `InaccessibleObjectException` unless explicitly unlocked via `--add-opens`, and **Java 26 (JEP 500)** warns when mutating `final` fields ahead of disallowing it by default.",
    takeaway: "Use `RecordComponent`, constructors, `MethodHandles.privateLookupIn` (only where authorized) and public APIs instead of deep reflection hacks.",
    tryIt: [
      "Note why `MiniValidatorApp` above never calls `setAccessible(true)`: `RecordComponent.getAccessor()` invokes public record accessors.",
    ],
  },
  quiz: [
    q("concept", "Why should `Pattern.compile(...)` live in a `private static final` field instead of inside a hot method?", [
      "Compiling a regex into an NFA engine on every call wastes CPU and allocates objects; compiled Pattern instances are thread-safe and reusable.",
      "Pattern is not thread-safe so it must be static.",
      "Java only compiles 10 patterns per JVM.",
      "Regexes fail to match numbers unless static.",
    ], 0, "Pattern is immutable and thread-safe; Matcher is the short-lived per-input object."),
    q("concept", "What is the difference between `Matcher.matches()` and `Matcher.find()`?", [
      "matches() requires the ENTIRE input string to match; find() scans for the NEXT matching subsequence.",
      "find() compiles faster than matches().",
      "matches() only works on digits.",
      "Both always produce identical booleans.",
    ], 0, "Always anchor or call matches() when validating a complete field."),
    q("concept", "Which quantifier behavior stops exponential ReDoS backtracking on ambiguous patterns?", [
      "Possessive quantifiers (e.g. a++ or .*+) or non-overlapping character classes",
      "Greedy quantifiers (a+)",
      "Repeatedly recompiling the pattern",
      "Using Matcher.reset()",
    ], 0, "Possessive quantifiers never surrender matched characters on backtrack."),
    q("concept", "What is the default `@Retention` policy if you omit `@Retention` on a custom `@interface`?", [
      "RetentionPolicy.CLASS (stored in bytecode, NOT visible to runtime reflection)",
      "RetentionPolicy.RUNTIME",
      "RetentionPolicy.SOURCE",
      "Compilation fails",
    ], 0, "Omitting @Retention defaults to CLASS, which makes runtime getAnnotation() return null."),
    q("concept", "When inspecting a `@Repeatable` annotation at runtime, which method retrieves all stacked annotations?", [
      "getAnnotationsByType(MyAnn.class)",
      "getAnnotation(MyAnn.class)",
      "getDeclaredFields()",
      "getRepeatable()",
    ], 0, "getAnnotation(MyAnn.class) returns null once multiple annotations compile into the container annotation."),
    q("concept", "How do `Class.getMethods()` and `Class.getDeclaredMethods()` differ?", [
      "getMethods() returns all public methods (including inherited Object/superclass methods); getDeclaredMethods() returns all visibilities declared directly on that class only.",
      "getDeclaredMethods() includes Object.toString() on every class.",
      "getMethods() returns private methods too.",
      "They are aliases.",
    ], 0, "Combine superclass walking with getDeclaredMethods() if you need inherited non-public methods."),
    q("concept", "Why is `Proxy.newProxyInstance(...)` limited to Java interfaces?", [
      "Because JDK dynamic proxies synthesize a subclass of java.lang.reflect.Proxy, and Java allows only single class inheritance.",
      "Because concrete classes have no fields.",
      "Because JVM forbids subclassing altogether.",
      "Because Proxy predates objects.",
    ], 0, "Every dynamic proxy already extends java.lang.reflect.Proxy, so it can only implement interfaces."),
    q("concept", "What advantage does `MethodHandles.lookup()` offer over `java.lang.reflect.Method`?", [
      "Access checks run once at lookup time rather than every invoke, and static final MethodHandles can be JIT-inlined via invokeExact.",
      "MethodHandles bypass private checks automatically across modules.",
      "MethodHandles eliminate exceptions at compile time.",
      "MethodHandles work only in JShell.",
    ], 0, "MethodHandles align with JVM invokedynamic optimization."),

    qs("Code parses `<a>x</a><a>y</a>` using `Pattern.compile(\"<a>.*</a>\")`.",
      "What does `.group()` match first?", [
        "The whole \"<a>x</a><a>y</a>\" because .* is greedy.",
        "Only \"<a>x</a>\".",
        "\"x\" only.",
        "Throws IllegalStateException.",
      ], 0, "Switch to reluctant .*? (<a>.*?</a>) to match each individual tag span."),
    qs("A method called via `method.invoke(obj)` throws `IllegalStateException`.",
      "What exception actually propagates out of `method.invoke`?", [
        "InvocationTargetException wrapping IllegalStateException as its getCause().",
        "IllegalStateException directly.",
        "IllegalAccessException.",
        "NoSuchMethodException.",
      ], 0, "Check e.getCause() inside catch (InvocationTargetException e)."),
    qs("Inside an `InvocationHandler`, someone writes `System.out.println(\"Calling \" + proxy)` (`proxy.toString()`).",
      "What happens when a caller invokes any method on `proxy`?", [
        "Infinite recursion -> StackOverflowError because proxy.toString() re-enters InvocationHandler.invoke!",
        "Prints the target object's class name cleanly.",
        "Throws UnsupportedOperationException.",
        "Skips Object methods automatically.",
      ], 0, "Invoke Object methods on target or handle them explicitly in InvocationHandler."),
    qs("Library code on Java 21 tries `String.class.getDeclaredField(\"value\").setAccessible(true)` with no JVM flags.",
      "What happens?", [
        "Throws InaccessibleObjectException due to JPMS strong encapsulation of java.base.",
        "Succeeds quietly.",
        "Only warns at compile time.",
        "Turns String into a char[].",
      ], 0, "Cross-module deep reflection requires explicit operator opt-in via --add-opens."),

    q("advanced", "Why does Java 26 (JEP 500) issue warnings before blocking reflective mutation of `final` fields?", [
      "Mutating final fields breaks JMM freeze safety and invalidates JIT constant-folding assumptions (and breaks AOT/records integrity).",
      "Because final fields take twice as much heap space.",
      "To forbid constructors from initializing final fields.",
      "Only because of Proxy limits.",
    ], 0, "JIT compilers optimize assuming truly final fields never change after construction."),
    q("advanced", "Lookahead `(?<=\\$)\\d+` matches `42` inside `\"$42\"`. Which characters are consumed into `m.group()`?", [
      "Only \"42\"—lookbehind (?<=\\$) asserts '$' immediately precedes without including '$' in the match!",
      "\"$42\"",
      "Only \"$\"",
      "Lookbehind throws syntax error for '$'.",
    ], 0, "Lookarounds are zero-width assertions that do not become part of m.group()."),
    q("advanced", "Which `Annotation` target restricts an annotation strictly to fields and record components?", [
      "@Target({ElementType.FIELD, ElementType.RECORD_COMPONENT})",
      "@Retention(ElementType.FIELD)",
      "@Target(ElementType.CLASS)",
      "@Repeatable(ElementType.FIELD)",
    ], 0, "Record components have their own ElementType.RECORD_COMPONENT target."),
  ],
  takeaways: [
    "Hoist `Pattern`, annotate with explicit `@Retention(RUNTIME)` and `@Target`, prefer `RecordComponent`/`MethodHandles` over deep `setAccessible` hacks.",
  ],
  next: {
    id: "m17-interview",
    label: "Next: Module 17 interview questions",
    connection: "Practise answering ReDoS, RetentionPolicy, InvocationTargetException, --add-opens and MethodHandles questions.",
  },
  references: [
    { title: "Java API Documentation — Pattern, Reflection & MethodHandles", author: "Oracle", year: 2025, note: "Authoritative regex, reflection and encapsulation specs." },
  ],
});

