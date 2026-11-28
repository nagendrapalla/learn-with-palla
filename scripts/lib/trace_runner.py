"""Runs a Python snippet and prints, as JSON, what happened one line at a time.

The lessons' "step through the program" blocks are made from this, so what the learner sees is what
Python really did, not what we think it did. Usage:  python trace_runner.py snippet.py

Output: [{"line": 1, "vars": {"name": "'Asha'"}, "out": "…printed so far…", "scope": "greet"}, …]
Each step shows the state just BEFORE that line runs, plus a final step (done: true) after the last line.
"""
import io
import json
import sys

SOURCE_NAME = "<lesson>"
LIMIT = 200  # a lesson trace should be short; stop runaway programs


def show(value):
    text = repr(value)
    return text if len(text) <= 60 else text[:57] + "..."


def visible(frame_locals):
    out = {}
    for name, value in frame_locals.items():
        if name.startswith("__"):
            continue
        out[name] = show(value)
    return out


def main(path):
    code = open(path, encoding="utf-8").read()
    steps = []
    printed = io.StringIO()
    real_stdout = sys.stdout

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != SOURCE_NAME:
            return None
        if event == "line":
            scope = None if frame.f_code.co_name == "<module>" else frame.f_code.co_name
            steps.append({"line": frame.f_lineno, "vars": visible(frame.f_locals), "out": printed.getvalue(), **({"scope": scope} if scope else {})})
            if len(steps) > LIMIT:
                raise RuntimeError("trace is too long for a lesson")
        return tracer

    compiled = compile(code, SOURCE_NAME, "exec")
    namespace = {"__name__": "__main__"}
    sys.stdout = printed
    sys.settrace(tracer)
    try:
        exec(compiled, namespace)
    finally:
        sys.settrace(None)
        sys.stdout = real_stdout

    last = steps[-1]["line"] if steps else 1
    steps.append({"line": last, "vars": visible(namespace), "out": printed.getvalue(), "done": True})
    json.dump(steps, sys.stdout)


if __name__ == "__main__":
    main(sys.argv[1])
