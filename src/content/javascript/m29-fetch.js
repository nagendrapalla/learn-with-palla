import {
  lesson,
  p,
  note,
  warn,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m29-fetch",
  n: 109,
  module: 29,
  title: "Fetch API: requests, responses and error handling",
  subtitle: "fetch(), Request, Response, Headers, json()/text()/blob() and network errors.",
  intro:
    "fetch() is the standard Promise-based HTTP client in both browsers and Node.js. Its single biggest surprise for newcomers is that HTTP 404 and 500 responses resolve the Promise normally—you must inspect response.ok yourself.",
  objectives: [
    "Check response.ok and response.status before reading the response body",
    "Send JSON POST requests with Headers and JSON.stringify",
    "Add request timeouts and cancellation with AbortSignal.timeout()",
  ],
  parts: [
    part(
      "01",
      "Checking response.ok and parsing JSON",
      3,
      p(
        "`fetch(url)` only **rejects** on network/DNS errors or `AbortController` cancellation. An HTTP `404 Not Found` or `500 Internal Server Error` still resolves with `response.ok === false`."
      ),
      code(
        `async function fetchJson(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    signal: options.signal ?? AbortSignal.timeout(5000),
  });
  if (!res.ok) {
    throw new Error(\`HTTP \${res.status}: \${res.statusText}\`);
  }
  return res.json();
}`,
        undefined,
        { verify: false, reason: "Requires network access; cannot run in sandboxed Node.js." }
      ),
      note(
        "Response body streams once",
        "Calling res.json() or res.text() consumes the Response stream. Calling it a second time throws TypeError: body stream already read (use res.clone() if needed)."
      )
    ),
    part(
      "02",
      "POST requests, Headers, and Response in Node/Browser",
      3,
      p(
        "`Headers`, `Request`, and `Response` are standard web globals. When sending JSON, set `'Content-Type': 'application/json'` and pass `JSON.stringify(payload)` as `body`."
      ),
      code(
        `const res = new Response(JSON.stringify({ ok: true, count: 3 }), {
  status: 201,
  headers: { "Content-Type": "application/json" },
});

console.log(res.ok, res.status, res.headers.get("content-type"));
console.log(await res.json());`,
        `true 201 application/json
{ ok: true, count: 3 }`
      ),
      warn(
        "Do not set Content-Type manually for FormData",
        "When sending FormData as body, omit Content-Type so the browser automatically generates multipart/form-data with the exact boundary string."
      )
    ),
  ],
  mistakes: [
    {
      title: "Assuming fetch() rejects on 404 or 500",
      body: "Always check `if (!res.ok) throw new Error(...)` before calling `res.json()`.",
    },
    {
      title: "Reading res.text() and then res.json() on the same Response",
      body: "A Response body is a one-shot stream; read it once or call `res.clone()` beforehand.",
    },
  ],
  exercises: [
    ex(
      "m29-e2",
      "code",
      "Safe Response JSON parser",
      "Write `async function parseOkJson(response)` that throws `new Error('HTTP ' + response.status)` if `!response.ok`, and otherwise returns `await response.json()`.",
      `async function parseOkJson(response) {
  // validate response.ok and return parsed JSON
}`,
      `{ id: 1 }`,
      [
        "Check `if (!response.ok) throw new Error(\`HTTP \${response.status}\`);`.",
        "Return `response.json()`.",
      ],
      `export async function parseOkJson(response) {
  if (!response.ok) {
    throw new Error(\`HTTP \${response.status}\`);
  }
  return response.json();
}

const okRes = new Response(JSON.stringify({ id: 1 }), { status: 200 });
console.log(await parseOkJson(okRes));`,
      "Checking response.ok before parsing avoids trying to JSON.parse an HTML 404 or 502 error page.",
      {
        starter: `export async function parseOkJson(response) {
  // TODO
}`,
        packCode: `export async function parseOkJson(response) {
  if (!response.ok) {
    throw new Error(\`HTTP \${response.status}\`);
  }
  return response.json();
}`,
        tests: `return (async () => {
  const ok = new Response(JSON.stringify({ x: 7 }), { status: 200 });
  assert.deepEqual(await ex.parseOkJson(ok), { x: 7 });
  const bad = new Response("Not found", { status: 404 });
  await assert.rejects(() => ex.parseOkJson(bad), /HTTP 404/);
})();`,
      }
    ),
  ],
  takeaways: [
    "fetch() only rejects on network failures or aborts—check response.ok for HTTP errors.",
    "A Response body stream can only be consumed once.",
    "Use AbortSignal.timeout(ms) to bound slow network requests.",
  ],
  next: {
    id: "m29-formdata-blob",
    title: "FormData, Blob, File and URL",
    why: "Next, work with binary Blobs, form payloads, and safe URL construction.",
  },
});
