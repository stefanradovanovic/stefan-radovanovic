import test from "node:test";
import assert from "node:assert/strict";
import redirect from "../worker/redirect.js";

test("HTTP and www redirect once to the HTTPS portfolio and keep path and query", () => {
  const path = "/changelog.xml?source=notes%20page&date=2026";
  for (const prefix of ["http://", "http://www.", "https://www."]) {
    const response = redirect.fetch(new Request(prefix + "stefanradovanovic.com" + path));
    assert.equal(response.status, 301);
    assert.equal(response.headers.get("Location"), "https://stefanradovanovic.com" + path);
  }
});
