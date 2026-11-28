import { useCallback, useEffect, useRef, useState } from "react";

export function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const query = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!query) return undefined;
    const onChange = () => setReduced(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

// Step-by-step animation clock: play, pause, resume, next, previous, reset and speed.
export function usePlayer(count, stepMs = 3200) {
  const [state, setState] = useState({ index: 0, progress: 0, playing: false, started: false });
  const [speed, setSpeed] = useState(1);
  const speedRef = useRef(1);
  speedRef.current = speed;

  useEffect(() => {
    if (!state.playing) return undefined;
    let frame = 0;
    let last = null;
    const tick = (time) => {
      if (last === null) last = time;
      const delta = time - last;
      last = time;
      setState((s) => {
        if (!s.playing) return s;
        let progress = s.progress + (delta * speedRef.current) / stepMs;
        let index = s.index;
        if (progress >= 1) {
          if (index < count - 1) {
            index += 1;
            progress = 0;
          } else {
            return { ...s, progress: 1, playing: false };
          }
        }
        return { ...s, index, progress };
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [state.playing, count, stepMs]);

  const play = useCallback(
    () =>
      setState((s) => {
        const atEnd = s.index >= count - 1 && s.progress >= 1;
        return { index: atEnd ? 0 : s.index, progress: atEnd ? 0 : s.progress, playing: true, started: true };
      }),
    [count],
  );
  const pause = useCallback(() => setState((s) => ({ ...s, playing: false })), []);
  const next = useCallback(
    () => setState((s) => ({ index: Math.min(count - 1, s.index + 1), progress: 0, playing: false, started: true })),
    [count],
  );
  const prev = useCallback(
    () => setState((s) => ({ index: Math.max(0, s.index - 1), progress: 0, playing: false, started: true })),
    [],
  );
  const goTo = useCallback((index) => setState({ index, progress: 0, playing: false, started: true }), []);
  const reset = useCallback(() => setState({ index: 0, progress: 0, playing: false, started: false }), []);

  return { ...state, speed, setSpeed, play, pause, next, prev, goTo, reset, count };
}
