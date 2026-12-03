# SQL for Data Analysts — authoring

<p align="center">
  <strong>Pages are data</strong> in <code>src/content/sql-for-data-analysts/</code>.
</p>

<p align="center">
  <img alt="Course" src="https://img.shields.io/badge/course-SQL%20for%20Analysts-16a34a?style=flat-square&logo=postgresql&logoColor=white" />
  <img alt="Dialects" src="https://img.shields.io/badge/dialects-Postgres%20%7C%20MySQL%20%7C%20Oracle-0ea5e9?style=flat-square" />
  <img alt="Verify" src="https://img.shields.io/badge/verify-npm%20run%20verify%3Asql-7c3aed?style=flat-square" />
</p>

---

## Basics

| | |
| --- | --- |
| 📄 Page file | `src/content/sql-for-data-analysts/<id>.js` |
| 🗂️ Outline | `src/data/courses/sql-for-data-analysts.json` |
| 🔑 IDs | Stable content ids (`m06`, …); display numbers from outline |
| 🌐 Dialects | `sqlTabs(...)` — Postgres, MySQL, Oracle |

---

## Course shape

| | |
| --- | --- |
| 📶 Levels | Beginner · Intermediate · Advanced · Practice |
| 📖 Lessons | Overview + lessons + review |
| 🚀 Practice | Projects + interview pages |
| 💻 Setup | `osTabs` for install only |

---

## Blocks

| Block | Use |
| --- | --- |
| 📝 Prose | `p` `lead` `h3` `ul` `ol` `note` `warn` `table` |
| 💻 `sql` / `code` | Claimed `output` must match seeded datasets |
| 🔀 `sqlTabs` | Per-dialect snippets |
| 🛠️ `ex` | Six exercises per lesson |
| 🎤 `qa` · 🚀 `project` · 📦 `pack` | Interview, projects, downloads |

---

## Checks

```bash
npm run verify:sql
npm run build && npm run check
```

Dialect-only snippets that cannot translate set `verify: false` + `reason`.
