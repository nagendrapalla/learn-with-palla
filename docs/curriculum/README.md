# Curriculum: the source of truth for every course

This folder is the plan for the whole learning platform: what courses exist, how they relate, what each one
requires, how they are written and in what order they are published. It is documentation only. What is
actually live on the site is decided by data (`src/data/catalogue.json`), and this folder says what the code
should grow into.

| File | What it holds |
| --- | --- |
| [CATALOGUE.md](CATALOGUE.md) | The nine tracks, every course with its level range, status and scope, and the boundaries between similar courses |
| [PREREQUISITES.md](PREREQUISITES.md) | Mandatory and recommended prerequisites for every course, and where "background knowledge" that is not a course gets taught |
| [LEARNING_PATHS.md](LEARNING_PATHS.md) | The five recommended paths, mapped onto catalogue courses |
| [COURSE_STANDARDS.md](COURSE_STANDARDS.md) | The standard course and lesson structure, the instructional needs of each kind of course, and completion criteria |
| [PUBLISHING_ROADMAP.md](PUBLISHING_ROADMAP.md) | The seven publishing phases, where the courses the phases do not name are placed, and the open decisions |

The platform work needed to hold all of these courses (build size, catalogue, search, verification, accounts) is
in [`../PLATFORM_PLAN.md`](../PLATFORM_PLAN.md).

Course-level documents stay with their course: `docs/python/OUTLINE.md` (the Python outline) and
`docs/python/AUTHORING.md` (how a Python page is written) are unchanged and remain the reference for that course.

## Vocabulary

**Status** is one of three words, used the same way everywhere:

| Status | Meaning | In code |
| --- | --- | --- |
| **Published** | Open to learners at its address | `"status": "live"` in `src/data/catalogue.json` |
| **In progress** | Being written or verified, or published as a roadmap ("Coming soon") with no lessons open yet | `"status": "soon"` (a roadmap page, kept out of search and the sitemap), or `"announced"` (named only). The catalogue marks a roadmap-only course "In progress (roadmap)" |
| **Planned** | In this plan only. No content exists | Not in the code |

A course can be Published while still growing: "Published (38 of 60 lessons)" is a course that is open with
more lessons to come. A course is never listed as Published because it is planned or announced.

**Level** is Beginner, Intermediate or Advanced. A course states the levels it covers (for example B to A) and
splits its modules by level, as the Python course does. See [COURSE_STANDARDS.md](COURSE_STANDARDS.md).

**Course ID** is `T<track>-<number>` (for example `T1-03`). IDs never change once assigned and are never
reused, so a course can be renamed or moved between phases without breaking references. The URL slug is
separate and is fixed when a course is published (progress is saved against it).

## How this plan relates to what exists

Three courses are already Published and are kept exactly as they are:

- **60 Days of Software Architecture** (`/software-architecture`): 38 of 60 lessons published. It is the
  architecture backbone of the catalogue (see `T3-01` and the overlap rule in [CATALOGUE.md](CATALOGUE.md)).
- **Complete Python Programming** (`/python`): 34 modules, 162 lessons and 26 projects across three levels.
  This is `T1-03`.

- **Complete Core Java** (`/java`): 32 modules in three levels, with 143 lessons and 26 projects. This is `T1-01`.
  The catalogue's separate Advanced Java course (`T1-02`) was merged into it and is retired, because its
  scope is the course's third level.

**JavaScript** is announced on the site and has no content yet. Everything else is Planned.

## Rules for changing this folder

1. **One entry per course.** Before adding, search the catalogue for the name and for its scope. If an idea
   overlaps an existing course, extend that course's scope or add a module, and do not add a twin.
2. **Add, do not renumber.** New courses take the next free number in their track. A new track takes the next
   track number. Nothing here depends on a track having exactly eight courses.
3. **Update status in the same change that changes the code.** When a course goes live, change its status here,
   in `CATALOGUE.md`, and set it live in `src/data/catalogue.json` in one pull request. A new course starts with `npm run new-course`.
4. **Prerequisites are facts about the content.** If a course's lessons start using something, the prerequisite
   list says so. Do not add a prerequisite only because the topic sounds advanced.
5. **No dates in this plan.** Phases are an order, not a calendar.
