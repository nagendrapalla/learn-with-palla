import { authEnabled, ensureAuth, getUser } from "./auth.js";
import { getProgressSnapshot, replaceProgress } from "./progress.js";

let pushTimer = null;
let syncing = false;

function timeOf(iso) {
  const t = Date.parse(iso || "");
  return Number.isFinite(t) ? t : 0;
}

/** Same merge rule as the Worker (union completions; newer last*). */
export function mergeProgressLocal(serverRaw, clientRaw) {
  const server = serverRaw || { courses: {}, lastCourse: null, updatedAt: null };
  const client = clientRaw || { courses: {}, lastCourse: null, updatedAt: null };
  const courses = {};
  const slugs = new Set([
    ...Object.keys(server.courses || {}),
    ...Object.keys(client.courses || {}),
  ]);
  for (const slug of slugs) {
    const a = server.courses?.[slug] || { completed: [], last: null, updatedAt: null };
    const b = client.courses?.[slug] || { completed: [], last: null, updatedAt: null };
    const completed = [
      ...new Set([...(a.completed || []), ...(b.completed || [])].map(String)),
    ];
    const newer = timeOf(b.updatedAt) >= timeOf(a.updatedAt) ? b : a;
    const older = newer === b ? a : b;
    courses[slug] = {
      completed,
      last: newer.last ?? older.last ?? null,
      updatedAt: newer.updatedAt || older.updatedAt || new Date().toISOString(),
    };
  }
  const useClient = timeOf(client.updatedAt) >= timeOf(server.updatedAt);
  const lastCourse =
    (useClient ? client : server).lastCourse ??
    (useClient ? server : client).lastCourse ??
    null;
  const updatedAt = new Date(
    Math.max(timeOf(server.updatedAt), timeOf(client.updatedAt), Date.now()),
  ).toISOString();
  return { courses, lastCourse, updatedAt };
}

export async function pullAndMergeProgress() {
  if (!authEnabled() || !getUser()) return null;
  const res = await fetch("/api/progress", { credentials: "include" });
  if (!res.ok) return null;
  const data = await res.json();
  const merged = mergeProgressLocal(data.progress, getProgressSnapshot());
  replaceProgress(merged);
  await pushProgressNow();
  return merged;
}

export async function pushProgressNow() {
  if (!authEnabled() || !getUser() || syncing) return;
  syncing = true;
  try {
    const res = await fetch("/api/progress", {
      method: "PUT",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ progress: getProgressSnapshot() }),
    });
    if (!res.ok) return;
    const data = await res.json();
    if (data.progress) replaceProgress(data.progress);
  } finally {
    syncing = false;
  }
}

export function scheduleProgressPush() {
  if (!authEnabled() || !getUser()) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    pushProgressNow().catch(() => {});
  }, 800);
}

/** After login redirect (?auth=ok) or on load when already signed in. */
export async function bootstrapSync() {
  if (!authEnabled()) return;
  const params = new URLSearchParams(window.location.search);
  if (params.has("auth")) {
    const url = new URL(window.location.href);
    url.searchParams.delete("auth");
    window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
  }
  await ensureAuth();
  if (!getUser()) return;
  await pullAndMergeProgress();
}
