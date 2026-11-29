import { project, ol, t } from "./_kit.js";

export default project({
  id: "m30-weather-dashboard",
  n: 113,
  base: 111,
  module: 30,
  title: "Project 2: Weather dashboard with Fetch and DOM",
  subtitle: "Fetch API, async/await, error handling and DOM rendering.",
  intro:
    "Build a weather lookup widget that encodes city queries with URLSearchParams, fetches data with AbortSignal.timeout(), handles HTTP/network errors cleanly, and renders loading, error, and result states in the DOM.",
  uses: "Modules 25 (Async JS), 27 (DOM) and 29 (Fetch & URL)",
  objectives: [
    "Construct safe query URLs with URL and URLSearchParams",
    "Handle loading, HTTP error (!res.ok), and timeout states explicitly",
    "Render fetched data safely with textContent",
  ],
  plan: [
    ol(
      t("Request helper", "Write fetchWeather(city) checking res.ok and passing AbortSignal.timeout(5000)."),
      t("UI states", "Toggle loading/error/result regions cleanly in a try/catch/finally block."),
      t("Form submit", "Prevent default reload and guard against empty city input.")
    ),
  ],
  project: {
    title: "Weather dashboard",
    description:
      "Fetch weather data with proper timeout + HTTP error handling and render safely.",
    solution: {
      verify: false,
      reason: "Requires a browser DOM and network access; cannot run in sandboxed Node.js.",
      code: `async function fetchCityWeather(city, endpoint = "https://api.example.com/weather") {
  const url = new URL(endpoint);
  url.searchParams.set("city", city);

  const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) {
    throw new Error(\`Weather service error (\${res.status})\`);
  }
  return res.json();
}

function mountWeatherWidget({ form, input, statusEl, cardEl }) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const city = input.value.trim();
    if (!city) return;

    statusEl.textContent = "Loading...";
    cardEl.hidden = true;

    try {
      const data = await fetchCityWeather(city);
      cardEl.querySelector(".city").textContent = data.city;
      cardEl.querySelector(".temp").textContent = \`\${data.tempC}°C\`;
      cardEl.hidden = false;
      statusEl.textContent = "";
    } catch (err) {
      statusEl.textContent = err.name === "TimeoutError"
        ? "Request timed out. Please try again."
        : err.message;
    }
  });
}`,
      explanation:
        "URLSearchParams encodes city names safely, AbortSignal.timeout prevents hanging requests, and !res.ok catches HTTP 4xx/5xx responses.",
    },
  },
  extend: [
    t("Recent searches", "Save the last 5 searched cities in localStorage as quick-click chips."),
    t("Unit toggle", "Add a °C / °F toggle that converts the displayed temperature without re-fetching."),
  ],
  takeaways: [
    "Always check res.ok and handle TimeoutError distinctly from HTTP errors.",
    "Encode user query inputs with URLSearchParams.",
  ],
  next: {
    id: "m30-infinite-scroll",
    title: "Project 3: Infinite scroll image gallery",
    why: "Next, load paginated gallery items automatically using IntersectionObserver.",
  },
});
