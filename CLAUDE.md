# Aryan Bodhe: portfolio site

Aryan's primary home on the web, replacing LinkedIn. The audience is recruiters, freelance clients for AI agents, and his network.

Sources of truth:
- `docs/design.md`: the design system and the banned and required lists.
- `docs/handoff.md`: current state and next steps.
- `local/plan.md`: the approved plan (a copy of `~/.claude/plans/wild-noodling-planet.md`; `local/` is explained under Environment quirks).

## Start of every session
1. Read `docs/handoff.md`. It says where work stopped and what comes next.
2. Run `git status -sb` and `git log --oneline -5`. Confirm you are on the right branch and the tree is clean.
3. Pick the next unit of work from the handoff, create its branch, and work there.

## Workflow: one branch and one PR per unit of work
- **Never commit to `main`.** Branch from an up-to-date `main` and name the branch after the work, for example:
  - `phase1/round5-fixes`
  - `phase2/experience-section`
  - `chore/ci`
- **Keep each PR to one concern,** small enough to review in one sitting. Fill in `.github/pull_request_template.md`.
- **Before asking to push**, make sure all of these pass (GitHub runs the first three again on every PR and every push to `main`: `.github/workflows/checks.yml`, the "Checks" tick on a PR):
  - `npx astro check`: 0 errors, 0 warnings, 0 hints.
  - `npm run build`: completes.
  - `npx playwright test`: all pass. The mobile hover test is skipped by design.
  - For a UI change: screenshots to `.screens/rNN` (the next round number). Review them yourself, then run the blind critique (see the review gates in `docs/design.md`) until it finds nothing material.
- **Pushing and PRs:** push a branch only after Aryan says so. `gh` is installed in `~/.local/bin`: once Aryan says to push, open the PR with `gh pr create` too, filling in the template. If `gh auth status` says it isn't logged in, ask Aryan to run `! gh auth login`. Never merge: Aryan merges.
- **Before the session ends:** update `docs/handoff.md` (state, what was applied or declined and why, next steps) in the same branch.
- Commit messages: an imperative subject line, then the why. End with the attribution line the harness provides.

## Commands
- `make` lists the shortcuts in the `Makefile`. `make verify` runs check, build and Playwright; `make preview` and `make stop` start and stop the background preview server; `make shots` saves to the next free `.screens/rNN`.
- `npm run build`, then `npx astro preview`. Preview runs on port 4321. Stop it when you're done, using the PID of the process you started.
- `npm run art` regenerates `src/assets/art/*.svg` from `scripts/gen-art.mjs`.
- `npm run art:journal` redraws the journal's aurora (`src/assets/art/journal-aurora.json`) from elevation tiles and the HYG star catalogue, which it downloads into `local/night/` the first time.
- `VIEWPORTS=390,768,1440 node scripts/shoot.mjs http://127.0.0.1:4321 .screens/rNN` saves the review screenshots. `390s` and `375s` are phones at Safari heights (toolbars showing), where most iPhone visitors see the hero.
- `npx playwright test` uses the system Chrome (`channel: "chrome"`), so there's no browser download.

## Rules that are easy to break
- **Phase gates:** don't start phase 2 until Aryan signs off phase 1 (gate 3). The handoff lists the sign-off questions.
- **Facts:** use only Aryan's résumé (`local/resume/`: the phone-free export of 17 Dec 2026, and the full Jul 2026 one) and his public GitHub repos. Describe Expedia/COMET at résumé level only, with no internals. Leave out CGPA and school marks.
- **Privacy:**
  - Never put his phone number on the site.
  - The public `resume.pdf` must be a phone-free version that he exports.
  - Don't open other people's résumés on disk.
  - Don't send his name or email to outside services without asking him.
- **Design:**
  - Tokens only, no magic numbers.
  - Yellow (`--signal`) only means "waiting on a person".
  - No Uber brand assets, and nothing resembling walker0710.dev.
  - Follow the copy rules in `docs/design.md`.
- **Outward-facing steps** (pushing, GitHub settings, Cloudflare, buying the domain): confirm each one with Aryan first.

## Environment quirks
- Node is 22.24 (nvm's default, and `.nvmrc`). Astro 7.5 needs Node 22.23.4 or newer, and `engines` in `package.json` says so. A shell started before the upgrade may still have 22.23.3 on its PATH: run `nvm use` first.
- Mona Sans: `tnum` gives a dotted zero, so don't use tabular figures in labels. It has no U+2011 or U+2010 glyph, so put a word joiner (`WJ` in `src/lib/format.ts`) after a hyphen.
- Lightning CSS collapses a prefixed and unprefixed `backdrop-filter` pair into the `-webkit-` one only, which Chrome ignores.
- Lightning CSS also folds `animation-timeline` into an `animation` shorthand in the same rule, which browsers reject. Set the timeline in a separate rule (see `Proofs.astro`).
- The global reset caps `svg` at `max-width: 100%`. Hero art overrides it.
- Internal links end in a slash (`/projects/`, not `/projects`): Cloudflare serves the slash form and redirects the other, a round trip on every click. A Playwright test checks it.
- **`local/`** (gitignored) holds everything this project uses from elsewhere on Aryan's PC, so work from there instead of paths across his machine. Copy in anything new you need.
  - `plan.md`: the plan.
  - `resume/`: the full résumé has his phone number, so it never leaves this folder.
  - `photos/originals/`: his HEIC originals.
  - `photos/work/`: the cropped and retouched sources.
  - `photos/grade.py`: writes `src/assets/photos/` with the site's grade.
  - Never commit `local/`, and never quote it in public files.
