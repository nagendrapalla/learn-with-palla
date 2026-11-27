import { useSyncExternalStore } from "react";

// What the sidebar and the toolbar need to know about the open lesson:
// its sections, the section currently in view, and how far the learner has read.
let state = { day: null, title: "", sections: [], active: null, reading: 0 };
const listeners = new Set();

function set(next) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

export const outlineActions = {
  open: (day, title, sections) => set({ day, title, sections, active: sections[0]?.id ?? null, reading: 0 }),
  close: () => set({ day: null, title: "", sections: [], active: null, reading: 0 }),
  setActive: (active) => state.active !== active && set({ active }),
  setReading: (reading) => Math.abs(state.reading - reading) > 0.004 && set({ reading }),
};

export const useOutline = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
  );

export function scrollToSection(id) {
  const target = document.getElementById(`sec-${id}`);
  if (!target) return;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  target.focus?.({ preventScroll: true });
}
