// Module 20, Lesson 109: Logging levels, handlers and configuration.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m20-logging-config", n: 109, module: 20,
  title: "Logging properly: levels, handlers and configuration",
  subtitle: "Logging fundamentals, levels, logger hierarchy, handlers, formatters and dictConfig",
  intro: "Module 18 gave you a first look at logging. For debugging, the real power comes from two ideas. Loggers form a tree, so that a message from one part of a program reaches the handlers that you set up at the top. And the configuration is separate from the calls, so that you can switch from a quiet log to a detailed one without touching the code. This lesson shows the tree, the handlers and formatters, and how to write the whole set-up as data.",
  objectives: ["Explain the logger hierarchy and how a message propagates", "Set levels on loggers and on handlers", "Use handlers and formatters to choose where messages go and how they look", "Configure logging from a dictionary with dictConfig", "Log an exception with its traceback, and add context with extra"],
  parts: [
    part("tree", "Loggers form a tree", 4,
      p("A logger’s name uses dots to say where it belongs. A logger called app.db is a child of app, and a child of the root logger above all. When a child logs a message, it is passed to its own handlers, and then up to its parent’s handlers, and so on. So you can set up one handler on app, and it receives the messages of every logger in the app."),
      code(`import io
import logging

buffer = io.StringIO()
handler = logging.StreamHandler(buffer)
handler.setFormatter(logging.Formatter("%(levelname)s %(name)s: %(message)s"))

parent = logging.getLogger("app")
parent.setLevel(logging.INFO)
parent.addHandler(handler)
parent.propagate = False

logging.getLogger("app.db").info("connected")
logging.getLogger("app.web").warning("slow request")
logging.getLogger("app.db").debug("detail, below the level")

print(buffer.getvalue(), end="")`, `INFO app.db: connected
WARNING app.web: slow request`, { filename: "tree_demo.py", note: "The children have no handlers and no level of their own. They use the parent’s level, and send their messages to its handler. propagate = False stops the messages going on to the root logger as well." }),
      p("This is why every module should use logging.getLogger(__name__). The name of the module becomes the name of the logger, and the structure of the program becomes the structure of the tree."),
    ),
    part("levels", "Levels on loggers and on handlers", 3,
      p("A message must pass two tests. The logger’s level decides whether it is created at all, and each handler’s level decides whether that handler shows it. This lets one logger send everything to a file and only warnings to the screen."),
      code(`import io
import logging

screen = io.StringIO()
file_like = io.StringIO()

logger = logging.getLogger("levels_demo")
logger.setLevel(logging.DEBUG)
logger.propagate = False

to_screen = logging.StreamHandler(screen)
to_screen.setLevel(logging.WARNING)
to_file = logging.StreamHandler(file_like)

for handler in (to_screen, to_file):
    handler.setFormatter(logging.Formatter("%(levelname)s %(message)s"))
    logger.addHandler(handler)

logger.debug("detail")
logger.error("failure")

print("screen:", screen.getvalue().splitlines())
print("file:", file_like.getvalue().splitlines())`, `screen: ['ERROR failure']
file: ['DEBUG detail', 'ERROR failure']`, { filename: "two_handlers.py", note: "The logger let both messages through. The screen handler dropped the debug message because of its own level. In a real program the second handler would be a FileHandler." }),
      table(["Shows"], ["%(levelname)s", "DEBUG, INFO, WARNING, ERROR or CRITICAL"], ["%(name)s", "The name of the logger"], ["%(message)s", "The message"], ["%(asctime)s", "The time of the message"], ["%(funcName)s, %(lineno)d", "The function and the line that logged it"], ["%(module)s", "The module that logged it"]),
    ),
    part("config", "Configuring from a dictionary", 4,
      p("Writing the set-up as Python calls spreads it over many lines. logging.config.dictConfig takes the whole thing as one dictionary, which you can keep in a settings file, such as JSON or TOML, and change without editing code. It is the recommended way to configure a larger program."),
      code(`import logging
import logging.config

config = {
    "version": 1,
    "formatters": {"plain": {"format": "%(levelname)s %(name)s: %(message)s"}},
    "handlers": {
        "console": {"class": "logging.StreamHandler", "formatter": "plain", "stream": "ext://sys.stdout"},
    },
    "loggers": {"app": {"level": "INFO", "handlers": ["console"], "propagate": False}},
}

logging.config.dictConfig(config)

logging.getLogger("app.db").info("connected")
logging.getLogger("app").debug("hidden")`, "INFO app.db: connected", { filename: "dictconfig_demo.py", note: "version is required, and is 1. ext://sys.stdout is how a configuration refers to an object by its name. Changing level to DEBUG would show the second message too, with no change to the calls." }),
      note("Libraries stay quiet", "A library should create its logger and log to it, but add no handlers and set no levels, apart from a NullHandler that stops warnings about missing handlers. The application, at the top, decides where all the messages go."),
    ),
    part("exceptions", "Logging errors and adding context", 3,
      p("logger.exception, called in an except block, logs at the ERROR level and adds the traceback, which is usually all that you need to record about a failure. The extra argument adds fields to a record, which the format can show."),
      code(`import io
import logging

buffer = io.StringIO()
handler = logging.StreamHandler(buffer)
handler.setFormatter(logging.Formatter("%(user)s %(levelname)s %(message)s"))
logger = logging.getLogger("errors_demo")
logger.addHandler(handler)
logger.propagate = False

try:
    1 / 0
except ZeroDivisionError:
    logger.exception("calculation failed", extra={"user": "asha"})

text = buffer.getvalue()
print(text.splitlines()[0])
print("Traceback" in text, text.splitlines()[-1])`, `asha ERROR calculation failed
True ZeroDivisionError: division by zero`, { filename: "exception_demo.py", note: "The traceback was added after the message. The whole record, with its traceback, can then go to a file." }),
      warn("Do not log secrets", "Passwords, tokens and personal details written to a log are copied to files, backups and tools that many people can read. Log identifiers, not secrets, and be careful with whole request bodies."),
    ),
  ],
  mistakes: [
    t("Configuring logging in a library", "Only the application should add handlers and set levels. A library should log, and leave the rest."),
    t("A handler that duplicates messages", "A message goes to the logger’s handlers and its parents’. Set propagate to False, or add the handler in one place only."),
    t("Calling basicConfig after loggers have been used, or twice", "It does nothing if the root logger already has handlers. Configure once, at the start of the program."),
    t("Using print for what logging does better", "Prints cannot be filtered by level or sent to a file by changing a setting."),
    t("Logging in a loop at DEBUG level without a check", "The call is cheap when disabled, but building a costly message first is not. Pass values as arguments, and use isEnabledFor if the work is heavy."),
  ],
  exercises: [
    ex("predict-propagate", "predict", "Where does the message go?", "What does this print?",
      `import io
import logging

buffer = io.StringIO()
handler = logging.StreamHandler(buffer)
handler.setFormatter(logging.Formatter("%(name)s %(message)s"))

root_child = logging.getLogger("shop")
root_child.setLevel(logging.INFO)
root_child.addHandler(handler)
root_child.propagate = False

logging.getLogger("shop.cart").info("added")
logging.getLogger("shop.cart").debug("details")
print(buffer.getvalue().splitlines())`, "['shop.cart added']", ["shop.cart has no level, so it uses the level of shop."],
      `import io
import logging

buffer = io.StringIO()
handler = logging.StreamHandler(buffer)
handler.setFormatter(logging.Formatter("%(name)s %(message)s"))

root_child = logging.getLogger("shop")
root_child.setLevel(logging.INFO)
root_child.addHandler(handler)
root_child.propagate = False

logging.getLogger("shop.cart").info("added")
logging.getLogger("shop.cart").debug("details")
print(buffer.getvalue().splitlines())`, "The child inherits the parent’s level of INFO, so the debug message is dropped, and the info message goes up to the parent’s handler.", { filename: "e1.py" }),
    ex("predict-handler-level", "predict", "Two levels", "What does this print?",
      `import io
import logging

out = io.StringIO()
logger = logging.getLogger("hl")
logger.setLevel(logging.INFO)
logger.propagate = False
handler = logging.StreamHandler(out)
handler.setLevel(logging.ERROR)
logger.addHandler(handler)

logger.info("one")
logger.warning("two")
logger.error("three")
print(out.getvalue().splitlines())`, "['three']", ["The message must pass the logger’s level and the handler’s level."],
      `import io
import logging

out = io.StringIO()
logger = logging.getLogger("hl")
logger.setLevel(logging.INFO)
logger.propagate = False
handler = logging.StreamHandler(out)
handler.setLevel(logging.ERROR)
logger.addHandler(handler)

logger.info("one")
logger.warning("two")
logger.error("three")
print(out.getvalue().splitlines())`, "The logger lets all three through, and the handler, which wants only ERROR and above, shows just the last.", { filename: "e2.py" }),
    ex("fix-duplicate", "fix", "Every message twice", "A handler was added to the parent logger and also to its child, so every message from the child is shown twice. Fix it by removing the child’s own handler, so that the program prints one line.",
      `import io
import logging

out = io.StringIO()
fmt = logging.Formatter("%(message)s")

parent = logging.getLogger("dup")
parent.setLevel(logging.INFO)
parent.propagate = False
h1 = logging.StreamHandler(out)
h1.setFormatter(fmt)
parent.addHandler(h1)

child = logging.getLogger("dup.child")
h2 = logging.StreamHandler(out)
h2.setFormatter(fmt)
child.addHandler(h2)

child.info("hello")
print(out.getvalue().splitlines())`, "['hello']", ["The message goes to the child’s handler and then up to the parent’s.", "Delete the lines that make and add the second handler."],
      `import io
import logging

out = io.StringIO()
fmt = logging.Formatter("%(message)s")

parent = logging.getLogger("dup")
parent.setLevel(logging.INFO)
parent.propagate = False
h1 = logging.StreamHandler(out)
h1.setFormatter(fmt)
parent.addHandler(h1)

child = logging.getLogger("dup.child")

child.info("hello")
print(out.getvalue().splitlines())`, "One handler on the parent is enough, because messages from the child propagate up to it.", { filename: "e3.py", verify: false, reason: "The starting code prints the line twice on purpose." }),
    ex("complete-exception", "complete", "Log the traceback", "Replace the underscores with the logger method that records an error together with its traceback. It should print True.",
      `import io
import logging

out = io.StringIO()
logger = logging.getLogger("ce")
logger.propagate = False
logger.addHandler(logging.StreamHandler(out))

try:
    {}["x"]
except KeyError:
    logger.___("lookup failed")

print("Traceback" in out.getvalue())`, "True", ["It is named after what it records, and is only meant for use in an except block."],
      `import io
import logging

out = io.StringIO()
logger = logging.getLogger("ce")
logger.propagate = False
logger.addHandler(logging.StreamHandler(out))

try:
    {}["x"]
except KeyError:
    logger.exception("lookup failed")

print("Traceback" in out.getvalue())`, "logger.exception logs at ERROR level and adds the traceback of the exception being handled.", { filename: "e4.py" }),
    ex("build-make-logger", "build", "A logger that is easy to test", "Write make_logger(name, stream, level=logging.INFO) that returns a logger with that name and level, with one handler that writes to stream, in the form LEVEL name: message, and that does not pass messages on to the root logger. A call with a logger of the same name twice must not add a second handler.",
      `import io
import logging

def make_logger(name, stream, level=logging.INFO):
    ...

out = io.StringIO()
log = make_logger("mk", out)
log.info("one")
log.debug("two")
make_logger("mk", out).warning("three")
print(out.getvalue().splitlines())`, "['INFO mk: one', 'WARNING mk: three']", ["Check logger.handlers before adding one.", "Set propagate to False."],
      `import io
import logging

def make_logger(name, stream, level=logging.INFO):
    """Return a logger that writes LEVEL name: message to stream."""
    logger = logging.getLogger(name)
    logger.setLevel(level)
    logger.propagate = False
    if not logger.handlers:
        handler = logging.StreamHandler(stream)
        handler.setFormatter(logging.Formatter("%(levelname)s %(name)s: %(message)s"))
        logger.addHandler(handler)
    return logger

out = io.StringIO()
log = make_logger("mk", out)
log.info("one")
log.debug("two")
make_logger("mk", out).warning("three")
print(out.getvalue().splitlines())`, "Loggers are shared by name, so asking twice gives the same one. The check on the handlers avoids showing each message twice.", { filename: "e5.py", starter: `import logging\n\n\ndef make_logger(name, stream, level=logging.INFO):\n    """Return a logger that writes LEVEL name: message to stream."""\n    ...`, tests: `def test_formats_and_filters(self):\n    import io\n    out = io.StringIO()\n    log = ex.make_logger("t.fmt", out)\n    log.info("one")\n    log.debug("two")\n    self.assertEqual(out.getvalue().splitlines(), ["INFO t.fmt: one"])\n\ndef test_no_duplicate_handlers(self):\n    import io\n    out = io.StringIO()\n    ex.make_logger("t.dup", out)\n    log = ex.make_logger("t.dup", out)\n    log.warning("x")\n    self.assertEqual(out.getvalue().splitlines(), ["WARNING t.dup: x"])\n\ndef test_level_argument(self):\n    import io\n    import logging\n    out = io.StringIO()\n    log = ex.make_logger("t.lvl", out, logging.DEBUG)\n    log.debug("detail")\n    self.assertEqual(out.getvalue().splitlines(), ["DEBUG t.lvl: detail"])` }),
    ex("challenge-config", "challenge", "Configure with a dictionary", "Write configure(stream, level) that calls logging.config.dictConfig to set up a logger named service that writes LEVEL name: message to stream at the given level, with propagate off. Because a configuration can only refer to a stream by its name, build the handler with a factory entry: use \"()\": a function that returns the handler. After configure(out, \"INFO\"), logging.getLogger(\"service.api\").info(\"ready\") writes INFO service.api: ready.",
      `import io
import logging
import logging.config

def configure(stream, level):
    ...

out = io.StringIO()
configure(out, "INFO")
logging.getLogger("service.api").info("ready")
logging.getLogger("service.api").debug("hidden")
print(out.getvalue().splitlines())`, "['INFO service.api: ready']", ["A handler entry with \"()\" calls that function with no arguments, and uses the result.", "A lambda returning logging.StreamHandler(stream) works as the factory."],
      `import io
import logging
import logging.config

def configure(stream, level):
    """Set up the service logger to write to stream at the given level."""
    logging.config.dictConfig({
        "version": 1,
        "disable_existing_loggers": False,
        "formatters": {"plain": {"format": "%(levelname)s %(name)s: %(message)s"}},
        "handlers": {"stream": {"()": lambda: logging.StreamHandler(stream), "formatter": "plain"}},
        "loggers": {"service": {"level": level, "handlers": ["stream"], "propagate": False}},
    })

out = io.StringIO()
configure(out, "INFO")
logging.getLogger("service.api").info("ready")
logging.getLogger("service.api").debug("hidden")
print(out.getvalue().splitlines())`, "dictConfig can build a handler from a factory function, which is how a configuration is given an object that cannot be written as plain text.", { filename: "e6.py", starter: `import logging\nimport logging.config\n\n\ndef configure(stream, level):\n    """Set up the service logger to write to stream at the given level."""\n    ...`, tests: `def test_writes_info_and_hides_debug(self):\n    import io\n    import logging\n    out = io.StringIO()\n    ex.configure(out, "INFO")\n    logging.getLogger("service.api").info("ready")\n    logging.getLogger("service.api").debug("hidden")\n    self.assertEqual(out.getvalue().splitlines(), ["INFO service.api: ready"])\n\ndef test_level_is_configurable(self):\n    import io\n    import logging\n    out = io.StringIO()\n    ex.configure(out, "DEBUG")\n    logging.getLogger("service.api").debug("shown")\n    self.assertEqual(out.getvalue().splitlines(), ["DEBUG service.api: shown"])` }),
  ],
  takeaways: ["Loggers form a tree by their dotted names. Children inherit the level and send messages to their parents’ handlers.", "A message must pass the logger’s level, and then each handler’s own level.", "Handlers choose where messages go, and formatters choose how they look, with fields such as levelname, name and message.", "logging.config.dictConfig sets up the whole thing from a dictionary, and keeps configuration separate from code.", "logger.exception records a traceback, extra adds context, a library only logs, and secrets are never logged."],
  next: { id: "m20-unittest", connection: "You can find out what a program does. Next you make it prove that it does the right thing, with automated tests." },
  references: [{ title: "logging: logging facility for Python", author: "Python Software Foundation", url: "https://docs.python.org/3/library/logging.html", note: "Loggers, handlers, formatters and propagation." }, { title: "logging.config: logging configuration", author: "Python Software Foundation", url: "https://docs.python.org/3/library/logging.config.html", note: "dictConfig and its schema." }, { title: "Logging HOWTO", author: "Python Software Foundation", url: "https://docs.python.org/3/howto/logging.html", note: "A tutorial, with advice for libraries and applications." }],
});
