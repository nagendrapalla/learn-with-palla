// JavaScript course, Module 20, Lesson 79: Typed arrays and ArrayBuffer.
import { lesson, p, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m20-typed-arrays",
  n: 79,
  module: 20,
  title: "Typed arrays and ArrayBuffer",
  subtitle: "Int8Array through Float64Array, ArrayBuffer, DataView and use cases",
  intro:
    "For binary files, audio/video buffers, WebGL, and WebSocket packets, regular JS arrays of 64-bit boxed numbers are too slow and large. `ArrayBuffer` + **TypedArrays** (`Uint8Array`, `Int32Array`, `Float64Array`) give compact, fixed-width C-like byte arrays.",
  objectives: [
    "Allocate raw binary memory with `new ArrayBuffer(byteLength)`",
    "Create multiple views (`Uint8Array`, `Uint16Array`, `Float32Array`) over the same `ArrayBuffer`",
    "Use `DataView` when reading or writing mixed types with explicit endianness",
  ],
  parts: [
    {
      id: "typed-arrays",
      short: "ArrayBuffer & Views",
      title: "ArrayBuffer, TypedArrays and DataView",
      minutes: 3,
      blocks: [
        p("An `ArrayBuffer` is a raw block of bytes—you cannot index it directly. Instead, you wrap a **view** around it: a TypedArray (uniform element type like `Uint8Array` or `Int32Array`) or a `DataView` (mixed types and explicit little/big-endian control):"),
        code('const buf = new ArrayBuffer(4);\nconst bytes = new Uint8Array(buf);\nbytes[0] = 255;\nbytes[1] = 256; // wraps modulo 256 -> 0!\nconsole.log(bytes.length, bytes[0], bytes[1]);\nconst view = new DataView(buf);\nview.setUint16(2, 0x1234, false);\nconsole.log(bytes[2].toString(16), bytes[3].toString(16));', "4 255 0\n12 34", { filename: "typed-arrays.mjs" }),
        note("Clamping vs wrapping", "`Uint8Array` wraps out-of-range values modulo 256 (`256 -> 0`). `Uint8ClampedArray` (used by HTML `<canvas>` pixels) clamps to `0..255` (`256 -> 255`)."),
      ],
    },
  ],
  mistakes: [
    { title: "Expecting `Uint8Array.push()` to work", text: "TypedArrays have a fixed byte length—they do NOT have `.push()` or `.pop()`!" },
  ],
  exercises: [
    ex(
      "predict-shared-buffer", "predict", "Two views sharing one ArrayBuffer",
      "Decide what `u8[0]` prints after `u16[0] = 0x0102` on a little-endian CPU.",
      'const buf = new ArrayBuffer(2);\nconst u8 = new Uint8Array(buf);\nconst u16 = new Uint16Array(buf);\nu16[0] = 0x0102;\nconsole.log(u8[0] + u8[1]);',
      "3",
      ["`0x01` + `0x02` = `3` regardless of endianness, because the two bytes hold `1` and `2`."],
      'const buf = new ArrayBuffer(2);\nconst u8 = new Uint8Array(buf);\nconst u16 = new Uint16Array(buf);\nu16[0] = 0x0102;\nconsole.log(u8[0] + u8[1]);',
      "`u8` and `u16` are views over the exact same underlying `ArrayBuffer`.",
    ),
    ex(
      "predict-clamped", "predict", "Uint8Array vs Uint8ClampedArray",
      "What does `Uint8ClampedArray.of(300, -5)` store?",
      'const clamped = Uint8ClampedArray.of(300, -5);\nconsole.log(clamped[0], clamped[1]);',
      "255 0",
      ["`Uint8ClampedArray` clamps values to `[0, 255]` instead of wrapping."],
      'const clamped = Uint8ClampedArray.of(300, -5);\nconsole.log(clamped[0], clamped[1]);',
      "Clamping makes `Uint8ClampedArray` ideal for 8-bit image pixel channels.",
    ),
    ex(
      "fix-typed-length", "fix", "Check byteLength vs element length",
      "`new Int32Array(4)` has `length` 4 (elements) and `byteLength` 16 (bytes). Log `arr.byteLength` so it prints `16`.",
      'const arr = new Int32Array(4);\nconsole.log(arr.length);',
      "16",
      ["Read `arr.byteLength`."],
      'const arr = new Int32Array(4);\nconsole.log(arr.byteLength);',
      "Each `Int32` takes 4 bytes, so 4 elements occupy 16 bytes.",
    ),
    ex(
      "complete-dataview", "complete", "Read big-endian 32-bit int with DataView",
      "Replace `___` so `DataView.getUint32(0, false)` reads `0x00010002` (big-endian).",
      'const bytes = new Uint8Array([0, 1, 0, 2]);\nconst view = new ___(bytes.buffer);\nconsole.log(view.getUint32(0, false));',
      "65538",
      ["Use `DataView`."],
      'const bytes = new Uint8Array([0, 1, 0, 2]);\nconst view = new DataView(bytes.buffer);\nconsole.log(view.getUint32(0, false));',
      "`DataView` lets you specify `littleEndian = false` (network/big-endian byte order).",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-xor-bytes", "build", "XOR-encode a Uint8Array",
      "Write `xorBytes(bytes, key)` returning a new `Uint8Array` where each byte is `b ^ key`.",
      'function xorBytes(bytes, key) {\n  return bytes;\n}\n\nconsole.log(Array.from(xorBytes(new Uint8Array([1, 2, 3]), 0xff)).join(","));',
      "254,253,252",
      ["Use `bytes.map((b) => b ^ key)` (TypedArrays have `.map()`!)."],
      'function xorBytes(bytes, key) {\n  return bytes.map((b) => b ^ key);\n}\n\nconsole.log(Array.from(xorBytes(new Uint8Array([1, 2, 3]), 0xff)).join(","));',
      "`Uint8Array.prototype.map` returns a new `Uint8Array` directly.",
      {
        starter: 'export function xorBytes(bytes, key) {\n  return bytes;\n}',
        packCode: 'export function xorBytes(bytes, key) {\n  return bytes.map((b) => b ^ key);\n}',
        tests: 'assert.deepEqual(Array.from(ex.xorBytes(new Uint8Array([1, 2, 3]), 0xff)), [254, 253, 252]);',
      },
    ),
    ex(
      "challenge-concat-bytes", "challenge", "Concatenate two Uint8Arrays",
      "Write `concatBytes(a, b)` allocating `new Uint8Array(a.length + b.length)` and copying `a` at offset `0` and `b` at offset `a.length` using `.set(...)`.",
      'function concatBytes(a, b) {\n  return new Uint8Array(0);\n}\n\nconst res = concatBytes(new Uint8Array([1, 2]), new Uint8Array([3, 4]));\nconsole.log(Array.from(res).join(","));',
      "1,2,3,4",
      ["`const out = new Uint8Array(a.length + b.length); out.set(a, 0); out.set(b, a.length); return out;`."],
      'function concatBytes(a, b) {\n  const out = new Uint8Array(a.length + b.length);\n  out.set(a, 0);\n  out.set(b, a.length);\n  return out;\n}\n\nconst res = concatBytes(new Uint8Array([1, 2]), new Uint8Array([3, 4]));\nconsole.log(Array.from(res).join(","));',
      "`TypedArray.prototype.set(src, offset)` copies binary blocks at native speed.",
      {
        starter: 'export function concatBytes(a, b) {\n  return new Uint8Array(0);\n}',
        packCode: 'export function concatBytes(a, b) {\n  const out = new Uint8Array(a.length + b.length);\n  out.set(a, 0);\n  out.set(b, a.length);\n  return out;\n}',
        tests: 'assert.deepEqual(Array.from(ex.concatBytes(new Uint8Array([1, 2]), new Uint8Array([3, 4]))), [1, 2, 3, 4]);',
      },
    ),
  ],
  takeaways: [
    "`ArrayBuffer` holds raw bytes; TypedArrays (`Uint8Array`, `Int32Array`) and `DataView` read/write views over it.",
    "TypedArrays have fixed length (no `.push()`), while supporting `.map()`, `.slice()`, and `.set()`.",
  ],
  next: { id: "m20-symbols-and-groupby", connection: "Next, finish Module 20 with Symbol property keys, Object.groupBy, and Map.groupBy." },
  references: [
    { title: "MDN: JavaScript typed arrays", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Typed_arrays", note: "ArrayBuffer, TypedArray and DataView." },
  ],
});
