# JavaScript course — authoring

<p align="center">
  <strong>Pages are data</strong> in <code>src/content/javascript/</code>.
</p>

<p align="center">
  <img alt="Course" src="https://img.shields.io/badge/course-JavaScript-64748b?style=flat-square&logo=javascript&logoColor=black" />
  <img alt="Status" src="https://img.shields.io/badge/site-hidden-64748b?style=flat-square" />
  <img alt="Verify" src="https://img.shields.io/badge/verify-npm%20run%20verify%3Ajs-7c3aed?style=flat-square" />
</p>

---

## Basics

| | |
| --- | --- |
| 📄 Page file | `src/content/javascript/<id>.js` |
| 🗂️ Outline | `src/data/courses/javascript.json` |
| 🔑 IDs | Never rename after publish |
| 🧪 Tests | `node:test` + `node:assert` (no extra deps) |

---

## Blocks

| Block | Use |
| --- | --- |
| 📝 Prose | `p` `lead` `h3` `ul` `ol` `note` `warn` |
| 💻 `code` | `javascript` / `html` / `bash`; `since` for ES badge |
| 🛠️ `ex` | Exercises; optional pack `tests` |
| 💻 `osTabs` · 🔍 `under` · 🎤 `qa` | OS tabs, depth, interview |
| 🚀 `project` · 📦 `pack` | Under `/practice/javascript/` |

Browser-only APIs that cannot run in Node must set `verify: false` + `reason`.

---

## Checks

```bash
npm run verify:js
npm run packs
npm run build && npm run check
```

Outline: [`OUTLINE.md`](OUTLINE.md)
