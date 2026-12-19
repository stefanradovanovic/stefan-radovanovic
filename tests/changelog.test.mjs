import test from "node:test";
import assert from "node:assert/strict";
import { collect, pages } from "../scripts/changelog.mjs";

test("fetches all pages and stops on errors", async () => {
  const items = await pages("example?author=me", async (url) => {
    const query = new URL(url).searchParams;
    assert.equal(query.get("author"), "me");
    const page = Number(query.get("page"));
    return Response.json([page], { headers: { link: page === 1 ? '<next>; rel="next"' : "" } });
  });
  assert.deepEqual(items, [1, 2]);
  await assert.rejects(
    pages("example", async () => new Response(null, { status: 403 })),
    /403/,
  );
});

test("keeps only public work by Stefan, skips merges and bots and drops extra fields", async () => {
  const owner = { login: "stefanradovanovic" };
  const repo = { owner, name: "example", private: false, size: 1 };
  const change = {
    author: owner,
    sha: "abc",
    parents: [{}],
    commit: {
      author: { date: "2026-11-01", email: "private" },
      message: "Project update\n\nExtra details",
    },
  };
  const result = await collect(async (path) => {
    if (path.startsWith("users/"))
      return [repo, { ...repo, private: true, name: "secret" }, { ...repo, size: 0, name: "empty" }];
    assert.match(path, /\/example\/commits/);
    return [
      change,
      change,
      { ...change, sha: "other", author: { login: "bot" } },
      { ...change, sha: "merge", parents: [{}, {}] },
      { ...change, sha: "later", commit: { ...change.commit, author: { date: "2026-12-01" } } },
    ];
  });
  assert.deepEqual(result, [
    { repo: "example", sha: "later", date: "2026-12-01", title: "Project update" },
    { repo: "example", sha: "abc", date: "2026-11-01", title: "Project update" },
  ]);
  await assert.rejects(
    collect(async () => []),
    /Empty/,
  );
});
