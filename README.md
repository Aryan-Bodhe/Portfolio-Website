# Aryan Bodhe: portfolio

The personal site of Aryan Bodhe, who builds AI agents and LLM systems and is a final-year Mathematics & Computing student at IIT Hyderabad. It's meant to be his main home on the web: for recruiters, for freelance clients who want agents built, and for everyone else.

**Status:** phase 1 (the hero and "Ask my portfolio") is accepted, and phase 2 is under way: the sliding-text scene, Experience, the projects with their case studies, About (with Education inside it), “Let’s talk” and the footer are built, and Aryan's rounds of changes are being applied; assets, polish and deployment come next. See [`docs/handoff.md`](docs/handoff.md).

## What's here
- **Header:** "Aryan Bodhe, AI engineer" on every page (the home page's h1), with Home, All projects, Journal and Résumé. Past the top, it comes back whenever you scroll up.
- **Hero story carousel:** three slides: what he builds, the proof (COMET), and how he works. Each slide's backdrop is drawn in code from Aryan's own project data: an agent trace, the pipelines COMET watches, and flight routes from his flight-pricing project. Video loops will replace them later.
- **Ask my portfolio:** a scripted agent run over real facts from his work. It shows a plan, tool calls and their results, an answer, and an approval step for booking a call. It's labelled as scripted, and it shows no invented timings.
- **Experience:** a timeline of roles from Markdown files, newest first: COMET at Expedia, then Rainbow Money with each tool linked to its repo.
- **Projects:** a carousel of five projects, each opening a case study at `/projects/<slug>`, written from the résumé and the project's public README; some end with real screens from the project. A case study keeps the project's name pinned in its side column as you read.
- **All projects** (`/projects`): every project with a write-up in one format, Lucy first and marked as featured; each art draws itself in whenever it comes into view, and again under the pointer.
- **Journal** (`/journal`): Aryan's writing about life, in dated entries. Until the first entry is published it is a coming-soon page, kept out of search results.
- **About and “Let’s talk”:** on the home page, his portrait, two paragraphs, his degree and IIT rank, and a way on to `/about`. Then how a freelance agent build goes in five steps, with ways to get in touch.
- **About** (`/about`): a second photo, the whole bio (with brackets left for Aryan to fill), languages and links, and Education: the degree, then the entrance exams, each explained for readers outside India.
- **Accessibility and robustness:** reduced motion respected, readable without JavaScript, keyboard and screen-reader support, tested with axe.

## Stack
[Astro](https://astro.build) 7 with static output, TypeScript, and plain CSS with design tokens. Mona Sans is self-hosted. There's no UI kit. Tests use Playwright and axe.

## Getting started
Needs Node 22.23.4 or newer (`nvm use` reads `.nvmrc`) and Google Chrome (the tests and screenshots drive the system Chrome).

```sh
npm install
npm run dev        # http://localhost:4321
```

The `Makefile` wraps the everyday commands: run `make` to list them. `make preview` builds and serves the site in the background until `make stop`, `make verify` runs everything a branch must pass before it's pushed, and `make shots` saves review screenshots to the next free `.screens/rNN`.

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Static build into `dist/` |
| `npm run preview` | Serve the build on port 4321 |
| `npm run check` | Type-check `.astro` and `.ts` files |
| `npm test` | Playwright: carousel, agent run, dock, no-JS, reduced motion, accessibility |
| `npm run art` | Regenerate the hero backdrops (`src/assets/art/*.svg`) from `scripts/data/` |
| `npm run shots` | Screenshots for design review: `VIEWPORTS=390,768,1440 node scripts/shoot.mjs <url> .screens/rNN` |

## Where things live
```
src/config/site.ts        name, links, hero slides (headline, sub, button, art or video)
src/data/traces.ts        the scripted agent runs: questions, steps, answers, actions
src/components/hero/      carousel and the code-drawn backdrops
src/components/trace/     "Ask my portfolio" console and tool graph
src/components/scenes/    the page's other sections (Experience so far)
src/content/experience/   one Markdown file per role (schema in src/content.config.ts)
src/content/projects/     one Markdown file per project; the file name is its /projects/ URL
src/content/journal/      one Markdown file per journal entry; the file name is its /journal/ URL
src/assets/shots/         real screens from the projects, used by their case studies
src/data/education.ts     degree and entrance exams (also the Person JSON-LD awards)
src/pages/projects/       the Projects page and the case-study page
src/pages/journal/        the journal's list and entry pages
src/lib/format.ts         shared text helpers: date ranges, no-break space, word joiner
src/scripts/              client behaviour: carousel, agent run, pacing
src/styles/tokens.css     design tokens (colour, type scale, space, radius, motion)
scripts/gen-art.mjs       draws the backdrops from scripts/data/
scripts/og.mjs            renders the share cards: public/og.png from the hero, public/og/<project>.png from each case study
scripts/icons.mjs         draws favicon.ico and the touch and app icons from public/favicon.svg
src/lib/schema.ts         structured data (JSON-LD) shared by the pages
docs/design.md            the design system and its rules
docs/handoff.md           current state and next steps
docs/hero-video-brief.md  the hero key-art we tried, and why it is parked
```

## Editing content
- **Hero copy:** edit `heroSlides` in `src/config/site.ts`. To swap a backdrop for a video, give the slide a `video` (MP4, optional WebM, poster) in place of `art`. No code changes are needed.
- **Agent runs:** edit `src/data/traces.ts`. Every fact must come from the résumé or a public repo.
- **Résumé:** replace `public/resume.pdf` with a new export, never one with the phone number. Canva names the PDF after the design, and a browser shows that name in its tab, so after each export set the PDF's title to "Résumé | Aryan Bodhe" (with pypdf), then check that the page and its links didn't change.
- **A role:** add a Markdown file to `src/content/experience/`. Frontmatter: `org`, `role`, `start` and `end` (first of the month, as `2026-05-01`; leave `end` out for a current role) and `summary`, the one sentence set large. The body is the list of what you did; link a repo where you name it. Roles sort themselves newest first.
- **A project:** add a Markdown file to `src/content/projects/`; its name becomes `/projects/<name>`. Frontmatter: `title`, `summary` (one line), `start`, `end` (leave it out while the work is ongoing: it reads "–now"), `pinned` (optional: first everywhere, above the timeline, as Lucy is), `team` (leave out for solo work), `stack`, `repo` (leave out while the code isn't public), `design` (optional: a design that wasn't built, whose stack reads "Planned stack"), `soon` (optional: listed as coming soon, kept off the home page), `art` (one of the code-drawn arts in `src/config/site.ts`), and optional `shots` (real screens: `src`, `alt`, `caption`, with the image in `src/assets/shots/`). The body is the case study, in Markdown: `##` headings, lists, tables and code blocks are styled. There is no order to set: projects follow their dates, newest first (by when they ended), after any pinned one.
- **Education and ranks:** edit `src/data/education.ts`. A project's prize is told in its `summary`, and listed in `awards` there for search engines.
- **Bio:** the two paragraphs the home page shows are `src/data/about-intro.md`; the rest of the story, on `/about` after them, is `src/data/about.md` (both Markdown). Replace the `[brackets]` before launch.
- **Photos:** `src/assets/photos/` (`portrait.jpg` on the home page, `mountains.jpg` on `/about`), 4:5 crops at least 1000px wide. Strip a phone photo's metadata before adding it: it records where it was taken.
- **Booking:** set `calUrl` in `src/config/site.ts`; every "book a call" button switches from email to Cal.com.
- **Design:** read `docs/design.md` first. Use tokens only, and check its banned list before adding anything new.
- **A journal entry:** copy `src/content/journal/how-to-write-an-entry.md` (a draft that explains the format), rename it and write. `draft: true` keeps it off the live site; `make dev` or `make drafts` shows drafts. The first published entry replaces the coming-soon page by itself.
- **A page before its content:** make the page and render `src/components/Notice.astro` with its own heading and line (the 404 and the empty journal use it), plus `noindex` on `Base` while it's empty.

## Contributing workflow
One branch and one pull request per unit of work. Each PR passes `npm run check`, `npm run build` and `npm test`, and UI changes go through the screenshot review gates in `docs/design.md`. The PR template lists the checks, and `CLAUDE.md` has the full routine.

## Licence
Code © Aryan Bodhe, all rights reserved. Mona Sans and Monaspace are under the SIL Open Font License; see `src/assets/fonts/`.
