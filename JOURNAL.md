# JOURNAL — MedCore

## 2026-12-20: Design direction is the patient-held health passport #decision #frontend

The redesign follows the paper booklets patients already carry, Malawi's health passport and Kenya's Mother and Child Health booklet, and not textile patterns or maps. The full plan is in [docs/DESIGN-DIRECTION.md](docs/DESIGN-DIRECTION.md).

- First piece: `--ink`, `--rule` and `--chart-band` tokens, and a round `FacilityStamp` on each visit in the patient record.
- Ruled lines were tried on the visit entries and removed. The entries mix font sizes, so the lines crossed through the text. Ruling waits for the booklet layout, which will set line height.
- `vercel.json` now sends every non-API path to `index.html`. Before this, refreshing any page or opening a shared link returned a 404.
- The patient record is now the booklet: a cover with the patient's details and health ID code (green for adults, Road to Health yellow under five), ruled visit entries with the clinic stamp, and a vaccination dose grid. Visit entries show only fields the data has (complaint, diagnosis, notes); encounters have no plan, treatment or follow-up fields yet, so none are shown. On phones the stamp sits under the entry.

## 2026-11-07: Strip the generated UI layer back to working parts #decision #frontend

A review found the frontend was a Figma Make scaffold under a cream-and-serif theme, and several parts of it misled the user. The doctor dashboard's "AI Flags" tile always showed 3 because it counted a fixed array of sentences. The doctor's name and hospital were hard-coded. The AI assistant replayed canned text about one patient, whatever patient was selected. The admin "interoperability" card printed made-up healthy statuses, the "ministry readiness" figure was 98 or 86, and nine buttons, Sign Out in the sidebar among them, had no handler.

What changed:

- Removed `App.tsx`, `AIPanel`, `Header`, `PatientDirectory`, `ClinicalTimeline` and 43 unused shadcn files. None were mounted. That left 48 dependencies with no importer (MUI, Emotion, Radix and others), and they are gone. `react-is` is now a direct dependency, because recharts needs it and MUI used to hoist it.
- Colors now come from tokens in `theme.css`. The background is the PRD's `#F8F9FB`. The forest green stays as the brand color. The PRD asks for teal `#1D9E75`, but white text on it is 3.4:1, so the darker green stays. Muted text is `#42484e`, because the axe suite in CI enforces 7:1.
- Dropped the PRD's "teal for patient actions, purple for clinical tools, amber for AI" scheme. In practice it gave the app a legend nobody needed and random violet accents.
- Dashboards show real counts only. Follow-ups with a count of zero are hidden, and referrals are filtered by `pending` status on both the API path and the mock path.
- The AI assistant calls `/ai/chat`. It falls back to stored sample answers only when the server is unreachable, and it says so. Replies are HTML-escaped before the markdown replacements.
- The CSV exports on Reports, Audit log and Inventory work through `lib/csv.ts`. Book appointment, Register patient, New referral, Add staff and Scan QR were removed rather than left as dead buttons. Each needs a real form before it comes back.
- `ui-guardrails.test.ts` replaces the theme test that pinned the old classes. It fails on eyebrow tracking, pulsing dots, left rails, middle dots, gradients, hard-coded hex classes and buttons without a handler.

## 2026-11-06: Add OpenGraph and Twitter card metadata #decision

`index.html` had only a title, so links to the public demo unfurled bare. It now has a description, a canonical URL, OpenGraph and Twitter tags, and a 1200x630 card at `public/og.png`. The card pairs the wordmark with the pulse-line mark from the favicon, in the same green and gold. The change is on `staging` and still needs promoting to `main`.

## 2026-10-27: Check both TypeScript projects and lockfiles in CI #ci #decision

CI now runs the root TypeScript check and both server compiler checks. It also audits the root and server lockfiles. This follows the repository's TypeScript 6/7 bridge and keeps dependency checks scoped to each package.

## 2026-10-26: Build container images in pull requests #ci #decision

The main ruleset required both platform image builds and the multi-arch
manifest, but the Deploy workflow created those checks only after a push to
main. Dependabot PRs therefore waited on checks that never ran. Added PR
checks that build both platforms without logging in to GHCR or pushing images.
GitHub marks the manifest check as successful when skipped, so manifest
publication and the VM deploy stay limited to main pushes.

