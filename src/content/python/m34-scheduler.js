// Module 34, Project 6: Task scheduling system.
import { project, p, h3, ul, ol, t, note, warn, code, table } from "./_kit.js";

export default project({
  id: "m34-scheduler", n: 177, base: 171, module: 34,
  title: "Project 6: a task scheduling system",
  subtitle: "Task scheduling system",
  intro: "Build systems, data pipelines and deployment tools all share a problem: tasks that depend on one another must run in a valid order, some matter more than others, some fail and should be retried, and a task whose dependency failed should not run at all. This project builds that scheduler, with graphlib for the ordering, a heap for the priorities, and clear rules for retries and skipping.",
  uses: "Modules 13, 15, 16, 20: dictionaries, heapq, graphlib, exceptions and lambda",
  minutes: 40,
  objectives: ["Order tasks by their dependencies with graphlib.TopologicalSorter", "Choose among ready tasks by priority with heapq", "Retry a failing task a limited number of times", "Skip the tasks that depend on a failure", "Detect a cycle in the dependencies"],
  plan: [
    p("The scheduler has two jobs that can be kept apart: deciding the order, and running the tasks."), h3("Order"), p("TopologicalSorter gives the tasks that are ready, those whose dependencies are done. When several are ready at once, a heap picks the one with the lowest priority number first. Calling done on a task makes the tasks that depend on it ready."), h3("Running"), ul("A task is called, and if it raises, it is tried again, up to its number of retries.", "If it still fails, it is marked as failed, and the tasks that depend on it are skipped, and marked as failed too, so that their dependants are skipped in turn.", "The result is a log with one line for each task."), note("A cycle is a bug in the plan", "If a depends on b and b depends on a, no order exists. graphlib raises CycleError, and the scheduler should say so, and not hang."),
  ],
  project: {
    title: "Task scheduling system",
    goal: "A scheduler that runs six tasks in an order that respects dependencies and priorities, retries a flaky task, skips the tasks that depend on a failure, and detects a dependency cycle.",
    requirements: ["Starts with a docstring, and every class and method has one", "add records the action, the dependencies, the priority and the retries", "order returns the names in a valid order, using TopologicalSorter and heapq", "run returns a log line for each task: ok, ok after n retries, failed or skipped", "CycleError from graphlib is caught and reported by main", "main shows the order, the log and the cycle check"],
    steps: ["Write add, and store tasks in a dictionary.", "Write order with TopologicalSorter, and print it.", "Add the priority with a heap.", "Write run, with retries and skipping.", "Add a cycle on purpose, and catch it."],
    starter: { filename: "scheduler.py", code: "\"\"\"...\"\"\"\nimport graphlib\nimport heapq\n\n\nclass Scheduler:\n    def __init__(self):\n        self.tasks = {}\n\n    def add(self, name, action, after=(), priority=5, retries=0):\n        ...\n" },
    stretch: ["Run independent tasks at the same time, in a thread pool.", "Add a time limit for each task.", "Draw the dependency graph as text."],
    solution: { filename: "scheduler.py", output: `order: ['build', 'lint', 'test', 'report', 'upload', 'notify']
build: ok
lint: ok
test: ok
report: failed (bad data)
upload: ok after 2 retries
notify: skipped
cycle detected`, code: `"""A task scheduler: dependencies, priorities, retries and a clock that tests control."""
import graphlib
import heapq


class Scheduler:
    def __init__(self):
        self.tasks = {}

    def add(self, name, action, after=(), priority=5, retries=0):
        self.tasks[name] = {"action": action, "after": tuple(after), "priority": priority, "retries": retries}

    def order(self):
        """A valid order of names. Among tasks that are ready, lower priority numbers go first."""
        sorter = graphlib.TopologicalSorter({name: task["after"] for name, task in self.tasks.items()})
        sorter.prepare()
        result = []
        while sorter.is_active():
            ready = [(self.tasks[name]["priority"], name) for name in sorter.get_ready()]
            heapq.heapify(ready)
            while ready:
                _, name = heapq.heappop(ready)
                result.append(name)
                sorter.done(name)
        return result

    def run(self):
        """Run every task in order. A failed task is retried, and its dependants are skipped if it still fails."""
        log, failed = [], set()
        for name in self.order():
            task = self.tasks[name]
            if any(dep in failed for dep in task["after"]):
                log.append(f"{name}: skipped")
                failed.add(name)
                continue
            for attempt in range(task["retries"] + 1):
                try:
                    task["action"]()
                    log.append(f"{name}: ok" + (f" after {attempt} retries" if attempt else ""))
                    break
                except Exception as error:
                    if attempt == task["retries"]:
                        log.append(f"{name}: failed ({error})")
                        failed.add(name)
        return log


def main():
    attempts = {"upload": 0}

    def flaky_upload():
        attempts["upload"] += 1
        if attempts["upload"] < 3:
            raise RuntimeError("network")

    def always_fails():
        raise ValueError("bad data")

    s = Scheduler()
    s.add("build", lambda: None, priority=1)
    s.add("lint", lambda: None, priority=3)
    s.add("test", lambda: None, after=["build"], priority=2)
    s.add("upload", flaky_upload, after=["test", "lint"], retries=2)
    s.add("report", always_fails, after=["test"])
    s.add("notify", lambda: None, after=["report"])
    print("order:", s.order())
    for line in s.run():
        print(line)
    try:
        s.add("a", lambda: None, after=["b"])
        s.add("b", lambda: None, after=["a"])
        s.order()
    except graphlib.CycleError:
        print("cycle detected")


if __name__ == "__main__":
    main()` },
    solutionNote: "Separating the order from the running keeps both simple, and makes the order testable on its own. Skipping is passed down the graph by marking skipped tasks as failed. In a real system tasks would run in parallel, and the same order would decide what may start. There are many correct answers.",
  },
  extend: ["Read the tasks from a JSON file.", "Print how long each task took.", "Run the tasks of each ready group in a thread pool."],
  takeaways: ["The order of tasks is a topological sort of a graph of dependencies.", "A heap chooses among tasks that are ready.", "A retry limit turns a flaky failure into a success, or a clear failure.", "A failure must be passed on to the tasks that depend on it.", "Cycles are plan errors, and should be reported."],
  next: { id: "m34-memory-profiler", connection: "The next project measures what a program does to memory." },
  references: [{ title: "graphlib: functionality to operate with graph-like structures", author: "Python Software Foundation", url: "https://docs.python.org/3/library/graphlib.html", note: "TopologicalSorter." }, { title: "heapq", author: "Python Software Foundation", url: "https://docs.python.org/3/library/heapq.html", note: "Priority queues." }],
});
