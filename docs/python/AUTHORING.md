# Python course — authoring

<p align="center">
  <strong>Pages are data</strong> in <code>src/content/python/</code>, built with <code>_kit.js</code>.
</p>

<p align="center">
  <img alt="Course" src="https://img.shields.io/badge/course-Python%20for%20AI-16a34a?style=flat-square&logo=python&logoColor=white" />
  <img alt="Kit" src="https://img.shields.io/badge/kit-_kit.js-0ea5e9?style=flat-square" />
  <img alt="Verify" src="https://img.shields.io/badge/verify-npm%20run%20verify%3Apython-7c3aed?style=flat-square" />
</p>

---

## Basics

| | |
| --- | --- |
| 📄 Page file | `src/content/python/<id>.js` via `makePythonPage` |
| 🗂️ Outline | Entry in `src/data/courses/python.json` with `published: true` |
| 🔑 IDs | File name = lesson id — **never rename** after publish |
| 👀 Preview | `npm run dev` → `/__blocks` (dev only) |

Copy `setup.js` for a full block example.

---

## Blocks

| Block | Use |
| --- | --- |
| 📝 `p` `h3` `list` `aside` `table` | Prose and callouts (`aside` + `tone: "warn"`) |
| 💻 `code` | Runnable example + real `output`; `since` for version badge |
| 🛠️ `exercise` | predict / fix / complete / build / challenge |
| 🧪 `exercise` + `tests` | Pack tests for `packSlug` |
| 💻 `os` | Windows / macOS / Linux tabs |
| 🔍 `internals` | Collapsed “under the hood” |
| 🎤 `qa` | Interview Q&A |
| 🚀 `project` | Goal, steps, starter, stretch, solution |
| 📦 `pack` | Download `/practice/<slug>.zip` |
| 👣 `trace` | Step walkthrough (`scripts/py-trace.mjs`) |

---

## Checks

```bash
npm run verify:python
npm run packs
npm run build && npm run check
```

Standards: [`../curriculum/COURSE_STANDARDS.md`](../curriculum/COURSE_STANDARDS.md) · Outline: [`OUTLINE.md`](OUTLINE.md)
