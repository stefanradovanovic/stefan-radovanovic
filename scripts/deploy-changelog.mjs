// Deploy the independent feed Worker. The static portfolio needs no AI or storage permissions.
import { build } from "esbuild";
import target from "../.cloudflare.local.json" with { type: "json" };

const { accountId: account, zoneId: zone } = target;
if (![account, zone].every(id => /^[a-f0-9]{32}$/.test(id))) throw new Error("Check Cloudflare target IDs");
const name = "stefan-radovanovic-changelog";
const scripts = "/accounts/" + account + "/workers/scripts";
const worker = scripts + "/" + name;
const routes = "/zones/" + zone + "/workers/routes";
const token = process.env.CLOUDFLARE_API_TOKEN;
if (!token || process.env.CLOUDFLARE_ACCOUNT_ID !== account) throw new Error("Check Cloudflare credentials");

async function request(path, method = "GET", body) {
  const headers = { Authorization: "Bearer " + token };
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }
  const response = await fetch("https://api.cloudflare.com/client/v4" + path, { method, headers, body });
  const data = await response.json();
  if (!response.ok || !data.success) throw new Error(path + " " + JSON.stringify(data.errors));
  return data.result;
}

const existing = (await request(scripts)).find((s) => s.id === name);
const rules = await request(routes);
const patterns = ["json", "xml"].map((ext) => "https://stefanradovanovic.com/changelog." + ext + "*");
if (rules.some((rule) => patterns.includes(rule.pattern) && rule.script !== name)) {
  throw new Error("Changelog route owned by another Worker");
}
const bundle = await build({
  entryPoints: ["worker/changelog.mjs"], write: false, bundle: true, target: "es2022",
  format: "esm", external: ["cloudflare:workers"],
});
const metadata = {
  main_module: "worker.mjs",
  compatibility_date: "2026-12-01",
  bindings: [
    { name: "ARCHIVE", type: "durable_object_namespace", class_name: "Changelog" },
    { name: "AI", type: "ai" },
    { name: "PORTFOLIO", type: "service", service: "stefan-radovanovic" },
  ],
  observability: { enabled: true, head_sampling_rate: 1, logs: { enabled: true, invocation_logs: false } },
};
if (!existing) {
  metadata.migrations = { new_tag: "v1", steps: [{ new_sqlite_classes: ["Changelog"] }] };
}
const form = new FormData();
form.set("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }));
form.set("worker.mjs", new Blob([bundle.outputFiles[0].contents], { type: "application/javascript+module" }), "worker.mjs");
const deployment = await request(worker, "PUT", form);
console.log("Deployed", deployment.id, deployment.migration_tag);
for (const pattern of patterns) {
  if (!rules.some((rule) => rule.pattern === pattern)) {
    await request(routes, "POST", { pattern, script: name });
  }
}
const cron = "0 7,8,9 * * *";
await request(worker + "/schedules", "PUT", [{ cron }]);
const { schedules } = await request(worker + "/schedules");
if (!schedules.some((s) => s.cron === cron)) throw new Error("Schedule not found");
console.log("Verified Cloudflare review schedule for 09:00 Europe/Belgrade with retry");
