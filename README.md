# Stefan Radovanović

A React and Vite portfolio about forward-deployed engineering and AI automation. The site includes an expandable project directory, consulting examples, a Pravo na dlanu case study, a searchable changelog and an RSS feed.

## Local development

Use Node.js 24 and npm. Run `npm ci` followed by `npm run dev`. Development and production builds work without a GitHub token. Run `npm test` to build and run the test suite. The static output lives in `dist/client`.

## The Civic Archive v2.0

- Open Search in the navigation or use `Ctrl+K` / `Cmd+K` on any page. Use the arrow keys and Enter to choose a result, or Escape to return to the previous control. Search covers projects, engineering guides, case study chapters, consulting, milestones and actions.
- The project directory accepts free text and multiple type and topic filters. A shared URL such as `/?q=Qwen&type=Desktop&topic=Local+AI#relay` restores the view and the expanded project. Use **Copy filtered view** for the result list or **Copy link** inside a project or milestone. Plain fragments from the RSS feed still work.
- Open Shell with `S` on desktop or find it in Search. Try `whoami`, `skills`, `stack relay`, `open fuji`, `search Qwen`, `now` and `lab`. Tab completes the first suggestion. Click a suggestion to edit it or use Up and Down for history.
- Choose light, dark or green in Search or with `theme green` in Shell. The browser stores only the appearance preference under `civic-theme`. Blocked storage leaves theme changes available for the current document.
- The [Lab](src/Lab.jsx) has line studies, a halftone press with PNG export and a Serbian search demonstration. The drawings reuse the portfolio canvas controls. Reduced motion pauses the line studies until Play is selected.
- After `npm test`, install the Chromium test binary with `npx playwright install chromium --only-shell` and run `npm run test:browser`. The suite starts a production preview on port 4189, runs desktop and mobile checks and closes the preview. The pull request workflow runs the same checks.
- [Print.jsx](src/Print.jsx) selects responsive WebP files. Keep the 480px and 768px variants beside each full-size illustration when updating it. Generate them from the same source so portrait layers stay aligned.

## Updating the portfolio

- Edit the project list, contact address, services and case study in [src/content.js](src/content.js). Each project has a stable fragment such as `#relay`. Featured summaries and snapshot counts live in [src/App.jsx](src/App.jsx).
- Add a milestone at the top of [src/notes.js](src/notes.js) when a feature or release changes what people can do. Group related commits into one summary. Include a date, project ID, title, summary and optional action link. Keep each date and project pair unique and stable because it forms the public link. Omit client information unless cleared for publication.
- The changelog and [RSS feed](scripts/feed.mjs) combine editorial entries with approved GitHub milestones. The page initially shows six and the feed includes all of them. Vite serves the baseline JSON and XML in development and writes both on every production build.
- Optionally run `npm run sync` to refresh a local snapshot of public GitHub activity in `src/commits.json`. The [GitHub workflow](.github/workflows/changelog.yml) runs read-only tests. Neither publishes commits.

## Search and sharing

The production build renders the portfolio into HTML and hydrates it for filters, keyboard shortcuts, animations and live milestones. Both consulting guides include their full text and links in the initial HTML. The shared navigation adds the interactive search and Shell after hydration. Edit the invoice pilot and AI examples in [src/Guide.jsx](src/Guide.jsx). Their URLs live in [src/content.js](src/content.js). Keep normal links to each guide from the homepage.

[src/render.jsx](src/render.jsx) defines titles, canonical URLs, descriptions and structured data. The homepage identifies Stefan as the subject of a profile page. Use only confirmed personal profiles in `sameAs`. Almost Logical is linked as an organization. The preview image for shared links is [public/stefan-radovanovic.jpg](public/stefan-radovanovic.jpg) at 1200 × 630.

