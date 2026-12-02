// SEO for the whole application.
// One module builds the title, description, canonical URL, social tags and structured data (JSON-LD)
// for every kind of page. The browser applies it while you navigate (useSeo), and the build writes
// the same tags into static HTML for every URL (scripts/prerender.mjs), so crawlers and link
// previews get correct metadata without running JavaScript.

import { DEFAULT_COURSE, LIVE_COURSES, cardKey, getCourseMeta, lessonPath, sharedTitles } from "./curriculum.js";
import { ANALYST_COURSES_PATH, ANALYST_PATH } from "./roles.js";

export const SITE = {
  name: "Learn With Palla",
  tagline: "Become the professional in your chosen role for free.",
  description:
    "Become the professional in your chosen role for free. Role-based paths, short lessons and serious practice. Data analyst open now.",
  logo: "/brand/learn-with-palla-icon.png",
  image: "/og/home.jpg",
  imageSize: [1200, 630],
  locale: "en_US",
};

// Each page has its own social card, made by scripts/seo-assets.mjs (see ogImage below).
export const ogImage = (key) => `/og/${key}.jpg`;

// The public address of the site. Set VITE_SITE_URL at build time (for example https://example.com).
// In the browser it falls back to the address the page was opened on.
export function siteUrl() {
  const configured = (import.meta.env?.VITE_SITE_URL || "").trim().replace(/\/+$/, "");
  if (configured) return configured;
  return typeof window !== "undefined" ? window.location.origin : "";
}

export const absoluteUrl = (path = "/") => `${siteUrl()}${path}`;

// Keep descriptions inside the length search engines show (about 160 characters).
export function clip(text = "", max = 158) {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max);
  const sentence = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  if (sentence > max * 0.55) return cut.slice(0, sentence + 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:]$/, "")}…`;
}

// "Page — Learn With Palla" when it fits in about 60 characters, otherwise the page title alone.
const titled = (title) => {
  const full = `${title} — ${SITE.name}`;
  return full.length <= 62 ? full : shortTitle(title);
};

// A title over 65 characters is cut for the title tag, at the first colon, or else at a word (the page heading is unchanged).
function shortTitle(title) {
  if (title.length <= 65) return title;
  const head = title.split(":")[0].trim();
  if (head.length >= 12 && head.length <= 65) return head;
  const cut = title.slice(0, 62);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:\s]+$/, "")}…`;
}

// The same lesson title in two courses (for example "Module 3: Operators and Expressions" in Python and
// in Java) would give two pages one title tag, so those get the course name added. The list of shared
// titles is written into catalogue-index.json by scripts/catalogue-index.mjs.

// Lesson titles that are too long for a search result get a shorter title tag (the page heading is unchanged).
const SEO_TITLES = { 16: "One word, different meanings: bounded contexts" };

// A description that reads as whole sentences within about 158 characters. If the lesson's opening is
// short, the lesson topic is added so the description says what the lesson covers.
export function lessonDescription(introduction = "", topic = "", kind = "", courseName = "Python") {
  if (kind === "interview" && topic) {
    const head = `${topic.charAt(0).toUpperCase()}${topic.slice(1)}`;
    const tail = ` Free interview practice for ${courseName} learners, with clear answers.`;
    const room = 159 - tail.length;
    if (head.length <= room) return `${head}.${tail}`;
    // A long topic is cut at a comma or a word, so that the whole description stays within a search result.
    const cut = head.slice(0, room);
    const comma = cut.lastIndexOf(",");
    const stop = comma > 20 ? comma : cut.lastIndexOf(" ");
    const clipped = (stop > 20 ? cut.slice(0, stop) : cut).replace(/[,;:.\s]+$/, "").replace(/\s+(and|or|with|of|the|to|in|for)$/i, "");
    return `${clipped}.${tail}`;
  }
  const sentences = introduction.replace(/\s+/g, " ").trim().match(/[^.!?]+[.!?]+(?=\s|$)/g) || [];
  let text = "";
  for (const sentence of sentences) {
    const next = `${text} ${sentence.trim()}`.trim();
    if (next.length > 158) break;
    text = next;
  }
  if (!text) return clip(introduction || topic);
  if (text.length < 90 && topic) {
    const tail = ` A free lesson on ${topic.charAt(0).toLowerCase()}${topic.slice(1)}.`;
    if (text.length + tail.length <= 160) text += tail;
    else if (text.length < 70) {
      // The topic is long: cut it at a comma or a word, so that the description is still long enough to be useful.
      const room = 158 - text.length - " A free lesson on .".length;
      const part = topic.charAt(0).toLowerCase() + topic.slice(1);
      const cut = part.slice(0, room);
      const stop = Math.max(cut.lastIndexOf(","), cut.lastIndexOf(" "));
      text += ` A free lesson on ${(stop > 20 ? cut.slice(0, stop) : cut).replace(/[,\s]+$/, "")}.`;
    }
  }
  return text;
}

