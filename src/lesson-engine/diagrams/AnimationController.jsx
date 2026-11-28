const SPEEDS = [0.5, 1, 1.5, 2];

export function AnimationController({ player }) {
  const { playing, started, index, count, progress, speed, setSpeed } = player;
  const atEnd = index >= count - 1 && progress >= 1;
  const label = playing ? "Pause" : atEnd ? "Replay" : started ? "Resume" : "Play";
  return (
    <div className="anim-controls" role="group" aria-label="Animation controls">
      <button type="button" className="is-primary" onClick={playing ? player.pause : player.play}>
        <span aria-hidden="true">{playing ? "❚❚" : "▶"}</span> {label}
      </button>
      <button type="button" onClick={player.prev} disabled={index === 0} aria-label="Previous step">‹ Prev</button>
      <button type="button" onClick={player.next} disabled={index >= count - 1} aria-label="Next step">Next ›</button>
      <button type="button" onClick={player.reset}>Reset</button>
      <label className="anim-speed">
        <span>Speed</span>
        <select value={speed} onChange={(event) => setSpeed(Number(event.target.value))} aria-label="Animation speed">
          {SPEEDS.map((value) => <option key={value} value={value}>{value}×</option>)}
        </select>
      </label>
      <span className="anim-count" aria-hidden="true">Step {index + 1} / {count}</span>
    </div>
  );
}
