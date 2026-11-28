// Module 29, Lesson 151: HTTP with the standard library.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m29-http", n: 151, module: 29,
  title: "HTTP with the standard library: servers, clients and URLs",
  subtitle: "HTTP requests and responses, http.server, urllib.request, http.client, status codes, URL parsing and error handling",
  intro: "HTTP is the language of the web: a client sends a request with a method, a path and headers, and the server answers with a status code, headers and a body. You do not need a framework to speak it. The standard library has a server, two clients and a URL parser, and all of them run on your own machine for examples. Understanding them makes every web framework easier to follow.",
  objectives: ["Describe the parts of an HTTP request and response", "Write a small server with http.server", "Call it with urllib.request and http.client", "Handle error statuses and timeouts", "Build and take apart URLs and query strings safely"],
  parts: [
    part("server", "A server and a client", 4,
      p("http.server.BaseHTTPRequestHandler turns each request into a call to do_GET, do_POST and so on. Inside, self.path is the request path, and you answer with send_response, headers, end_headers and the body written to self.wfile. A ThreadingHTTPServer handles each request in its own thread. Binding to port 0 gives a free port. The client side can be as short as urllib.request.urlopen."),
      code(`import json
import threading
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/missing":
            self.send_error(404)
            return
        body = json.dumps({"path": self.path}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
port = server.server_address[1]
threading.Thread(target=server.serve_forever, daemon=True).start()

with urllib.request.urlopen(f"http://127.0.0.1:{port}/x?a=1") as response:
    print(response.status, response.headers["Content-Type"])
    print(json.load(response))

try:
    urllib.request.urlopen(f"http://127.0.0.1:{port}/missing")
except urllib.error.HTTPError as error:
    print(error.code)

server.shutdown()`, `200 application/json
{'path': '/x?a=1'}
404`, { filename: "http_demo.py", note: "The handler saw the whole path with its query. urlopen raises HTTPError for 4xx and 5xx answers, and the error object has the status code. log_message is silenced so that the example prints only its own lines." }),
    ),
    part("client", "http.client, and what a request is", 4,
      p("urllib.request is convenient. http.client is the lower layer, where you see the pieces: you open a connection, send a request with a method, a path, optional headers and body, and read the response. A connection can be reused for several requests. For real programs, always give a timeout, since the default is to wait for ever."),
      code(`import http.client
import json
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

class Echo(BaseHTTPRequestHandler):
    def do_POST(self):
        length = int(self.headers["Content-Length"])
        data = json.loads(self.rfile.read(length))
        body = json.dumps({"you_sent": data, "method": self.command}).encode()
        self.send_response(201)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(("127.0.0.1", 0), Echo)
port = server.server_address[1]
threading.Thread(target=server.serve_forever, daemon=True).start()

connection = http.client.HTTPConnection("127.0.0.1", port, timeout=2)
payload = json.dumps({"name": "Ada"})
connection.request("POST", "/people", body=payload, headers={"Content-Type": "application/json"})
response = connection.getresponse()
print(response.status, response.reason)
print(json.loads(response.read()))
connection.close()
server.shutdown()`, `201 Created
{'you_sent': {'name': 'Ada'}, 'method': 'POST'}`, { filename: "client_demo.py", note: "A POST carries a body. The server read exactly Content-Length bytes from rfile. The status 201 and its reason phrase came back with the answer." }),
      table(["Meaning"], ["2xx", "Success: 200 OK, 201 Created, 204 No Content"], ["3xx", "Redirect: the resource is elsewhere"], ["4xx", "The client made a mistake: 400, 401, 403, 404"], ["5xx", "The server failed: 500, 503"]),
    ),
    part("urls", "URLs and query strings", 3,
      p("Never build URLs by gluing strings. urllib.parse.urlparse splits a URL into parts, parse_qs reads a query string into lists, and urlencode builds one, escaping spaces and special characters. Escaping matters, since a value with & or = would otherwise change the meaning of the query."),
      code(`from urllib.parse import parse_qs, urlencode, urlparse

url = "https://example.com:8080/p/q?x=1&y=2#top"
parts = urlparse(url)
print(parts.scheme, parts.hostname, parts.port, parts.path, parts.fragment)
print(parse_qs(parts.query))
print(urlencode({"q": "a b&c", "n": 1}))`, `https example.com 8080 /p/q top
{'x': ['1'], 'y': ['2']}
q=a+b%26c&n=1`, { filename: "url_demo.py", note: "parse_qs gives a list for each key, since a key may repeat. urlencode escaped the space and the ampersand, so the value survives." }),
    ),
  ],
  mistakes: [
    t("No timeout on a request", "A silent server blocks you for ever. Always pass timeout."),
    t("Treating HTTPError as an unusual failure", "Every 4xx and 5xx answer raises it in urllib. Catch it, and look at the code."),
    t("Building query strings by hand", "Use urlencode, so that special characters are escaped."),
    t("Sending a body without Content-Length", "The other side cannot tell where it ends."),
    t("Using http.server in production", "It is for learning and tests. Use a real server for the public internet."),
  ],
  exercises: [
    ex("predict-parse", "predict", "Pieces of a URL", "What does this print?",
      `from urllib.parse import urlparse

u = urlparse("http://host.test:81/a/b?c=1")
print(u.hostname, u.port, u.path, u.query)`, "host.test 81 /a/b c=1", ["Four pieces."],
      `from urllib.parse import urlparse

u = urlparse("http://host.test:81/a/b?c=1")
print(u.hostname, u.port, u.path, u.query)`, "urlparse splits the URL into named parts.", { filename: "e1.py" }),
    ex("predict-qs", "predict", "Repeated keys", "What does this print?",
      `from urllib.parse import parse_qs

print(parse_qs("a=1&a=2&b=3"))`, "{'a': ['1', '2'], 'b': ['3']}", ["Each value is a list."],
      `from urllib.parse import parse_qs

print(parse_qs("a=1&a=2&b=3"))`, "A key can repeat, so each key maps to a list of values.", { filename: "e2.py" }),
    ex("fix-query", "fix", "A query that is built by hand", "The value contains & and a space, which break the query. Use urlencode so that it prints q=cats+%26+dogs.",
      `q = "cats & dogs"
print("q=" + q)`, "q=cats+%26+dogs", ["urlencode takes a dictionary."],
      `from urllib.parse import urlencode

print(urlencode({"q": "cats & dogs"}))`, "urlencode escapes each value, so special characters cannot change the structure of the query.", { filename: "e3.py", verify: false, reason: "The starting code prints different text." }),
    ex("complete-status", "complete", "Which class of status?", "Replace the underscores with the HTTP status code of Not Found. It should print True.",
      `from http import HTTPStatus

print(HTTPStatus(___).phrase == "Not Found")`, "True", ["Four hundred and something."],
      `from http import HTTPStatus

print(HTTPStatus(404).phrase == "Not Found")`, "The http module has an enum of every status, with the phrase and a description.", { filename: "e4.py" }),
    ex("build-route", "build", "Route a path", "Write route(path) that returns a pair (status, body) like a small web server: \"/\" gives (200, \"home\"), \"/about\" gives (200, \"about\"), a path starting with \"/user/\" gives (200, \"user \" plus the rest of the path), and anything else gives (404, \"not found\"). Ignore the query string.",
      `def route(path):
    ...

print(route("/"), route("/user/ada?x=1"), route("/zzz"))`, "(200, 'home') (200, 'user ada') (404, 'not found')", ["Use urlparse to drop the query.", "startswith for the user routes."],
      `from urllib.parse import urlparse

PAGES = {"/": "home", "/about": "about"}

def route(path):
    """Return (status, body) for a request path."""
    clean = urlparse(path).path
    if clean in PAGES:
        return 200, PAGES[clean]
    if clean.startswith("/user/"):
        return 200, "user " + clean[len("/user/"):]
    return 404, "not found"

print(route("/"), route("/user/ada?x=1"), route("/zzz"))`, "The routing is a pure function, so it is easy to test without a server, and a handler can call it.", { filename: "e5.py", starter: `from urllib.parse import urlparse\n\n\ndef route(path):\n    """Return (status, body) for a request path."""\n    ...`, tests: `def test_pages(self):\n    self.assertEqual(ex.route("/"), (200, "home"))\n    self.assertEqual(ex.route("/about"), (200, "about"))\n\ndef test_user(self):\n    self.assertEqual(ex.route("/user/ada?x=1"), (200, "user ada"))\n\ndef test_missing(self):\n    self.assertEqual(ex.route("/zzz"), (404, "not found"))\n\ndef test_query_ignored(self):\n    self.assertEqual(ex.route("/about?x=1"), (200, "about"))` }),
    ex("challenge-server", "challenge", "A server and a client in one test", "Write fetch_from_local_server(body) that starts a ThreadingHTTPServer on a free port, whose handler answers every GET with the given body text, fetches the path /hello with urllib.request, shuts the server down, and returns a pair (status, text). fetch_from_local_server(\"hi\") is (200, 'hi').",
      `import threading
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

def fetch_from_local_server(body):
    ...

print(fetch_from_local_server("hi"))`, "(200, 'hi')", ["Make the handler class inside the function, so that it can see body.", "Always shut the server down, with finally."],
      `import threading
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

def fetch_from_local_server(body):
    """Serve body on a free port, fetch /hello, and return (status, text)."""
    data = body.encode()

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            self.send_response(200)
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def log_message(self, *args):
            pass

    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        url = f"http://127.0.0.1:{server.server_address[1]}/hello"
        with urllib.request.urlopen(url, timeout=2) as response:
            return response.status, response.read().decode()
    finally:
        server.shutdown()
        server.server_close()

print(fetch_from_local_server("hi"))`, "A class defined inside the function closes over body. The finally block shuts the server down even if the request fails, and the timeout keeps the client from waiting for ever.", { filename: "e6.py", starter: `import threading\nimport urllib.request\nfrom http.server import BaseHTTPRequestHandler, ThreadingHTTPServer\n\n\ndef fetch_from_local_server(body):\n    """Serve body on a free port, fetch /hello, and return (status, text)."""\n    ...`, tests: `def test_body(self):\n    self.assertEqual(ex.fetch_from_local_server("hi"), (200, "hi"))\n\ndef test_other_body(self):\n    self.assertEqual(ex.fetch_from_local_server("a longer answer"), (200, "a longer answer"))\n\ndef test_empty(self):\n    self.assertEqual(ex.fetch_from_local_server(""), (200, ""))` }),
  ],
  takeaways: ["A request has a method, a path, headers and an optional body. A response has a status, headers and a body.", "http.server is a small server for learning and tests, and urllib.request and http.client are the clients.", "4xx and 5xx answers raise HTTPError in urllib. Always set a timeout.", "Use urlparse, parse_qs and urlencode, and never glue URLs together.", "Keep routing logic in plain functions, so that it is easy to test."],
  next: { id: "m29-subprocess", connection: "Next you leave the network and run other programs on your own machine." },
  references: [{ title: "http.server", author: "Python Software Foundation", url: "https://docs.python.org/3/library/http.server.html", note: "Handlers and servers, with its security note." }, { title: "urllib.request and urllib.parse", author: "Python Software Foundation", url: "https://docs.python.org/3/library/urllib.html", note: "Opening and parsing URLs." }],
});
