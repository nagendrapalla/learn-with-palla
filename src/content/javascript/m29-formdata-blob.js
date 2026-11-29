import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m29-formdata-blob",
  n: 110,
  module: 29,
  title: "FormData, Blob, File and URL",
  subtitle: "FormData, Blob, File, FileReader, URL, URLSearchParams and AbortController.",
  intro:
    "Web apps frequently build query strings, read HTML form submissions, and create or download binary blobs (CSV exports, images, JSON files). Standard URL, URLSearchParams, FormData, and Blob APIs handle all of these cleanly without fragile string concatenation.",
  objectives: [
    "Parse and build URLs and query parameters safely with URL and URLSearchParams",
    "Read and construct FormData payloads",
    "Create Blobs and read their contents asynchronously with .text() or .arrayBuffer()",
  ],
  parts: [
    part(
      "01",
      "URL and URLSearchParams",
      3,
      p(
        "Never build query strings by concatenating `'&q=' + userInput`—special characters like `&`, `#`, or spaces will break the URL. `new URL(...)` and `new URLSearchParams(...)` handle percent-encoding automatically."
      ),
      code(
        `const url = new URL("/search", "https://example.com");
url.searchParams.set("q", "js & dom");
url.searchParams.set("page", "2");

console.log(url.toString());
console.log(url.searchParams.get("q"));`,
        `https://example.com/search?q=js+%26+dom&page=2
js & dom`
      )
    ),
    part(
      "02",
      "FormData and Blob",
      3,
      p(
        "`new FormData(formElement)` extracts all named form fields (including `<input type='file'>`). `Blob` represents immutable raw binary/text data; modern JS reads Blobs cleanly with `await blob.text()` or `await blob.arrayBuffer()` without needing the older callback-based `FileReader`."
      ),
      code(
        `const fd = new FormData();
fd.append("name", "Ada");
fd.append("role", "engineer");

const csvBlob = new Blob(["id,name\\n1,Ada\\n"], { type: "text/csv" });
console.log(fd.get("name"), csvBlob.type, await csvBlob.text());`,
        `Ada text/csv id,name
1,Ada`
      ),
      note(
        "Object URLs for downloads",
        "In a browser, URL.createObjectURL(blob) creates a temporary blob: URL you can attach to <a download='report.csv'>. Always call URL.revokeObjectURL(url) afterwards to free memory."
      )
    ),
  ],
  mistakes: [
    {
      title: "Concatenating query parameters with string interpolation",
      body: "Manual `?q=${query}` breaks if `query` contains `&`, `=`, or `#`. Use `URLSearchParams`.",
    },
    {
      title: "Leaking Blob object URLs",
      body: "URL.createObjectURL(blob) pins the Blob in memory until the document unloads or you call URL.revokeObjectURL(url).",
    },
  ],
  exercises: [
    ex(
      "m29-e3",
      "code",
      "Build an encoded API URL",
      "Write `buildApiUrl(base, path, params)` using `URL` and `URLSearchParams` that resolves `path` against `base`, appends every `[key, value]` entry in `params` where `value != null`, and returns `url.toString()`.",
      `function buildApiUrl(base, path, params = {}) {
  // use new URL(path, base) and url.searchParams
}`,
      `https://api.example.com/items?tag=a%26b&page=1`,
      [
        "Create `const url = new URL(path, base)`.",
        "Loop `for (const [k, v] of Object.entries(params))` and if `v != null`, call `url.searchParams.set(k, String(v))`.",
      ],
      `export function buildApiUrl(base, path, params = {}) {
  const url = new URL(path, base);
  for (const [k, v] of Object.entries(params)) {
    if (v != null) url.searchParams.set(k, String(v));
  }
  return url.toString();
}

console.log(buildApiUrl("https://api.example.com", "/items", { tag: "a&b", page: 1, empty: null }));`,
      "URL + URLSearchParams handles path joining, null filtering, and percent-encoding automatically.",
      {
        starter: `export function buildApiUrl(base, path, params = {}) {
  // TODO
}`,
        packCode: `export function buildApiUrl(base, path, params = {}) {
  const url = new URL(path, base);
  for (const [k, v] of Object.entries(params)) {
    if (v != null) url.searchParams.set(k, String(v));
  }
  return url.toString();
}`,
        tests: `const out = ex.buildApiUrl("https://api.example.com", "/users", { q: "a b", skip: undefined, page: 2 });
assert.equal(out, "https://api.example.com/users?q=a+b&page=2");`,
      }
    ),
  ],
  takeaways: [
    "Use URL and URLSearchParams instead of manual query-string concatenation.",
    "FormData extracts form inputs and files; Blob holds immutable binary/text data.",
    "Prefer await blob.text() / blob.arrayBuffer() over legacy FileReader callbacks.",
  ],
  next: {
    id: "m29-history-and-share",
    title: "History API, Location and Web Share",
    why: "Next, manage client-side navigation with History pushState/popstate and Location.",
  },
});
