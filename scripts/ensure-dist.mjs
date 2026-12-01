// Wrangler requires assets.directory (./dist) to exist. Local API work uses Vite for the UI,
// so create a tiny placeholder dist when a full `npm run build` has not been run yet.
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const dist = join(process.cwd(), "dist");
mkdirSync(dist, { recursive: true });

const stub = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>API only — use Vite</title>
    <meta http-equiv="refresh" content="0;url=http://127.0.0.1:5173/">
  </head>
  <body style="font:16px/1.5 system-ui;max-width:36rem;margin:3rem auto;padding:0 1rem">
    <p><strong>This is the API port (8787), not the site.</strong></p>
    <p>Open the app at <a href="http://127.0.0.1:5173/">http://127.0.0.1:5173/</a>
      (<code>npm run dev</code>). Sign-in must start from that address.</p>
  </body>
</html>
`;

// Always refresh the stub so local API never serves a stale blank page after OAuth mistakes.
writeFileSync(join(dist, "index.html"), stub);
writeFileSync(join(dist, "404.html"), stub);