const person = { "@type": "Person", name: DEFAULT_COURSE.author };
const organization = () => ({
  "@type": "Organization",
  name: SITE.name,
  url: absoluteUrl("/"),
  logo: absoluteUrl(SITE.logo),
  description: SITE.description,
  founder: person,
});

const breadcrumbs = (trail) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: trail.map(([name, path], index) => ({
    "@type": "ListItem",
    position: index + 1,
    name,
    item: absoluteUrl(path),
  })),
});

const courseNode = (course, full = false) => ({
  "@type": "Course",
  name: course.title,
  description: course.seoDescription,
  url: absoluteUrl(course.path),
  image: absoluteUrl(ogImage(course.slug)),
  inLanguage: "en",
  isAccessibleForFree: true,
  educationalLevel: "Beginner",
  keywords: course.keywords,
  author: person,
  provider: organization(),
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD", category: "Free", availability: "https://schema.org/InStock", url: absoluteUrl(course.path) },
  hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", ...(course.workload ? { courseWorkload: course.workload } : {}) },
  ...(full
    ? {
        numberOfLessons: course.lessons.length,
        hasPart: course.lessons.map((l) => ({ "@type": "LearningResource", name: l.title, url: absoluteUrl(lessonPath(l)) })),
      }
    : {}),
});

// ---------- One function per kind of page. Each returns { title, description, path, ... } ----------

export const homeSeo = () => portalHomeSeo();

export const portalHomeSeo = () => ({
  title: `${SITE.name} — ${SITE.tagline}`,
  description: SITE.description,
  path: "/",
  image: ogImage("home"),
  jsonLd: [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE.name,
      url: absoluteUrl("/"),
      inLanguage: "en",
      publisher: organization(),
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: absoluteUrl("/search?q={search_term_string}") },
        "query-input": "required name=search_term_string",
      },
    },
    { "@context": "https://schema.org", ...organization() },
  ],
});

export const analystHomeSeo = () => ({
  title: titled("Data analyst path"),
  description:
    "Free, hands-on courses for the data analyst role: Excel, SQL, Python, Power BI and AI-assisted analytics. About 80% practice, 20% theory. Free for life.",
  path: ANALYST_PATH,
  image: ogImage("home"),
  jsonLd: [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Data analyst path",
      url: absoluteUrl(ANALYST_PATH),
      isPartOf: { "@type": "WebSite", name: SITE.name, url: absoluteUrl("/") },
      description:
        "Excel, SQL, Python, Power BI and AI-assisted analytics for data analysts. About 80% practice.",
    },
    breadcrumbs([
      ["Home", "/"],
      ["Data analyst", ANALYST_PATH],
    ]),
  ],
});

export const coursesSeo = () => ({
  title: titled("Courses by role"),
  description: "Free learning paths by role. Choose data analyst today; software engineers, architects and more open next. No flat course catalogue — pick a role first.",
  path: "/courses",
  image: ogImage("courses"),
  jsonLd: [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Courses by role",
      url: absoluteUrl("/courses"),
      isPartOf: { "@type": "WebSite", name: SITE.name, url: absoluteUrl("/") },
    },
    breadcrumbs([
      ["Home", "/"],
      ["Courses", "/courses"],
    ]),
  ],
});

