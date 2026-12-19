import test from "node:test";
import assert from "node:assert/strict";
import { footerLayers } from "../src/footer-motion.mjs";

test("the word and its trail stay inside the footer at every scroll position", () => {
  for (const [width, height] of [[281, 70], [351, 86], [1343, 260], [1704, 186]]) {
    // Include short and long words entered through the shell.
    for (const aspect of [0.5, 8.5, 36]) {
      for (const progress of [0, 0.25, 0.5, 0.75, 1]) {
        const layers = footerLayers(width, height, aspect, progress);
        assert.ok(layers.length > 0 && layers.length <= 9);
        for (const layer of layers) {
          assert.ok(layer.height * aspect <= width - 7);
          assert.ok(layer.center - layer.height / 2 >= 5);
          assert.ok(layer.center + layer.height / 2 <= height - 5);
        }
      }
    }
  }
});

test("the front outline grows as the scroll advances and the trail recedes", () => {
  const layersAt = (progress) => footerLayers(1343, 260, 8.5, progress);
  const faceAt = (progress) => layersAt(progress).at(-1);
  assert.ok(faceAt(0).height < faceAt(0.5).height);
  assert.ok(faceAt(0.5).height < faceAt(1).height);
  assert.equal(faceAt(1).opacity, 1);
  const layers = layersAt(1);
  for (let i = 1; i < layers.length; i++) {
    assert.ok(layers[i].center < layers[i - 1].center);
    assert.ok(layers[i].height > layers[i - 1].height);
    assert.ok(layers[i].opacity > layers[i - 1].opacity);
  }
});
