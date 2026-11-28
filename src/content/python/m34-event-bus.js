// Module 34, Project 9: Event-driven application.
import { project, p, h3, ul, ol, t, note, warn, code, table } from "./_kit.js";

export default project({
  id: "m34-event-bus", n: 180, base: 171, module: 34,
  title: "Project 9: an event-driven application",
  subtitle: "Event-driven application",
  intro: "In an event-driven program, parts do not call each other. A part announces that something happened, and any part that cares reacts. That keeps the parts apart, so that a new reaction can be added without changing the code that announces the event. This project builds an event bus with priorities, handlers that may be ordinary or asynchronous, and a rule that one failing handler never stops the others, and uses it for a small order system.",
  uses: "Modules 15, 20, 27: classes, defaultdict, closures, exceptions and asyncio",
  minutes: 40,
  objectives: ["Design a publish and subscribe bus", "Run both ordinary and async handlers with asyncio.iscoroutine", "Order handlers by priority", "Isolate failures, and record them", "Build a workflow out of events that trigger further events"],
  plan: [
    p("The bus has two operations. subscribe adds a handler for an event name, with a priority. publish calls every handler for that name, in priority order."), h3("The decisions"), ul("A handler may be a plain function or a coroutine function. The bus calls it, and awaits the result if it is a coroutine.", "A handler that raises an exception is recorded in a list of errors, and the next handler still runs.", "Handlers of equal priority run in the order in which they subscribed.", "A handler may publish more events, which is how a workflow is built: an order event triggers a reserve event, and that triggers a charge event."), note("Loose coupling has a cost", "When parts only talk through events, it can be hard to see what happens after an event. Keep event names clear, and log what the bus does, when you build real systems this way."),
  ],
  project: {
    title: "Event-driven application",
    goal: "An event bus, and an order workflow built on it, in which a successful order reserves stock and charges, a failed reservation is recorded without stopping the audit handler, and the stock is left correct.",
    requirements: ["Starts with a docstring, and every class and function has one", "EventBus stores handlers in a defaultdict, sorted by priority and then by order of subscription", "publish is a coroutine, and awaits async handlers", "Exceptions from handlers are caught and recorded as text with the event and the handler name", "The workflow has an order handler, a reserve handler, an async charge handler and an audit handler", "main runs three orders, and prints the log, the errors and the stock"],
    steps: ["Write subscribe and publish with plain functions.", "Add support for coroutine handlers.", "Add error isolation, and test a failing handler.", "Write the order workflow.", "Run it with asyncio.run, and compare with the sample."],
    starter: { filename: "event_bus.py", code: "\"\"\"...\"\"\"\nimport asyncio\nfrom collections import defaultdict\n\n\nclass EventBus:\n    def __init__(self):\n        self.handlers = defaultdict(list)\n        self.errors = []\n" },
    stretch: ["Add unsubscribe.", "Run the handlers of one event at the same time with a TaskGroup, and see what changes.", "Add an event history, for debugging."],
    solution: { filename: "event_bus.py", output: `reserved 1 pen
charged for 1 pen
audit item=pen,quantity=1
audit item=pen,quantity=5
audit item=ink,quantity=1
errors: ['reserve/reserve: not enough pen', 'reserve/reserve: not enough ink']
stock left: {'pen': 1}`, code: `"""An event-driven application: a bus with priorities, error isolation and async handlers."""
import asyncio
from collections import defaultdict


class EventBus:
    """Handlers subscribe to event names. Higher priority handlers run first."""

    def __init__(self):
        self.handlers = defaultdict(list)
        self.errors = []

    def subscribe(self, event, handler, priority=0):
        self.handlers[event].append((-priority, len(self.handlers[event]), handler))
        self.handlers[event].sort(key=lambda entry: entry[:2])

    async def publish(self, event, **data):
        """Call every handler for the event, one at a time. A failing handler is recorded, not fatal."""
        for _, _, handler in list(self.handlers[event]):
            try:
                result = handler(**data)
                if asyncio.iscoroutine(result):
                    await result
            except Exception as error:
                self.errors.append(f"{event}/{handler.__name__}: {error}")


async def main():
    bus, log = EventBus(), []
    stock = {"pen": 2}

    def reserve(item, quantity):
        if stock.get(item, 0) < quantity:
            raise ValueError(f"not enough {item}")
        stock[item] -= quantity
        log.append(f"reserved {quantity} {item}")

    async def charge(item, quantity):
        await asyncio.sleep(0)
        log.append(f"charged for {quantity} {item}")

    def audit(**data):
        log.append("audit " + ",".join(f"{k}={v}" for k, v in sorted(data.items())))

    async def on_order(item, quantity):
        await bus.publish("reserve", item=item, quantity=quantity)
        if not any(entry.startswith("reserve/") and item in entry for entry in bus.errors[-1:]):
            await bus.publish("charge", item=item, quantity=quantity)

    bus.subscribe("order", on_order, priority=10)
    bus.subscribe("order", audit, priority=1)
    bus.subscribe("reserve", reserve)
    bus.subscribe("charge", charge)

    await bus.publish("order", item="pen", quantity=1)
    await bus.publish("order", item="pen", quantity=5)
    await bus.publish("order", item="ink", quantity=1)

    for line in log:
        print(line)
    print("errors:", bus.errors)
    print("stock left:", stock)


if __name__ == "__main__":
    asyncio.run(main())` },
    solutionNote: "The bus does not know about orders: it only knows event names and handlers. The failure of reserve for a pen that was out of stock was recorded, and audit still ran. In this version handlers run one after another, so that the order is clear; running them together would be faster, and would make the order undefined. There are many correct answers.",
  },
  extend: ["Add a retry for handlers that fail.", "Persist the events to a file as JSON Lines.", "Add wildcard subscriptions, such as order.*."],
  takeaways: ["A bus separates the part that announces from the parts that react.", "A handler may be sync or async, and the bus awaits what needs awaiting.", "Isolating failures keeps one bad handler from stopping the rest.", "Priorities and order of subscription make the behaviour predictable.", "Events that trigger events build workflows, with a cost in traceability."],
  next: { id: "m34-data-processing", connection: "The last project spreads a large calculation over processes." },
  references: [{ title: "asyncio", author: "Python Software Foundation", url: "https://docs.python.org/3/library/asyncio.html", note: "Coroutines and the event loop." }, { title: "collections.defaultdict", author: "Python Software Foundation", url: "https://docs.python.org/3/library/collections.html#collections.defaultdict", note: "A dictionary of lists." }],
});
