import {
  startGoogleAuth,
  handleGoogleCallback,
  getSessionUser,
  logout,
  publicUser,
} from "./auth.js";
import { assertSameOrigin, error, json } from "./http.js";
import { emptyProgress, loadProgress, mergeProgress, saveProgress } from "./progress.js";

async function requireUser(request, env) {
  const user = await getSessionUser(request, env);
  if (!user) return { error: error(401, "UNAUTHORIZED", "Sign in required.") };
  return { user };
}

export async function handleApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, "") || "/";
  const method = request.method.toUpperCase();

  if (path === "/api/health" && method === "GET") {
    return json({ ok: true, service: "learn-with-palla-api" });
  }

  if (path === "/api/auth/google" && method === "GET") {
    return startGoogleAuth(request, env);
  }

  if (path === "/api/auth/callback" && method === "GET") {
    return handleGoogleCallback(request, env);
  }

  if (path === "/api/auth/logout" && method === "POST") {
    const blocked = assertSameOrigin(request, env);
    if (blocked) return blocked;
    return logout(request, env);
  }

  if (path === "/api/me" && method === "GET") {
    const user = await getSessionUser(request, env);
    if (!user) return error(401, "UNAUTHORIZED", "Sign in required.");
    return json({ user: publicUser(user) });
  }

  if (path === "/api/progress" && method === "GET") {
    const { user, error: err } = await requireUser(request, env);
    if (err) return err;
    const progress = await loadProgress(env.DB, user.googleSub);
    return json({ progress: progress.updatedAt ? progress : emptyProgress() });
  }

  if (path === "/api/progress" && method === "PUT") {
    const blocked = assertSameOrigin(request, env);
    if (blocked) return blocked;
    const { user, error: err } = await requireUser(request, env);
    if (err) return err;

    let body;
    try {
      body = await request.json();
    } catch {
      return error(400, "VALIDATION_ERROR", "Body must be JSON.");
    }
    if (!body || typeof body.progress !== "object" || body.progress === null) {
      return error(400, "VALIDATION_ERROR", "Expected { progress: object }.");
    }

    const existing = await loadProgress(env.DB, user.googleSub);
    const merged = mergeProgress(existing, body.progress);
    const progress = await saveProgress(env.DB, user.googleSub, merged);
    return json({ progress });
  }

  return error(404, "NOT_FOUND", "Unknown API route.");
}
