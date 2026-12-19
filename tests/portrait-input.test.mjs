import test from "node:test";
import assert from "node:assert/strict";
import { animatePortrait } from "../src/portrait-sand.mjs";

// Exercise the real input handlers and animation loop with a solid test print.
function portrait(t, mobile = false) {
  const motion = new EventTarget();
  const print = new EventTarget();
  let paint, now = 0, samples = 0, top = 200;
  const context = {
    drawImage() { samples++; },
    getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4).fill(255) }),
    putImageData(image) { canvas.pixels = new Uint32Array(image.data.buffer); },
  };
  const canvas = { hidden: true, getContext: () => context };
  print.querySelector = () => canvas;
  print.querySelectorAll = () => [Object.assign(new EventTarget(), { naturalWidth: 100 })];
  print.getBoundingClientRect = () => ({ left: 30, top, bottom: top + 100, width: 100, height: 100 });
  print.classList = { add() {}, remove() {} };

  t.mock.timers.enable({ apis: ["setTimeout"] });
  const globals = {
    matchMedia: query => query.includes("max-width") ? Object.assign(new EventTarget(), { matches: mobile }) : motion,
    IntersectionObserver: class {
      constructor(callback) { this.callback = callback; }
      observe() { this.callback([{ intersectionRatio: 1 }]); }
      disconnect() {}
    },
    window: new EventTarget(),
    document: new EventTarget(),
    ResizeObserver: class { observe() {} disconnect() {} },
    getComputedStyle: () => ({ opacity: 1 }),
    devicePixelRatio: 2,
    requestAnimationFrame(fn) { paint = fn; return 1; },
    cancelAnimationFrame() { paint = null; },
  };
  Object.assign(globalThis, globals);
  const cleanup = animatePortrait(print);
  t.after(() => {
    cleanup();
    for (const key of Object.keys(globals)) delete globalThis[key];
  });

  return {
    canvas, motion,
    samples: () => samples,
    pending: () => Boolean(paint),
    pixelAt: (x, y) => canvas.pixels[(y - top + 15) * 2 * canvas.width + (x - 30 + 15) * 2],
    scroll(distance) {
      top -= distance;
      window.dispatchEvent(new Event("scroll"));
    },
    frames(count) {
      for (let n = 0; n < count; n++) {
        const next = paint;
        paint = null;
        now += 1000 / 60;
        t.mock.timers.tick(17);
        next?.(now);
      }
    },
    send(type, x, y, id = 1, pointerType = "touch") {
      const event = Object.assign(new Event(type, { cancelable: true }), {
        clientX: x, clientY: y, pointerType, pointerId: id, isPrimary: id === 1,
      });
      assert.ok(print.dispatchEvent(event), "native gestures must never be canceled");
    },
  };
}

test("mobile sand crosses in different directions and loops until reduced motion is enabled", t => {
  const p = portrait(t, true);
  p.frames(66);
  assert.equal(p.canvas.hidden, false);
  assert.equal(p.pixelAt(72, 264), 0);
  p.frames(72);
  assert.equal(p.pixelAt(75, 229), 0);
  p.frames(56);
  assert.equal(p.pixelAt(52, 281), 0);
  assert.ok(p.pixelAt(72, 264));
  p.frames(352);
  assert.equal(p.pixelAt(72, 264), 0);
  p.motion.matches = true;
  p.motion.dispatchEvent(new Event("change"));
  p.frames(60);
  assert.equal(p.canvas.hidden, true);
  assert.equal(p.pending(), false);
});

test("touch takes over the mobile loop and releasing resumes it", t => {
  const p = portrait(t, true);
  p.frames(90);
  p.send("pointerdown", 80, 250);
  p.frames(120);
  assert.equal(p.pixelAt(80, 250), 0);
  assert.equal(p.pending(), false);
  p.send("pointerup", 80, 250);
  p.frames(90);
  assert.equal(p.pending(), true);
  assert.ok(p.pixelAt(80, 250));
});

test("vertical gestures, taps and pinch starts leave scrolling and the print alone", t => {
  const p = portrait(t);
  p.send("pointerdown", 80, 250);
  p.send("pointermove", 82, 247);
  p.send("pointermove", 83, 229);
  p.send("pointermove", 115, 220);
  p.frames(12);
  p.send("pointercancel", 115, 220);
  p.send("pointerdown", 80, 250);
  p.send("pointerup", 80, 250);
  p.frames(12);
  p.send("pointerdown", 80, 250);
  p.send("pointerdown", 110, 265, 2);
  p.send("pointermove", 40, 255);
  p.frames(12);
  assert.equal(p.samples(), 0);
  assert.equal(p.pending(), false);
});

test("a sideways swipe follows a bend, sleeps when held and wakes on lift", t => {
  const p = portrait(t);
  p.send("pointerdown", 52, 250);
  p.send("pointermove", 80, 248);
  p.frames(4);
  assert.equal(p.canvas.hidden, false);
  p.send("pointermove", 80, 274);
  p.frames(120);
  assert.equal(p.pending(), false);
  assert.equal(p.canvas.hidden, false);
  // The print has 15% bleed at 2x. The cleared center must follow the finger.
  assert.equal(p.pixelAt(80, 274), 0);
  assert.ok(p.pixelAt(80, 248));
  p.send("pointerup", 80, 274);
  assert.equal(p.pending(), true);
  p.frames(90);
  assert.equal(p.canvas.hidden, true);
  assert.equal(p.pending(), false);
});

test("a stationary mouse repels the print beneath it as the page scrolls", t => {
  const p = portrait(t);
  p.send("pointerenter", 80, 250, 1, "mouse");
  p.frames(100);
  assert.equal(p.pixelAt(80, 250), 0);
  p.scroll(28);
  p.frames(100);
  assert.equal(p.pixelAt(80, 250), 0);
  assert.ok(p.pixelAt(80, 222));
  p.scroll(30);
  p.frames(100);
  assert.equal(p.canvas.hidden, true);
  assert.equal(p.pending(), false);
});

test("a still finger repels sand until cancellation and honors reduced motion", t => {
  const p = portrait(t);
  p.send("pointerdown", 80, 250);
  p.frames(4);
  assert.equal(p.canvas.hidden, true);
  p.frames(100);
  assert.equal(p.canvas.hidden, false);
  p.send("pointercancel", 80, 250);
  p.frames(90);
  assert.equal(p.canvas.hidden, true);
  p.send("pointerdown", 80, 250);
  p.motion.matches = true;
  p.motion.dispatchEvent(new Event("change"));
  p.send("pointermove", 120, 250);
  p.frames(20);
  assert.equal(p.samples(), 1);
  assert.equal(p.canvas.hidden, true);
});
