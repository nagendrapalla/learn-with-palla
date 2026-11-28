import { useEffect } from "react";
import { applySeo } from "./seo.js";

// Sets the title, description, canonical URL, social tags and structured data for the current page.
export function useSeo(seo) {
  const key = JSON.stringify(seo);
  useEffect(() => {
    applySeo(seo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
