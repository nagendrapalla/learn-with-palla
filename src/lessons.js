import { COURSE_PATH } from "./lib/curriculum.js";

const lessonFiles = import.meta.glob("./content/lessons/day-*.html", {
  import: "default",
  query: "?raw",
});

export async function getLesson(day) {
  const filename = `./content/lessons/day-${String(day).padStart(2, "0")}.html`;
  const loadLesson = lessonFiles[filename];
  if (!loadLesson) return null;

  const html = await loadLesson();
  const document = new DOMParser().parseFromString(html, "text/html");
  const content = document.querySelector("main .wrap.narrow");
  const story = document.querySelector("#story");
  if (!content) {
    throw new Error(`Lesson content is incomplete: ${filename}`);
  }

  // No publication dates on lesson pages.
  content.querySelectorAll(".dayhead .eyebrow span").forEach((chip) => {
    if (/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/.test(chip.textContent.trim())) chip.remove();
  });

  // Restyle the "Topic:" line as a chip (drop its inline colour).
  content.querySelectorAll(".dayhead p.mono").forEach((line) => {
    line.removeAttribute("style");
    line.classList.add("topic-chip");
  });

  // No "Your turn" question and no LinkedIn/newsletter block on lesson pages.
  content.querySelector(".ask")?.remove();
  content.querySelector(".subscribe")?.closest("section")?.remove();

  // The portal renders its own previous/next navigation.
  content.querySelector("nav.pager")?.remove();

  content.querySelectorAll('a[href^="index.html"]').forEach((link) => {
    link.setAttribute(
      "href",
      link.getAttribute("href").replace("index.html", COURSE_PATH),
    );
  });

  return {
    title: document.querySelector("title")?.textContent || `Day ${day}`,
    description:
      document.querySelector('meta[name="description"]')?.content || "",
    html: content.innerHTML,
    story: story ? JSON.parse(story.textContent) : null,
  };
}