## 2026-10-26: Restored production API after disk exhaustion #incident

The VM reboot stopped the existing containers, then
`/var/lib/medcore/up.sh` failed to pull the new `main` image because `/var` had
only 4.9 MB free on its 5.7 GB filesystem. Docker overlay layers used 4.1 GB,
`/var/log/journal` occupied 1.5 GB by `du`, and the separate data disk was 1%
used. Docker reported 3.746 GB reclaimable across 66 images, including 62
dangling images.

Pruned dangling images only, keeping tagged images in place. Docker reclaimed
3.081 GB and `/var` had 3.4 GB free. No journal files were removed. The
[recovery deploy](https://github.com/Builder106/med-core/actions/runs/40364453753)
built both architectures for `7313ccd5fe77ad320d1d5eb093c09acce7366373`, reset
the VM, and passed the health gate. A public `/api/health` request returned
`{"ok":true}`.

At the time, the health response reported `openai:false` because the route
checked `OPENAI_API_KEY`; that flag did not indicate API availability.

## 2026-10-26: Use Gemini for voice transcription #decision

The source keeps Groq as the primary provider for `/api/transcribe` when
`GROQ_API_KEY` is set. Gemini replaces OpenAI as the fallback when Groq is
unset, and the mock transcript remains the final fallback. AI summaries and
risk flags continue to use `OPENROUTER_API_KEY`. Production has Groq set and
Gemini unset, so this preserves its current transcription provider.

## 2026-10-23: Typecheck the frontend in CI #ci #decision

CI now runs the frontend's strict TypeScript check. Typed ESLint flags deprecated APIs in both projects, rejects explicit `any`, and limits explicit `unknown` in production source.

## 2026-10-19: Merge the README flow figures into one guard #decision

The four sequence figures (chart, summary, interaction check, outcome) used the cream template and spent most of their space on plain request and response pairs. The chart and summary flows are now two sentences, and one figure shows the part worth drawing: a critical interaction blocks the save with 409, 400, or 403 until the doctor acknowledges it with a valid PIN, as `routes/prescriptions.ts` does it.

## 2026-10-13: Redrew the README flow #decision

The README's 26-message sequence is split into chart, AI summary, interaction check, and prescription outcome panels. The two duplicated save and 201-return messages from the original critical and safe branches are merged into a common accepted path. The critical 409 and PIN retry remain inside an optional fragment; the text names the noncritical path, session audit, AI risk flags, and final chart update.

## 2026-09-22: Added a server TypeScript 6/7 bridge #decision

Review caught that the first lock still resolved plain TypeScript 6.0.3, so it had no TS6 compatibility shim. I pinned `typescript` to `npm:@typescript/typescript6@6.0.2` and changed `typecheck:ts6` to use the shim's `tsc6` binary. The regenerated lock records `@typescript/typescript6@6.0.2`, `tsc6`, and `@typescript/old` backed by TypeScript 6.0.3; `@typescript/native` stays at 7.0.2. The Linux ARM64 lock-generation run was `20260923T012153Z-2847142-20770`. The retrieved artifact hash was `bb3557d302328832251a0a1717e7da5696a9b56d0cf6a0a3abeb3520ba7d5562`; I restored ten existing optional `libc` selectors before integrating it, and the candidate lock hash is `e64afee73fab8a4b3ff5cae05a88d77c62fa39e433a78961e715efb88fcd474d`. Frozen `npm ci`, compiler version and dependency-tree checks, both typechecks, lint, format, and all 150 server tests passed sequentially. The matrix stopped at its storage preflight before starting jobs. With `--skipLibCheck false`, TS6 and TS7 still report the existing Drizzle declaration errors; the unchanged baseline reports the same errors, so `tsconfig.json` remains untouched. I left the frontend manifest and lockfile unchanged, and npm's `legacy-peer-deps` setting was false.

## 2026-09-17 - Added typed frontend test boundaries #fix

Centralized storage, media-query, and JSON fetch test helpers, added strict frontend typecheck coverage, and migrated preference and interaction tests away from environment and fetch double casts while leaving server checks unchanged.

> Dated log of decisions, pivots, incidents, and quotes. Add entries as things happen — retrospectives need this raw material to land. Not a changelog (commit messages are that). Not a ticket tracker. Capture the *human* context that disappears within weeks.

**Tags:** `#decision` `#pivot` `#incident` `#quote` `#feedback` `#milestone`

## 2026-09-14: Blocked nested branches from triggering Vercel deployments #decision

Updated `git.deploymentEnabled` in `vercel.json` to include the globstar pattern `**` alongside `*`. A single asterisk in minimatch stops at slash boundaries, which previously allowed multi-segment branches like `dependabot/npm_and_yarn/...` to bypass the rule and fall back to Vercel's default auto-deploy behavior.

## 2026-09-07: Standardized CI on Node 24 #decision

Pinned the client and server CI jobs to Node 24 while preserving the existing production and preview branch policy and the Node 24 Docker images. Clean-install verification passed on both `staging` and `main` under Node 24.20.0 and npm 10.9.9; lockfiles and application behavior were unchanged.

## 2026-08-29: Let Vercel detect the MedCore build settings #decision

Removed the explicit Vite framework, build, output, and install settings from `vercel.json` so Vercel can use the project defaults. Kept the `main` and `staging` Git deployment gates and the API rewrite.

## 2026-08-29: Git deployment branches restricted #decision

Git-triggered Vercel deployments now run only for `main` and `staging`. The project keeps `main` as its Production Branch, so `staging` is the only Preview branch. Replaced the old `ignoreCommand`, which created canceled deployment records for blocked branches, with `git.deploymentEnabled`.

> ℹ️ **Backfill notice.** Entries below dated 2026-04-18 and 2026-05-21 were reconstructed from git history and the published README in May 2026, AFTER the YAIS sprint. They cover the *what*and*when*that's verifiable from commits and docs — the*who said what*and*what surprised you* parts are mostly missing because the journal didn't exist during the sprint. Going forward, treat these as the structure, not the precedent: new entries should land in the moment with the human detail intact.

---

## 2026-08-29: Removed unused remote database path `#decision`

The live backend uses its persistent local SQLite database, so the unused remote database branch and environment settings are gone. The server now has one database path.

## 2026-08-27: Fixed the isolated server lint install #incident

The server CI job installs from `server/package-lock.json`, so declaring `@eslint/js` only at the repository root could not satisfy its flat ESLint config. Added the package to the server manifest and lockfile. The complete frontend and server lint, format, typecheck, test, and build matrix now passes on ampere-dev.

## 2026-08-27 — Pinned frontend tooling to supported ESLint and TypeScript versions `#incident`

The frontend lint job failed before reading source because TypeScript 7 is not supported by the installed `typescript-eslint`, and ESLint 10 is not supported by `eslint-plugin-react`. Pinned root tooling to TypeScript 5.9.3 and ESLint 9.39.5, then synchronized `package-lock.json`; frontend and server lint pass on ampere-dev.

## 2026-08-27 — Resolved CI workflow action tags and @eslint/js dependency `#incident`

Audited GitHub Actions workflow runs and resolved the frontend lint failure on CI. Downgraded GitHub Action runner references (`actions/checkout`, `actions/setup-node`, `actions/upload-artifact`) in `.github/workflows/ci.yml` and `.github/workflows/deploy.yml` from invalid `@v7` tags to `@v4`. Explicitly declared `@eslint/js` in root `devDependencies` and synced root package metadata so ESLint flat config loads properly in CI runner environments.

---

## 2026-05-28 — Landed deferred Turso/Vercel-FS path support `#milestone`

Folded in the in-flight server work from before the pivot: optional Turso (remote libSQL over HTTPS) backend via `TURSO_DATABASE_URL`+`TURSO_AUTH_TOKEN`, gated so the GCP VM keeps using its local SQLite file (env vars unset → existing code path). `voice.ts`skips audio persistence when`process.env.VERCEL`is set so the read-only deployment FS doesn't blow up the transcribe endpoint — transcript is source of truth, the audio replay endpoint just 404s in that mode.`migrate.ts`now accepts`--env <file>`and`--seed`flags for remote-DB workflows. None of this is on the production path today (Vercel serves static-only via PR #10's rewrite), but the code paths are now in place if a Vercel-Turso preview environment ever makes sense. Also deleted the legacy`api/[...all].ts` entry point — it was the original "deploy Express to Vercel as a serverless function" handler from May 21, never actually shipped, made obsolete by the static + rewrite pivot.

