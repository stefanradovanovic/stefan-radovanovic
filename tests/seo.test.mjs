import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import test from "node:test";
import { projects, github, aiPath, forwardPath, labPath } from "../src/content.js";

const base = new URL("../dist/client/", import.meta.url);
const origin = "https://stefanradovanovic.com";
const routes = ["/", forwardPath, aiPath, labPath];
const read = (file) => readFile(new URL("." + file, base), "utf8");
const documents = new Map(await Promise.all(routes.map(async (path) => [path, await read(path + "index.html")])));
const home = documents.get("/");

test("the sitemap contains only the canonical documents and is discoverable", async () => {
  const robots = await read("/robots.txt");
  assert.ok(robots.includes("Sitemap: " + origin + "/sitemap.xml"));
  assert.doesNotMatch(robots, /^Disallow:\s*\/$/mi);
  const sitemap = await read("/sitemap.xml");
  const urls = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), (match) => match[1]);
  assert.deepEqual(urls.sort(), routes.map((path) => origin + path).sort());
});

test("pre-rendered pages have unique, indexable metadata and a consistent identity", async () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const [path, html] of documents) {
    const head = html.split("</head>")[0];
    assert.equal(html.match(/<h1\b/g)?.length, 1);
    assert.equal(head.match(/<title>/g)?.length, 1);
    assert.equal(head.match(/name="description"/g)?.length, 1);
    assert.equal(head.match(/rel="canonical"/g)?.length, 1);
    assert.doesNotMatch(head, /noindex|nofollow/i);
    const title = head.match(/<title>([^<]+)<\/title>/)[1];
    const description = head.match(/name="description" content="([^"]+)"/)[1];
    assert.match(title, /Stefan Radovanović/);
    titles.add(title);
    descriptions.add(description);
    const url = origin + path;
    assert.ok(head.includes('rel="canonical" href="' + url + '"'));
    assert.ok(head.includes('property="og:url" content="' + url + '"'));
    const card = head.match(/property="og:image" content="([^"]+)"/)[1];
    assert.equal(new URL(card).origin, origin);
    await access(new URL("." + new URL(card).pathname, base));
    assert.ok(head.includes('name="twitter:image" content="' + card + '"'));
    const data = JSON.parse(head.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    const graph = data["@graph"];
    const person = graph.find((item) => item["@type"] === "Person");
    assert.equal(person.name, "Stefan Radovanović");
    assert.ok(person.alternateName.includes("Stefan Radovanovic"));
    assert.ok(person.sameAs.includes(github));
    const page = graph.find((item) => item["@type"] === (path === "/" ? "ProfilePage" : "WebPage"));
    assert.equal(page.url, url);
    assert.equal(page.author["@id"], person["@id"]);
    if (path === "/") {
      assert.equal(page.mainEntity["@id"], person["@id"]);
    } else if (path === labPath) {
      assert.equal(page.mainEntity.creator["@id"], person["@id"]);
      assert.ok(home.includes('href="' + labPath + '"'));
      for (const id of ["lines", "press", "scripts"]) assert.ok(html.includes('id="' + id + '"'));
    } else {
      assert.equal(page.mainEntity.provider["@id"], person["@id"]);
      assert.ok(home.includes('href="' + path + '"'));
      assert.equal(html.match(/<h2>/g)?.length, 4);
      assert.match(html, /href="mailto:/);
      assert.match(html, /aria-label="Search archive"/);
    }
  }
  assert.equal(titles.size, routes.length);
  assert.equal(descriptions.size, routes.length);
});

test("the homepage exposes real content before JavaScript runs", () => {
  assert.match(home.split("</head>")[0], /name="google-site-verification" content="[^"]+"/);
  assert.match(home, /<h1>[^<]*Stefan Radovanović.*?forward[- ]deployed engineer.*?AI engineer.*?<\/h1>/i);
  assert.match(home, /<img [^>]*stefan-[^>]*fetchPriority="high"/i);
  assert.match(home, /<script type="module"/);
  assert.doesNotMatch(home, /\/commit\/|<!-- page-body -->/);
  for (const project of projects) {
    assert.ok(home.includes('id="' + project.id + '"'));
    assert.ok(home.includes(project.summary.replaceAll("&", "&amp;")), project.name);
  }
});

test("internal links, fragment targets and built assets resolve from each page", async () => {
  for (const [path, html] of documents) {
    for (const [, value] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const url = new URL(value, origin + path);
      if (url.origin !== origin) continue;
      const target = documents.get(url.pathname);
      if (!target) await access(new URL("." + url.pathname, base));
      if (url.hash) assert.ok(target?.includes('id="' + url.hash.slice(1) + '"'), value);
    }
  }
});
