// Module 21, Project 1: REST API client.
import { project, p, h3, ul, ol, t, note, warn, code, table } from "./_kit.js";

export default project({
  id: "m21-api-client", n: 113, base: 112, module: 21,
  title: "Project 1: a REST API client with only the standard library",
  subtitle: "REST API client using standard libraries",
  intro: "Most real programs talk to a service over the network. In this project you write a client for a small JSON API, using nothing but urllib, json and the tools that you already know: a dataclass for the answers, your own exceptions for the failures, a retry decorator for the unreliable parts, and logging to say what happened. To keep the project runnable anywhere, with no account and no internet, the program starts a tiny server of its own and talks to that.",
  uses: "Modules 12, 15, 17, 18 and 19: classes, decorators, exceptions, json, logging and dataclasses",
  minutes: 40,
  objectives: ["Make an HTTP request and decode JSON with urllib and json", "Turn HTTP status codes into your own exception classes", "Chain an exception to its cause, so that nothing is lost", "Retry a call with a decorator that takes an option", "Describe a response as a frozen dataclass", "Test a client against a local server, without the internet"],
  plan: [
    p("A client has one job: to turn the messy world of the network into clean Python. That means answers that are objects, and failures that are exceptions with names."),
    h3("The pieces"),
    table(["Job"], ["Handler", "A tiny server with three routes, /users, /users/<id> and /flaky, that exists only so that the client has something to call. It answers 404 for an unknown user, and fails twice with 503 before succeeding on /flaky."], ["ApiError, NotFound, Unavailable", "A family of exceptions. A 404 becomes NotFound, a 503 becomes Unavailable, and anything else becomes ApiError."], ["User", "A frozen dataclass, built from the JSON of one user."], ["retry(attempts)", "A decorator with an argument, which repeats a call that fails with Unavailable, and logs a warning for each failure."], ["Client", "get(path) makes the request and translates failures. users, user and flaky use it."]),
    h3("What the client must handle"),
    ul("A good answer: decode the JSON, and return it.", "An HTTP error: the server answered, but with a failure code. urllib raises HTTPError, which has the status in its code.", "No answer at all: the connection is refused, or it times out. urllib raises URLError, and HTTPError is a kind of URLError, so catch it first.", "A server that is only briefly unavailable, which is worth another try."),
    note("Why a local server?", "A project that needs a real web service breaks when the service changes, or the network is down, and cannot be checked. A server on 127.0.0.1, your own computer, with port 0 so that the system picks a free port, makes the program self-contained. In real work, you would give the client the address of the real API."),
  ],
  project: {
    title: "REST API client",
    goal: "A client class for a JSON API, built on urllib, that returns dataclass objects, raises named exceptions for failures, retries a briefly unavailable service, and logs what it does. A scripted run shows each case.",
    requirements: ["Starts with a docstring, and every class and function has one", "ApiError is the base of NotFound and Unavailable, and the client raises them from the original error with raise from", "User is a frozen dataclass with an id, a name and a city", "Client.get adds an Accept header, uses a timeout, and decodes the JSON with json.load", "retry(attempts) is a decorator with an argument, keeps the function’s name with wraps, logs a warning for each failed attempt that will be repeated, and raises the last error", "The program prints the user names, one user, a not-found error, the result of the flaky call, and the start of the message for an unreachable server"],
    steps: ["Write the exception classes and the User dataclass.", "Write Client.get, catching HTTPError before URLError, and test it against the server.", "Add users and user, which turn the JSON into User objects.", "Write the retry decorator, and apply it to flaky.", "Run the whole script, and compare the output with the sample."],
    starter: { filename: "api_client.py", code: `"""..."""\nimport json\nimport logging\nimport sys\nimport threading\nimport urllib.error\nimport urllib.request\nfrom dataclasses import dataclass\nfrom functools import wraps\nfrom http.server import BaseHTTPRequestHandler, HTTPServer\n\nlogging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s", stream=sys.stdout)\n\n# Copy the Handler class from the sample solution, or write your own server.\n\n\nclass ApiError(Exception):\n    ...\n` },
    stretch: ["Add a POST method that sends JSON, using urllib.request.Request with data and method.", "Cache the result of users() for a few seconds.", "Make the timeout and the number of attempts settings of Client.", "Write unit tests for Client, with the server mocked, using unittest.mock."],
    solution: { filename: "api_client.py", output: `['Asha', 'Ravi']
User(id=2, name='Ravi', city='Delhi')
NotFound: /users/9
WARNING attempt 1 of 3 failed
WARNING attempt 2 of 3 failed
{'ok': True}
ApiError: cannot reach server`, code: `"""A small REST API client, tried out against a server that runs inside this program."""
import json
import logging
import sys
import threading
import urllib.error
import urllib.request
from dataclasses import dataclass
from functools import wraps
from http.server import BaseHTTPRequestHandler, HTTPServer

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s", stream=sys.stdout)

USERS = {
    1: {"id": 1, "name": "Asha", "city": "Pune"},
    2: {"id": 2, "name": "Ravi", "city": "Delhi"},
}
FLAKY_CALLS = {"count": 0}


class Handler(BaseHTTPRequestHandler):
    """A tiny server with three routes, so that the client has something to talk to."""

    def do_GET(self):
        if self.path == "/users":
            self.reply(200, list(USERS.values()))
        elif self.path.startswith("/users/"):
            user = USERS.get(int(self.path.rsplit("/", 1)[1]))
            if user:
                self.reply(200, user)
            else:
                self.reply(404, {"error": "no such user"})
        elif self.path == "/flaky":
            FLAKY_CALLS["count"] += 1
            if FLAKY_CALLS["count"] < 3:
                self.reply(503, {"error": "try again"})
            else:
                self.reply(200, {"ok": True})
        else:
            self.reply(404, {"error": "unknown path"})

    def reply(self, status, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        """Keep the server quiet."""


class ApiError(Exception):
    """Anything that goes wrong when talking to the API."""


class NotFound(ApiError):
    """The server answered 404."""


class Unavailable(ApiError):
    """The server answered 503, which is worth trying again."""


@dataclass(frozen=True)
class User:
    id: int
    name: str
    city: str


def retry(attempts):
    """Try a call again, up to attempts times, when the server is unavailable."""
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, attempts + 1):
                try:
                    return func(*args, **kwargs)
                except Unavailable:
                    if attempt == attempts:
                        raise
                    logging.warning("attempt %d of %d failed", attempt, attempts)

        return wrapper

    return decorator


class Client:
    """A client for the API, using only the standard library."""

    def __init__(self, base_url, timeout=2):
        self.base_url = base_url
        self.timeout = timeout

    def get(self, path):
        """GET a path, and return the decoded JSON."""
        request = urllib.request.Request(self.base_url + path, headers={"Accept": "application/json"})
        try:
            with urllib.request.urlopen(request, timeout=self.timeout) as response:
                return json.load(response)
        except urllib.error.HTTPError as error:
            if error.code == 404:
                raise NotFound(path) from error
            if error.code == 503:
                raise Unavailable(path) from error
            raise ApiError(f"{error.code} for {path}") from error
        except urllib.error.URLError as error:
            raise ApiError(f"cannot reach server: {error.reason}") from error

    def users(self):
        return [User(**item) for item in self.get("/users")]

    def user(self, user_id):
        return User(**self.get(f"/users/{user_id}"))

    @retry(3)
    def flaky(self):
        return self.get("/flaky")


def main():
    server = HTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    client = Client(f"http://127.0.0.1:{server.server_port}")

    print([user.name for user in client.users()])
    print(client.user(2))

    try:
        client.user(9)
    except NotFound as error:
        print("NotFound:", error)

    print(client.flaky())

    try:
        Client("http://127.0.0.1:9", timeout=1).get("/users")
    except ApiError as error:
        print("ApiError:", str(error).split(":")[0])

    server.shutdown()


if __name__ == "__main__":
    main()` },
    solutionNote: "get is the only place that knows about HTTP. Everything else deals in User objects and your own exceptions, so changing the transport later, to a library such as requests, would touch one method. HTTPError is caught before URLError because it is a subclass of it. There are many correct answers.",
  },
  extend: ["Add a command-line interface with argparse, so that the client can be used from the terminal.", "Replace the local server with a real public API, and handle the differences in what it returns.", "Add a method that fetches several users at the same time, after you have read Module 25."],
  extendNote: ["On the real internet", "A real client should also set a User-Agent, respect rate limits, never put a secret in a URL, and use https. And before you call anyone’s service, read their terms of use."],
  takeaways: ["A client turns network messages into objects and failures into exceptions with names.", "Catch HTTPError before URLError, and chain the new exception from the old.", "A retry decorator belongs around the call that can fail briefly, and must give up eventually.", "A local server makes network code testable, and needs no account.", "Only one method should know about HTTP, so that the rest of the program does not."],
  next: { id: "m21-inventory", connection: "Next, a project with no network: an inventory that keeps its data in a file, and refuses to be put into a state that makes no sense." },
  references: [{ title: "urllib.request: extensible library for opening URLs", author: "Python Software Foundation", url: "https://docs.python.org/3/library/urllib.request.html", note: "Request, urlopen and the handling of errors." }, { title: "http.server: HTTP servers", author: "Python Software Foundation", url: "https://docs.python.org/3/library/http.server.html", note: "The classes that the example server uses. The documentation warns that it is not meant for production." }],
});
