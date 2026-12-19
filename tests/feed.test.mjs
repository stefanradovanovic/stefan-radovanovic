import test from "node:test";
import assert from "node:assert/strict";
import { rss } from "../scripts/feed.mjs";
import { notes, noteId } from "../src/notes.js";
import { projects } from "../src/content.js";

test("escapes milestone text and preserves Unicode", () => {
  const feed = rss([{ ...notes[0], title: "<a> & ć", summary: "A & B" }]);
  assert.ok(feed.includes("&lt;a&gt; &amp; ć"));
  assert.ok(feed.includes("<description>A &amp; B</description>"));
});

test("RSS links directly to curated updates and excludes raw commits", () => {
  const feed = rss();
  assert.ok(feed.includes("<link>https://stefanradovanovic.com/#changelog</link>"));
  assert.doesNotMatch(feed, /mailto:|\/commit\//);
  assert.equal(feed.match(/<item>/g).length, notes.length);
  for (const note of notes) {
    assert.ok(feed.includes("<link>https://stefanradovanovic.com/#" + noteId(note) + "</link>"));
  }
});

test("milestones are newest first with stable identifiers and known projects", () => {
  assert.equal(new Set(notes.map(noteId)).size, notes.length);
  const dates = notes.map((note) => note.date);
  assert.deepEqual(dates, [...dates].sort().reverse());
  assert.equal(new Set(projects.map((p) => p.id)).size, projects.length);
  for (const note of notes) {
    assert.ok(projects.some((project) => project.id === note.project));
    assert.equal(new Date(note.date).toISOString().slice(0, 10), note.date);
  }
});
