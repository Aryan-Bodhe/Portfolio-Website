# Aryan Bodhe: portfolio

The personal site of Aryan Bodhe, who builds AI agents and LLM systems and is a final-year Mathematics & Computing student at IIT Hyderabad. It's meant to be his main home on the web: for recruiters, for freelance clients who want agents built, and for everyone else.

**Status:** phase 1 (the hero and "Ask my portfolio") is in design review. The other sections, the case studies and deployment come next. See [`docs/handoff.md`](docs/handoff.md).

## What's here
- **Hero story carousel:** three slides, each a claim backed by proof. Each slide's backdrop is drawn in code from Aryan's own project data: an agent trace, the pipelines COMET watches, and a ball tree from his C++ k-NN project. Video loops will replace them later.
- **Ask my portfolio:** a scripted agent run over real facts from his work. It shows a plan, tool calls and their results, an answer, and an approval step for booking a call. It's labelled as scripted, and it shows no invented timings.
- **Accessibility and robustness:** reduced motion respected, readable without JavaScript, keyboard and screen-reader support, tested with axe.

## Stack
[Astro](https://astro.build) 7 with static output, TypeScript, and plain CSS with design tokens. Mona Sans is self-hosted. There's no UI kit. Tests use Playwright and axe.

## Getting started
Needs Node 22.23 or newer and Google Chrome (the tests and screenshots drive the system Chrome).

```sh
npm install
npm run dev        # http://localhost:4321
```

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
src/scripts/              client behaviour: carousel, agent run, pacing
src/styles/tokens.css     design tokens (colour, type scale, space, radius, motion)
scripts/gen-art.mjs       draws the backdrops from scripts/data/
docs/design.md            the design system and its rules
docs/handoff.md           current state and next steps
docs/hero-video-brief.md  plan for the hero video loops
```

## Editing content
- **Hero copy:** edit `heroSlides` in `src/config/site.ts`. To swap a backdrop for a video, give the slide a `video` (MP4, optional WebM, poster) in place of `art`. No code changes are needed.
- **Agent runs:** edit `src/data/traces.ts`. Every fact must come from the résumé or a public repo.
- **Design:** read `docs/design.md` first. Use tokens only, and check its banned list before adding anything new.

Projects, experience, case studies (`/work/<slug>`) and writing arrive in phase 2 as MDX content collections. This README will cover adding them then.

## Contributing workflow
One branch and one pull request per unit of work. Each PR passes `npm run check`, `npm run build` and `npm test`, and UI changes go through the screenshot review gates in `docs/design.md`. The PR template lists the checks, and `CLAUDE.md` has the full routine.

## Licence
Code © Aryan Bodhe, all rights reserved. Mona Sans and Monaspace are under the SIL Open Font License; see `src/assets/fonts/`.
