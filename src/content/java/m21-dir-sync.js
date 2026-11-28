// Module 21, Project 5: Directory watch and file sync utility.
import { project, p, h3, table } from "./_kit.js";

export default project({
  id: "m21-dir-sync",
  n: 100,
  base: 95,
  module: 21,
  title: "Project 5: Directory watch and file sync utility",
  subtitle: "NIO.2 Files.walk tree traversal, Files.mismatch delta detection and safe incremental copy",
  intro:
    "Build a one-way folder mirror tool that walks a source directory, computes relative paths cleanly with Path.relativize(), skips identical files via Files.mismatch() (Java 12+), copies new or modified files safely, and removes extra deleted targets.",
  uses: "Modules 12 and 16: Sets/Maps, Files.walk, Path.relativize, Files.mismatch and recursive cleanup",
  minutes: 30,
  objectives: [
    "Use src.relativize(file) + dst.resolve(rel) safely across nested folder trees",
    "Avoid redundant disk copies using Files.mismatch(srcFile, dstFile) == -1L",
    "Prune orphaned target files missing from source cleanly while cleaning temporary test directories",
  ],
  plan: [
    p("Synchronize `srcDir -> dstDir` in three steps: mirror missing parent dirs, copy changed/new files only (`Files.mismatch`), prune stale destination files."),
    h3("Pieces"),
    table(["Piece", "Role"],
      ["`syncDirs(src, dst)`", "Walks `src`, copies only new or non-matching files, deletes deleted files in `dst`."],
      ["`deleteTree(root)`", "Cleans temp folders safely using reverse-order `Files.walk`."],
    ),
  ],
  project: {
    title: "DirSyncApp",
    goal: "Perform an initial sync and a second incremental sync verifying unmodified files are skipped (`Files.mismatch == -1L`), changed files update, and orphaned files get deleted.",
    requirements: [
      "Copy new files and modified files only (`Files.mismatch(src, dst) != -1L`)",
      "Delete extra destination files no longer present in source",
      "Always close `Files.walk` streams via `try-with-resources`",
    ],
    steps: [
      "Create `src` (`a.txt`, `sub/b.txt`) and `dst` (`stale.txt`).",
      "Run `sync(src, dst)` recording `copied` and `deleted` counts cleanly.",
      "Re-run `sync(src, dst)` with zero changes verifying `copied == 0`.",
    ],
    starter: {
      filename: "DirSyncApp.java",
      code: `import java.nio.file.*;\n\npublic class DirSyncApp {\n    public static void main(String[] args) throws Exception {\n        // TODO: implement incremental sync(src, dst) using Files.walk + Files.mismatch\n    }\n}\n`,
    },
    stretch: [
      "Attach a `WatchService` loop polling `ENTRY_CREATE`/`ENTRY_MODIFY`/`ENTRY_DELETE` on `src` before running `sync`.",
      "Add `--dry-run` mode reporting planned actions without touching `dst`.",
    ],
    solution: {
      filename: "DirSyncApp.java",
      output: "Sync 1: copied=2 deleted=1\nSync 2: copied=0 deleted=0",
      code: `import java.io.IOException;\nimport java.nio.file.*;\nimport java.util.*;\n\npublic class DirSyncApp {\n    record SyncReport(int copied, int deleted) {}\n\n    static SyncReport sync(Path src, Path dst) throws IOException {\n        int copied = 0, deleted = 0;\n        Set<Path> expected = new HashSet<>();\n        try (var s = Files.walk(src)) {\n            for (Path p : s.filter(Files::isRegularFile).toList()) {\n                Path rel = src.relativize(p);\n                expected.add(rel);\n                Path target = dst.resolve(rel);\n                boolean needCopy = !Files.exists(target) || Files.mismatch(p, target) != -1L;\n                if (needCopy) {\n                    Files.createDirectories(target.getParent());\n                    Files.copy(p, target, StandardCopyOption.REPLACE_EXISTING);\n                    copied++;\n                }\n            }\n        }\n        try (var d = Files.walk(dst)) {\n            for (Path p : d.filter(Files::isRegularFile).toList()) {\n                if (!expected.contains(dst.relativize(p))) { Files.deleteIfExists(p); deleted++; }\n            }\n        }\n        return new SyncReport(copied, deleted);\n    }\n\n    static void deleteTree(Path root) throws IOException {\n        try (var w = Files.walk(root)) {\n            for (Path p : w.sorted(Comparator.reverseOrder()).toList()) Files.deleteIfExists(p);\n        }\n    }\n\n    public static void main(String[] args) throws IOException {\n        Path src = Files.createTempDirectory("sync-src-"), dst = Files.createTempDirectory("sync-dst-");\n        try {\n            Files.writeString(src.resolve("a.txt"), "alpha");\n            Files.createDirectories(src.resolve("sub"));\n            Files.writeString(src.resolve("sub/b.txt"), "beta");\n            Files.writeString(dst.resolve("stale.txt"), "old");\n            var r1 = sync(src, dst);\n            var r2 = sync(src, dst);\n            System.out.println("Sync 1: copied=" + r1.copied() + " deleted=" + r1.deleted());\n            System.out.println("Sync 2: copied=" + r2.copied() + " deleted=" + r2.deleted());\n        } finally {\n            deleteTree(src); deleteTree(dst);\n        }\n    }\n}`,
    },
    solutionNote:
      "Comparing Files.mismatch(p, target) != -1L prevents copying unchanged files on repeated sync passes.",
  },
  extend: [
    "Protect against path traversal by verifying `target.normalize().startsWith(dst.normalize())`.",
    "Preserve last-modified timestamps via `Files.copy(..., COPY_ATTRIBUTES)`.",
  ],
  takeaways: [
    "`Path.relativize` + `Files.mismatch` lets Pure Core Java mirror folder trees cleanly with minimal disk writes.",
    "Always materialize or consume `Files.walk` inside `try-with-resources` before deleting directories in reverse order.",
  ],
  next: {
    id: "m21-generic-repo",
    connection: "Next project: design a type-safe generic in-memory repository & query engine using PECS and Comparators.",
  },
  references: [
    { title: "Java API Documentation — Path.relativize & Files.mismatch", author: "Oracle", year: 2024, note: "NIO.2 directory mirroring primitives." },
  ],
});

