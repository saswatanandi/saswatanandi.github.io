# Agent Guide (`saswatanandi.github.io`)

Repo-specific editorial standards, boundaries, and workflows for AI assistants. For file formats and build mechanics, see `README.md` and `HOW-TO-UPDATE.md`.

## Website vs. CV Philosophy

The website and `/cv.pdf` serve different audiences and intentionally differ:

- **Website (`site.config.yaml`):** permanent public presence across career moves — uses personal email (`withsaswata@gmail.com`), concise public role (`Postdoctoral Researcher · Hydrology`), short location (`California, USA`), no citation metrics, no Altmetric/Dimensions badges, and downloads-only stats for IMDLIB (`stars: null`).
- **CV PDF (`src/data/cv.yaml`):** formal academic record — overrides the header email with the institutional address (`snandi4@ucmerced.edu`), uses formal institutional titles/units (`Postdoctoral Research Scholar`, SNRI), and carries curated summary counts.

## Writing & Academic Voice

Write graceful, restrained, authoritative academic prose — clear and direct, never casual, chatty, or hype-driven.

- **Style conventions:** British spelling (`modelling`, `analysing`, `parameterisations`), Oxford commas, *italic* journal names in News, unpossessive UI link labels (`Read post →`, `Read note →`, `All reading →`), and timeless meta descriptions (never hardcode tool names that age poorly).
- **Calibrated examples across files:**
  - *Research themes (`src/content/research/*.md`)*
    - Avoid: `"a large share of California's water"`, `"erode easily"`, `"in ways that last for years"`, `"I built"`, `"extremes to come"`
    - Prefer: `"a primary source of the state's surface water"`, `"hydrophobic soils accelerate surface erosion"`, `"persistent post-fire changes"`, `"I developed"`, `"emerging hazards"`
  - *Home bio (`site.config.yaml`)*
    - Avoid: `"developed IMDLIB, an open-source Python library that is now a widely used tool"`
    - Prefer: `"developed IMDLIB, open-source scientific software widely adopted across the hydroclimate community"`
  - *Paper `"In brief"` (`summary` in `src/data/publications.bib`)*
    - Avoid: repeating technical model jargon (`"1-day and 5-day precipitation models"`, `"lowers cross-validated prediction error by ~9%"`) — that belongs in the Abstract below it.
    - Prefer: two plain-English sentences stating the core finding and why it matters.
  - *Page meta descriptions (`src/pages/**`)*
    - Avoid: `"packages and dashboards including IMDLIB, prismdata, FLARE, and ARWIN"`
    - Prefer: `"Open-source software, scientific computing tools, and decision-support dashboards for hydrology and water resources by Saswata Nandi."`

## Zero-Liability Hygiene

- Keep code, docs, and content strictly **present-state**: never leave dead code, unused config, or historical notes (`"formerly…"`, `"updated in…"`, `"removed…"`) behind.
- Keep code comments minimal: preserve shebangs, `// @ts-check` / JSDoc type directives, and rare non-obvious `"why"` invariants; omit section banners and obvious summaries.

## Publishing & Data Guardrails

- **Adding a published paper:** update (1) `src/data/publications.bib` (automatically propagates to `/publications/`, the paper's page, its research theme page, Home "Selected papers", and `/cv.pdf`), (2) `src/data/news.yaml`, (3) the summary count in `src/data/cv.yaml`, and optionally add a tightly cropped figure in `public/images/papers/`.
- **Copyright:** never commit copyrighted publisher version-of-record PDFs to `public/papers/`; link via DOI and point supplemental repositories to `data = {...}`.
- **Known BibTeX invariants:** standardize M. Janga Reddy as `Reddy, Manne Janga` (renders as `Reddy, M. J.`); do not "deduplicate" `jha2025climate` (there are genuinely two distinct co-editors named Prakash Kumar Jha).

## Workflow & Verification

- Work on a branch (`experiment` or feature branch), **one focused problem at a time**. Propose changes before large or editorial edits; never commit, merge, or push without explicit approval.
- Verify changes with:
  - `npm run check` (Astro + TypeScript diagnostics — keep at 0 errors, 0 warnings)
  - `npm run cv:data` (validates `cv.yaml`, `site.config.yaml`, and `publications.bib`; on Node 22.14–22.17 pass `--experimental-strip-types`)
  - `npm run build` (full static build + Pagefind search index)
- For local preview inside an agent environment, run `npx astro dev --ignore-lock` to bypass Astro 7's auto-background wrapper.
