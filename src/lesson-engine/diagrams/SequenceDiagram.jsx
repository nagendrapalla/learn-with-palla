import { AnimationController } from "./AnimationController.jsx";
import { useReducedMotion, usePlayer } from "../usePlayer.js";

const COL = 168;
const TOP = 54;
const ROW = 52;

// Sequence diagram that draws one message per step.
export function SequenceDiagram({ spec, title, explanation }) {
  const { participants, messages } = spec;
  const reduced = useReducedMotion();
  const player = usePlayer(messages.length, 2600);
  const width = participants.length * COL;
  const height = TOP + messages.length * ROW + 24;
  const x = (id) => participants.findIndex((p) => p.id === id) * COL + COL / 2;
  const message = messages[player.index];

  return (
    <figure className="eng-figure">
      {title ? <figcaption className="eng-figure-title">{title}</figcaption> : null}
      <div className="eng-stage">
        <div className="dg-wrap">
          <svg className="dg seq" viewBox={`0 0 ${width} ${height}`} style={{ minWidth: Math.min(width, 640) }} role="img" aria-label={spec.alt}>
            <defs>
              {["a", "h", "f"].map((id) => (
                <marker key={id} id={`sq-arrow-${id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M1 1.5 9 5 1 8.5Z" className={`mk-${id}`} />
                </marker>
              ))}
            </defs>
            {participants.map((p) => (
              <g key={p.id}>
                <rect className="seq-head" x={x(p.id) - 62} y="6" width="124" height="32" rx="8" />
                <text x={x(p.id)} y="26" textAnchor="middle" className="dg-label">{p.label}</text>
                <line className="seq-life" x1={x(p.id)} y1="40" x2={x(p.id)} y2={height - 6} />
              </g>
            ))}
            {messages.map((m, i) => {
              const future = i > player.index;
              const y = TOP + i * ROW + 20;
              const current = i === player.index;
              const x0 = x(m.from);
              const x1 = x(m.to);
              const t = future ? 1 : current && !reduced ? Math.min(1, player.progress / 0.6) : 1;
              const xe = x0 + (x1 - x0) * t;
              const kind = m.kind === "fail" ? "f" : current ? "h" : "a";
              return (
                <g key={`${m.label}-${i}`} className={`seq-msg${future ? " is-future" : ""}${current ? " is-now" : ""}${m.kind === "fail" ? " is-fail" : ""}${m.kind === "return" ? " is-return" : ""}`}>
                  <line x1={x0} y1={y} x2={xe} y2={y} strokeDasharray={m.kind === "return" || m.kind === "async" ? "5 5" : undefined} markerEnd={t > 0.95 ? `url(#sq-arrow-${kind})` : undefined} />
                  <text x={(x0 + x1) / 2} y={y - 7} textAnchor="middle">{m.label}</text>
                </g>
              );
            })}
          </svg>
        </div>
        <div className="eng-stage-caption" aria-live="polite">
          <span className={`eng-step-kind${message.kind === "fail" ? " is-fail" : ""}`}>Message {player.index + 1} of {messages.length}</span>
          <p>{message.note}</p>
        </div>
        <AnimationController player={player} />
      </div>
      {explanation ? <p className="eng-caption">{explanation}</p> : null}
    </figure>
  );
}
