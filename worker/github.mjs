// Use only unauthenticated public endpoints, including in CI. Never read a private repo.
export async function pages(path, request = fetch) {
  const rows = [];
  const url = new URL(path, "https://api.github.com/");
  url.searchParams.set("per_page", "100");
  for (let page = 1; ; page++) {
    url.searchParams.set("page", String(page));
    if (page > 12) throw new Error("GitHub pagination limit exceeded");
    const response = await request(url.href, {
      signal: AbortSignal.timeout(15000),
      headers: { "User-Agent": "stefanradovanovic.com-changelog", Accept: "application/vnd.github+json" },
    });
    if (!response.ok) throw new Error("GitHub " + response.status + " for " + path);
    rows.push(...(await response.json()));
    if (!response.headers.get("link")?.includes('rel="next"')) return rows;
  }
}
