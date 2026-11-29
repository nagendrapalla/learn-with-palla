// Makes the image assets that search engines and social networks use:
//   public/og/<page>.jpg       a 1200 x 630 social card for every indexable page (home, courses, each course, about, each module; Software Architecture has one per lesson)
//   public/brand/learn-with-palla-wordmark-480.png   the header logo at the size it is shown (the original is 2000 px wide)
//   public/favicon.ico, favicon-48x48.png, apple-touch-icon.png, icon-192.png, icon-512.png, site.webmanifest
// They are drawn with headless Chrome, and committed, so a normal build does not need Chrome.
// Run it again (npm run seo:assets) after adding a lesson or changing a title.

import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createServer } from "vite";

const root = process.cwd();
const publicDir = path.join(root, "public");
const wordmark = pathToFileURL(path.join(publicDir, "brand/learn-with-palla-wordmark.png")).href;
const icon = pathToFileURL(path.join(publicDir, "brand/learn-with-palla-icon.png")).href;

const server = await createServer({ mode: "production", appType: "custom", server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: "error" });
const { socialCards } = await server.ssrLoadModule("/src/lib/seoRoutes.js");
await server.close();
const cards = socialCards();

const esc = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const titleSize = (title) => (title.length <= 28 ? 92 : title.length <= 48 ? 76 : title.length <= 64 ? 64 : 56);
const cardHtml = ({ kicker, title }) => `<!doctype html><html><head><meta charset="utf-8"><style>
@import url("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=IBM+Plex+Mono:wght@500&display=swap");
html,body{margin:0;width:1200px;height:630px}
body{position:relative;overflow:hidden;background:#011229;color:#fff;font-family:"Bricolage Grotesque","Segoe UI",system-ui,sans-serif}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(248,161,8,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(248,161,8,.07) 1px,transparent 1px);background-size:48px 48px}
.glow{position:absolute;right:-220px;top:-240px;width:760px;height:760px;background:radial-gradient(circle,rgba(35,85,140,.75),transparent 66%)}
.wrap{position:absolute;inset:0;padding:60px 72px;display:flex;flex-direction:column;justify-content:space-between}
.logo{height:70px;align-self:flex-start}
.kicker{font:500 26px "IBM Plex Mono",ui-monospace,monospace;color:#F8A108;letter-spacing:.12em;text-transform:uppercase}
h1{margin:16px 0 0;max-width:1030px;font-size:${titleSize(title)}px;line-height:1.06;font-weight:800;letter-spacing:-.03em}
.foot{display:flex;align-items:center;gap:22px;font:500 26px "IBM Plex Mono",ui-monospace,monospace;color:#B5C2D4}
.bar{width:110px;height:8px;border-radius:99px;background:#F8A108}
</style></head><body><div class="grid"></div><div class="glow"></div><div class="wrap">
<img class="logo" src="${wordmark}">
<div><div class="kicker">${esc(kicker)}</div><h1>${esc(title)}</h1></div>
<div class="foot"><span class="bar"></span><span>Free · Hands-on · No sign-up</span></div>
</div></body></html>`;

const iconHtml = (size) => `<!doctype html><html><body style="margin:0;background:transparent"><img src="${icon}" width="${size}" height="${size}" style="display:block"></body></html>`;

// ---- headless Chrome over the DevTools protocol ----
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "seo-assets-"));
const chrome = spawn(process.env.CHROME || "google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--remote-debugging-port=9444", `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let targets;
for (let i = 0; i < 40 && !targets; i += 1) {
  await sleep(250);
  targets = await fetch("http://127.0.0.1:9444/json").then((r) => r.json()).catch(() => null);
}
if (!targets) throw new Error("Could not start Chrome. Set CHROME to its path.");
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((resolve) => (ws.onopen = resolve));
let counter = 0;
const waiting = new Map();
ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.id && waiting.has(message.id)) {
    waiting.get(message.id)(message.result);
    waiting.delete(message.id);
  }
};
const send = (method, params = {}) => new Promise((resolve) => { counter += 1; waiting.set(counter, resolve); ws.send(JSON.stringify({ id: counter, method, params })); });
const show = async (html) => {
  const file = path.join(profile, "page.html");
  fs.writeFileSync(file, html);
  await send("Page.navigate", { url: pathToFileURL(file).href });
  await sleep(250);
  await send("Runtime.evaluate", { expression: "document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 150)))", awaitPromise: true });
};

try {
  await send("Page.enable");
  fs.mkdirSync(path.join(publicDir, "og"), { recursive: true });
  await send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
  for (const card of cards) {
    await show(cardHtml(card));
    const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 86, clip: { x: 0, y: 0, width: 1200, height: 630, scale: 1 } });
    fs.writeFileSync(path.join(publicDir, "og", `${card.key}.jpg`), Buffer.from(shot.data, "base64"));
  }

  const icons = { "favicon-48x48.png": 48, "apple-touch-icon.png": 180, "icon-192.png": 192, "icon-512.png": 512 };
  await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
  const pngs = {};
  for (const [name, size] of Object.entries(icons)) {
    await send("Emulation.setDeviceMetricsOverride", { width: size, height: size, deviceScaleFactor: 1, mobile: false });
    await show(iconHtml(size));
    const shot = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: size, height: size, scale: 1 } });
    pngs[name] = Buffer.from(shot.data, "base64");
    fs.writeFileSync(path.join(publicDir, name), pngs[name]);
  }

  // The header logo is shown at about 200 px wide, so a 480 px copy is plenty (about 10 KB instead of 100 KB).
  await send("Emulation.setDeviceMetricsOverride", { width: 480, height: 168, deviceScaleFactor: 1, mobile: false });
  await show(`<!doctype html><html><body style="margin:0;background:transparent"><img src="${wordmark}" width="480" height="168" style="display:block"></body></html>`);
  const logo = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: 480, height: 168, scale: 1 } });
  fs.writeFileSync(path.join(publicDir, "brand", "learn-with-palla-wordmark-480.png"), Buffer.from(logo.data, "base64"));

  // favicon.ico: an ICO file that holds the 48 x 48 PNG.
  const png = pngs["favicon-48x48.png"];
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4);
  header.writeUInt8(48, 6); header.writeUInt8(48, 7); header.writeUInt8(0, 8); header.writeUInt8(0, 9);
  header.writeUInt16LE(1, 10); header.writeUInt16LE(32, 12); header.writeUInt32LE(png.length, 14); header.writeUInt32LE(22, 18);
  fs.writeFileSync(path.join(publicDir, "favicon.ico"), Buffer.concat([header, png]));

  fs.writeFileSync(path.join(publicDir, "site.webmanifest"), `${JSON.stringify({
    name: "Learn With Palla",
    short_name: "Learn With Palla",
    description: "Free courses in programming, software architecture and AI engineering.",
    start_url: "/",
    display: "browser",
    background_color: "#011229",
    theme_color: "#011229",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  }, null, 2)}\n`);
  // Cards that no page uses any more (a course changed from one card per page to one per module).
  const wanted = new Set(cards.map(({ key }) => `${key}.jpg`));
  const stale = fs.readdirSync(path.join(publicDir, "og")).filter((name) => name.endsWith(".jpg") && !wanted.has(name));
  stale.forEach((name) => fs.rmSync(path.join(publicDir, "og", name)));
  if (stale.length) console.log(`Removed ${stale.length} cards no page uses.`);
  console.log(`Wrote ${cards.length} social cards, favicons and site.webmanifest to public/.`);
} finally {
  ws.close();
  chrome.kill();
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
}
