import { project, ol, t } from "./_kit.js";

export default project({
  id: "m30-infinite-scroll",
  n: 114,
  base: 111,
  module: 30,
  title: "Project 3: Infinite scroll image gallery",
  subtitle: "IntersectionObserver, dynamic DOM insertion and fetch pagination.",
  intro:
    "Build an infinite-scroll gallery that watches a bottom sentinel element with IntersectionObserver, prevents duplicate concurrent page fetches with an in-flight guard, and appends new cards in a single DocumentFragment.",
  uses: "Modules 27 (DOM), 28 (IntersectionObserver) and 29 (Fetch)",
  objectives: [
    "Use IntersectionObserver with rootMargin to prefetch the next page before reaching the bottom",
    "Prevent overlapping duplicate page requests with an isLoading / hasMore guard",
    "Disconnect the observer once all pages are loaded",
  ],
  plan: [
    ol(
      t("Pagination state", "Track page = 1, isLoading = false, and hasMore = true."),
      t("Batch append", "Create gallery <figure> cards inside a DocumentFragment and append once per page."),
      t("Sentinel observer", "Observe a footer sentinel div with rootMargin: '200px' and disconnect when hasMore becomes false.")
    ),
  ],
  project: {
    title: "Infinite scroll gallery",
    description:
      "Combine IntersectionObserver with guarded async pagination and DocumentFragment batching.",
    solution: {
      verify: false,
      reason: "Requires a browser DOM and IntersectionObserver; cannot run in Node.js.",
      code: `function initInfiniteGallery({ grid, sentinel, fetchPage }) {
  let page = 1;
  let isLoading = false;
  let hasMore = true;

  async function loadNextPage() {
    if (isLoading || !hasMore) return;
    isLoading = true;
    try {
      const { items, nextPage } = await fetchPage(page);
      const frag = document.createDocumentFragment();
      for (const item of items) {
        const fig = document.createElement("figure");
        const img = document.createElement("img");
        img.src = item.url;
        img.alt = item.title;
        img.loading = "lazy";
        fig.append(img);
        frag.append(fig);
      }
      grid.append(frag);
      hasMore = Boolean(nextPage);
      if (nextPage) page = nextPage;
      else observer.disconnect();
    } finally {
      isLoading = false;
    }
  }

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        loadNextPage();
      }
    },
    { rootMargin: "200px" }
  );

  observer.observe(sentinel);
  return () => observer.disconnect();
}`,
      explanation:
        "Guarding with isLoading and hasMore prevents duplicate requests when the sentinel stays visible, and disconnecting on the final page frees observer resources.",
    },
  },
  extend: [
    t("Retry button", "Show an inline Retry button in the sentinel if fetchPage() throws."),
    t("Windowed cleanup", "Cap maximum rendered nodes or virtualize off-screen sections for very long feeds."),
  ],
  takeaways: [
    "IntersectionObserver avoids scroll-listener layout thrashing.",
    "Always guard paginated fetches with isLoading + hasMore flags.",
  ],
  next: {
    id: "m30-live-search",
    title: "Project 4: Debounced live-search UI",
    why: "Next, combine debouncing and AbortController so rapid typing never displays stale results.",
  },
});
