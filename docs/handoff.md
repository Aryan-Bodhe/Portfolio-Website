# Handoff (15 Dec 2026)

Where phase 1 stands, what the design reviews changed, and what is next. The plan is in `~/.claude/plans/wild-noodling-planet.md`, the design system in `docs/design.md`, and the hero video idea in `docs/hero-video-brief.md`.

**Repo:** `github.com/Aryan-Bodhe/Portfolio-Website`. `main` holds phase 1 as of the first commit (`98d093f`), including the half-applied round-5 fixes. From here on every change goes through a branch and a PR (see `CLAUDE.md`). `gh` isn't installed, so Aryan opens PRs on GitHub after a branch is pushed.

## Phase 1: current state
Phase 1 covers the scaffold, the hero carousel and the "Ask my portfolio" scripted agent run.

**Stack**
- Astro 7.4.1, static output, TypeScript, Mona Sans.

**Hero**
- 3 slides, in the order claim → proof → pedigree:
  1. agents
  2. COMET
  3. IIT Hyderabad
- Each slide has a code-drawn backdrop made from your own project data, with a caption.
- On desktop, the progress bars and pause button sit on the dock's line. Below 1024px they move to the top (the stories pattern).
- The floating dock is opaque and hides while you scroll down.

**Ask my portfolio**
- 3 questions, and a "Scripted run" console showing the plan, tool calls and results, then the answer.
- The hire question ends in a `book_call` approval card: Approve and email (or book, once there's a Cal.com link), plus Copy email.
- On wide screens a tool graph sits under the questions. From 768 to 1279px it moves inside the console, and phones don't show it.

**Last verified state (round 15)**
- `npx astro check` gave 0 errors, 0 warnings and 0 hints.
- `npm run build` completed.
- Playwright gave 17 passed and 1 skipped (the hover test, which doesn't apply on mobile).
- Screenshots are in `.screens/r15`.

**Since round 15 (unfinished, see "Round-5 critique" below)**
- Phone art frames for all three slides, and dropping the art on cramped slides, are written.
- The tree type-checks and builds, but these changes have **not been tested or screenshotted**.

**Run it:** `npm run build && npx astro preview`, then `node scripts/shoot.mjs http://127.0.0.1:4321 .screens/rNN` with `VIEWPORTS=390,768,1440`. Regenerate the art with `npm run art`.

## Round-4 blind critique
The verdict was "mostly designer-made", with the Ask console pulling it toward an AI-UI template.

**Applied**
- **The dock was see-through over a white button.** It's now fully opaque (`#1E1E1E`). A real-viewport capture confirmed the 3% transparency was ghosting the button through it.
- **The dock collided with the slide controls at 1024px.** From 1024 to 1199px the progress bars shorten to 40px.
  - I didn't switch to the top-bar layout the critic suggested. At landscape 1024 the top-left caption would sit on slide 1's trace.
- **The console's timing lanes were "decoration posing as data".** I removed them, along with their guide lines and the grow animation. With no axis they meant nothing, and real durations would be invented.
- **`book_call` comes after the Answer.** I kept that order, because real agents answer first and then ask permission. It's now an inset approval card (`--surface-2`, 16px corners), so it no longer reads like another log row.
- **The graph looked orphaned at the foot of the left column.** It now sits directly under the questions.
- **Phone hero art showed fragments.**
  - Slide 1 has its own portrait composition (`spans-portrait.svg`): the whole trace on the text column, fitted to the space between the caption and the copy.
  - On art slides, the copy carries a fade to black above it.
  - The caption hides on phones 760px tall or less.
- **The desktop caption sat over pipeline texture.** The field is trimmed to 7 rows and its bottom rows fade out.
- **Nits:**
  - There's now one Replay control: the question row's label clears after a run.
  - Tool arguments only wrap before the bracket, never inside it.
  - When paused (or under reduced motion), slides already seen turn grey, so the current one stands out.

**Declined, and why**
- **Monospace for tool calls.** Round 1 found Monaspace read as a system fallback next to Mona Sans. `docs/design.md` makes the UI sans-only, with mono for code blocks only. This is your call at sign-off.
- **An arrow on "Run".** An arrow tacked onto a link is on our banned list of template tells.
- **Making the answer use the full card width.** The narrow look comes from `text-wrap: balance`, which is what keeps the last line from being a single word.
- **Bigger graph labels.** Their contrast already passes AA (5.1:1).

## Round-5 blind critique
It ran on `.screens/r15`, so it isn't pending: it came back while I was working. Its verdict was "mostly reads as designer-made", with three material items. I was partway through fixing them when we stopped.

**A. Short phones (375×667): slivers of art on every slide; "at IIT Hyderabad." runs past the right margin**
- *In progress (built, untested):*
  - phone frames for the ball tree and the pipelines (`*-portrait.svg`, from `npm run art`);
  - all three slides now fit their art to the band above the copy;
  - `hero.ts` marks a slide `is-cramped` when that band is under 110px, and the art and caption are then dropped.
- *To do:* cap the hero headline at `11.2vw` on portrait screens, so "at IIT Hyderabad." fits.

**B. 1024px: the caption's left edge doesn't line up with the bars, and the art starts about 30px from "106"**
- *To do:*
  - give the caption box the controls' exact width;
  - on landscape screens, cap the headline at `min(var(--step-4), 11svh, 7vw)`.

**C. The tool graph is the most template-looking element, and its active node (solid white) looks like a button**
- *To do:* restyle the running node as a white outline with a faint fill, not a solid white pill.
- *Your decision:* keep, restyle or remove the graph. It's in the approved plan. Round 5 suggested replacing it with a span waterfall, which contradicts round 4 calling the lanes decoration.

**Nits**
- *To do:*
  - fade the art out under the header (ball-tree arcs run behind "Résumé");
  - set `text-wrap: balance` on the answer text, which ends on "the start." at 768.
- *Done in code:* slide 1's tablet crop now starts at the trace's first node (`--fx` 0.6).
- *Declined:*
  - "Done" or "Replay" on the finished row (round 4 wanted one Replay);
  - monospace;
  - the field's right-edge bleed at 1366, which is intentional.
- *Your decision:* yellow currently marks both "waiting on a person" and the failing pipeline. My reasoning is that a failure is waiting on the on-call person.

**Next session** (branch `phase1/round5-fixes` from `main`):
1. Finish A–C.
2. Run the tests and `npx astro check`.
3. Shoot `.screens/r16` (including 375×667, 360×740, 430×932, 1024×768 and 1366×768).
4. Run a fresh blind critique on r16. Rerunning on r15 would review the old state.
5. Iterate until it finds nothing material.
6. Update this file, commit, and ask Aryan to push. He opens the PR and merges it.
7. Then gate 3: present phase 1 for sign-off.

## Gate 3: notes for your sign-off
- **Copy I wrote that you can revert:**
  - all three headlines and subs;
  - the slide order (claim → proof → pedigree);
  - the button labels ("See my work", "Read about COMET", "See education and ranks");
  - "as an intern" in slide 1's sub;
  - "Ask my portfolio" and its lead line;
  - the three questions and every answer in `src/data/traces.ts` (facts only, from your résumé).
- **Honesty labels:**
  - the console is labelled "Scripted run" at every width and shows no timings;
  - each hero backdrop is interim code-drawn art, with a caption saying what it is, until your videos replace it.
- **Monospace for tool names:** contested between critics (see above). It's currently sans.
- **Node update:** you're on Node 22.23.3, and Astro 7.4.2 and later need 22.23.4 or newer.
  - Run `nvm install 22`, then upgrade to Astro 7.5.x.
  - That also clears the 4 moderate `npm audit` warnings.
- **Links that 404 until phase 2:** the header's and footer's Résumé (needs your phone-free PDF), `/work/lucy` and `/work/ball-tree`, and the dock's Experience, Projects, About and Hire me anchors (those sections don't exist yet).
- **Footer:** it's a placeholder. The redesign is phase 2.
- **Show your friend:** a designer's read on the hero and the console is still worth having.

## Phases 2–5
- **Phase 2 (content):**
  - Build these sections:
    - "From proofs to production" (sliding text and media cards);
    - Experience `#experience` (Expedia/COMET, plus Rainbow Money with its three tools linking to their repos);
    - Education and ranks `#education`;
    - a projects carousel;
    - Hire `#hire` (a stepped "how I'd build your agent");
    - About `#about` (with a bio draft for your edit).
  - Write `/work/<slug>` MDX case studies for the 5 projects. The flight-routes art can go in the flight project.
  - Set up content collections.
  - Redesign the footer.
- **Phase 3 (polish):** OG images, RSS, JSON-LD, a designed 404, the favicon monogram, `scripts/encode-hero.sh`, responsive down to 360px, reduced motion, and media weight.
- **Phase 4 (verify):** Lighthouse on mobile (Performance ≥ 90; Accessibility, Best Practices and SEO ≥ 95), external link checks, and screenshot review gates on the finished site.
- **Phase 5 (deploy, confirming each step with you):** a GitHub repo, Cloudflare, buying and attaching the domain, analytics, Search Console, then pointing GitHub, its README and LinkedIn at the domain.
- **Deferred:** I write the hero video prompts and you generate the videos (`docs/hero-video-brief.md`).

## What I need from you
- Sign-off decisions on the gate-3 items above: the graph, yellow, copy and monospace.
- A portrait, and 3–6 candid photos if you have them.
- Project screenshots, videos or GIFs.
- A phone-free résumé PDF (the public `resume.pdf`).
- A Cal.com link (a free account with a 20-minute event).
- Your domain choice (`aryanbodhe.com` is recommended, via Cloudflare Registrar).
- The availability line.
- A voice pass on all copy.
