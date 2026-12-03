# Java course — authoring

<p align="center">
  <strong>Pages are data</strong> in <code>src/content/java/</code>, built with <code>_kit.js</code>.
</p>

<p align="center">
  <img alt="Course" src="https://img.shields.io/badge/course-Java-64748b?style=flat-square&logo=openjdk&logoColor=white" />
  <img alt="Status" src="https://img.shields.io/badge/site-hidden-64748b?style=flat-square" />
  <img alt="Verify" src="https://img.shields.io/badge/verify-npm%20run%20verify%3Ajava-7c3aed?style=flat-square" />
</p>

---

## Basics

| | |
| --- | --- |
| 📄 Page file | `src/content/java/<id>.js` via `makeJavaPage` |
| 🗂️ Outline | `src/data/courses/java.json` · `published: true` |
| 🔑 IDs | Never rename after publish |
| 👀 Preview | `npm run dev` → `/__blocks` |

Copy `setup.js` for a full block example.

---

## Blocks

| Block | Use |
| --- | --- |
| 📝 Prose | `p` `h3` `list` `aside` `table` |
| 💻 `code` | `java` / `bash` / `jshell`; `since` for version badge |
| 🛠️ `exercise` | With optional plain-Java `tests` (no Maven/Gradle) |
| 💻 `os` · 🔍 `internals` · 🎤 `qa` | Tabs, depth, interview |
| 🚀 `project` · 📦 `pack` · 👣 `trace` | Projects and packs under `/practice/java/` |

---

## Checks

```bash
npm run verify:java
npm run packs
npm run build && npm run check
```

Outline: [`OUTLINE.md`](OUTLINE.md)
