import test from "node:test";
import assert from "node:assert/strict";
import { sandField } from "../src/portrait-sand.mjs";

test("one stationary contact keeps grains out until release at different refresh rates", () => {
  const width = 96;
  const source = Uint32Array.from({ length: width ** 2 }, (_, i) => i + 1);
  const point = { x: 48, y: 48 };
  for (const hz of [30, 60, 120]) {
    const field = sandField(source, width, 1, 20, () => 0.5);
    const pixels = source.slice();
    field.scatter(point, point);
    for (let n = 0; n < 3 * hz; n++) {
      assert.ok(field.draw(pixels, 1 / hz, point) > 0);
      if (n < hz / 8) continue;
      for (let y = 44; y <= 52; y++) {
        const row = y * width + 44;
        assert.ok(pixels.subarray(row, row + 9).every(pixel => !pixel));
      }
    }
    field.draw(pixels, 1 / hz);
    assert.notDeepEqual(pixels, source, "the rim should ease back after release");
    for (let n = 0; n < hz; n++) field.draw(pixels, 1 / hz);
    assert.deepEqual(pixels, source);
  }
});

test("the center carries grains forward while the edges deflect them to either side", () => {
  const source = new Uint32Array(128 * 100);
  source[50 * 128 + 56] = 1;
  source[44 * 128 + 56] = 2;
  source[56 * 128 + 56] = 3;
  const field = sandField(source, 128, 1, 20, () => 0.5);
  const pixels = source.slice();
  field.scatter({ x: 40, y: 50, time: 0 }, { x: 62, y: 50, time: 40 });
  for (let i = 0; i < 5; i++) field.draw(pixels, 1 / 60);
  assert.ok(pixels.indexOf(1) % 128 > 62);
  assert.ok(Math.floor(pixels.indexOf(2) / 128) < 44);
  assert.ok(Math.floor(pixels.indexOf(3) / 128) > 56);
});

test("a fast sweep moves real grains across the stroke and settles exactly", () => {
  const width = 128;
  const source = Uint32Array.from({ length: width * 96 }, (_, i) => i + 1);
  const pixels = new Uint32Array(source.length);
  const field = sandField(source, width, 2, 12, () => 0.5);
  field.scatter({ x: 24, y: 48 }, { x: 104, y: 48 });
  assert.ok(field.draw(pixels, 1 / 60) > 0);
  // The brush accelerates the print over the first few frames.
  for (let i = 0; i < 4; i++) field.draw(pixels, 1 / 60);
  const mid = width * 48 + 64;
  assert.notEqual(pixels[mid], source[mid]);
  assert.deepEqual(pixels.slice(0, width * 16), source.slice(0, width * 16));
  assert.ok(pixels.some((color, i) => color && color !== source[i]));
  for (let i = 0; i < 80; i++) field.draw(pixels, 1 / 60);
  assert.equal(field.draw(pixels, 1 / 60), 0);
  assert.deepEqual(pixels, source);
});

test("slow continuous movement keeps the same patch flowing until the cursor stops", () => {
  const source = Uint32Array.from({ length: 96 * 96 }, (_, i) => i + 1);
  const field = sandField(source, 96, 1, 18, () => 0.38);
  const pixels = source.slice();
  let last = { x: 45, y: 45 };
  const frames = new Set();
  for (let i = 0; i < 180; i++) {
    const next = { x: 45 + 2 * Math.sin(i / 16), y: 45 + 2 * Math.cos(i / 16) };
    field.scatter(last, next);
    assert.ok(field.draw(pixels, 1 / 60) > 0);
    if (i > 30) {
      // The center can be fully cleared. Track the displaced rim as well.
      const start = 45 * 96 + 40;
      assert.notDeepEqual(pixels.slice(start, start + 10), source.slice(start, start + 10));
      const rim = [];
      for (let y = 25; y <= 65; y += 4) rim.push(pixels.slice(y * 96 + 25, y * 96 + 65).join());
      frames.add(rim.join("/"));
    }
    last = next;
  }
  assert.ok(frames.size > 90);
  for (let i = 0; i < 75; i++) field.draw(pixels, 1 / 60);
  assert.deepEqual(pixels, source);
});

test("speed transfers momentum and a reverse stroke catches a displaced grain", () => {
  function swipe(duration) {
    const source = new Uint32Array(128 * 100);
    source[50 * 128 + 58] = 1;
    const field = sandField(source, 128, 1, 14, () => 0.5);
    const pixels = source.slice();
    function move(from, to, time) {
      field.scatter({ x: from, y: 50, time: 0 }, { x: to, y: 50, time });
      for (let frame = 0; frame < 6; frame++) field.draw(pixels, 1 / 60);
      return pixels.indexOf(1) % 128;
    }
    const displaced = move(54, 62, duration);
    assert.ok(displaced > 62);
    assert.ok(move(displaced + 3, displaced - 4, 10) < displaced);
    return displaced;
  }
  assert.ok(swipe(10) > swipe(80));
});

test("transparent margins stay idle and edge grains never wrap to the other side", () => {
  const source = new Uint32Array(100 * 100);
  source.fill(1, 5000, 5006);
  const pixels = source.slice();
  const field = sandField(source, 100, 1, 14, () => 0.5);
  const empty = { x: 60, y: 10 };
  field.scatter(empty, empty);
  assert.equal(field.draw(pixels, 1 / 30), 0);
  const edge = { x: 6, y: 50 };
  field.scatter(edge, edge);
  for (let i = 0; i < 42; i++) {
    field.draw(pixels, 1 / 30);
    assert.ok(!pixels.some((color, j) => color && j % 100 > 50));
  }
  assert.deepEqual(pixels, source);
});

test("reversing direction reuses grains and settles at different refresh rates", () => {
  const source = new Uint32Array(120 * 96).fill(0xff0000ff);
  for (const hz of [30, 60, 120]) {
    const pixels = source.slice();
    const field = sandField(source, 120, 1, 18, () => 0.65);
    const left = { x: 24, y: 48 };
    const right = { x: 96, y: 48 };
    for (let n = 0; n < 6; n++) {
      field.scatter(n % 2 ? right : left, n % 2 ? left : right);
      const moving = field.draw(pixels, 1 / hz);
      assert.ok(moving > 0 && moving < source.length);
    }
    for (let i = 0; i < 1.3 * hz; i++) field.draw(pixels, 1 / hz);
    assert.deepEqual(pixels, source);
  }
});
