import { project, ol, t } from "./_kit.js";

export default project({
  id: "m44-worker-pipeline",
  n: 174,
  base: 167,
  module: 44,
  title: "Project 7: Web Worker image processing pipeline",
  subtitle: "Workers, Transferables, SharedArrayBuffer and Atomics coordination.",
  intro:
    "Build an off-main-thread image grayscale/invert filter pipeline: the main thread extracts RGBA pixel bytes (`Uint8ClampedArray`), transfers the underlying `ArrayBuffer` zero-copy to a Dedicated Worker, and transfers the processed buffer back to paint on `<canvas>`.",
  uses: "Modules 20 (TypedArrays), 37 (Workers & Transferables) and 38 (Performance)",
  objectives: [
    "Transfer `ImageData.data.buffer` zero-copy to and from a Web Worker",
    "Process RGBA byte tuples efficiently in a flat `Uint8ClampedArray` loop",
    "Track job IDs so multiple concurrent filter requests stay matched cleanly",
  ],
  plan: [
    ol(
      t("Main thread", "Send `{ id, buffer, width, height }` with `[buffer]` in the transfer list."),
      t("Worker filter", "Transform RGBA bytes in place and `self.postMessage({ id, buffer }, [buffer])` back."),
      t("Canvas paint", "Reconstruct `new ImageData(new Uint8ClampedArray(buffer), width, height)` and `ctx.putImageData(...)`.")
    ),
  ],
  project: {
    title: "Worker image pipeline",
    description:
      "Zero-copy ArrayBuffer transfer between main thread and Dedicated Worker.",
    solution: {
      verify: false,
      reason: "Requires browser Worker and ImageData APIs; cannot run in Node.js.",
      code: `// main.js
function createImageWorker(workerUrl) {
  const worker = new Worker(workerUrl, { type: "module" });
  let nextId = 1;
  const pending = new Map();

  worker.addEventListener("message", (e) => {
    const { id, buffer } = e.data;
    const resolve = pending.get(id);
    if (resolve) {
      pending.delete(id);
      resolve(buffer);
    }
  });

  return {
    grayscale(imageData) {
      const id = nextId++;
      const { width, height } = imageData;
      const buffer = imageData.data.buffer;
      return new Promise((resolve) => {
        pending.set(id, (outBuf) =>
          resolve(new ImageData(new Uint8ClampedArray(outBuf), width, height))
        );
        worker.postMessage({ id, buffer }, [buffer]);
      });
    },
    destroy: () => worker.terminate(),
  };
}

// worker.js
self.addEventListener("message", (e) => {
  const { id, buffer } = e.data;
  const pixels = new Uint8ClampedArray(buffer);
  for (let i = 0; i < pixels.length; i += 4) {
    const avg = (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;
    pixels[i] = pixels[i + 1] = pixels[i + 2] = avg;
  }
  self.postMessage({ id, buffer }, [buffer]);
});`,
      explanation:
        "Transferring `[buffer]` both ways moves ownership in O(1) with zero memory copying, keeping the main UI thread completely unblocked.",
    },
  },
  extend: [
    t("OffscreenCanvas", "Transfer the `<canvas>` itself via `transferControlToOffscreen()` so the Worker draws directly."),
    t("Worker pool", "Spawn `navigator.hardwareConcurrency` workers and dispatch tiled image strips in parallel."),
  ],
  takeaways: [
    "Use Transferables `[buffer]` when sending large binary buffers to/from Workers.",
    "Always match responses with job IDs and terminate Workers on teardown.",
  ],
  next: {
    id: "m44-plugin-event-system",
    title: "Project 8: Plugin-extensible event system",
    why: "Next, build a middleware-extensible event system with Symbol-keyed private metadata.",
  },
});
