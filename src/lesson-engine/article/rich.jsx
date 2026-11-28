// Text with links. Lesson text can contain [label](https://address), shown as a link that opens in a new tab,
// and [label](/path/on/this/site), shown as a normal link inside the app. Only http, https and site paths
// become links, so a typo can never produce a script link.

import { Link } from "react-router-dom";

const LINK = /\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g;

export function ExternalLink({ href, children }) {
  return (
    <a className="art-ext" href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export function Rich({ text }) {
  if (typeof text !== "string" || !text.includes("](")) return text ?? null;
  const parts = [];
  let last = 0;
  for (const match of text.matchAll(LINK)) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    const key = `${match.index}-${match[2]}`;
    parts.push(match[2].startsWith("/") ? <Link key={key} to={match[2]}>{match[1]}</Link> : <ExternalLink key={key} href={match[2]}>{match[1]}</ExternalLink>);
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

// The same text without the link markup, for places that cannot show links (page summaries for crawlers).
export const plainText = (text) => (typeof text === "string" ? text.replace(LINK, "$1") : text);
