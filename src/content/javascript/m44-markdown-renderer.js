import { project, ol, t } from "./_kit.js";

export default project({
  id: "m44-markdown-renderer",
  n: 173,
  base: 167,
  module: 44,
  title: "Project 6: Browser-based Markdown renderer",
  subtitle: "Regex parsing, Trusted Types for safe HTML injection and DOM building.",
  intro:
    "Build a Markdown-to-HTML renderer that escapes all raw HTML characters first, transforms headings, bold/italic, inline code, and `http:`/`https:` links using modern RegExp, and wraps the output through a browser Trusted Types policy before assigning `innerHTML`.",
  uses: "Modules 27 (DOM), 39 (XSS & Trusted Types) and 40 (Advanced Regex)",
  objectives: [
    "Escape raw `<`, `>`, `&`, and quotes before applying Markdown rules",
    "Validate link URLs strictly against `http:` / `https:`",
    "Create a `trustedTypes.createPolicy('markdown', ...)` wrapper before DOM insertion",
  ],
  plan: [
    ol(
      t("Escape first", "Replace `&`, `<`, `>`, `\"` so user HTML tags render literally."),
      t("Transform Markdown", "Convert `#` headings, `**bold**`, `` `code` ``, and `[text](url)` (checking `http:`/`https:`)."),
      t("Trusted Types", "Wrap the rendered HTML through `policy.createHTML(md)` when `window.trustedTypes` is present.")
    ),
  ],
  project: {
    title: "XSS-safe Markdown renderer",
    description:
      "Escape untrusted HTML, validate link schemes, and wrap output in a Trusted Types policy.",
    solution: {
      verify: false,
      reason: "Uses browser DOM and Trusted Types API; cannot run in Node.js.",
      code: `const escapeHtml = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

function safeUrl(raw) {
  try {
    const u = new URL(raw, location.origin);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : "#";
  } catch {
    return "#";
  }
}

function renderMarkdown(md) {
  let html = escapeHtml(md)
    .replace(/^# (.+)$/gm, "<h1>$1</h1>")
    .replace(/\\*\\*(.+?)\\*\\*/g, "<strong>$1</strong>")
    .replace(/\`([^\`]+)\`/g, "<code>$1</code>")
    .replace(/\\[([^\\]]+)\\]\\(([^)]+)\\)/g, (_, label, href) =>
      \`<a href="\${safeUrl(href)}" rel="noopener noreferrer">\${label}</a>\`
    );
  return html;
}

const mdPolicy = globalThis.trustedTypes?.createPolicy("markdown", {
  createHTML: (rawMd) => renderMarkdown(rawMd),
});

function mountMarkdown(targetEl, rawMd) {
  targetEl.innerHTML = mdPolicy ? mdPolicy.createHTML(rawMd) : renderMarkdown(rawMd);
}`,
      explanation:
        "Escaping HTML first, allowlisting URL protocols, and routing through a Trusted Types policy prevents XSS even when rendering formatted markup.",
    },
  },
  extend: [
    t("Code fences", "Add multi-line ```lang fenced code block support using `/^```([\\s\\S]*?)^```/gm`."),
    t("Live preview", "Wire an `<textarea>` input event with `debounce(..., 120)` to `mountMarkdown`."),
  ],
  takeaways: [
    "Always escape raw HTML BEFORE applying Markdown regexes.",
    "Always validate link protocols (`https:`/`http:`) and wrap `innerHTML` with Trusted Types.",
  ],
  next: {
    id: "m44-worker-pipeline",
    title: "Project 7: Web Worker image processing pipeline",
    why: "Next, offload pixel processing to a Web Worker using zero-copy Transferables.",
  },
});
