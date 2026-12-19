import test from "node:test";
import assert from "node:assert/strict";
import { scan, additions } from "../scripts/review.mjs";
import { rss } from "../scripts/feed.mjs";

const owner = { login: "stefanradovanovic" };
const repo = { owner, name: "pravo-na-dlanu", size: 10, private: false };
const date = "2026-12-19T10:00:00Z";
const through = "2026-12-19T11:00:00.000Z";
const initial = { through: "2026-12-18T00:00:00.000Z", ids: [] };
const feature = {
  author: owner, parents: [{}], sha: "abc",
  commit: { committer: { date }, message: "Introduce article comparison\nPrivate metadata" },
};
const release = { id: 3, author: owner, published_at: date, name: "Article comparison 2.0" };

async function load(path) {
  if (path.startsWith("users/")) return [
    repo, { ...repo, private: true, name: "fuji-recipe-studio" },
    { ...repo, fork: true, name: "fuji-recipe-studio" }, { ...repo, name: "other" },
  ];
  assert.match(path, /^repos\/stefanradovanovic\/pravo-na-dlanu\//);
  if (path.endsWith("/releases")) return [
    release, { ...release, id: 4, draft: true }, { ...release, id: 5, prerelease: true },
    { ...release, id: 6, published_at: "2026-12-20T00:00:00Z" },
  ];
  return [
    feature, feature, { ...feature, sha: "def", parents: [{}, {}] },
    { ...feature, sha: "bot", author: { login: "bot" } },
    { ...feature, sha: "minor", commit: { ...feature.commit, message: "fix: adjust padding" } },
  ];
}

test("review exposes only new public evidence and rechecking the overlap is idempotent", async () => {
  const { candidates, checkpoint } = await scan(initial, through, load);
  assert.deepEqual(candidates.map((item) => item.id), ["pravo/commit/abc", "pravo/release/3"]);
  assert.doesNotMatch(JSON.stringify(candidates), /Private metadata/);
  assert.deepEqual((await scan(checkpoint, through, load)).candidates, []);
  await assert.rejects(scan(initial, through, () => { throw new Error("GitHub unavailable"); }));
});

test("grouped evidence produces one reader-facing note and RSS item without the raw history", async () => {
  const { candidates } = await scan(initial, through, load);
  const decision = {
    sources: candidates.map((item) => item.id),
    title: "Side-by-side versions of a law",
    summary: "I added an article comparison view so readers can see what changed between two versions of a law.",
  };
  const batch = (item) => additions(candidates, [item]);
  const result = batch(decision);
  assert.equal(result.length, 1);
  assert.equal(result[0].date, "2026-12-19");
  assert.match(rss(result), /Side-by-side versions/);
  assert.doesNotMatch(rss(result), /Introduce article|abc|release\/3/);
  assert.deepEqual(additions(candidates, []), []);
  assert.throws(() => batch({ ...decision, sources: ["unknown"] }));
  assert.throws(() => batch({ ...decision, title: "Introduce article comparison" }));
  assert.throws(() => batch({ ...decision, summary: "office@example.com " + decision.summary }));
  assert.throws(() => additions(candidates, [decision], result));
  assert.throws(() => additions(candidates, [decision, decision]));
});
