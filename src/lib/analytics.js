// Google Analytics 4, sent directly with the site's Measurement ID (below). Page views for every
// route change are sent from here, so nothing needs to be set up in Tag Manager.
//
// Optional: set VITE_GTM_ID (for example GTM-XXXXXXX) to load a Google Tag Manager container instead;
// then Analytics is configured inside that container. Only one of the two runs, so nothing is counted
// twice. Set VITE_GA_MEASUREMENT_ID to use a different Measurement ID.
//
// Nothing loads in development, on localhost, or for visitors who send "Do Not Track". The site is a
// single-page app, so every route change is reported as a page view (see trackPageView).

import { COURSE, COURSE_PATH, lessonFromPath } from "./curriculum.js";

const GTM_ID = (import.meta.env.VITE_GTM_ID || "").trim();
const GA_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID ?? "G-W8CP0900PZ").trim();
let mode = null; // "gtm" | "ga" once running

const isLocal = () => ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
const loadScript = (src) => {
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
};

export function initAnalytics() {
  if (mode || !import.meta.env.PROD || isLocal() || navigator.doNotTrack === "1") return;
  window.dataLayer = window.dataLayer || [];

  if (GTM_ID) {
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    loadScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`);
    mode = "gtm";
  } else if (GA_ID) {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    // Page views are sent by trackPageView on every route change.
    window.gtag("config", GA_ID, { send_page_view: false });
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`);
    mode = "ga";
  }
}

// What kind of page this is, so reports can be grouped and every lesson can be told apart.
function pageInfo(path) {
  const lesson = lessonFromPath(path);
  if (lesson) return { content_group: "Lesson", course: COURSE.slug, lesson_day: lesson.day, lesson_title: lesson.title };
  const groups = { "/": "Home", "/courses": "Courses", [COURSE_PATH]: "Course", "/about": "About", "/search": "Search" };
  return { content_group: groups[path] || "Other" };
}

// Only the path is sent, never the query string, so what people type into search stays private.
export function trackPageView(path) {
  if (!mode) return;
  const details = { page_path: path, page_location: `${window.location.origin}${path}`, page_title: document.title, ...pageInfo(path) };
  if (mode === "gtm") window.dataLayer.push({ event: "virtual_page_view", ...details });
  else window.gtag("event", "page_view", details);
}

// For custom events, for example trackEvent("share", { method: "whatsapp" }).
export function trackEvent(name, params = {}) {
  if (mode === "gtm") window.dataLayer.push({ event: name, ...params });
  else if (mode === "ga") window.gtag("event", name, params);
}
