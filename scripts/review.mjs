import { execFileSync } from "node:child_process";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { scan, additions, firstDay } from "../worker/review.mjs";
export { scan, additions };
import { notes, noteId } from "../src/notes.js";
import published from "../src/github-milestones.json" with { type: "json" };


const dir = new URL("../.changelog/", import.meta.url);
const file = (name) => new URL(name + ".json", dir);
async function read(name, fallback) {
  try {
    return JSON.parse(await readFile(file(name), "utf8"));
  } catch (error) {
    if (error.code === "ENOENT" && fallback !== undefined) return fallback;
    throw error;
  }
}
async function save(name, value) {
  await writeFile(file(name + ".tmp"), JSON.stringify(value, null, 2) + "\n");
  await rename(file(name + ".tmp"), file(name));
}

function run(script) {
  execFileSync(process.execPath, [process.env.npm_execpath, "run", script], { stdio: "inherit" });
}

async function review(command) {
  await mkdir(dir, { recursive: true });
  if (command === "check") {
    const prior = await read("state", { through: firstDay, ids: [] });
    const pending = await read("pending", null) ?? await scan(prior, new Date().toISOString());
    if (!pending.candidates.length) {
      await save("state", pending.checkpoint);
      console.log("No new candidates.");
      return;
    }
    await save("pending", pending);
    console.log(JSON.stringify(pending.candidates, null, 2));
    return;
  }
  if (command !== "finish") throw new Error("Choose check or finish");
  const { candidates, checkpoint } = await read("pending");
  const decisions = await read("decisions");
  const selected = additions(candidates, decisions, []);
  if (selected.length) {
    // Confirm the existing local site matches production before changing it.
    run("test");
    run("verify:live");
    // Recover if a previous run published successfully but lost its connection
    // before it could save the checkpoint.
    if (!selected.every((item) => published.some((p) => noteId(p) === noteId(item) &&
        p.title === item.title && p.summary === item.summary))) {
      additions(candidates, decisions, notes);
      const path = new URL("../src/github-milestones.json", import.meta.url);
      const merged = [...selected, ...published].sort((a, b) => b.date.localeCompare(a.date));
      await save("next", merged);
      await rename(file("next"), path);
      run("deploy:portfolio");
    }
  }
  await save("state", checkpoint);
  await rm(file("decisions"));
  await rm(file("pending"));
  console.log("Published " + selected.length + " new milestones.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await review(process.argv[2]);
}
