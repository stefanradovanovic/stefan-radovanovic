import { projects } from "../../src/content.js";
import { expect, test } from "@playwright/test";

const button = (page, name) => page.getByRole("button", { name, exact: true });
const palette = (page) => button(page, "Search archive");
const field = (page) => page.getByRole("combobox", { name: "Search the archive" });

async function visit(page, path = "/") {
  await page.goto(path);
  await expect(palette(page)).toBeEnabled();
}
async function command(page, text) {
  await palette(page).click();
  await field(page).fill(text);
  await field(page).press("Enter");
}

test.beforeEach(async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
  page.archiveErrors = errors;
});
test.afterEach(async ({ page }) => {
  expect(page.archiveErrors).toEqual([]);
});

test("palette keyboard navigation, empty results, focus return and a direct project jump", async ({ page }) => {
  await visit(page);
  await palette(page).focus();
  await page.keyboard.press("Control+k");
  await expect(field(page)).toBeFocused();
  await field(page).press("ArrowDown");
  await expect(page.getByRole("listbox", { name: "Results" }).getByRole("option", { selected: true })).toContainText("Forward deployed engineer");
  await field(page).press("ArrowUp");
  await expect(page.getByRole("listbox", { name: "Results" }).getByRole("option", { selected: true })).toContainText("Projects");
  await field(page).fill("nomatchzzzz");
  await expect(page.getByText(/No matches. Try/)).toBeVisible();
  await field(page).press("Escape");
  await expect(palette(page)).toBeFocused();
  await page.keyboard.press("Meta+k");
  await field(page).fill("Qwen Rust");
  await field(page).press("Enter");
  await expect(page.locator("#relay[open]")).toBeInViewport();
  await expect(page).toHaveURL(/#relay$/);
});

test("project filters, copied links, reload and Back preserve the directory", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await visit(page, "/#projects");
  const search = page.getByRole("searchbox", { name: "Search projects" });
  const directory = page.locator("#projects");
  await search.pressSequentially("qwen");
  await expect(directory.locator("details")).toHaveCount(1);
  await directory.getByRole("button", { name: /^Desktop/ }).click();
  await directory.getByRole("button", { name: /^Local AI/ }).click();
  await button(page, "Copy filtered view").click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(page.url());
  await page.locator("#relay summary").click();
  await expect(page).toHaveURL(/q=qwen&type=Desktop&topic=Local\+AI#relay/);
  await page.locator("#relay").getByRole("button", { name: "Copy link" }).click();
  const link = page.url();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(link);
  await page.goBack();
  await expect(page.locator("#relay[open]")).toHaveCount(0);
  await expect(search).toHaveValue("qwen");
  await visit(page, link);
  await expect(page.locator("#relay[open]")).toBeInViewport();
  await expect(directory.locator("details")).toHaveCount(1);
  await search.fill("nonexistent");
  await button(page, "Show all").click();
  await expect(directory.locator("details")).toHaveCount(projects.length);
  await expect(page).toHaveURL(/\/#projects$/);
  await expect(page.getByRole("region", { name: "Shell" })).toHaveCount(0);
});

test("Shell completes commands, project ids and arguments and shares directory search", async ({ page }) => {
  await visit(page);
  await command(page, "open shell");
  const input = page.getByRole("textbox", { name: "Terminal input" });
  await input.fill("who");
  await input.press("Tab");
  await expect(input).toHaveValue("whoami");
  await input.press("Enter");
  const log = page.getByRole("log");
  await expect(log).toContainText("Belgrade, Serbia");
  await input.fill("stack rel");
  await input.press("Tab");
  await expect(input).toHaveValue("stack relay");
  await input.press("Enter");
  await expect(log).toContainText("Qwen");
  await input.press("ArrowUp");
  await expect(input).toHaveValue("stack relay");
  for (const action of ["skills", "now", "theme green"]) {
    await input.fill(action);
    await input.press("Enter");
  }
  await expect(log).toContainText("TypeScript (");
  await expect(log).toContainText(/\d{4}-\d{2}-\d{2}/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "green");
  await input.fill("search qwen");
  await input.press("Enter");
  await expect(input).toHaveCount(0);
  await expect(page.locator("#projects details")).toHaveCount(1);
  await expect(page.locator("#relay")).toBeVisible();
});

test("external links and palette commands keep the portfolio open", async ({ page, context }) => {
  await context.route("https://github.com/**", route => route.fulfill({ body: "GitHub" }));
  for (const path of ["/ai-engineer/", "/forward-deployed-engineer/", "/"]) {
    await visit(page, path);
    const incorrect = await page.locator("a[href]").evaluateAll(links => links.filter(link => {
      const external = /^https?:$/.test(link.protocol) && link.origin !== location.origin;
      return external ? link.target !== "_blank" || !link.relList.contains("noopener") : !!link.target;
    }).map(link => link.href));
    expect(incorrect).toEqual([]);
  }
  const original = page.url();
  for (const open of [
    () => page.locator('footer a[rel~="me"]').click(),
    () => command(page, "GitHub"),
  ]) {
    const [tab] = await Promise.all([context.waitForEvent("page"), open()]);
    await expect(tab).toHaveURL("https://github.com/stefanradovanovic");
    await expect(page).toHaveURL(original);
    await tab.close();
  }
});

test("themes persist on reload and across both guides", async ({ page }) => {
  await visit(page);
  const picker = page.getByRole("combobox", { name: "Theme", exact: true });
  await picker.selectOption("green");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "green");
  await page.reload();
  await expect(picker).toHaveValue("green");
  await command(page, "dark theme");
  await expect(picker).toHaveValue("dark");
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(root).toHaveAttribute("data-theme", "dark");
  await visit(page, "/ai-engineer/");
  await expect(root).toHaveAttribute("data-theme", "dark");
  await command(page, "Forward deployed engineer");
  await expect(page).toHaveURL(/\/forward-deployed-engineer\/$/);
  await expect(root).toHaveAttribute("data-theme", "dark");
  await command(page, "light theme");
  await expect(root).toHaveAttribute("data-theme", "light");
});

test("overflowing changelog text scrolls within one row", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: isMobile ? 375 : 960, height: 844 });
  await visit(page);
  await page.evaluate(() => document.fonts.ready);
  const row = page.locator("#note-2026-11-21-publishing .row");
  await row.scrollIntoViewIfNeeded();
  const positions = await row.evaluate(el => {
    const animations = el.getAnimations({ subtree: true });
    return [0, 5900, 7800].map(time => {
      for (const animation of animations) {
        animation.pause();
        animation.currentTime = time;
      }
      const rect = selector => el.querySelector(selector).getBoundingClientRect();
      return {
        date: rect(".date").x, plus: rect(".plus").x, label: rect(".tag span").x,
        aligned: Math.abs(rect(".date").top - rect(".row-name").top) < 10,
      };
    });
  });
  const [start, desktopEnd, mobileEnd] = positions;
  const end = isMobile ? mobileEnd : desktopEnd;
  expect(end.aligned).toBe(true);
  expect(end.label).toBeLessThan(start.label);
  expect(end.date).toBe(start.date);
  expect(end.plus).toBe(start.plus);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => row.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
});

