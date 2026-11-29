import { trackEvent } from "../lib/analytics.js";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Icon } from "./Icons.jsx";
import { absoluteUrl } from "../lib/seo.js";

// Share a page on WhatsApp, LinkedIn, X (Twitter) and Facebook, or copy its link.
// The links are plain anchors that open each network's own share page in a new tab.

const BRANDS = {
  whatsapp: "M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48a9 9 0 0 1-1.65-2.05c-.17-.3-.02-.46.13-.6.14-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.8a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.5-5.26c0-5.45 4.43-9.88 9.88-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.43 9.88-9.89 9.88M20.47 3.5A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.69 1.45c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.17-3.48-8.4Z",
  linkedin: "M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z",
  x: "M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.59l5.24 6.93 6.07-6.93Zm-1.29 19.5h2.04L6.49 3.24H4.3l13.31 17.41Z",
  facebook: "M24 12.07C24 5.45 18.63.07 12 .07S0 5.45 0 12.07c0 5.99 4.39 10.95 10.13 11.85v-8.38H7.08v-3.47h3.05V9.43c0-3.01 1.79-4.67 4.53-4.67 1.31 0 2.69.24 2.69.24v2.95h-1.52c-1.49 0-1.96.93-1.96 1.87v2.25h3.33l-.53 3.47h-2.8v8.38C19.61 23.02 24 18.06 24 12.07Z",
};

function Brand({ name }) {
  return (
    <svg className="share-brand" data-brand={name} viewBox="0 0 24 24" aria-hidden="true">
      <path d={BRANDS[name]} fill="currentColor" />
    </svg>
  );
}

export function shareTargets(url, title) {
  const link = encodeURIComponent(url);
  const text = encodeURIComponent(title);
  return [
    { id: "whatsapp", label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}` },
    { id: "linkedin", label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${link}` },
    { id: "x", label: "X (Twitter)", href: `https://twitter.com/intent/tweet?text=${text}&url=${link}` },
    { id: "facebook", label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${link}` },
  ];
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    field.remove();
    return ok;
  }
}

// The share links for one page. `path` defaults to the page being viewed.
export function ShareLinks({ title, path, onPick }) {
  const { pathname } = useLocation();
  const url = absoluteUrl(path || pathname);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <ul className="share-links">
      {shareTargets(url, title).map((target) => (
        <li key={target.id}>
          <a href={target.href} target="_blank" rel="noopener noreferrer" onClick={() => { trackEvent("share", { method: target.id, content_type: "page", item_id: path || pathname }); onPick?.(); }} aria-label={`Share on ${target.label}`}>
            <Brand name={target.id} />
            <span>{target.label}</span>
          </a>
        </li>
      ))}
      <li>
        <button type="button" onClick={async () => { const ok = await copyText(url); setCopied(ok); if (ok) trackEvent("share", { method: "copy_link", content_type: "page", item_id: path || pathname }); }}>
          <Icon name={copied ? "check" : "link"} />
          <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
        </button>
      </li>
    </ul>
  );
}

// A "Share" button that opens a small menu of the share links.
export function ShareMenu({ title, path, className = "btn btn-outline", align = "end" }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => root.current && !root.current.contains(event.target) && setOpen(false);
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="share" ref={root}>
      <button type="button" className={className} aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <Icon name="share" /> Share
      </button>
      {open ? (
        <div className={`share-pop${align === "start" ? " is-start" : ""}`} role="group" aria-label="Share this page">
          <ShareLinks title={title} path={path} onPick={() => setOpen(false)} />
        </div>
      ) : null}
    </div>
  );
}
