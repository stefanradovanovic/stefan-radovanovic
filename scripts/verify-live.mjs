import { readFile, readdir } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { notes, noteId } from "../src/notes.js";
import { rss } from "./feed.mjs";

const root = fileURLToPath(new URL("../dist/client/", import.meta.url));
const entries = await readdir(root, { recursive: true, withFileTypes: true });
const files = entries.filter((file) => file.isFile());
const domain = "https://stefanradovanovic.com/";

// A mismatch can indicate an unpublished local change or another deployment.
async function verify(file) {
  const path = join(file.parentPath, file.name);
  const name = relative(root, path).replaceAll("\\", "/");
  const url = domain + (file.name === "index.html" ? name.slice(0, -"index.html".length) : name);
  if (name === "changelog.json" || name === "changelog.xml") return;
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(20000) });
  const expected = await readFile(path);
  const actual = Buffer.from(await response.arrayBuffer());
  // Cloudflare may prepend its managed content signals to our crawl rules.
  const matches = name === "robots.txt"
    ? actual.toString().replaceAll("\r", "").includes(expected.toString().replaceAll("\r", "").trim())
    : actual.equals(expected);
  if (!response.ok || !matches || /noindex/i.test(response.headers.get("X-Robots-Tag") ?? "")) {
    throw new Error("Local build differs from production at " + url);
  }
}

if (!files.some((f) => f.name === "index.html") || !files.some((f) => f.name === "changelog.xml")) {
  throw new Error("Missing portfolio build");
}
for (let i = 0; i < files.length; i += 5) {
  await Promise.all(files.slice(i, i + 5).map(verify));
}
for (const base of ["http://stefanradovanovic.com/", "https://www.stefanradovanovic.com/"]) {
  const path = "ai-engineer/?check=canonical";
  const response = await fetch(base + path, { redirect: "manual", signal: AbortSignal.timeout(20000) });
  if (response.status !== 301 || response.headers.get("location") !== domain + path) {
    throw new Error("Unexpected canonical redirect at " + base);
  }
}
// A scheduled review can add milestones independently of a site release.
const json = await fetch(domain + "changelog.json", { signal: AbortSignal.timeout(20000) });
const xml = await fetch(domain + "changelog.xml", { signal: AbortSignal.timeout(20000) });
const live = await json.json();
if (!json.ok || !xml.ok || !Array.isArray(live) ||
    new Set(live.map(noteId)).size !== live.length ||
    !notes.every((n) => live.some((m) => JSON.stringify(n) === JSON.stringify(m))) ||
    await xml.text() !== rss(live)) {
  throw new Error("Published changelog, editorial entries and RSS are out of sync");
}
console.log("Verified the production assets and " + live.length + " matching milestones at " + domain);
