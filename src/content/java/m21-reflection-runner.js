// Module 21, Project 8: Plain-Java reflection validator and test runner.
import { project, p, h3, table } from "./_kit.js";

export default project({
  id: "m21-reflection-runner",
  n: 103,
  base: 95,
  module: 21,
  title: "Project 8: Plain-Java reflection validator and test runner",
  subtitle: "Custom @UnitTest/@BeforeEach annotations, MethodHandles/reflection discovery and failure reports",
  intro:
    "Build a miniature dependency-free test engine inspired by JUnit: discover methods annotated with custom @Check annotations using runtime reflection, instantiate fresh test objects per case, catch InvocationTargetException cleanly, and print a detailed pass/fail summary.",
  uses: "Modules 17 and 20: Custom @Retention(RUNTIME) annotations, Constructor.newInstance, InvocationTargetException and plain assertions",
  minutes: 30,
  objectives: [
    "Declare @Retention(RetentionPolicy.RUNTIME) @Target(ElementType.METHOD) annotations (@Check, @BeforeEach)",
    "Isolate per-test state by constructing a fresh test instance via getDeclaredConstructor().newInstance()",
    "Unwrap InvocationTargetException.getCause() accurately so Assert failures report true causes",
  ],
  plan: [
    p("Order discovered `@Check` methods deterministically by method name so test reports never flap across JVM runs."),
    h3("Pieces"),
    table(["Piece", "Role"],
      ["`@Check(name)` / `@BeforeEach`", "Runtime-retained test lifecycle annotations"],
      ["`Runner.execute(Class<?>)`", "Sorts annotated methods, runs `@BeforeEach`, invokes `@Check`, counts passes & failures"],
    ),
  ],
  project: {
    title: "ReflectionTestRunnerApp",
    goal: "Discover `@BeforeEach` and `@Check` methods reflectively on a test suite class, isolate instances per test, unwrap `InvocationTargetException`, and print summary totals.",
    requirements: [
      "Use `@Retention(RetentionPolicy.RUNTIME)` on `@BeforeEach` and `@Check`",
      "Create a fresh instance per `@Check` test via `getDeclaredConstructor().newInstance()`",
      "Sort test methods alphabetically for deterministic output order",
    ],
    steps: [
      "Declare `@BeforeEach` and `@Check` annotations.",
      "Write `runSuite(Class<?> suite)` collecting sorted `@Check` and `@BeforeEach` methods.",
      "Verify 2 passing and 1 failing check report accurately.",
    ],
    starter: {
      filename: "ReflectionTestRunnerApp.java",
      code: `import java.lang.annotation.*;\nimport java.lang.reflect.*;\n\npublic class ReflectionTestRunnerApp {\n    public static void main(String[] args) throws Exception {\n        // TODO: define @BeforeEach/@Check annotations and run suite reflectively\n    }\n}\n`,
    },
    stretch: [
      "Add `@ExpectThrows(Class<? extends Throwable> value)` verifying expected exception types cleanly.",
      "Track microsecond elapsed time per test method.",
    ],
    solution: {
      filename: "ReflectionTestRunnerApp.java",
      output: "PASS addWorks\nFAIL brokenCase: expected 5\nPASS zeroSafe\nTotal: 2 passed, 1 failed",
      code: `import java.lang.annotation.*;\nimport java.lang.reflect.*;\nimport java.util.*;\n\npublic class ReflectionTestRunnerApp {\n    @Retention(RetentionPolicy.RUNTIME) @Target(ElementType.METHOD) @interface BeforeEach {}\n    @Retention(RetentionPolicy.RUNTIME) @Target(ElementType.METHOD) @interface Check {}\n\n    public static class MathSuite {\n        int base;\n        @BeforeEach void setup() { base = 10; }\n        @Check void addWorks() { if (base + 5 != 15) throw new AssertionError("math"); }\n        @Check void zeroSafe() { if (base + 0 != 10) throw new AssertionError("zero"); }\n        @Check void brokenCase() { throw new AssertionError("expected 5"); }\n    }\n\n    public static void main(String[] args) throws Exception {\n        List<Method> befores = Arrays.stream(MathSuite.class.getDeclaredMethods())\n            .filter(m -> m.isAnnotationPresent(BeforeEach.class)).toList();\n        List<Method> tests = Arrays.stream(MathSuite.class.getDeclaredMethods())\n            .filter(m -> m.isAnnotationPresent(Check.class))\n            .sorted(Comparator.comparing(Method::getName))\n            .toList();\n        int passed = 0, failed = 0;\n        for (Method t : tests) {\n            Object instance = MathSuite.class.getDeclaredConstructor().newInstance();\n            try {\n                for (Method b : befores) b.invoke(instance);\n                t.invoke(instance);\n                System.out.println("PASS " + t.getName());\n                passed++;\n            } catch (InvocationTargetException e) {\n                System.out.println("FAIL " + t.getName() + ": " + e.getCause().getMessage());\n                failed++;\n            }\n        }\n        System.out.println("Total: " + passed + " passed, " + failed + " failed");\n    }\n}`,
    },
    solutionNote:
      "Class.getDeclaredMethods() order is NOT guaranteed across JVM runs—sorting by Method::getName makes runner output deterministic.",
  },
  extend: [
    "Support `@ParameterizedValues(int[] value)` invoking a test method once per input.",
    "Support `@Disabled(\"reason\")` skipping flagged methods and printing `SKIP`.",
  ],
  takeaways: [
    "Reflection test runners construct a fresh test instance per case and sort `getDeclaredMethods()` explicitly for repeatability.",
    "Always unwrap `InvocationTargetException.getCause()` when reporting test failures.",
  ],
  next: {
    id: "m21-interview",
    connection: "Wrap up Level 2 with a cross-module synthesis interview before entering Level 3: Advanced Java & JVM Internals.",
  },
  references: [
    { title: "Java API Documentation — java.lang.reflect & Annotations", author: "Oracle", year: 2024, note: "Constructor.newInstance and InvocationTargetException." },
  ],
});

