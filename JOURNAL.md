# JOURNAL: MedCore

> random notes on decisions, pivots, bugs, and whatever else is worth remembering later.
> newest stuff at the top.

## 2026-12-20: health passport redesign and translation pass #decision #frontend

pivoted the design toward actual patient-held health passports (Malawi's health passport and Kenya's MCH booklet) instead of textiles or maps. started with `--ink`, `--rule`, `--chart-band` tokens and a round `FacilityStamp` per visit, then turned the patient record into the booklet itself (adult green vs Road to Health yellow under-5 cover, visit entries showing only fields the data actually has, and a vaccination dose grid).

tried ruled lines on visit entries and pulled them for now since mixed font sizes made lines cut right through text. also fixed `vercel.json` to rewrite non-API paths to `index.html` so refreshing or opening shared links stops 404ing.

wired the booklet, doctor register, and admin summary to locale files with RTL logical classes (checked Arabic at phone width) and dynamic demo dates (`refreshDemoDates` / `rel()`) so sample visits don't rot. ran all 81 French/Arabic/Swahili/Hausa strings through Google Translate as a sanity check (kept ours where Google mangled meaning, e.g. Hausa "Free" beds as "costs nothing", took 21 cleaner phrasings), though real native-speaker review is still needed before clinic use.

## 2026-11-07: ripped out the Figma Make dead weight #decision #frontend

audit showed the old frontend was mostly a Figma Make scaffold with fake numbers: "AI Flags" always showed 3 from a hardcoded list, doctor/hospital names were hardcoded, AI chat replayed canned text regardless of patient, "ministry readiness" was 98 or 86, and 9 buttons (including Sign Out!) had no handlers :/

deleted `App.tsx`, `AIPanel`, `Header`, `PatientDirectory`, `ClinicalTimeline`, 43 unused shadcn files, and 48 dead dependencies (making `react-is` direct for recharts). moved colors to `theme.css` (`#F8F9FB` ground, darker forest green over `#1D9E75` since white text failed contrast at 3.4:1, `#42484e` muted text for 7:1), dropped the noisy teal/purple/amber legend, removed unbuilt action buttons instead of leaving dead UI, wired `/ai/chat` with HTML escaping and an explicit offline fallback label, and added `ui-guardrails.test.ts` to catch template tells.

## 2026-10-26: restored production API after /var ran out of disk #incident

VM reboot stopped containers and `/var/lib/medcore/up.sh` failed pulling the new `main` image because `/var` had only 4.9 MB free out of 5.7 GB (4.1 GB in Docker overlays, 1.5 GB in journald, 62 dangling images). pruned dangling images only to reclaim 3.081 GB and redeployed cleanly.

## 2026-10-26: switched fallback voice transcription to Gemini #decision

kept Groq as primary for `/api/transcribe`, replaced OpenAI fallback with Gemini (and mock transcript last), leaving OpenRouter for AI summaries and risk flags.

## 2026-09-22: pinned TypeScript 6/7 bridge on server #decision

lockfile had pulled plain TS 6.0.3 without the compatibility shim, so i pinned `npm:@typescript/typescript6@6.0.2` (`tsc6`) alongside `@typescript/native` 7.0.2. left `tsconfig.json` untouched since strict `--skipLibCheck false` still hits pre-existing Drizzle declaration errors.

## 2026-08-29: dropped unused remote DB path and fixed isolated ESLint #decision #incident

removed the unused remote database branch/env config since the live backend runs on persistent local SQLite. also fixed CI lint failures by adding `@eslint/js` to `server/package-lock.json` (root devDeps didn't cover server CI) and pinning root tooling back to TS 5.9.3 / ESLint 9.39.5 when TS 7 and ESLint 10 broke plugins.

## 2026-05-28: added optional Turso support and cleaned up post-pivot baseline #milestone

folded in optional Turso (`TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN`) while keeping GCP VM local SQLite as default, made `voice.ts` skip disk audio saves when `VERCEL` is set, and deleted the dead `api/[...all].ts` Express serverless file. also updated badges/homepage URLs, added the 180x180 `apple-touch-icon.png` (iOS Safari ignores SVG favicons), and wired Vercel Analytics + Speed Insights.

## 2026-05-28: put Vercel in front of the GCP VM and set LTS-only Node policy #decision

replaced the ugly `136-117-181-143.nip.io` public URL by hosting the Vite frontend on Vercel (`medcore-health.vercel.app`) and rewriting `/api/*` to the GCP VM (trading 50-150 ms per API call for a clean domain).

cleared 8 Dependabot PRs too and closed Node 20 -> 26 (26 isn't LTS until Oct 2026), bumping the Dockerfile to `node:24-alpine` and configuring Dependabot to ignore major Node jumps.

## 2026-05-21: post-YAIS public polish round #milestone

turned the hackathon demo into a real public repo in one push: full EHR backend domain + FHIR mappers, live API wiring replacing client mocks, Docker/CI/Gherkin suites, and auto-deploy on GCP (`136-117-181-143.nip.io`). (note: entries from May 21 back to Apr 18 were backfilled from git history.)

## 2026-04-18: won YAIS IV and shipped booth fixes same day #milestone

took the Technology & AI Innovation Lab award at Yale Africa Innovation Symposium IV :) earlier that day we scrambled in late fixes so nothing broke at the booth: QR codes encoding patient Health IDs, full-screen mobile video consults, deterministic Jitsi rooms, and softer SMS error handling.

## 2026-04-18: mid-sprint mobile refactor, PIN auth, and mock-everything rule #decision

pivoted mid-sprint to a mobile-first shell (`ResponsiveTable` card-stacks across 7 pages) once it was clear people would open the demo on phones. used HTTP-only JWT cookies backed by demo PINs (`DOC-001 / 4242`) so judges wouldn't get stuck on email resets, and built deterministic mocks for every external API (OpenRouter, Whisper, Daily.co, Africa's Talking, OpenFDA) so the demo always works offline.

## 2026-04-18: rebranded AfyaLink to MedCore #pivot

started the intial Vite + React + Tailwind shell as "AfyaLink" and renamed it to MedCore mid-sprint.
