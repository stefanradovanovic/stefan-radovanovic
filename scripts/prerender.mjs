import { mkdir, readFile, writeFile } from "node:fs/promises";
import { pages, renderPage, origin } from "../dist/render/render.js";

const client = new URL("../dist/client/", import.meta.url);
const template = await readFile(new URL("index.html", client), "utf8");
for (const { path } of pages) {
  const dir = new URL("." + path, client);
  await mkdir(dir, { recursive: true });
  await writeFile(new URL("index.html", dir), renderPage(template, path));
}

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...pages.map(({ path }) => "  <url><loc>" + origin + path + "</loc></url>"),
  "</urlset>",
  "",
];
await writeFile(new URL("sitemap.xml", client), sitemap.join("\n"));