[scripts/prerender.mjs](scripts/prerender.mjs) writes the HTML and [sitemap](https://stefanradovanovic.com/sitemap.xml) from the same page list. Include canonical documents only. Projects and milestones use fragments within the homepage. Cloudflare may prepend its managed content signals to [robots.txt](public/robots.txt). Keep the public Google verification meta tag on the homepage so Search Console can recheck ownership of the HTTPS URL prefix.

Run `npm test` to check the generated pages, then `npm run verify:live` after publishing. In Google Search Console, inspect the four canonical URLs and check the sitemap status after a release. Compare clicks, impressions and position over matching 28-day periods for both spellings of Stefan’s name and for the two engineering roles. Check each landing page separately and segment by country when there is enough data.

## Automated changelog

The Cloudflare Worker `stefan-radovanovic-changelog` runs every day at 09:00 Europe/Belgrade. The local Codex schedule is paused. The Worker checks the local date and hour at 07:00, 08:00 and 09:00 UTC to cover daylight saving time and retry failed reviews. It skips later triggers after a successful review.

1. [GitHub review](worker/review.mjs) checks Stefan’s public default-branch commits and releases in Pravo na dlanu and Fuji Recipe Studio. A 14-day overlap catches delayed merges. The review excludes merges, drafts, prereleases and routine maintenance. Repository mappings live here.
2. [Workers AI](worker/editor.mjs) groups changes by project, checks previous headlines, writes a draft and runs a second review against the cited evidence. The publisher derives the project and date from the sources, validates the copy and rejects duplicates. Only accepted titles, summaries, dates and project IDs reach the public archive.
3. [The scheduled Worker](worker/changelog.mjs) saves the checkpoint and published entries together in a SQLite-backed Durable Object. The public JSON and XML endpoints are read-only. They combine the archive with the static Worker’s latest editorial entries via a service binding. A manual entry with the same date and project overrides an automatic one. The portfolio shows its bundled entries when the feed is unavailable.

Use `npm run deploy:changelog` when changing the Worker or its schedule. The [deployment script](scripts/deploy-changelog.mjs) configures the two feed routes, AI, storage, portfolio binding and cron. The Worker needs no personal GitHub or Cloudflare credentials at runtime. Check the `X-Changelog-Checked` response header on [the JSON endpoint](https://stefanradovanovic.com/changelog.json) for the most recent successful review. Inspect Worker logs if the timestamp falls behind. The old local review scripts remain available for manual recovery only.

## Publishing

The [production workflow](.github/workflows/cloudflare.yml) runs on every push to `main`, including merges. It runs the tests, checks the Worker name, deploys the tested `dist/client` directory to Cloudflare and verifies the live site and feeds. To retry, run **Deploy portfolio to Cloudflare** on `main` in GitHub Actions. Pull requests only run checks. [Vercel Git deployments](vercel.json) are disabled for every branch.

The GitHub `production` environment only accepts the `main` branch. It stores `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`. Only the deploy step receives these values. Use a token limited to the existing `stefan-radovanovic` Worker. The scheduled changelog and redirect Workers have separate deployment procedures.

### Local fallback

[stefanradovanovic.com](https://stefanradovanovic.com/) runs on the `stefan-radovanovic` Cloudflare Worker. On the configured Windows machine, `npm run deploy:portfolio` runs tests, checks the account and Worker name, deploys only `dist/client`, then runs `npm run verify:live`. It uses the cached Cloudflare CLI and existing local Wrangler login. Credentials stay out of the repository.

Both local deployment scripts read the expected Cloudflare login email, account ID and domain zone ID from a local `.cloudflare.local.json` file at the repository root. Use the keys `email`, `accountId` and `zoneId`. This file is ignored by Git and is only needed for manual deployment.

The separate `stefan-radovanovic-redirect` Worker uses [worker/redirect.js](worker/redirect.js). Its custom domain is `www.stefanradovanovic.com` and its route is `http://stefanradovanovic.com/*`. It redirects to the HTTPS root domain with the original path and query. Leave the HTTPS root on the static site Worker. Check the [changelog](https://stefanradovanovic.com/#changelog), [feed](https://stefanradovanovic.com/changelog.xml) and both redirects after a deployment.

## Reference and assets

The Civic Archive design uses two-color print illustrations on warm paper. The masked portrait is an AI-assisted halftone treatment of Stefan’s `public/stefan.webp` from Almost Logical v3. The two aligned images in `Portrait` preserve adjustable lighting. Keep the same crop and scale for both when changing the image. The newsroom typewriter illustrates the Pravo na dlanu news desk. The desktop computer illustrates the Almost Logical workflow demos.

The [sand effect](src/portrait-sand.mjs) samples both portrait layers. Hover, swipe sideways or hold a finger still to push the grains away. The opening stays clear under a stationary pointer without continuous repainting. The original print reforms on release or exit. Passive pointer listeners leave vertical scrolling and pinch zoom to the browser. Reduced motion keeps the portrait static.

The typography, controls and some SVG assets in [src/assets](src/assets) are based on [Stripe.dev](https://stripe.dev/). Confirm permission for Stripe-derived assets before public release. The interactive line figures and short footer use canvas animations. The site bundles Inter and IBM Plex Mono through Fontsource and uses Phosphor icons for the print annotations. Licenses ship in [public/licenses](public/licenses).

On desktop, use the bracketed keys to navigate. Press S and enter `help` for shell commands. The shell processes a small set of local UI commands and cannot run system commands.
