# Course and lesson standards

<p align="center">
  <strong>One structure for every course</strong> — teach briefly, practise deeply.
</p>

<p align="center">
  <img alt="80/20" src="https://img.shields.io/badge/mix-80%25%20practice%20%2F%2020%25%20theory-16a34a?style=flat-square" />
  <img alt="Formats" src="https://img.shields.io/badge/formats-2%20(engine%20%2B%20kit)-0ea5e9?style=flat-square" />
  <img alt="Stable IDs" src="https://img.shields.io/badge/lesson%20IDs-stable-7c3aed?style=flat-square" />
</p>

---

## Rule of thumb

> **80 / 20.** About **80% practice, 20% theory**. A module that is mostly reading is rewritten, not published.

Use the lesson engine (`src/lesson-engine/`) or the course kit (`src/content/<course>/_kit.js`). Do not invent a third format.

---

## Course shape

`course → level → module → lesson`, with practice throughout and a capstone at the end.

| | Element | Expectation |
| --- | --- | --- |
| 🧭 | Overview | Who it is for, what you build, how long |
| 🎯 | Objectives | Can-do statements per level |
| 📋 | Prerequisites | Named units, not vague labels |
| 📖 | Lessons | One idea; one sitting |
| ▶ | Examples | Real, runnable; real output only |
| 🖼️ | Visuals | Show the mechanism; no decoration |
| 🛠️ | Practice | Exercises with hints + worked solution |
| 🎤 | Review / interview | Per module |
| 🚀 | Projects + capstone | Goal, starter, steps, stretch, solution |
| ✅ | Completion | Level can-do list + course checklist |

**Lesson flow:** problem → idea → example → mistakes → practice → recap.

---

## Rules for every course

| | |
| --- | --- |
| ✔ | **Real output only** — from a real run or a cited source |
| ✔ | **Sources for facts** — primary docs; note the version |
| ✔ | **No calendar dates** — use version language |
| ✔ | **One home per topic** — link; do not re-teach |
| ✔ | **Stable lesson IDs** — never rename after publish |

---

## Assessments

| Layer | Standard |
| --- | --- |
| 📝 Lesson | Short quiz with explanations |
| 📦 Module | Review + interview set |
| 📶 Level | Every can-do item is true |
| 🏆 Course | Lessons done, reviews attempted, capstone meets its brief |

---

## Publish checklist

- [ ] Catalogue, path, and status updated in the same PR
- [ ] Lesson IDs and URLs are final
- [ ] Examples verified; outside facts sourced
- [ ] No duplicate teaching of another course’s topic
- [ ] `npm run build`, site check, and course verifier pass
- [ ] `npm run render-check` clean; SEO cards present

Course-specific notes: `docs/<course>/` (for example [`../python/AUTHORING.md`](../python/AUTHORING.md)).
