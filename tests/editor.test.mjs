import test from "node:test";
import assert from "node:assert/strict";
import { reviewDue, selectMilestones, refresh } from "../worker/editor.mjs";
import { mergeNotes, notes } from "../src/notes.js";
import { rss } from "../scripts/feed.mjs";

const evidence = [{ project: "fuji", id: "fuji/commit/test", date: "2026-12-22", title: "Batch exports" }];
const draft = {
  publish: true, sources: [1], title: "Export a full photo shoot at once",
  summary: "I added batch export. Photographers can now apply a single recipe to an entire shoot.",
};
const model = (...answers) => ({ run: async () => ({ response: answers.shift() }) });

test("review runs once per Belgrade day in winter and summer, with retry after failure", () => {
  for (const [month, hour] of [[0, 8], [6, 7]]) {
    const now = Date.UTC(2027, month, 10, hour);
    assert.equal(reviewDue(now - 3600000, null), false);
    assert.equal(reviewDue(now, null), true);
    assert.equal(reviewDue(now + 3600000, new Date(now).toISOString()), false);
    assert.equal(reviewDue(now + 3600000, new Date(now - 86400000).toISOString()), true);
  }
});

test("only an evidence-backed draft approved in both passes reaches the public archive", async () => {
  assert.deepEqual(await selectMilestones(model({ publish: false }), evidence, notes), []);
  assert.deepEqual(await selectMilestones(model(draft, { approve: false }), evidence, notes), []);
  await assert.rejects(selectMilestones(model({ ...draft, sources: [2] }), evidence, notes));
  await assert.rejects(selectMilestones(model(draft, {}), evidence, notes));
  const items = await selectMilestones(model(JSON.stringify(draft), { approve: true }), evidence, notes);
  assert.equal(items[0].project, "fuji");
  assert.equal(items[0].date, evidence[0].date);
  assert.equal(items[0].sources, undefined);
  const combined = mergeNotes(notes, items);
  assert.ok(rss(combined).includes(draft.title));
  assert.deepEqual(mergeNotes(combined, items), combined);
});

test("an idle review makes no AI requests and failures preserve the old snapshot", async () => {
  const prior = { checkpoint: { through: "2026-12-21T09:00:00Z", ids: [] }, published: [] };
  const through = "2026-12-22T10:00:00Z";
  const expected = structuredClone(prior);
  const next = await refresh(prior, through, notes, null, async () => []);
  assert.equal(next.checked, through);
  await assert.rejects(refresh(prior, through, notes, null, async () => { throw Error("Offline"); }));
  assert.deepEqual(prior, expected);
});