export const analystCoursesSeo = () => ({
  title: titled("Data analyst courses"),
  description: "Free, hands-on courses for the data analyst role: Excel, SQL, Python, Power BI and AI-assisted analytics. About 80% practice. Free for life.",
  path: ANALYST_COURSES_PATH,
  image: ogImage("courses"),
  jsonLd: [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Data analyst courses",
      url: absoluteUrl(ANALYST_COURSES_PATH),
      isPartOf: { "@type": "WebSite", name: SITE.name, url: absoluteUrl("/") },
      mainEntity: { "@type": "ItemList", itemListElement: LIVE_COURSES.map((course, index) => ({ "@type": "ListItem", position: index + 1, url: absoluteUrl(course.path), name: course.title })) },
    },
    breadcrumbs([
      ["Home", "/"],
      ["Courses", "/courses"],
      ["Data analyst", ANALYST_COURSES_PATH],
    ]),
  ],
});

// A course that is not open yet (status "soon") has real pages, but they stay out of search results and
// out of the sitemap until the course goes live.
export const courseSeo = (course) => ({
  title: titled(course.title),
  description: course.seoDescription,
  path: course.path,
  type: "website",
  image: ogImage(course.slug),
  ...(course.status === "live" ? {} : { noindex: true }),
  jsonLd: [
    { "@context": "https://schema.org", ...courseNode(course, true) },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `Lessons in ${course.title}`,
      numberOfItems: course.lessons.length,
      itemListElement: course.lessons.map((l, i) => ({ "@type": "ListItem", position: i + 1, name: l.title, url: absoluteUrl(lessonPath(l)) })),
    },
    breadcrumbs([
      ["Home", "/"],
      ["Courses", "/courses"],
      ["Data analyst", ANALYST_COURSES_PATH],
      [course.title, course.path],
    ]),
  ],
});

export const aboutSeo = () => ({
  title: titled("About"),
  description: "Learn With Palla is an anonymous, free-for-life portal for software learners — role-based paths for analysts now, engineers and architects next.",
  path: "/about",
  image: ogImage("about"),
  jsonLd: [
    {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: `About ${SITE.name}`,
      url: absoluteUrl("/about"),
      description: SITE.description,
      isPartOf: { "@type": "WebSite", name: SITE.name, url: absoluteUrl("/") },
      about: organization(),
    },
    breadcrumbs([["Home", "/"], ["About", "/about"]]),
  ],
});

// Search results are not worth indexing: keep them out of search engines but let links be followed.
export const searchSeo = (query = "") => ({
  title: query ? titled(`Search: ${query}`) : titled("Search"),
  description: "Search the lessons and courses on Learn With Palla.",
  path: "/search",
  noindex: true,
});

// The privacy page is public but not worth ranking: noindex, and left out of the sitemap.
export const privacySeo = () => ({
  title: titled("Privacy and cookies"),
  description: "What Learn With Palla stores in your browser, and the cookies it sets only if you accept analytics.",
  path: "/privacy",
  noindex: true,
});

export const profileSeo = () => ({
  title: titled("Profile"),
  description: "Your Learn With Palla account profile.",
  path: "/profile",
  noindex: true,
});

export const settingsSeo = () => ({
  title: titled("Settings"),
  description: "Theme, cookies and account settings for Learn With Palla.",
  path: "/settings",
  noindex: true,
});

export const notFoundSeo = () => ({
  title: titled("Page not found"),
  description: "That page could not be found.",
  path: "/",
  noindex: true,
  canonical: false,
});