test("changelog deep links still reveal older entries and filter safely", async ({ page }) => {
  const notes = await (await page.request.get("/changelog.json")).json();
  const oldest = notes.at(-1);
  const id = "#note-" + oldest.date + "-" + oldest.project;
  await visit(page, "/" + id);
  await expect(page.locator(id + "[open]")).toBeInViewport();
  await page.getByRole("searchbox", { name: "Search changelog" }).fill("no match zzzz");
  await expect(page.locator("#changelog .empty")).toBeVisible();
  await button(page, "Show all").click();
  await expect(page.locator("#changelog details")).toHaveCount(6);
});

test("smaller prints load and the palette and Shell stay off the initial path", async ({ page }) => {
  const resources = [];
  page.on("request", (r) => resources.push(r.url()));
  await visit(page);
  await page.locator(".portrait-print img").first().evaluate((el) => el.decode());
  await page.locator(".feature img").last().scrollIntoViewIfNeeded();
  for (const print of await page.locator(".feature img, .portrait-print img").all()) {
    await print.evaluate((el) => el.decode());
    expect(await print.evaluate((el) => el.currentSrc)).toMatch(/-(480|768)-/);
  }
  const transfers = await page.evaluate(() => performance.getEntriesByType("resource")
    .filter((resource) => /\/(highlights|stefan|typewriter-news|desktop)-.+\.webp$/.test(resource.name))
    .map((resource) => resource.encodedBodySize));
  expect(transfers).toHaveLength(4);
  const bytes = transfers.reduce((sum, n) => sum + n, 0);
  expect(bytes).toBeGreaterThan(0);
  expect(bytes).toBeLessThan(900_000);
  console.log("Four responsive prints, bytes", bytes);
  expect(resources.some((url) => /\/(Palette|Shell)-.*\.js/.test(url))).toBe(false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test("navigation fits at each breakpoint and can return from a guide", async ({ page, isMobile }) => {
  await visit(page, "/forward-deployed-engineer/");
  await page.evaluate(() => document.fonts.ready);
  for (const width of isMobile ? [320, 375, 430] : [760, 959, 960, 1051, 1161, 1440]) {
    await page.setViewportSize({ width, height: 840 });
    const sizes = await page.evaluate(() => {
      const links = document.querySelector("nav > div");
      return [document.documentElement.scrollWidth - innerWidth, links.scrollWidth - links.clientWidth];
    });
    expect(sizes, "overflow at " + width).toEqual([0, 0]);
  }
  if (isMobile) await button(page, "Open menu").click();
  await page.locator('nav a[href="/#projects"]').click();
  await expect(page.getByRole("searchbox", { name: "Search projects" })).toBeInViewport();
});

test("theme still changes when local storage is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("Unavailable"); } });
  });
  await visit(page, "/forward-deployed-engineer/");
  await command(page, "green theme");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "green");
});

