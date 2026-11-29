// Sign in with Google (Google Identity Services), in the browser only.
//
// The site is static and has no server, so this is a gate on the interface, not protection for the content:
// the lesson files are still public files. Lessons need a signed-in learner; the curriculum does not.
//
// The gate is switched on by setting the build variable VITE_GOOGLE_CLIENT_ID (a Web application client ID from
// Google Cloud, with this site's address as an authorised JavaScript origin). Without it nothing is locked, so
// the site keeps working until the client ID exists. See docs/CLOUDFLARE_DEPLOYMENT.md.
//
// Two modes:
//   Backend off (default): the Google profile is kept in this browser's localStorage ("lwp-user") for 30 days and
//   nothing is sent to a server of ours. The gate is only a gate on the interface.
//   Backend on (build variable VITE_BACKEND=1, with the Worker in worker/index.js running): Google's token is sent to
//   /api/auth/google, the Worker checks it and sets a session cookie, and each learner's progress is kept in D1 and
//   follows them across devices. The local copy of the profile is then only used to show who is logged in.

import { useSyncExternalStore } from "react";
import { exportProgress, mergeProgress, setProgressSyncer } from "./progress.js";

const CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();
const KEY = "lwp-user";
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
export const authConfigured = Boolean(CLIENT_ID);
export const backendOn = import.meta.env.VITE_BACKEND === "1";

async function api(path, data) {
  const response = await fetch(path, {
    method: data === undefined ? "GET" : "POST",
    headers: data === undefined ? undefined : { "content-type": "application/json" },
    body: data === undefined ? undefined : JSON.stringify(data),
    credentials: "same-origin",
  });
  if (!(response.headers.get("content-type") || "").includes("application/json")) throw Object.assign(new Error("The server is not reachable."), { status: 0 });
  const out = await response.json();
  if (!response.ok) throw Object.assign(new Error(out.error || "Something went wrong."), { status: response.status });
  return out;
}

// Progress events wait in a queue and are sent in order, so a slow connection never loses a finished lesson.
const queue = [];
let sending = false;
async function flush() {
  if (sending) return;
  sending = true;
  while (queue.length && user) {
    try {
      await api("/api/progress", queue[0]);
      queue.shift();
    } catch (error) {
      if (error.status === 401) save(null);
      break;
    }
  }
  sending = false;
}

// Take the account's progress into this browser and send this browser's progress up.
async function startSync(progress) {
  mergeProgress(progress);
  setProgressSyncer((event) => { queue.push(event); flush(); });
  try {
    const pushed = await api("/api/progress/sync", { courses: exportProgress().courses, lastCourse: exportProgress().lastCourse });
    mergeProgress(pushed.progress);
  } catch {
    // The next visit tries again.
  }
}

// On every visit, check that the session is still good and bring the account's progress in.
async function refresh() {
  try {
    const me = await api("/api/me");
    save({ ...me.user, until: Date.now() + SESSION_MS });
    await startSync(me.progress);
  } catch (error) {
    if (error.status === 401) save(null);
  }
}

const decode = (token) => {
  const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  const bytes = Uint8Array.from(atob(part), (ch) => ch.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
};

const read = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    return saved && saved.until > Date.now() ? saved : null;
  } catch {
    return null;
  }
};
let user = typeof window === "undefined" ? null : read();
const listeners = new Set();
const notify = () => listeners.forEach((listener) => listener());
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

function save(next) {
  user = next;
  try {
    if (next) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch {
    // Storage can be blocked; the sign-in then lasts for this visit only.
  }
  notify();
}

export function signOut() {
  if (backendOn) api("/api/logout", {}).catch(() => {});
  setProgressSyncer(null);
  save(null);
  try {
    window.google?.accounts?.id?.disableAutoSelect();
  } catch {
    // Nothing to undo if Google's script never loaded.
  }
}

let loading = null;
const loadGoogle = () => {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.onload = resolve;
      script.onerror = () => { loading = null; reject(new Error("Google sign-in could not be loaded. Check your connection and try again.")); };
      document.head.appendChild(script);
    });
  }
  return loading;
};

// Draws Google's own button into `element`. `onError` gets a message to show.
export async function renderGoogleButton(element, onError) {
  if (!authConfigured) return;
  try {
    await loadGoogle();
    window.google.accounts.id.initialize({
      client_id: CLIENT_ID,
      callback: async ({ credential }) => {
        try {
          if (backendOn) {
            // The Worker checks Google's token and starts the session.
            const me = await api("/api/auth/google", { credential });
            save({ ...me.user, until: Date.now() + SESSION_MS });
            startSync(me.progress);
            return;
          }
          const profile = decode(credential);
          if (!profile.email || profile.email_verified === false) throw new Error("not verified");
          save({ name: profile.name || profile.email, email: profile.email, picture: profile.picture || "", until: Date.now() + SESSION_MS });
        } catch (error) {
          onError?.(error.status === 0 ? "The server is not reachable. Please try again." : "That Google account could not be verified. Please try again.");
        }
      },
    });
    element.replaceChildren();
    window.google.accounts.id.renderButton(element, { theme: "outline", size: "large", shape: "pill", text: "continue_with", width: 280 });
  } catch (error) {
    onError?.(error.message);
  }
}

if (typeof window !== "undefined" && backendOn && user) refresh();

export function useAuth() {
  const current = useSyncExternalStore(subscribe, () => user, () => null);
  return { user: current, configured: authConfigured, required: authConfigured };
}

// Only paths inside this site may be used as a place to return to after signing in.
export const safeNext = (value) => (typeof value === "string" && /^\/(?!\/)/.test(value) ? value : "/courses");
