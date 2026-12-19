import { test } from "node:test";
import assert from "node:assert/strict";
import { projects } from "../src/content.js";
import { filterRows, projectUrl, readFilters, matches } from "../src/directory.js";

test("project links preserve multiple facets, Unicode, and literal URL punctuation", () => {
  const filters = { types: ["Desktop", "Platform"], topics: ["Local AI", "3D"], query: "ž & #C++? /" };
  const url = new URL(projectUrl(filters, "relay"), "https://example.org");
  assert.deepEqual(readFilters(url.searchParams), filters);
  assert.equal(url.hash, "#relay");
  assert.equal(projectUrl({}, "relay"), "/#relay");
  assert.deepEqual(readFilters(new URLSearchParams("topic=AI&topic=AI&topic=missing&type=none")),
    { query: "", types: [], topics: ["AI"] });
});

test("terms can match multiple fields with or without accents", () => {
  const selection = { types: ["Desktop"], topics: ["Local AI"], query: "qWEN  rust" };
  assert.deepEqual(filterRows(projects, selection).map((p) => p.id), ["relay"]);
  assert.deepEqual(filterRows(projects, { ...selection, topics: ["Imaging"] }), []);
  assert.ok(matches("Radovanovic stefan", "Stefan Radovanović"));
});
