// Story player. Everything drawn depends only on time t, so seek(t) gives the same frame every time.
// root.storyTimeline = { duration, seek(t) } lets a renderer step through frames.
export function initializeStory(root, S) {
  if (!root || !S) return;
  var actors = S.actors, steps = S.steps;
  var STEP = 4.2, DURATION = STEP * steps.length;
  var NS = "http://www.w3.org/2000/svg";
  var svg = root.querySelector(".stage");
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var KIND = { setup: "The setup", "break": "It breaks", why: "Why it broke", fix: "The fix", result: "The result" };
  if (S.labels) for (var lk in S.labels) KIND[lk] = S.labels[lk]; // a story can use its own step names
  // Optional little icons drawn inside the boxes: story JSON "icons": ["people", "database", ...]
  var ICONS = {
    people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2A5 5 0 0 1 21 19"/>',
    database: '<ellipse cx="12" cy="5.5" rx="7.5" ry="3"/><path d="M4.5 5.5v13c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-13M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>',
    cart: '<path d="M3 4h2.5l2 11h10l2-8H7"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="16.5" cy="19" r="1.4"/>'
  };
  var iconNames = S.icons || [];

  // Layout in a 600-wide drawing
  var n = actors.length, W = 600, H, bw, bh = 60, pos = [];
  var narrow = svg.getBoundingClientRect().width < 480;
  if (narrow && n <= 3) {
    W = 360; bw = 230; bh = 54; H = 30 + n * 118;
    for (var r = 0; r < n; r++) pos.push([180, 60 + r * 118]);
  } else if (narrow) {
    W = 360; bw = 138; bh = 54; H = 270;
    pos = [[80, 70], [280, 70], [80, 205], [280, 205]];
  } else if (n <= 3) {
    H = 170; bw = n === 2 ? 200 : 150;
    var xs = n === 2 ? [140, 460] : [85, 300, 515];
    for (var i = 0; i < n; i++) pos.push([xs[i], 98]);
  } else {
    H = 280; bw = 190;
    pos = [[140, 80], [460, 80], [140, 215], [460, 215]];
  }
  svg.setAttribute("viewBox", "0 0 " + W + " " + H);

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(e);
    return e;
  }
  function edge(a, b) { // point on box a's border toward box b
    var ax = pos[a][0], ay = pos[a][1], bx = pos[b][0], by = pos[b][1];
    var dx = bx - ax, dy = by - ay;
    var sx = dx === 0 ? Infinity : (bw / 2) / Math.abs(dx), sy = dy === 0 ? Infinity : (bh / 2) / Math.abs(dy);
    var s = Math.min(sx, sy);
    return [ax + dx * s, ay + dy * s];
  }
  function curve(a, b) {
    var p0 = edge(a, b), p2 = edge(b, a);
    var mx = (p0[0] + p2[0]) / 2, my = (p0[1] + p2[1]) / 2;
    var dx = Math.abs(p0[0] - p2[0]), dy = Math.abs(p0[1] - p2[1]);
    var lift = dy < 4 && dx > 250 ? -130 : 0;      // jump over a box in between
    var side = dx < 4 && dy > 120 ? 290 : 0;
    return [p0, [mx + side, my + lift], p2];
  }
  function at(c, t) {
    var u = 1 - t;
    return [u * u * c[0][0] + 2 * u * t * c[1][0] + t * t * c[2][0], u * u * c[0][1] + 2 * u * t * c[1][1] + t * t * c[2][1]];
  }

  // Wires for every pair the story uses
  var seen = {};
  steps.forEach(function (s) {
    if (s.from == null || s.to == null) return;
    var key = Math.min(s.from, s.to) + "-" + Math.max(s.from, s.to);
    if (seen[key]) return;
    seen[key] = 1;
    var c = curve(s.from, s.to);
    el("path", { "class": "wire", d: "M" + c[0] + " Q" + c[1] + " " + c[2] });
  });

  // Boxes
  var boxes = actors.map(function (name, i) {
    var g = el("g", { "class": "box" });
    el("rect", { x: pos[i][0] - bw / 2, y: pos[i][1] - bh / 2, width: bw, height: bh, rx: 6 }, g);
    var icon = ICONS[iconNames[i]];
    if (icon) {
      var ig = el("g", { "class": "ico", transform: "translate(" + (pos[i][0] - bw / 2 + 14) + " " + (pos[i][1] - 14) + ") scale(1.17)" }, g);
      ig.innerHTML = icon;
    }
    var t = el("text", { x: pos[i][0] + (icon ? 18 : 0), y: pos[i][1] + 6, "text-anchor": "middle" }, g);
    t.textContent = name;
    var m = el("text", { "class": "mark", x: pos[i][0] + bw / 2 - 14, y: pos[i][1] - bh / 2 - 8, "text-anchor": "middle" }, g);
    return { g: g, text: t, mark: m, pad: icon ? 62 : 18 };
  });
  function fit() {
    boxes.forEach(function (b) {
      var size = 19;
      b.text.style.fontSize = size + "px";
      try {
        while (b.text.getComputedTextLength() > bw - b.pad && size > 11) { size -= 1; b.text.style.fontSize = size + "px"; }
      } catch (e) {}
    });
  }
  fit();
  if (root.ownerDocument.fonts && root.ownerDocument.fonts.ready) root.ownerDocument.fonts.ready.then(fit);
  var dot = el("circle", { "class": "dot", r: 9, cx: -20, cy: -20 });

  // Which actor is red at each step: a break sets it, a why keeps it, a fix or result clears it.
  var badAt = [], lastBad = null;
  steps.forEach(function (s) {
    if (s.kind === "break") lastBad = s.fail != null ? s.fail : lastBad;
    else if (s.kind === "why") lastBad = s.fail != null ? s.fail : lastBad;
    else if (s.kind === "fix" || s.kind === "result") lastBad = null;
    else if (s.fail != null) lastBad = s.fail;
    badAt.push(lastBad);
  });

  var kindEl = root.querySelector(".caption .kind");
  var textEl = root.querySelector(".caption p");
  var barEl = root.querySelector(".bar i");
  var items = Array.prototype.slice.call(root.querySelectorAll(".steps li"));
  var shown = -1;

  function ease(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }

  function seek(t) {
    t = Math.max(0, Math.min(DURATION - 0.0001, t));
    var i = Math.floor(t / STEP), p = (t - i * STEP) / STEP;
    if (reduced) p = 1;
    var s = steps[i];
    if (i !== shown) {
      shown = i;
      kindEl.textContent = (KIND[s.kind] || s.kind) + " · " + (i + 1) + " of " + steps.length;
      kindEl.className = "kind " + s.kind;
      textEl.textContent = s.text;
      items.forEach(function (li, j) { li.classList.toggle("now", j === i); });
    }
    var tone = s.kind === "break" || s.kind === "why" ? "bad" : (s.kind === "fix" || s.kind === "result" ? "good" : "");
    boxes.forEach(function (b, j) {
      var lit = (j === s.from || j === s.to);
      var bad = badAt[i] === j && (s.kind !== "break" || p > 0.6);
      var good = tone === "good" && j === s.to && p > 0.7;
      b.g.setAttribute("class", "box" + (bad ? " bad" : good ? " good" : lit ? " lit" : ""));
      b.mark.textContent = bad ? "✕" : good ? "✓" : "";
      b.mark.setAttribute("class", "mark" + (bad ? " bad" : good ? " good" : ""));
    });
    if (s.from != null && s.to != null) {
      var q = ease(Math.max(0, Math.min(1, (p - 0.1) / 0.55)));
      var c = curve(s.from, s.to), xy = at(c, q);
      dot.setAttribute("cx", xy[0]); dot.setAttribute("cy", xy[1]);
      dot.setAttribute("class", "dot" + (tone ? " " + tone : ""));
      dot.style.opacity = p > 0.92 && !reduced ? String(Math.max(0, (1 - p) / 0.08)) : "1";
    } else {
      dot.setAttribute("cx", -20); dot.setAttribute("cy", -20);
    }
    barEl.style.width = (100 * (t / DURATION)) + "%";
    now = t;
  }

  var now = 0, playing = false, last = 0, raf = 0;
  var playBtn = root.querySelector(".controls .play");
  function frame(ts) {
    if (!playing) return;
    var dt = last ? (ts - last) / 1000 : 0; last = ts;
    var t = now + dt;
    if (t >= DURATION) { seek(DURATION - 0.001); stop(); return; }
    seek(t);
    raf = requestAnimationFrame(frame);
  }
  function play() {
    if (now >= DURATION - 0.01) now = 0;
    playing = true; last = 0; playBtn.textContent = "Pause";
    raf = requestAnimationFrame(frame);
  }
  function stop() { playing = false; cancelAnimationFrame(raf); playBtn.textContent = now >= DURATION - 0.01 ? "Replay" : "Play"; }
  function go(i) { stop(); seek(Math.max(0, Math.min(steps.length - 1, i)) * STEP + STEP * 0.98); playBtn.textContent = "Play"; }

  var prevBtn = root.querySelector(".controls .prev");
  var nextBtn = root.querySelector(".controls .next");
  var onPlay = function () { playing ? stop() : play(); };
  var onPrev = function () { go(shown - 1); };
  var onNext = function () { go(shown + 1); };
  var itemHandlers = [];
  playBtn.addEventListener("click", onPlay);
  prevBtn.addEventListener("click", onPrev);
  nextBtn.addEventListener("click", onNext);
  items.forEach(function (li, j) {
    var onClick = function () { go(j); };
    var onKeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(j); } };
    itemHandlers.push([li, onClick, onKeydown]);
    li.addEventListener("click", onClick);
    li.addEventListener("keydown", onKeydown);
  });

  // Resting state: step 1, finished, so the page reads fully without playing.
  seek(STEP * 0.98);
  root.storyTimeline = { duration: DURATION, seek: seek };
  return function () {
    stop();
    playBtn.removeEventListener("click", onPlay);
    prevBtn.removeEventListener("click", onPrev);
    nextBtn.removeEventListener("click", onNext);
    itemHandlers.forEach(function (handlers) {
      handlers[0].removeEventListener("click", handlers[1]);
      handlers[0].removeEventListener("keydown", handlers[2]);
    });
    delete root.storyTimeline;
  };
}
