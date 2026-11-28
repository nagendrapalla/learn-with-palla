// Text with links. Lesson text can contain [label](https://address) and it is shown as a link that opens in
// a new tab. Only http and https addresses become links, so a typo can never produce a script link.

const LINK = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;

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
    parts.push(<ExternalLink key={`${match.index}-${match[2]}`} href={match[2]}>{match[1]}</ExternalLink>);
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

// The same text without the link markup, for places that cannot show links (page summaries for crawlers).
export const plainText = (text) => (typeof text === "string" ? text.replace(LINK, "$1") : text);
