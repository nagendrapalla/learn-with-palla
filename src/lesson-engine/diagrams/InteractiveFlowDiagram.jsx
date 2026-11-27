import { useMemo } from "react";
import { AnimationController } from "./AnimationController.jsx";
import { DiagramCanvas } from "./DiagramCanvas.jsx";
import { viewOf } from "./layout.js";
import { useReducedMotion, usePlayer } from "../usePlayer.js";

// Animated request/data flow over a diagram. Each step names the edge a message travels along.
export function InteractiveFlowDiagram({ spec, steps, title, explanation, stepMs = 3400 }) {
  const view = viewOf(spec, spec.views?.[0]?.id);
  const reduced = useReducedMotion();
  const player = usePlayer(steps.length, stepMs);
  const step = steps[player.index];
  const edge = (view.edges || []).find((e) => (e.id || `${e.from}>${e.to}`) === step.edge);
  const fail = step.fail || [];
  const activeNodes = useMemo(
    () => [...new Set([...(step.active || []), ...(edge ? [edge.from, edge.to] : [])])],
    [step, edge],
  );
  const packet = edge && !step.noPacket ? { edge: step.edge, dir: step.dir || "forward", t: reduced ? 1 : Math.min(1, player.progress / 0.7), fail: fail.length > 0 } : null;

  return (
    <figure className="eng-figure">
      {title ? <figcaption className="eng-figure-title">{title}</figcaption> : null}
      <div className="eng-stage">
        <DiagramCanvas
          view={view}
          activeNodes={activeNodes}
          activeEdges={edge ? [step.edge] : []}
          failNodes={fail}
          packet={packet}
          label={spec.alt}
        />
        <div className="eng-stage-caption" aria-live="polite">
          <span className={`eng-step-kind${fail.length ? " is-fail" : ""}`}>Step {player.index + 1}: {step.title}</span>
          <p>{step.text}</p>
        </div>
        <AnimationController player={player} />
      </div>
      <ol className="flow-steps">
        {steps.map((item, i) => (
          <li key={item.title + i} className={i === player.index ? "is-now" : ""}>
            <button type="button" onClick={() => player.goTo(i)} aria-current={i === player.index ? "step" : undefined}>
              <span className="flow-n">{i + 1}</span>
              <span>{item.title}</span>
            </button>
          </li>
        ))}
      </ol>
      {explanation ? <p className="eng-caption">{explanation}</p> : null}
    </figure>
  );
}
