import { notes, noteId } from "../src/notes.js";
import { pages } from "./github.mjs";

const owner = "stefanradovanovic";
const projects = new Map([
  ["pravo-na-dlanu", "pravo"],
  ["fuji-recipe-studio", "fuji"],
]);
// Earlier work was reviewed by hand for launch.
export const firstDay = "2026-12-18T00:00:00.000Z";
const routine = /^(?:chore|ci|test|docs?|style|refactor|build|fix|revert|merge|bump|lint|format|typo|dependabot)\b/i;
const subject = (s) => s.split(/\r?\n/)[0].trim().slice(0, 240);

// Look back across merges, even if the original commits are a few days old.
// Keep only IDs in the checkpoint. Never send raw history to the browser.
export async function scan(previous, through, load = pages) {
  const since = new Date(Math.max(Date.parse(firstDay), Date.parse(previous.through) - 14 * 86400000)).toISOString();
  const seen = new Set(previous.ids);
  const ids = new Set();
  const candidates = [];
  const repos = await load("users/" + owner + "/repos?type=owner");
  for (const repo of repos) {
    const project = projects.get(repo.name);
    if (!project || repo.owner.login !== owner || repo.private !== false || repo.fork || !repo.size) continue;
    const path = "repos/" + owner + "/" + repo.name;
    function consider(kind, ref, timestamp, title) {
      const time = new Date(timestamp).toISOString();
      if (time < since || time > through || !title) return;
      const id = project + "/" + kind + "/" + ref;
      if (ids.has(id)) return;
      ids.add(id);
      if (seen.has(id) || (kind === "commit" && routine.test(title))) return;
      candidates.push({ id, project, date: time.slice(0, 10), title });
    }
    const commits = await load(path + "/commits?author=" + owner + "&since=" + since + "&until=" + through);
    for (const { author, parents, commit, sha } of commits) {
      if (author?.login !== owner || parents.length > 1) continue;
      consider("commit", sha, commit.committer.date, subject(commit.message));
    }
    for (const release of await load(path + "/releases")) {
      if (release.author?.login !== owner || release.draft || release.prerelease || !release.published_at) continue;
      consider("release", release.id, release.published_at, subject(release.name || release.tag_name));
    }
  }
  return { checkpoint: { through, ids: [...ids] }, candidates };
}

export function additions(candidates, decisions, existing = notes) {
  if (!Array.isArray(decisions)) throw new Error("Expected a list of public milestones");
  const result = [];
  const used = new Set();
  for (const { sources, title, summary } of decisions) {
    if (!Array.isArray(sources) || !sources.length) throw new Error("Missing evidence");
    const evidence = sources.map((id) => candidates.find((c) => c.id === id));
    const project = evidence[0]?.project;
    if (!project || used.has(project) || evidence.some((c) => c?.project !== project)) {
      throw new Error("Use new evidence from exactly one project and group related work");
    }
    const date = evidence.map((c) => c.date).sort().at(-1);
    if (typeof title !== "string" || title.length < 8 || title.length > 85 ||
        typeof summary !== "string" || summary.length < 60 || summary.length > 520 ||
        /[<>@\r\n]|https?:|\b[a-f0-9]{7,40}\b|#\d+|\b(?:commit|pull request)\b/i.test(title + " " + summary) ||
        evidence.some((c) => c.title.toLowerCase() === title.toLowerCase())) {
      throw new Error("Use a short original headline and plain reader-facing summary");
    }
    const note = { date, project, title, summary };
    if (existing.some((n) => noteId(n) === noteId(note) || n.title.toLowerCase() === title.toLowerCase())) {
      throw new Error("Milestone already present");
    }
    used.add(project);
    result.push(note);
  }
  return result;
}
