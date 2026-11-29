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
  id: "m39-xss",
  n: 149,
  module: 39,
  title: "XSS vectors and safe DOM APIs",
  subtitle: "innerHTML vs textContent, eval family, CSP headers and Trusted Types API.",
  intro:
    "Cross-Site Scripting (XSS) happens when untrusted input is interpreted as executable HTML or JavaScript in a user's browser—giving attackers full access to the DOM, localStorage, and authenticated API requests on that origin.",
  objectives: [
    "Identify dangerous DOM/JS sinks (innerHTML, insertAdjacentHTML, eval, javascript: URLs)",
    "Validate URL schemes (`http:`/`https:`) before assigning `a.href`",
    "Layer Content-Security-Policy (CSP) and Trusted Types as defence-in-depth",
  ],
  parts: [
    part(
      "01",
      "DOM XSS sinks and URL scheme traps",
      3,
      p(
        "Even without `innerHTML`, assigning a user-supplied link to `<a href>` can execute JavaScript if the string starts with `javascript:alert(1)`. Always parse with `new URL(input, location.origin)` and allow only `https:` or `http:`."
      ),
      code(
        `function safeHref(rawUrl) {
  try {
    const parsed = new URL(rawUrl, "https://example.com");
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.href
      : "about:blank";
  } catch {
    return "about:blank";
  }
}

console.log(safeHref("https://learn.example.com/docs"));
console.log(safeHref("javascript:alert(1)"));`,
        `https://learn.example.com/docs
about:blank`
      ),
      note(
        "CSP and Trusted Types",
        "A strict `Content-Security-Policy: default-src 'self'; object-src 'none'; require-trusted-types-for 'script'` header blocks inline scripts, `eval()`, and raw string assignments to `innerHTML` at the browser level."
      ),
      warn(
        "Avoid eval() and new Function()",
        "Passing user strings to `eval()`, `new Function()`, or string-form `setTimeout('...')` executes arbitrary JS."
      )
    ),
  ],
  mistakes: [
    {
      title: "Escaping `<` and `>` but forgetting `javascript:` in `href` / `src`",
      body: "HTML escaping doesn't stop `javascript:alert(1)` inside `<a href='...'>`. Validate `url.protocol` explicitly.",
    },
    {
      title: "Relying on client-side sanitization alone without CSP",
      body: "Pair safe DOM APIs (`textContent`) with HTTP Content-Security-Policy headers for defence-in-depth.",
    },
  ],
  exercises: [
    ex(
      "m39-e1",
      "code",
      "Strict URL protocol allowlist",
      "Write `sanitizeUrl(raw, base = 'https://example.com')` that parses `raw` with `new URL(raw, base)` and returns `url.href` only if `url.protocol` is `'https:'` or `'http:'`, otherwise returning `null`.",
      `function sanitizeUrl(raw, base = "https://example.com") {
  // allow only http: and https:
}`,
      undefined,
      [
        "Wrap `new URL(raw, base)` in `try/catch` and return `null` on invalid URLs.",
        "Check `url.protocol === 'https:' || url.protocol === 'http:'`.",
      ],
      `function sanitizeUrl(raw, base = "https://example.com") {
  try {
    const url = new URL(raw, base);
    if (url.protocol === "https:" || url.protocol === "http:") {
      return url.href;
    }
    return null;
  } catch {
    return null;
  }
}`,
      "Allowlisting http:/https: blocks javascript:, data:, and vbscript: XSS payloads.",
      { verify: false, reason: "Requires browser context for full XSS sink context; illustrative." }
    ),
  ],
  takeaways: [
    "Use textContent instead of innerHTML for untrusted text.",
    "Validate URL protocols (`http:`/`https:`) before setting `href` or `src`.",
    "Use CSP + Trusted Types for browser-enforced XSS defence-in-depth.",
  ],
  next: {
    id: "m39-prototype-pollution",
    title: "Prototype pollution and CSRF defences",
    why: "Next, defend deep-merge utilities against `__proto__` pollution and understand CSRF + SRI.",
  },
});
