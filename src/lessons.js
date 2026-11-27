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
  if (!content || !story) {
    throw new Error(`Lesson content is incomplete: ${filename}`);
  }

  // Restyle the "Topic:" line as a chip (drop its inline colour).
  content.querySelectorAll(".dayhead p.mono").forEach((line) => {
    line.removeAttribute("style");
    line.classList.add("topic-chip");
  });

  // The portal renders its own previous/next navigation.
  content.querySelector("nav.pager")?.remove();

  content.querySelectorAll('a[href^="index.html"]').forEach((link) => {
    link.setAttribute(
      "href",
      link.getAttribute("href").replace("index.html", "/learning-path"),
    );
  });

  return {
    title: document.querySelector("title")?.textContent || `Day ${day}`,
    description:
      document.querySelector('meta[name="description"]')?.content || "",
    html: content.innerHTML,
    story: JSON.parse(story.textContent),
  };
}
