import { useEffect } from "react";

const DEFAULT_DESCRIPTION =
  "Free, story-led courses for software engineers. Learn software architecture one idea at a time through short stories and interactive walkthroughs.";

export function usePageMeta(title, description = DEFAULT_DESCRIPTION) {
  useEffect(() => {
    if (!title) return;
    document.title = title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", description);
  }, [title, description]);
}
