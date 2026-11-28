// SEO for the whole application.
// One module builds the title, description, canonical URL, social tags and structured data (JSON-LD)
// for every kind of page. The browser applies it while you navigate (useSeo), and the build writes
// the same tags into static HTML for every URL (scripts/prerender.mjs), so crawlers and link
// previews get correct metadata without running JavaScript.

import { COURSE, COURSE_PATH, TOTAL_DAYS, lessonPath, lessons } from "./curriculum.js";

export const SITE = {
  name: "Learn With Palla",
  tagline: "Free courses for software engineers",
  description:
    "Free, story-led courses for software engineers. Learn software architecture one idea at a time through short stories and interactive walkthroughs.",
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
  return full.length <= 62 ? full : title;
};

// Lesson titles that are too long for a search result get a shorter title tag (the page heading is unchanged).
const SEO_TITLES = { 16: "One word, different meanings: bounded contexts" };

// A description that reads as whole sentences within about 158 characters. If the lesson's opening is
// short, the lesson topic is added so the description says what the lesson covers.
export function lessonDescription(introduction = "", topic = "") {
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
  }
  return text;
}

const COURSE_DESCRIPTION = "Learn to make better decisions about the systems you build, from architecture fundamentals to distributed systems. A free 60-day course.";
const person = { "@type": "Person", name: COURSE.author };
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

const courseNode = (full = false) => ({
  "@type": "Course",
  name: COURSE.title,
  description: COURSE_DESCRIPTION,
  url: absoluteUrl(COURSE_PATH),
  image: absoluteUrl(ogImage(COURSE.slug)),
  inLanguage: "en",
  isAccessibleForFree: true,
  educationalLevel: "Beginner",
  keywords: "software architecture, system design, domain-driven design, microservices, distributed systems",
  author: person,
  provider: organization(),
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD", category: "Free", availability: "https://schema.org/InStock", url: absoluteUrl(COURSE_PATH) },
  hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseWorkload: "PT13M per lesson" },
  ...(full
    ? {
        numberOfLessons: lessons.length,
        hasPart: lessons.map((l) => ({ "@type": "LearningResource", name: l.title, url: absoluteUrl(lessonPath(l.day)) })),
      }
    : {}),
});

// ---------- One function per kind of page. Each returns { title, description, path, ... } ----------

export const homeSeo = () => ({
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

export const coursesSeo = () => ({
  title: titled("Free software engineering courses"),
  description: "Browse free, practical courses for software engineers, starting with 60 Days of Software Architecture. No account and no cost.",
  path: "/courses",
  image: ogImage("courses"),
  jsonLd: [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Free software engineering courses",
      url: absoluteUrl("/courses"),
      isPartOf: { "@type": "WebSite", name: SITE.name, url: absoluteUrl("/") },
      mainEntity: { "@type": "ItemList", itemListElement: [{ "@type": "ListItem", position: 1, url: absoluteUrl(COURSE_PATH), name: COURSE.title }] },
    },
    breadcrumbs([["Home", "/"], ["Courses", "/courses"]]),
  ],
});

export const courseSeo = () => ({
  title: titled(COURSE.title),
  description: COURSE_DESCRIPTION,
  path: COURSE_PATH,
  type: "website",
  image: ogImage(COURSE.slug),
  jsonLd: [
    { "@context": "https://schema.org", ...courseNode(true) },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `Lessons in ${COURSE.title}`,
      numberOfItems: lessons.length,
      itemListElement: lessons.map((l, i) => ({ "@type": "ListItem", position: i + 1, name: l.title, url: absoluteUrl(lessonPath(l.day)) })),
    },
    breadcrumbs([["Home", "/"], ["Courses", "/courses"], [COURSE.title, COURSE_PATH]]),
  ],
});

export const aboutSeo = () => ({
  title: titled("About"),
  description: "Learn With Palla turns hard-won engineering lessons into clear, practical learning you can carry into your next design conversation. Free for everyone.",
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
  const path = lessonPath(lesson.day);
  const description = lessonDescription(introduction, lesson.topic);
  return {
    title: titled(SEO_TITLES[lesson.day] || lesson.title),
    description,
    path,
    type: "article",
    image: ogImage(lesson.slug),
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: lesson.title,
        alternativeHeadline: lesson.topic,
        description,
        url: absoluteUrl(path),
        mainEntityOfPage: absoluteUrl(path),
        image: absoluteUrl(ogImage(lesson.slug)),
        inLanguage: "en",
        articleSection: lesson.weekTitle,
        keywords: [lesson.topic, "software architecture", lesson.weekTitle].filter(Boolean),
        about: { "@type": "Thing", name: lesson.topic },
        timeRequired: `PT${minutes}M`,
        educationalLevel: "Beginner",
        learningResourceType: "Lesson",
        isAccessibleForFree: true,
        ...(objectives.length ? { teaches: objectives } : {}),
        author: person,
        publisher: organization(),
        isPartOf: courseNode(),
        position: lesson.day,
      },
      breadcrumbs([["Home", "/"], ["Courses", "/courses"], [COURSE.title, COURSE_PATH], [lesson.title, path]]),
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
  meta("name", "author", COURSE.author);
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
export const publishedLessons = () => lessons.length;
