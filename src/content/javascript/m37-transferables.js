import {
  lesson,
  p,
  note,
  warn,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m37-transferables",
  n: 142,
  module: 37,
  title: "Transferable objects and SharedArrayBuffer",
  subtitle: "ArrayBuffer transfer, MessagePort, OffscreenCanvas, SAB and COOP/COEP requirements.",
  intro:
    "Copying a 64 MB image or audio buffer via postMessage() burns CPU and memory. Passing an ArrayBuffer in postMessage's transfer list moves ownership in O(1) zero-copy time—or you can share memory simultaneously with SharedArrayBuffer.",
  objectives: [
    "Transfer `ArrayBuffer`, `MessagePort`, and `OffscreenCanvas` without copying bytes",
    "Explain why transferred ArrayBuffers become detached (`byteLength === 0`) on the sender",
    "State the browser security requirement (COOP + COEP cross-origin isolation) for SharedArrayBuffer",
  ],
  parts: [
    part(
      "01",
      "Zero-copy Transferables",
      3,
      p(
        "The second argument to `postMessage(message, [transferables])` transfers ownership of `ArrayBuffer`, `MessagePort`, `OffscreenCanvas`, or `ReadableStream` directly to the receiving thread. After transfer, the sender's `ArrayBuffer` is **detached** (`buffer.byteLength === 0`)."
      ),
      code(
        `const bytes = new Uint8Array(1024 * 1024); // 1 MB
worker.postMessage(bytes, [bytes.buffer]);

console.log(bytes.buffer.byteLength); // 0 — ownership moved to worker!`,
        undefined,
        { verify: false, reason: "Requires browser Web Worker API; cannot run in Node.js." }
      ),
      note(
        "OffscreenCanvas",
        "Transferring an OffscreenCanvas via `canvas.transferControlToOffscreen()` lets a Web Worker render 2D or WebGL graphics off the main thread."
      )
    ),
    part(
      "02",
      "SharedArrayBuffer and Cross-Origin Isolation",
      3,
      p(
        "`new SharedArrayBuffer(byteLength)` allocates a fixed-length binary buffer that **multiple threads read and write simultaneously** without copying or detaching. Because high-resolution shared timers can enable Spectre-style side-channel attacks, browsers require the document to be **cross-origin isolated** (`window.crossOriginIsolated === true`) via two HTTP response headers:"
      ),
      p(
        "- `Cross-Origin-Opener-Policy: same-origin`\n- `Cross-Origin-Embedder-Policy: require-corp`"
      ),
      warn(
        "Never share memory without Atomics",
        "Non-atomic reads/writes across threads cause torn values and lost updates due to CPU/compiler reordering. Always coordinate SharedArrayBuffer with `Atomics`."
      )
    ),
  ],
  mistakes: [
    {
      title: "Reading a transferred ArrayBuffer after postMessage(..., [buf])",
      body: "Once transferred, buf is detached (byteLength === 0) and any TypedArray view over it reads length 0.",
    },
    {
      title: "Expecting SharedArrayBuffer to exist in browsers without COOP/COEP headers",
      body: "Without `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`, `SharedArrayBuffer` is undefined or throws.",
    },
  ],
  exercises: [
    ex(
      "m37-e2",
      "code",
      "Zero-copy TypedArray transfer helper",
      "Write `sendBuffer(port, typedArray)` that posts `typedArray` to `port.postMessage(typedArray, [typedArray.buffer])` so the underlying buffer is transferred rather than cloned.",
      `function sendBuffer(port, typedArray) {
  // transfer typedArray.buffer via port.postMessage
}`,
      undefined,
      [
        "Pass `[typedArray.buffer]` as the second argument to `port.postMessage(...)`.",
      ],
      `function sendBuffer(port, typedArray) {
  port.postMessage(typedArray, [typedArray.buffer]);
}`,
      "Transferring typedArray.buffer avoids copying large payloads while preserving the TypedArray view type on the receiving side.",
      { verify: false, reason: "Requires browser Worker/MessagePort transfer semantics; illustrative." }
    ),
  ],
  takeaways: [
    "Transferables move ownership in O(1) and detach the sender's buffer.",
    "SharedArrayBuffer allows true shared memory across Workers.",
    "Browsers gate SharedArrayBuffer behind COOP + COEP cross-origin isolation headers.",
  ],
  next: {
    id: "m37-atomics",
    title: "Atomics and lock-free data structures",
    why: "Next, synchronize SharedArrayBuffer safely across threads with Atomics in Node.js!",
  },
});
