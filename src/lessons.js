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
