const ids = (list) =>
  Array.isArray(list)
    ? [...new Set(list.filter((x) => x !== null && x !== undefined).map(String))]
    : [];

export function emptyProgress() {
  return { courses: {}, lastCourse: null, updatedAt: null };
}

export function normalizeProgress(raw) {
  const courses = {};
  Object.entries(raw?.courses || {}).forEach(([slug, value]) => {
    courses[slug] = {
      completed: ids(value?.completed),
      last: value?.last == null ? null : String(value.last),
      updatedAt: typeof value?.updatedAt === "string" ? value.updatedAt : null,
    };
  });
  return {
    courses,
    lastCourse: typeof raw?.lastCourse === "string" ? raw.lastCourse : null,
    updatedAt: typeof raw?.updatedAt === "string" ? raw.updatedAt : null,
  };
}

function timeOf(iso) {
  const t = Date.parse(iso || "");
  return Number.isFinite(t) ? t : 0;
}

/** Union completed ids; last / lastCourse follow the newer updatedAt. */
export function mergeProgress(serverRaw, clientRaw) {
  const server = normalizeProgress(serverRaw || {});
  const client = normalizeProgress(clientRaw || {});
  const courses = {};
  const slugs = new Set([...Object.keys(server.courses), ...Object.keys(client.courses)]);

  for (const slug of slugs) {
    const a = server.courses[slug] || { completed: [], last: null, updatedAt: null };
    const b = client.courses[slug] || { completed: [], last: null, updatedAt: null };
    const newer = timeOf(b.updatedAt) >= timeOf(a.updatedAt) ? b : a;
    const older = newer === b ? a : b;
    courses[slug] = {
      completed: ids([...a.completed, ...b.completed]),
      last: newer.last ?? older.last ?? null,
      updatedAt: newer.updatedAt || older.updatedAt || new Date().toISOString(),
    };
  }

  const useClient = timeOf(client.updatedAt) >= timeOf(server.updatedAt);
  const lastCourse = (useClient ? client : server).lastCourse
    ?? (useClient ? server : client).lastCourse
    ?? null;
  const updatedAt = new Date(
    Math.max(timeOf(server.updatedAt), timeOf(client.updatedAt), Date.now()),
  ).toISOString();

  return { courses, lastCourse, updatedAt };
}

export async function loadProgress(db, googleSub) {
  const row = await db
    .prepare("SELECT payload FROM progress WHERE google_sub = ?")
    .bind(googleSub)
    .first();
  if (!row?.payload) return emptyProgress();
  try {
    return normalizeProgress(JSON.parse(row.payload));
  } catch {
    return emptyProgress();
  }
}

export async function saveProgress(db, googleSub, progress) {
  const normalized = normalizeProgress(progress);
  const updatedAt = normalized.updatedAt || new Date().toISOString();
  const payload = JSON.stringify({ ...normalized, updatedAt });
  await db
    .prepare(
      `INSERT INTO progress (google_sub, payload, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(google_sub) DO UPDATE SET
         payload = excluded.payload,
         updated_at = excluded.updated_at`,
    )
    .bind(googleSub, payload, updatedAt)
    .run();
  return { ...normalized, updatedAt };
}
