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

export function signIn() {
  window.location.assign("/api/auth/google");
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