test.describe("plain HTML", () => {
  test.use({ javaScriptEnabled: false });
  test("project details and both guides remain discoverable", async ({ page }) => {
    await page.goto("/");
    await page.locator("#relay summary").click();
    await expect(page.locator("#relay .detail")).toBeVisible();
    for (const guide of ["/ai-engineer/", "/forward-deployed-engineer/"]) {
      await page.goto(guide);
      await expect(page.locator("article h2")).toHaveCount(4);
      await expect(page.locator('article a[href^="mailto:"]')).toBeVisible();
      await expect(page.locator('nav a[href="/#contact"]')).toBeVisible();
    }
  });
});
test("footer art remains inside the page when scrolling down and back up", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await visit(page);
  const art = page.locator(".footer-art");
  await page.keyboard.press("End");
  await expect(art).toBeInViewport({ ratio: 0.95 });
  await expect.poll(() => art.evaluate((el) =>
    el.getContext("2d").getImageData(0, 0, el.width, el.height).data.some((byte) => byte !== 0)
  )).toBe(true);
  await page.keyboard.press("PageUp");
  await expect(art).not.toBeInViewport();
  await page.keyboard.press("End");
  await expect(art).toBeInViewport({ ratio: 0.95 });
  await page.getByRole("link", { name: "Back to top" }).click();
  await expect(page.locator("h1")).toBeInViewport();
});

test("a direct project link works without filters or clipboard permission", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: undefined }));
  await visit(page, "/#relay");
  const row = page.locator("#relay[open]");
  await expect(row).toBeInViewport();
  await row.getByRole("button", { name: "Copy link" }).click();
  await expect(row.getByRole("textbox", { name: "Select and copy link" })).toHaveValue(page.url());
});
