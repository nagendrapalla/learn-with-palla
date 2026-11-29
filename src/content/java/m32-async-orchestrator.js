// Module 32, Project 5: CompletableFuture async workflow and retry orchestrator.
import { project, p, h3, table } from "./_kit.js";

export default project({
  id: "m32-async-orchestrator",
  n: 164,
  base: 159,
  module: 32,
  title: "Project 5: CompletableFuture async workflow and retry orchestrator",
  subtitle: "Asynchronous retry loop via exceptionallyCompose, bounded retries, timeouts & thenCombine",
  intro:
    "Transient timeouts and flaky downstream dependencies are normal in distributed systems. Build a pure CompletableFuture retry orchestrator using non-blocking recursive exceptionallyCompose / delayed executors, bounded maxAttempts, orTimeout SLA protection and parallel fan-out.",
  uses: "Modules 25 and 26: CompletableFuture composition, delayedExecutor, exceptionallyCompose (Java 12+) & Virtual Threads",
  minutes: 30,
  objectives: [
    "Retry failing async Supplier<CompletableFuture<T>> stages cleanly using exceptionallyCompose",
    "Schedule non-blocking backoff delays via CompletableFuture.delayedExecutor(delayMs, MILLISECONDS, exec)",
    "Fan out independent dependent workflows with thenCombine and handle total failure gracefully",
  ],
  plan: [
    p("Implement `retryAsync(Supplier<CompletableFuture<T>> action, int attemptsLeft, long delayMs, Executor exec)` non-blockingly cleanly!"),
    h3("Pieces"),
    table(["Method", "Responsibility"],
      ["`retryAsync`", "Tries action cleanly; on exception if attempts remain, schedules delayed retry with `delayedExecutor` + `thenCompose`."],
      ["Workflow fan-out", "Combines two parallel workflows (one flaky recovering cleanly on attempt #2, one instant) with `thenCombine`."],
    ),
  ],
  project: {
    title: "AsyncRetryOrchestratorApp",
    goal: "Retry an async flaky supplier failing twice before succeeding on attempt #3 via `exceptionallyCompose`, combining cleanly with a sibling async call.",
    requirements: [
      "Perform zero blocking `Thread.sleep` loops inside callbacks—use `CompletableFuture.delayedExecutor`",
      "Enforce bounded `maxAttempts` (`>= 1`) cleanly so permanent failures propagate cleanly after exhausting budget",
      "Pass explicit Virtual Thread / worker executor rather than blocking `commonPool`",
    ],
    steps: [
      "Implement `retryAsync(fn, remaining, backoffMs, exec)` cleanly using `exceptionallyCompose`.",
      "Simulate a service throwing on calls 1 & 2 before returning `\"ORDER-OK\"` on call 3.",
      "Combine with a parallel price check via `thenCombine` and print result cleanly.",
    ],
    starter: {
      filename: "AsyncRetryOrchestratorApp.java",
      code: `import java.util.concurrent.*;\n\npublic class AsyncRetryOrchestratorApp {\n    public static void main(String[] args) {\n        // TODO: build non-blocking CompletableFuture retryAsync + thenCombine orchestrator\n    }\n}\n`,
    },
    stretch: [
      "Apply exponential backoff `delayMs * 2` + randomized jitter (`ThreadLocalRandom`).",
      "Attach `.orTimeout(500, TimeUnit.MILLISECONDS)` per attempt cleanly.",
    ],
    solution: {
      since: "22",
      filename: "AsyncRetryOrchestratorApp.java",
      output: "Attempts used: 3\nCombined: ORDER-OK/$49",
      code: `import java.util.concurrent.*;\nimport java.util.concurrent.atomic.AtomicInteger;\nimport java.util.function.Supplier;\n\npublic class AsyncRetryOrchestratorApp {\n    static <T> CompletableFuture<T> retryAsync(\n            Supplier<CompletableFuture<T>> step, int attemptsLeft, long delayMs, Executor exec) {\n        return step.get().exceptionallyCompose(err -> {\n            if (attemptsLeft <= 1) return CompletableFuture.failedFuture(err);\n            Executor delayed = CompletableFuture.delayedExecutor(delayMs, TimeUnit.MILLISECONDS, exec);\n            return CompletableFuture.supplyAsync(() -> null, delayed)\n                .thenCompose(_ -> retryAsync(step, attemptsLeft - 1, delayMs, exec));\n        });\n    }\n\n    public static void main(String[] args) {\n        AtomicInteger attempts = new AtomicInteger();\n        try (var vt = Executors.newVirtualThreadPerTaskExecutor()) {\n            var flakyOrder = retryAsync(() -> CompletableFuture.supplyAsync(() -> {\n                int n = attempts.incrementAndGet();\n                if (n < 3) throw new IllegalStateException("transient-" + n);\n                return "ORDER-OK";\n            }, vt), 3, 10, vt);\n            var priceCall = CompletableFuture.supplyAsync(() -> "$49", vt);\n            String merged = flakyOrder.thenCombine(priceCall, (o, p) -> o + "/" + p).join();\n            System.out.println("Attempts used: " + attempts.get());\n            System.out.println("Combined: " + merged);\n        }\n    }\n}`,
    },
    solutionNote:
      "exceptionallyCompose (added in Java 12) + delayedExecutor builds clean non-blocking retries without tying up threads during wait backoff!",
  },
  extend: [
    "Filter retryable vs fatal exceptions (`Predicate<Throwable>`) so `IllegalArgumentException` fails immediately cleanly without wasting retries!",
    "Track circuit-breaker open state via `AtomicReference<Instant>` cleanly.",
  ],
  takeaways: [
    "`CompletableFuture.exceptionallyCompose` + `delayedExecutor` enables non-blocking exponential backoff cleanly inside Pure Core Java.",
  ],
  next: {
    id: "m32-task-scheduler",
    connection: "Next project: write a dependency-free Priority/DelayQueue Task Scheduler Engine.",
  },
  references: [
    { title: "Java API Documentation — CompletableFuture.exceptionallyCompose & delayedExecutor", author: "Oracle", year: 2024, note: "Java 9/12 async backoff composition primitives." },
  ],
});

