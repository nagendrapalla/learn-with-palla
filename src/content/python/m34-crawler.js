// Module 34, Project 1: Concurrent web crawler.
import { project, p, h3, ul, ol, t, note, warn, code, table } from "./_kit.js";

export default project({
  id: "m34-crawler", n: 172, base: 171, module: 34,
  title: "Project 1: a concurrent web crawler",
  subtitle: "Concurrent web crawler",
  intro: "A crawler starts at one page, finds the links on it, and follows them, page after page. Most of its time is spent waiting for the network, which is exactly the kind of work that threads speed up. This project builds a crawler that visits a small site, served from your own machine, with a pool of threads, a set of pages already seen, a limit, and the rules that every polite crawler follows: stay on one site, and never visit a page twice.",
  uses: "Modules 17, 25, 29: HTTP, html.parser, threads, executors and locks",
  minutes: 45,
  objectives: ["Parse HTML with html.parser to find links", "Resolve relative links with urljoin, and stay on one host", "Fetch pages in a thread pool, and handle failures", "Keep a shared set of visited pages safe", "Test network code against a server on your own machine"],
  plan: [
    p("A crawler is three small jobs: fetch a page, find its links, and decide which to follow. Keep each one a function, so that you can test it alone."), h3("The pieces"), table(["What it does"], ["LinkParser", "A subclass of HTMLParser. It collects the href of every a tag."], ["fetch_links(url)", "Downloads a page with a timeout, and returns its absolute links, or None if the page cannot be fetched."], ["crawl(start, workers, limit)", "Visits pages in a thread pool. A link is followed only if it is on the same host, not seen before, and the limit is not reached."], ["The test server", "A ThreadingHTTPServer on port 0, serving a small site from a dictionary, so that the program needs no internet."]), note("Why not follow everything", "A crawler that leaves the site, or has no limit, can run for ever, and can be rude to other people’s servers. The host check and the limit are not extras: they are part of the design."),
  ],
  project: {
    title: "Concurrent web crawler",
    goal: "A crawler that visits every page of a small site served from your own machine, with several threads, and reports how many links each page has, which pages failed, and that it did not follow a link to another site.",
    requirements: ["Starts with a docstring, and every class and function has one", "LinkParser collects links from a tags", "fetch_links uses a timeout, and returns None on any OSError", "crawl uses ThreadPoolExecutor, keeps a set of seen URLs guarded by a lock, and follows only links on the same host", "A page limit stops the crawl", "main starts the local server, crawls it, shuts the server down in a finally block, and prints the sorted results"],
    steps: ["Write LinkParser, and test it on a string of HTML.", "Write the test server with a dictionary of pages, and fetch one page by hand.", "Write fetch_links with urljoin.", "Write crawl, first with one worker, and then with four.", "Print the report, and check the pages against the dictionary."],
    starter: { filename: "crawler.py", code: "\"\"\"...\"\"\"\nimport threading\nfrom concurrent.futures import ThreadPoolExecutor\nfrom html.parser import HTMLParser\nfrom http.server import BaseHTTPRequestHandler, ThreadingHTTPServer\nfrom urllib.parse import urljoin, urlparse\nfrom urllib.request import urlopen\n\nSITE = {\"/\": '<a href=\"/a\">A</a>', \"/a\": \"no links\"}\n\n\nclass LinkParser(HTMLParser):\n    ...\n" },
    stretch: ["Respect a robots.txt file served by the test site.", "Record how deep each page is from the start, with a depth limit.", "Add a retry for pages that fail, with a short delay."],
    solution: { filename: "crawler.py", output: `pages found: 6
  /   links: 2
  /a  links: 2
  /b  links: 3
  /c  links: 1
  /d  links: 0
  /e  links: 1
failures: []
external link followed: False`, code: `"""A concurrent web crawler: it crawls a small site served from this machine."""
import threading
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urljoin, urlparse
from urllib.request import urlopen

SITE = {
    "/": '<a href="/a">A</a> <a href="/b">B</a>',
    "/a": '<a href="/c">C</a> <a href="/">home</a>',
    "/b": '<a href="/c">C</a> <a href="/d">D</a> <a href="http://elsewhere.example/x">out</a>',
    "/c": '<a href="/e">E</a>',
    "/d": "no links here",
    "/e": '<a href="/">back</a>',
}


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        body = SITE.get(self.path)
        if body is None:
            self.send_error(404)
            return
        data = body.encode()
        self.send_response(200)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *args):
        pass


class LinkParser(HTMLParser):
    """Collects the href of every <a> tag."""

    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            self.links.extend(value for name, value in attrs if name == "href")


def fetch_links(url):
    """Download a page and return its absolute links, or None if it cannot be fetched."""
    try:
        with urlopen(url, timeout=3) as response:
            parser = LinkParser()
            parser.feed(response.read().decode())
    except OSError:
        return None
    return [urljoin(url, link) for link in parser.links]


def crawl(start, workers=4, limit=50):
    """Visit every page on the same host as start. Return (pages, failures)."""
    host = urlparse(start).netloc
    seen, lock = {start}, threading.Lock()
    pages, failures = {}, []
    with ThreadPoolExecutor(max_workers=workers) as pool:
        pending = [pool.submit(fetch_links, start)]
        urls = [start]
        while pending:
            future, url = pending.pop(0), urls.pop(0)
            links = future.result()
            if links is None:
                failures.append(url)
                continue
            pages[url] = len(links)
            for link in links:
                with lock:
                    if urlparse(link).netloc == host and link not in seen and len(seen) < limit:
                        seen.add(link)
                        pending.append(pool.submit(fetch_links, link))
                        urls.append(link)
    return pages, failures


def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_address[1]}"
    try:
        pages, failures = crawl(base + "/")
    finally:
        server.shutdown()
    print("pages found:", len(pages))
    for url in sorted(pages):
        print(f"  {urlparse(url).path:3} links: {pages[url]}")
    print("failures:", failures)
    print("external link followed:", any("elsewhere" in url for url in pages))


if __name__ == "__main__":
    main()` },
    solutionNote: "Each page is fetched by a worker thread, while the main thread decides which links to follow, so the shared state is touched in one place only, under the lock. The output is sorted, because the order in which threads finish is not fixed. There are many correct answers.",
  },
  extend: ["Point it at a real site that allows crawling, with a very small limit and a delay between requests.", "Save the pages that it finds to a folder, with safe file names.", "Count the words on each page with a Counter, and report the most common."],
  extendNote: ["Be polite", "Only crawl sites you have permission to crawl, read their robots.txt, limit the speed, and identify your program in the User-Agent header."],
  takeaways: ["Waiting for the network is work for threads, and a pool keeps the number of threads fixed.", "A crawler needs a seen set, a host check and a limit.", "Test network code against a server that runs on your own machine, on port 0.", "Sort concurrent results before printing them, so that the output is the same on every run.", "Treat every fetch as something that can fail."],
  next: { id: "m34-async-files", connection: "The next project does file work in asyncio, with a limit on how many files are open at once." },
  references: [{ title: "html.parser: simple HTML and XHTML parser", author: "Python Software Foundation", url: "https://docs.python.org/3/library/html.parser.html", note: "Finding links in HTML." }, { title: "concurrent.futures", author: "Python Software Foundation", url: "https://docs.python.org/3/library/concurrent.futures.html", note: "The thread pool." }],
});
