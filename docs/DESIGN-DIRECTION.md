# Design direction: the health passport

In much of East and Southern Africa, patients carry their own record. Malawi's health passport is a small booklet that goes to every clinic visit. Kenya's Mother and Child Health booklet, "Afya ya mama na mtoto", holds a mother's pregnancy record and her child's growth and vaccinations. MedCore is that booklet, made so it can't be lost, burned or soaked in the rainy season.

The design borrows from the paper people already trust, not from textile patterns or maps.

## Where it came from

- April 2026: the app started as AfyaLink on a Figma Make scaffold with a cream background and serif headings.
- November 2026: that layer was stripped back to neutral tokens because it read as a template. The PRD's teal, purple and amber colour legend went with it.
- The result is clean but has no identity. This direction gives it one without bringing back cream, serifs or colour legends.

## The three surfaces

**Patients get the booklet.** The record opens on a cover page: name, date of birth, home area, district and the health ID code. Each visit is a ruled entry with the four things the paper passport asks for: diagnosis, care plan, treatment and follow-up date. Each entry carries the round ink stamp of the facility that wrote it. Vaccinations use the booklet's tick grid. Blood pressure and blood sugar trends use the banded style of the Road to Health growth chart. Plain-language notes sit beside clinical terms, because a 2025 Malawi study found patients understood little of what was written in their passports.

**Doctors get the clinic register.** The queue and timeline read like a ruled outpatient register, with numbered rows and a stamp on finished visits. Priority cues follow Medic's task-list research with community health workers in Kenya and Zanzibar.

**Facility admins get the Ministry report form.** The dashboard takes the shape of the monthly summary clinics already file. A quiet day shows a form with nothing entered yet, not a row of zeros.

## Visual system

- Forest green `#214838` stays the brand colour.
- Stamp ink `#283593` marks who wrote an entry and where.
- Road to Health yellow `#f2c230` is used only as a chart band fill, never for text.
- Pages stay cool white with faint ruled lines (`#d6dde8`).
- IBM Plex Sans stays the only typeface.
- Section headers become bilingual, as the MCH booklet is, using the five existing locales. Drug names, doses and conditions stay in English, as the PRD requires.
- Motion and illustration (the stamp press, the booklet opening) are made as real animation assets, not CSS drawings.

## What to avoid

- Kente, adinkra and mudcloth patterns, map silhouettes, sunsets and terracotta palettes.
- Textile and quilt metaphors, which other projects in this portfolio already use.
- Eyebrow labels, accent rails, pulsing dots, gradients and middle-dot separators. `ui-guardrails.test.ts` enforces these.

## Build order

1. Serve the app for every route so refreshes and shared links work.
2. Add ink, rule and chart-band tokens, the facility stamp and the ruled surface.
3. Rebuild the patient record as the booklet.
4. Rebuild the doctor queue as the register and the admin dashboard as the report form.
5. Refresh the demo data dates.
6. Run the accessibility (WCAG 2.2 AA) and localization checks last.

## Sources

- [Revisiting the use and effectiveness of patient-held records in rural Malawi (2025)](https://pmc.ncbi.nlm.nih.gov/articles/PMC12135469/)
- [Developing woman hand-held case notes in Malawi](https://pubmed.ncbi.nlm.nih.gov/38750447)
- [Enhancing maternal and child health using a combined booklet in Kenya](https://pmc.ncbi.nlm.nih.gov/articles/PMC5067135/)
- [Mother and Child Health Booklet, Kenya](https://www.medbox.org/document/mother-child-health-booklet-kenya-afya-ya-mama-na-mtoto)
- [Medic: designing task lists for community health worker priorities](https://medic.org/stories/colors-cues-and-co-creation-designing-task-lists-ui-for-real-world-chw-priorities/)
