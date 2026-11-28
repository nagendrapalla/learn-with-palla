// Module 32, Project 9: Annotation and reflection-driven CLI command router.
import { project, p, h3, table } from "./_kit.js";

export default project({
  id: "m32-reflection-router",
  n: 168,
  base: 159,
  module: 32,
  title: "Project 9: Annotation and reflection-driven CLI command router",
  subtitle: "@Command/@Param annotations, startup MethodHandle registration & strongly typed parameter coercion",
  intro:
    "Build a zero-dependency declarative CLI router inspired by modern command frameworks: scan handler methods annotated with @Command at startup, bind and convert typed arguments (String, int, boolean), cache MethodHandles cleanly for fast invocation, and auto-generate a sorted help screen!",
  uses: "Modules 17 and 27: Custom RUNTIME annotations, MethodHandles.Lookup unreflect, type coercion & dynamic dispatch",
  minutes: 35,
  objectives: [
    "Register handler methods once at startup into a fast immutable Map<String, Route> rather than scanning reflection per command!",
    "Convert string CLI tokens into int / boolean / String method arguments safely with clear error feedback",
    "Avoid reflection invoke overhead cleanly using MethodHandles.lookup().unreflect(method)",
  ],
  plan: [
    p("Separate startup discovery (`Router.register(handlerInstance)`) from runtime dispatch (`router.dispatch(line)`)."),
    h3("Pieces"),
    table(["Piece", "Responsibility"],
      ["`@Command(name, desc)`", "`RUNTIME` method annotation registering subcommands cleanly."],
      ["`Route` record", "Stores sorted route metadata, parameter types and cached `MethodHandle`."],
      ["`dispatch(line)`", "Splits line tokens, coerces `int`/`boolean`/`String` args, handles `help` automatically."],
    ),
  ],
  project: {
    title: "CliCommandRouterApp",
    goal: "Route `help`, `sum 12 30`, `greet Alice true`, and unknown commands cleanly through an annotation + `MethodHandle` dispatcher.",
    requirements: [
      "Annotate subcommands with `@Retention(RetentionPolicy.RUNTIME) @Target(ElementType.METHOD)` `@Command`",
      "Cache `MethodHandles.lookup().unreflect(method).bindTo(target)` at registration cleanly (no `setAccessible` needed on public methods!)",
      "Validate argument count & parse errors politely without uncaught reflection traces",
    ],
    steps: [
      "Declare `@Command(String name, String help)`.",
      "Build `CommandRouter` mapping sorted route names to cached bound `MethodHandle` + parameter array.",
      "Dispatch `" + "sum 12 30" + "`, `" + "greet Ada true" + "`, and `" + "help" + "` cleanly.",
    ],
    starter: {
      filename: "CliCommandRouterApp.java",
      code: `import java.lang.annotation.*;\nimport java.lang.invoke.*;\n\npublic class CliCommandRouterApp {\n    public static void main(String[] args) throws Throwable {\n        // TODO: build @Command annotation router caching MethodHandles at registration time\n    }\n}\n`,
    },
    stretch: [
      "Add `@DefaultValue(\"...\")` parameter annotations cleanly for optional flags.",
      "Support enum parameter coercion automatically via `Enum.valueOf` cleanly.",
    ],
    solution: {
      filename: "CliCommandRouterApp.java",
      output: "Commands: [greet, sum]\nsum -> 42\ngreet -> ADA!\nUnknown command: ping",
      code: `import java.lang.annotation.*;\nimport java.lang.invoke.*;\nimport java.lang.reflect.Method;\nimport java.util.*;\n\npublic class CliCommandRouterApp {\n    @Retention(RetentionPolicy.RUNTIME) @Target(ElementType.METHOD)\n    @interface Command { String value(); }\n\n    public static class Commands {\n        @Command("sum") public String sum(int a, int b) { return Integer.toString(a + b); }\n        @Command("greet") public String greet(String name, boolean loud) {\n            return (loud ? name.toUpperCase() : name) + "!";\n        }\n    }\n\n    record Route(String name, Class<?>[] params, MethodHandle mh) {}\n\n    static class Router {\n        private final Map<String, Route> routes = new TreeMap<>();\n        Router(Object target) throws IllegalAccessException {\n            MethodHandles.Lookup lk = MethodHandles.lookup();\n            for (Method m : target.getClass().getDeclaredMethods()) {\n                Command c = m.getAnnotation(Command.class);\n                if (c != null) {\n                    MethodHandle bound = lk.unreflect(m).bindTo(target);\n                    routes.put(c.value(), new Route(c.value(), m.getParameterTypes(), bound));\n                }\n            }\n        }\n        Object coerce(Class<?> type, String tok) {\n            if (type == int.class) return Integer.parseInt(tok);\n            if (type == boolean.class) return Boolean.parseBoolean(tok);\n            return tok;\n        }\n        String execute(String line) throws Throwable {\n            String[] toks = line.trim().split("\\\\s+");\n            if (toks[0].equals("help")) return "Commands: " + routes.keySet();\n            Route r = routes.get(toks[0]);\n            if (r == null) return "Unknown command: " + toks[0];\n            Object[] args = new Object[r.params().length];\n            for (int i = 0; i < args.length; i++) args[i] = coerce(r.params()[i], toks[i + 1]);\n            return Objects.toString(r.mh().invokeWithArguments(args));\n        }\n    }\n\n    public static void main(String[] args) throws Throwable {\n        Router router = new Router(new Commands());\n        System.out.println(router.execute("help"));\n        System.out.println("sum -> " + router.execute("sum 12 30"));\n        System.out.println("greet -> " + router.execute("greet Ada true"));\n        System.out.println(router.execute("ping"));\n    }\n}`,
    },
    solutionNote:
      "Startup lookup unreflect().bindTo(target) checks visibility ONCE—so dispatching subcommands runs with cached MethodHandles and zero reflection scans!",
  },
  extend: [
    "Parse `--flag=val` named options using `@Option(String value)` parameter annotations cleanly.",
    "Support `LocalDate` and `Duration` coercions directly inside `coerce(...)`.",
  ],
  takeaways: [
    "Scan annotations ONCE at startup cleanly and cache compiled `MethodHandle`s into an immutable map for fast dispatch.",
    "Always respect JPMS encapsulation by keeping annotated command handlers/classes accessible publicly.",
  ],
  next: {
    id: "m32-rate-limiter",
    connection: "Next project: finish Level 3 with a lock-free sliding-window / token-bucket Rate Limiter using AtomicReference CAS.",
  },
  references: [
    { title: "Java API Documentation — MethodHandles.Lookup.unreflect & Annotations", author: "Oracle", year: 2024, note: "Cached dynamic dispatch in Pure Core Java." },
  ],
});