// A lesson. `introduction` and `objectives` come from the lesson content; before it loads, the course
// topic stands in for the description.
export function lessonSeo(lesson, { introduction = "", minutes = 13, objectives = [] } = {}) {
  if (!lesson) return notFoundSeo();
  const course = getCourseMeta(lesson.courseSlug);
  const path = lessonPath(lesson);
  const description = lessonDescription(introduction, lesson.topic, lesson.kind, course.shortTitle);
  const heading = (course.slug === "software-architecture" && SEO_TITLES[lesson.number]) || lesson.title;
  return {
    title: titled(sharedTitles.has(lesson.title) ? `${heading} (${course.shortTitle})` : heading),
    description,
    path,
    type: "article",
    image: ogImage(cardKey(lesson)),
    ...(course.status === "live" ? {} : { noindex: true }),
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: lesson.title,
        alternativeHeadline: lesson.topic,
        description,
        url: absoluteUrl(path),
        mainEntityOfPage: absoluteUrl(path),
        image: absoluteUrl(ogImage(cardKey(lesson))),
        inLanguage: "en",
        articleSection: lesson.groupTitle,
        keywords: [lesson.topic, course.category === "Architecture" ? "software architecture" : course.title, lesson.groupTitle].filter(Boolean),
        about: { "@type": "Thing", name: lesson.topic },
        timeRequired: `PT${minutes}M`,
        educationalLevel: "Beginner",
        learningResourceType: "Lesson",
        isAccessibleForFree: true,
        ...(objectives.length ? { teaches: objectives } : {}),
        author: person,
        publisher: organization(),
        isPartOf: courseNode(course),
        position: lesson.number,
      },
      breadcrumbs([
        ["Home", "/"],
        ["Courses", "/courses"],
        ["Data analyst", ANALYST_COURSES_PATH],
        [course.title, course.path],
        [lesson.title, path],
      ]),
    ],
  };
}

// ---------- Turning a page description into head tags ----------

// A list of { tag, attrs, text? }, shared by the browser and the build.
export function headTags(seo) {
  const base = siteUrl();
  const tags = [];
  const meta = (attr, key, content) => content && tags.push({ tag: "meta", attrs: { [attr]: key, content } });
  const url = base && seo.canonical !== false && !seo.noindex ? `${base}${seo.path}` : "";
  const image = base ? `${base}${seo.image || SITE.image}` : "";
  const [imageWidth, imageHeight] = SITE.imageSize;

  meta("name", "description", seo.description);
  meta(
    "name",
    "robots",
    seo.noindex ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  );
  meta("name", "author", DEFAULT_COURSE.author);
  if (url) {
    tags.push({ tag: "link", attrs: { rel: "canonical", href: url } });
    tags.push({ tag: "link", attrs: { rel: "alternate", hreflang: "en", href: url } });
    tags.push({ tag: "link", attrs: { rel: "alternate", hreflang: "x-default", href: url } });
  }

  meta("property", "og:site_name", SITE.name);
  meta("property", "og:locale", SITE.locale);
  meta("property", "og:type", seo.type || "website");
  meta("property", "og:title", seo.title);
  meta("property", "og:description", seo.description);
  meta("property", "og:url", url);
  meta("property", "og:image", image);
  if (image) {
    meta("property", "og:image:type", "image/jpeg");
    meta("property", "og:image:width", String(imageWidth));
    meta("property", "og:image:height", String(imageHeight));
    meta("property", "og:image:alt", seo.title);
  }
  meta("name", "twitter:card", image ? "summary_large_image" : "summary");
  meta("name", "twitter:title", seo.title);
  meta("name", "twitter:description", seo.description);
  meta("name", "twitter:image", image);
  meta("name", "twitter:image:alt", image ? seo.title : "");

  if (base && !seo.noindex && seo.jsonLd?.length) {
    // "<" is escaped so the data can never close the script tag early.
    const text = JSON.stringify(seo.jsonLd.length === 1 ? seo.jsonLd[0] : seo.jsonLd).replace(/</g, "\\u003c");
    tags.push({ tag: "script", attrs: { type: "application/ld+json" }, text });
  }
  return tags;
}

// ---------- In the browser ----------

export function applySeo(seo) {
  if (typeof document === "undefined") return;
  document.title = seo.title;
  document.head.querySelectorAll("[data-seo]").forEach((node) => node.remove());
  headTags(seo).forEach(({ tag, attrs, text }) => {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([name, value]) => node.setAttribute(name, value));
    if (text) node.textContent = text;
    node.setAttribute("data-seo", "");
    document.head.appendChild(node);
  });
}

// Keep the lesson count honest in one place for pages that mention it.
export const publishedLessons = () => DEFAULT_COURSE.publishedCount;
