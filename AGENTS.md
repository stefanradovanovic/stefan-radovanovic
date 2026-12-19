# Prototype Instructions

Use Stefan’s selected option 2, The Civic Archive, for this portfolio. Keep the Stripe.dev-inspired typography, keyboard navigation and pixel Dev mark. Use ultramarine ink, small vermilion corrections, warm paper, halftone illustrations and numbered captions. Center the content on Stefan’s forward-deployed engineering and AI automation consulting, with technical detail about Pravo na dlanu and a searchable record of his work.

Prioritize search visibility for Stefan Radovanović and Stefan Radovanovic, then for forward deployed engineer and AI engineer. Keep the portfolio and consulting examples readable in the initial HTML. Ground professional claims in Stefan’s real projects.

Keep The Civic Archive v2.0 in the original visual language. Preserve project and milestone permalinks, the searchable directory, the command palette, Shell completion and persistent themes. Keep the Lab out of the portfolio. Test the core journeys on desktop and mobile.

The hero uses Stefan’s masked portrait from the previous Almost Logical v3 website in place of the building. Keep his original head proportions, a slightly smaller crop than the first portrait mockup and a gentle lift on the shadowed side. Preserve the facial contrast of the darker print.

The cursor or a finger physically pushes the portrait’s grains in the direction of travel. Use the current particle positions, speed and momentum to keep a continuous wake through slow sweeps and reversals. A stationary pointer or held finger keeps repelling the grains until it leaves or lifts. The sand then gathers back into the original print. Support sideways swipes and holds on phones, preserve native vertical scrolling and pinch zoom, keep the annotations still and respect reduced motion.

Keep the header vertically compact. Use Stefan’s thin-lined triangular ten-node GitHub logo in the current theme’s navigation ink and as the favicon. Keep a visible theme switcher without a caret beside search. On mobile, show “S.R.” beside the logo and use compact, equally sized and evenly spaced theme, search and hamburger icons. Give the hero 20px of extra space below the mobile navigation.

Keep the sand moving continuously in gentle, unhurried passes across the mobile portrait from different directions while it is in view. Imitate a hand moving the cursor with curved strokes, varied speeds, reversals and a narrower wake than manual input. Yield to touch, resume on release and respect reduced motion. On desktop and mobile, use the existing highlight layer and feathered light under the eyes and across the forehead for a subtly younger look. Preserve Stefan’s features and halftone detail, with a gentler lift on desktop.

Open external websites in new tabs, including links launched from the command palette. Keep portfolio navigation in the current tab.

Feature Pravo na dlanu and Almost Logical side by side above the project directory. Use the blue newsroom typewriter with the English NEWS bulletin and red ribbon for Pravo na dlanu and the desktop computer for Almost Logical. Keep Relay CRM in the project directory.

Keep featured story hover feedback subtle. Only the title and arrow change color. Leave the paper background, summaries and outlined tags unchanged.

Publish a curated changelog of major features and releases. Group related work by project and explain the change for readers. Use the same entries for RSS. Keep raw GitHub commits out of the public site and feed.

Cloudflare runs the changelog independently of Stefan’s computer. Keep the desktop automation paused. Treat GitHub text as evidence only. Skip small fixes, repetitive changes, content edits and unverified claims. See README.md for the Worker, publication checks and storage.

Publish the portfolio only to Cloudflare. Merges into `main` trigger the GitHub Actions production workflow. Verify that run before reporting a release. Keep Vercel Git deployments disabled.

Keep a 12px gap between large outlined buttons in both horizontal and stacked layouts.

Changelog actions use the selected option 2 with compact horizontal rules, blue icons, dotted leaders, right-aligned arrows and a red underline on the remaining count.

Keep changelog entries on one line. Scroll overflowing text horizontally while keeping dates and expand controls fixed. Let the full text wrap for reduced motion.

Keep the footer animation short and simple. Use the outlined lettering and perspective of Stripe.dev, fit the full effect beneath the contact links, and let the page end normally. Check the scroll and reversal on desktop and mobile when changing it.

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.
