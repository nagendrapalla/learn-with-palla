import { useSyncExternalStore } from "react";

const listeners = new Set();
let user = null;
let ready = false;
let loadPromise = null;
let snapshot = { user: null, ready: false };

const emit = () => {
  snapshot = { user, ready: ready || !authEnabled() };
  listeners.forEach((listener) => listener());
};

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function authEnabled() {
  return import.meta.env.VITE_AUTH_ENABLED === "true";
}

/** Only the portal landing page is public when login is required. */
export function isPublicPath(pathname) {
  return pathname === "/";
}

/** Same-origin relative path for post-login return (mirrors worker/auth.js). */
export function sanitizeNextPath(value) {
  if (!value || typeof value !== "string") return "/";
  let next = value.trim();
  try {
    next = decodeURIComponent(next);
  } catch {
    return "/";
  }
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return "/";
  if (next.startsWith("/api")) return "/";
  if (next.length > 512) next = next.slice(0, 512);
  return next || "/";
}

/** Google OAuth treats localhost and 127.0.0.1 as different hosts; local APP_ORIGIN uses 127.0.0.1. */
export function ensureLocalAuthOrigin() {
  if (!import.meta.env.DEV || !authEnabled()) return;
  if (typeof window === "undefined") return;
  if (window.location.hostname !== "localhost") return;
  const url = new URL(window.location.href);
  url.hostname = "127.0.0.1";
  window.location.replace(url.href);
}

async function fetchMe() {
  const res = await fetch("/api/me", { credentials: "include" });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error(`me ${res.status}`);
  const data = await res.json();
  return data.user || null;
}

export function ensureAuth() {
  if (!authEnabled()) {
    ready = true;
    emit();
    return Promise.resolve(null);
  }
  if (!loadPromise) {
    loadPromise = fetchMe()
      .then((next) => {
        user = next;
        ready = true;
        emit();
        return user;
      })
      .catch(() => {
        user = null;
        ready = true;
        emit();
        return null;
      });
  }
  return loadPromise;
}

export function getUser() {
  return user;
}

export function isAuthReady() {
  return ready || !authEnabled();
}

export function signIn(returnTo) {
  const fallback =
    typeof window !== "undefined"
      ? `${window.location.pathname}${window.location.search}${window.location.hash}`
      : "/";
  const next = sanitizeNextPath(returnTo ?? fallback);
  const params = new URLSearchParams();
  if (next && next !== "/") params.set("next", next);
  const query = params.toString();
  window.location.assign(`/api/auth/google${query ? `?${query}` : ""}`);
}

export async function signOut() {
  await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
  user = null;
  emit();
}

export function useAuth() {
  const current = useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => snapshot,
  );
  return {
    enabled: authEnabled(),
    user: current.user,
    ready: current.ready,
    signIn,
    signOut,
  };
}

if (typeof window !== "undefined") {
  if (authEnabled()) ensureAuth();
  else {
    ready = true;
    emit();
  }
}
