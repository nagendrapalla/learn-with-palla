import { useSyncExternalStore } from "react";

// Light by default. Dark is used only after the visitor switches to it (saved in this browser).
const KEY = "lwp-theme";
const listeners = new Set();

function readPreference() {
  try {
    const value = localStorage.getItem(KEY);
    return value === "dark" || value === "light" ? value : null;
  } catch {
    return null;
  }
}

let preference = readPreference();
const effective = () => preference ?? "light";
let snapshot = effective();

function apply() {
  const root = document.documentElement;
  if (preference) root.setAttribute("data-theme", preference);
  else root.removeAttribute("data-theme");
}

function update() {
  snapshot = effective();
  listeners.forEach((listener) => listener());
}

if (typeof window !== "undefined") {
  apply();
  window.addEventListener("storage", (event) => {
    if (event.key === KEY) {
      preference = readPreference();
      apply();
      update();
    }
  });
}

export function toggleTheme() {
  preference = snapshot === "dark" ? "light" : "dark";
  try {
    localStorage.setItem(KEY, preference);
  } catch {
    // Storage can be blocked; the choice then lasts for this visit only.
  }
  apply();
  update();
}

export function useTheme() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => snapshot,
  );
}
