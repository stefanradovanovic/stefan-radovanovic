import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const owner = "stefanradovanovic";

import { pages } from "../worker/github.mjs";
export { pages };

export async function collect(load = pages) {
  const repos = await load("users/" + owner + "/repos?type=owner");
  const entries = new Map();
  for (const repo of repos) {
    if (repo.private !== false || repo.owner.login !== owner || repo.size === 0) continue;
    const commits = await load("repos/" + owner + "/" + repo.name + "/commits?author=" + owner);
    for (const { author, parents, sha, commit } of commits) {
      if (author?.login !== owner || parents.length > 1) continue;
      const title = commit.message.split("\n")[0].trim();
      entries.set(sha, { repo: repo.name, sha, date: commit.author.date, title });
    }
  }
  if (!entries.size) throw new Error("Empty GitHub response. Keeping previous snapshot.");
  return [...entries.values()].sort(
    (a, b) => b.date.localeCompare(a.date) || a.sha.localeCompare(b.sha),
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const commits = await collect();
  await writeFile(
    new URL("../src/commits.json", import.meta.url),
    "[\n" + commits.map((row) => "  " + JSON.stringify(row)).join(",\n") + "\n]\n",
  );
  console.log("Indexed " + commits.length + " public commits");
}
