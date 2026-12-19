import { projects } from "./content.js";

export function normalize(text) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "dj");
}

export function matches(query, ...fields) {
  const text = normalize(fields.flat().join(" "));
  return normalize(query).trim().split(/\s+/).every((word) => text.includes(word));
}

export function projectMatches(row, query) {
  return matches(query, row.name, row.type, row.stack, row.topics, row.summary, row.index);
}

export function readFilters(params) {
  const selected = (key, options) => [...new Set(params.getAll(key))].filter((s) => options.includes(s));
  return {
    query: params.get("q") || "",
    types: selected("type", projects.map((p) => p.type)),
    topics: selected("topic", projects.flatMap((p) => p.topics)),
  };
}

export function projectUrl({ query = "", types = [], topics = [] }, id = "projects") {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  for (const type of types) params.append("type", type);
  for (const topic of topics) params.append("topic", topic);
  return "/" + (params.size ? "?" + params : "") + "#" + id;
}

export function filterRows(all, { query, types, topics }) {
  return all.filter((row) =>
    (!topics.length || row.topics.some((t) => topics.includes(t))) &&
    (!types.length || types.includes(row.type)) &&
    projectMatches(row, query)
  );
}
