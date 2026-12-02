// Google Analytics 4, loaded only after the visitor accepts cookies (see components/Consent.jsx).
//
// Until someone clicks "Accept", nothing is requested from Google and no cookie is set. "Decline" keeps it
// that way. The choice is stored in this browser (localStorage "lwp-consent") and can be changed at any
// time from "Cookie settings" in the footer. Declining after accepting stops tracking and removes the
// Google Analytics cookies.
//
// Analytics uses the Measurement ID below, so nothing needs to be set up in Tag Manager. Optional: set
// VITE_GTM_ID (for example GTM-XXXXXXX) to load a Google Tag Manager container instead; only one of the
// two runs, so nothing is counted twice. Set VITE_GA_MEASUREMENT_ID to use a different Measurement ID.
//
// Nothing loads in development or on localhost, even after "Accept". The site is a single-page app, so every
// route change is reported as a page view (see trackPageView).

import { useSyncExternalStore } from "react";
import { courseFromPath, lessonAddress, loadCourse } from "./curriculum.js";
import { ANALYST_COURSES_PATH, ANALYST_PATH, COURSES_PATH } from "./roles.js";

const GTM_ID = (import.meta.env.VITE_GTM_ID || "").trim();
const GA_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID ?? "G-W8CP0900PZ").trim();
const CONSENT_KEY = "lwp-consent";
let mode = null; // "gtm" | "ga" once the script has been loaded

// ---------- The visitor's choice ----------

const readConsent = () => {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
};
let consent = typeof window === "undefined" ? null : readConsent(); // "granted" | "denied" | null (not asked yet)
let settingsOpen = false; // "Cookie settings" reopens the banner
const listeners = new Set();
const notify = () => listeners.forEach((listener) => listener());
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// Whether the banner should be showing, and what the visitor chose so far.
export function useConsent() {
  const state = useSyncExternalStore(subscribe, () => `${consent}|${settingsOpen}`, () => "null|false");
  const [value, open] = state.split("|");
  return { consent: value === "null" ? null : value, bannerVisible: value === "null" || open === "true" };
}

export function openConsentSettings() {
  settingsOpen = true;
  notify();
}

export function setConsent(value) {
  consent = value;
  settingsOpen = false;
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // The choice just is not remembered.
  }
  if (value === "granted") {
    initAnalytics();
    trackPageView(window.location.pathname); // the page they are already on
  } else {
    stopAnalytics();
  }
  notify();
}

// ---------- Loading Google's script ----------

const isLocal = () => ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
const loadScript = (src) => {
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
};

export function initAnalytics() {
  if (consent !== "granted" || !import.meta.env.PROD || isLocal()) return;
  if (mode) {
    if (GA_ID) window[`ga-disable-${GA_ID}`] = false; // accepted again after declining
    return;
  }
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

// Stops sending and removes the cookies Google Analytics set (_ga, _ga_<id>, _gid, _gat...).
function stopAnalytics() {
  if (GA_ID) window[`ga-disable-${GA_ID}`] = true;
  const host = window.location.hostname;
  const parts = host.split(".");
  const domains = [host, `.${host}`];
  for (let i = 1; i < parts.length - 1; i += 1) domains.push(`.${parts.slice(i).join(".")}`);
  document.cookie.split(";").forEach((cookie) => {
    const name = cookie.split("=")[0].trim();
    if (!/^(_ga|_gid|_gat|_gcl)/.test(name)) return;
    domains.forEach((domain) => {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${domain}`;
    });
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  });
}

// ---------- Reporting ----------

const tracking = () => consent === "granted" && mode !== null;

// What kind of page this is, so reports can be grouped and every lesson can be told apart.
async function pageInfo(path) {
  const address = lessonAddress(path);
  const lesson = address ? (await loadCourse(address.courseSlug).catch(() => null))?.bySlug.get(address.slug) : null;
  if (lesson) {
    return { content_group: "Lesson", course: lesson.courseSlug, lesson_day: lesson.number, lesson_id: lesson.id, lesson_kind: lesson.kind, lesson_title: lesson.title };
  }
  const course = courseFromPath(path);
  if (course) return { content_group: "Course", course: course.slug };
  const groups = {
    "/": "Home",
    [COURSES_PATH]: "Courses",
    [ANALYST_PATH]: "Role",
    [ANALYST_COURSES_PATH]: "RoleCourses",
    "/about": "About",
    "/search": "Search",
    "/privacy": "Privacy",
  };
  return { content_group: groups[path] || "Other" };
}

// Only the path is sent, never the query string, so what people type into search stays private.
export async function trackPageView(path) {
  if (!tracking()) return;
  const info = await pageInfo(path); // a lesson page waits for its course outline
  if (!tracking()) return;
  const details = { page_path: path, page_location: `${window.location.origin}${path}`, page_title: document.title, ...info };
  if (mode === "gtm") window.dataLayer.push({ event: "virtual_page_view", ...details });
  else window.gtag("event", "page_view", details);
}

// For custom events, for example trackEvent("share", { method: "whatsapp" }).
export function trackEvent(name, params = {}) {
  if (!tracking()) return;
  if (mode === "gtm") window.dataLayer.push({ event: name, ...params });
  else window.gtag("event", name, params);
}

// Called once when the site starts: if the visitor accepted on an earlier visit, start straight away.
export function startAnalyticsIfAllowed() {
  initAnalytics();
}
