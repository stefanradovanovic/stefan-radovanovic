import { DurableObject } from "cloudflare:workers";
import { rss } from "../scripts/feed.mjs";
import { mergeNotes, notes } from "../src/notes.js";
import { refresh, reviewDue } from "./editor.mjs";
import { firstDay } from "./review.mjs";

const site = "https://stefanradovanovic.com";
const archive = (env) => env.ARCHIVE.getByName("stefanradovanovic.com");

// One atomic snapshot per publication. Network calls run outside the object.
export class Changelog extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS archive (id INTEGER PRIMARY KEY, snapshot TEXT NOT NULL)");
  }

  read() {
    const row = this.sql.exec("SELECT snapshot FROM archive WHERE id = 1").toArray()[0];
    return row ? JSON.parse(row.snapshot) : null;
  }

  save(last, next) {
    if ((this.read()?.checked ?? null) !== last) throw new Error("Newer review already saved");
    this.sql.exec("INSERT OR REPLACE INTO archive VALUES (1, ?)", JSON.stringify(next));
  }
}

async function editorial(env) {
  const response = await env.PORTFOLIO.fetch(site + "/changelog.json");
  if (!response.ok) throw new Error("Portfolio feed unavailable");
  const data = await response.json();
  if (!Array.isArray(data) || !data.length) throw new Error("Empty portfolio feed");
  return data;
}

export async function runReview(env, time) {
  const store = archive(env);
  const previous = await store.read() ?? {
    checkpoint: env.SEED ? JSON.parse(env.SEED) : { through: firstDay, ids: [] },
    published: [], checked: null,
  };
  if (!reviewDue(time, previous.checked)) return;
  const next = await refresh(previous, new Date(time).toISOString(), await editorial(env), env.AI);
  await store.save(previous.checked, next);
  console.log("Review complete", next.checked, next.published.length - previous.published.length);
}

export default {
  async scheduled(controller, env) {
    await runReview(env, controller.scheduledTime);
  },
  async fetch(request, env, ctx) {
    const path = new URL(request.url).pathname;
    if (path !== "/changelog.json" && path !== "/changelog.xml") return new Response(null, { status: 404 });
    if (!["GET", "HEAD"].includes(request.method)) return new Response(null, { status: 405 });
    const key = new Request(site + path);
    const cached = await caches.default.match(key);
    if (cached) return cached;
    const [base, state] = await Promise.all([
      editorial(env).catch(() => notes),
      archive(env).read().catch(() => null),
    ]);
    const rows = mergeNotes(base, state?.published || []);
    const xml = path.endsWith(".xml");
    const result = new Response(xml ? rss(rows) : JSON.stringify(rows), { headers: {
      "Content-Type": (xml ? "application/rss+xml" : "application/json") + "; charset=utf-8",
      "Cache-Control": "public, max-age=60",
      "X-Changelog-Checked": state?.checked || "pending",
    } });
    if (state?.checked) ctx.waitUntil(caches.default.put(key, result.clone()));
    return result;
  },
};
