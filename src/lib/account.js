import { useSyncExternalStore } from "react";
import { exportProgress, mergeProgress, setProgressSyncer } from "./progress.js";

// The signed-in learner, kept in memory. Without the API (static hosting, local dev with no Worker) the site
// still works: progress simply stays in this browser, as before.
let state = { status: "loading", user: null, enrolments: [], streak: { current: 0, longest: 0, total: 0, recent: [] }, certificates: [], available: true };
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());
const set = (patch) => { state = { ...state, ...patch }; emit(); };

export async function api(path, data) {
  const response = await fetch(path, {
    method: data === undefined ? "GET" : "POST",
    headers: data === undefined ? undefined : { "content-type": "application/json" },
    body: data === undefined ? undefined : JSON.stringify(data),
    credentials: "same-origin",
  });
  const type = response.headers.get("content-type") || "";
  if (!type.includes("application/json")) throw new Error("Accounts are not available here.");
  const out = await response.json();
  if (!response.ok) throw Object.assign(new Error(out.error || "Something went wrong."), { status: response.status });
  return out;
}

const queue = [];
let sending = false;
async function flush() {
  if (sending) return;
  sending = true;
  while (queue.length && state.user) {
    try { await api("/api/progress", queue[0]); queue.shift(); } catch { break; }
  }
  sending = false;
}

function apply(me) {
  if (!me.user) {
    setProgressSyncer(null);
    return set({ status: "anon", user: null });
  }
  mergeProgress(me.progress);
  setProgressSyncer((event) => { queue.push(event); flush(); });
  set({ status: "user", user: me.user, enrolments: me.enrolments, streak: me.streak, certificates: me.certificates });
}

// Look up the session; for a signed-in learner, send this browser's progress up and take the account's down.
export async function loadAccount() {
  try {
    const me = await api("/api/me");
    if (me.user) {
      const pushed = await api("/api/progress/sync", { courses: exportProgress().courses, lastCourse: exportProgress().lastCourse });
      return apply({ ...me, progress: pushed.progress, enrolments: pushed.enrolments, streak: pushed.streak, certificates: pushed.certificates });
    }
    apply(me);
  } catch {
    set({ status: "anon", user: null, available: false });
  }
}

export async function refreshAccount() {
  const me = await api("/api/me");
  if (me.user) set({ user: me.user, enrolments: me.enrolments, streak: me.streak, certificates: me.certificates });
}

export const requestLink = (email) => api("/api/auth/request", { email });
export async function verifyLink(token) {
  await api("/api/auth/verify", { token });
  set({ status: "loading" });
  await loadAccount();
}
export async function signOut() {
  await api("/api/auth/logout", {});
  setProgressSyncer(null);
  set({ status: "anon", user: null, enrolments: [], certificates: [] });
}
export async function enrol(path, on) { await api(on ? "/api/enrol" : "/api/unenrol", { path }); await refreshAccount(); }
export async function saveName(name) { const out = await api("/api/profile", { name }); set({ user: { ...state.user, name: out.name } }); }
export async function issueCertificate(course) { const out = await api("/api/certificates", { course }); await refreshAccount(); return out.id; }
export async function deleteAccount() { await api("/api/account/delete", {}); setProgressSyncer(null); set({ status: "anon", user: null, enrolments: [], certificates: [] }); }

const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
export const useAccount = () => useSyncExternalStore(subscribe, () => state);
