import { ILLUSTRATIONS } from "./index.jsx";

// A titled, captioned figure. Unknown references render nothing (never a broken image).
export function IllustrationBlock({ block }) {
  const Art = ILLUSTRATIONS[block.ref];
  if (!Art) return null;
  return (
    <figure className="eng-figure ill-block" aria-label={block.alt}>
      {block.title ? <figcaption className="eng-figure-title">{block.title}</figcaption> : null}
      <div className="eng-stage is-art"><Art /></div>
      {block.caption ? <p className="eng-caption">{block.caption}</p> : null}
    </figure>
  );
}