---

## 2026-05-28 — Post-pivot baseline cleanup `#milestone`

After the Vercel rewrite landed (PR #10), did a baseline audit against the standard-repo checklist and closed the gaps that opened up by the platform pivot: README's `Demo`badge + GitHub repo homepage URL updated from the nip.io backend to`medcore-health.vercel.app`; banner `<picture>`srcsets swapped from`.png`to`.svg`(sources existed all along, README just referenced the rasterized fallbacks); added`apple-touch-icon.png`at 180×180 generated from`favicon.svg`via rsvg-convert with`#214838`background (iOS Safari ignores SVG favicons for home-screen installs, falls back to a low-res page screenshot); replaced deprecated`apple-mobile-web-app-capable`with the modern`mobile-web-app-capable`meta (also kept the legacy tag for iOS < 16 compatibility); installed`@vercel/analytics`+`@vercel/speed-insights`and mounted both inside`AppProvider`so the dashboards at`vercel.com/sankofa-forge/medcore/{analytics,speed-insights}` start collecting on the next deploy.

---

## 2026-05-28 — Dependabot triage + LTS-only Node policy `#decision`

Eight Dependabot PRs cleared in one sitting. Trivial five (GH Actions bumps) squash-merged as a batch. Web-deps group (#8, 49 updates) and server-deps group (#9, 14 updates) merged after a usage-grep showed the scary majors were either unused (@mui — declared but zero src/ imports; date-fns — same) or used through the most stable subset of their API (recharts `BarChart`/`Bar`/`XAxis`, multer `memoryStorage().single()`, no Express 5 route-param-regex, no Zod 4 breaking-API usage). Closed PR #3 (node 20→26-alpine) — Node 20 EOL'd on 2026-04-30 so the bump is needed, but 26 isn't LTS until October 2026 and this is a healthcare project. Bumped Dockerfile to `node:24-alpine`manually (still local-uncommitted, sitting in the working tree alongside other WIP) and added`ignore: [node, semver-major]`to`.github/dependabot.yml` so Dependabot stops proposing non-LTS jumps. Policy from here: bump node manually each October when the new LTS lands.

---

## 2026-05-28 — Vercel as a prettier front door for the GCP VM `#decision`

The live URL was the nip.io wildcard against the GCP VM's IP (`136-117-181-143.nip.io`) — accurate but ugly. Considered three paths: (1) custom domain A-record straight to the VM, (2) free real subdomain via is-a.dev / js.org, (3) deploy the Vite build to Vercel and rewrite `/api/*`back to the nip.io backend. Picked (3) for the`*.vercel.app` recognizability, accepting the ~50–150 ms Vercel-edge → us-west1 backend hop per API call. Updated [`vercel.json`](vercel.json) to drop the dead serverless `api/[...all].ts`function path (SQLite-on-disk + 30s timeout made Vercel a non-starter for the actual API months ago) and proxy`/api/*`through to the VM. Added`.vercelignore`so Vercel stops scanning`api/`+`server/`. The Express function file and `@vercel/node` dep are now dead code but left in place for now — git history is enough if we ever want them back.

---

## 2026-05-23 — Started this journal `#milestone`

Picked up that future content (post-mortem posts, demo scripts, eventual O-1 evidence) was hitting a wall on "what broke" and "what someone said at the booth" because nothing got written down during the YAIS sprint. Backfilled the entries below from git + README; marked the gaps with `[FILL]` where only personal memory can answer.

---

## 2026-05-21 — Public-facing polish round `#milestone`

Single-day push that took MedCore from "won a thing at Yale" to "is a real repo on the internet." Notable commits in this batch:

- `5f305f5` — Full EHR domain on the backend: appointments, labs, vaccinations, referrals, encounters, inventory, staff, consent, audit. FHIR mappers. AI assist layer.
- `a4491ba` — Web wired to the live endpoints (previously mocked client-side).
- `693218d` — Dockerized, LICENSE, CONTRIBUTING, CI workflow.
- `0968a10` — README rebuilt to standard baseline: banner (light + dark SVG → PNG), shields.io badges, Mermaid user-flow diagram, embedded demo GIF, license section.
- `c2c9006`— Auto-CD via`gcloud reset`+ reboot-safe startup script. Live deploy at`136-117-181-143.nip.io`.
- `18245e5` — Gherkin BDD e2e suites (QA + demo) with video reporter.

This was the "make it credible as a real project" round — distinct from the YAIS sprint, which produced a working demo but not a public repo.

> `[FILL]` What prompted this round? Was there a specific conversation post-YAIS that made you decide to harden it instead of moving on? Investor interest? A pilot conversation? Just engineering discipline kicking in?

---

## 2026-04-18 — Won YAIS IV (Technology & AI Innovation Lab) `#milestone`

Yale Africa Innovation Symposium IV. We took the Technology & AI Innovation Lab award. Photos in `assets/yais-iv-team-presenting.jpeg`and`assets/yais-iv-tech-ai-lab.jpeg`.

> `[FILL]` What was the moment you found out you'd won? Where were you standing? Who told you? What did the room sound like?
>
> `[FILL]` Anything the judges said in their announcement or feedback that's worth keeping verbatim?
>
> `[FILL]` One specific demo-floor conversation from earlier in the day — the one you'd bring up at dinner. (Without this, the YAIS retrospective falls back to generic "the room loved it" narration.)

---

## 2026-04-18 — Demo sprint culminates `#milestone`

Same day, before the judging. Late commits land the things that mattered for the live demo:

- `e83092a` — Patient chart URL encoded in QR code (Health ID).
- `c39b2dd` — Full-screen mobile consult UI for video.
- `e8ed8a3` — Deterministic Jitsi room per patient (Daily.co fallback).
- `aee4b8f` — Softer SMS command parse-error UX.
- `77cd949` — Public QR origin + login return preserves query string.

The pattern is the same: each fix is a thing someone would have hit at the booth if it had been broken. The fixes shipped *that day*. The demo ran.

> `[FILL]` Specific edge case anyone discovered during the booth demo that hadn't surfaced in testing? (This is the highest-value journal entry you can write retroactively if you can remember any.)

---

## 2026-04-18 — Mobile-first refactor mid-sprint `#decision`

Three commits within the YAIS-day sprint pivoted the UI:

- `8484545` — Mobile-first shell with bottom nav + drawer.
- `690f20c`—`ResponsiveTable` component; converted 7 pages to card-stack on mobile.
- `41cb6a8` — Mobile-friendly modals, charts, and heatmap.

The implication: at some point during the day someone realized the demo would land on phones more often than laptops and the desktop-first layout would feel clunky. The seven-page card-stack conversion is substantial work to ship in a single sprint — this wasn't a small refinement, it was a directional bet.

> `[FILL]` Was this triggered by a specific moment? Watching someone struggle to view the dashboard on a phone? Or a deliberate up-front decision that the demo would be phone-first?

---

## 2026-04-18 — JWT session cookie auth shipped `#decision`

Commits `50b843d`(server) +`693a620`(web). The auth model: HTTP-only cookie after PIN-based login,`requireApiSession`middleware on protected routes, demo PINs configurable via`server/.env`. Session secret enforced ≥32 chars in production.

The non-obvious call: PINs for demo accounts (`DOC-001 / 4242`, etc.) — a tradeoff between "feels like real auth" and "judges shouldn't have to wait for a password reset email." PINs let the demo flow cleanly while still showing the session middleware exists.

> `[FILL]` Was real password / OAuth auth considered and rejected, or was PINs the obvious choice from the start?

---

## 2026-04-18 — Mock-everything discipline `#decision`

Not in a single commit — visible across `server/src/routes/*`and`server/src/lib/*`. Every external integration (OpenRouter, Whisper, Daily.co, Africa's Talking, OpenFDA) ships with a deterministic mock that activates when the API key is absent. Documented in the README "Environment variables" table.

This is the architectural decision the YAIS retrospective leans on: the discipline that the demo runs offline. Every fallback path was a deliberate write — none of them are accidents.

> `[FILL]` Was this a decision that landed early in the sprint or accumulated as integrations were added? Was there a moment where someone proposed "let's just require the keys for now" and got pushed back? (If so, the pushback story is worth keeping verbatim.)

---

## 2026-04-18 — Rebranded AfyaLink → MedCore `#pivot`

Commit `0d1251f`. Project started as "AfyaLink" — visible in commits `b467cb3` (initial UI) and earlier. Renamed mid-sprint to MedCore.

> `[FILL]` Why the rename? Domain availability? Trademark concern? Just preferred MedCore on reflection?

---

## 2026-04-18 — Codebase scaffolded `#milestone`

Commits `2f66904`+`b467cb3`. Vite 6 + React + Tailwind. First UI shell. The journal starts here as far as git is concerned; whatever happened before this (deck, pitch prep, team formation) didn't get committed.

> `[FILL]` When did the team form? How did it form? When was the YAIS application submitted, and on what timeline? (Pre-history that's worth preserving even if it's not in git.)

---

## How to use this file going forward

When something happens during active MedCore work — a user-facing decision, a pivot, a memorable conversation, a bug that taught something — add an entry here in the moment. One paragraph max. Use the tags. Date stamps in `YYYY-MM-DD`.

Don't worry about polish. The point is the raw material; the polished retrospective comes later. A one-sentence note from today beats a missing paragraph from six months ago.
## 2026-09-17 - Any/Unknown remediation baseline `#fix`

Aligned the root flat-config packages at ESLint 9, added separate root and server typecheck scripts/configuration, enabled `no-explicit-any`, and added typed frontend/server test helpers without changing runtime behavior. The no-`skipLibCheck` baseline is currently blocked by missing direct Node and React DOM declaration packages plus pre-existing calendar, chart, resizable-panel, Vite, and React Router declaration incompatibilities; these are dependency-baseline issues, not Any/Unknown remediation changes.

## 2026-10-28 - Audit gate and unused UI wrappers `#fix` `#decision`

The new high-severity audit steps failed on transitive advisories (fast-uri, zod, serialize-javascript, brace-expansion, body-parser), and they hid the frontend typecheck step, which had never run in CI. Refreshed both lockfiles in range and removed the calendar, chart, and resizable shadcn wrappers with their react-day-picker and react-resizable-panels dependencies, since nothing imported them and they targeted old major APIs. recharts stays because two pages import it directly. Re-add them with the shadcn CLI if a feature needs them. Vite config now imports defineConfig from vitest/config.

## 2026-12-20: Health passport steps 5 and 6

- Demo dates: the server shifts seeded demo dates forward on each boot (`refreshDemoDates`), and the frontend mock data uses `rel()` so sample visits stay recent. The flu dose was moved so it stays overdue.
- Translation: the booklet, doctor register and admin summary now read from the locale files (`booklet.*`, `doctor.*`, `admin.*`) with English defaults kept in the source, so the PRD string tests still match.
- The French, Arabic, Swahili and Hausa strings were machine-drafted by the assistant and need native-speaker review before any real clinic use. Hausa is the least certain.
- RTL: these surfaces use logical classes (`text-start`, `border-s`, `ps-*`) and arrows flip under `rtl:`. Checked in Arabic on a phone-width view.
- Still English: clinical data itself (diagnoses, reasons, drug names) and pages outside this redesign.
- Google Translate cross-check (same day): ran all 81 strings through the Cloud Translation API with context sentences around short labels. It did not beat the current text. Its Hausa had meaning errors ("Free" beds as "costs nothing", "No." as the answer "no", overdue as "on time", referrals as "prosecutor"). Kept the current text where Google changed the meaning and took its wording where it was more standard (21 strings across fr, ar, sw, ha). No native reviewer is available, so this is the shipped version.
