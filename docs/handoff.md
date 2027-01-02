# Handoff (17 Dec 2026)

Where the site stands (phase 1 accepted; phase 2 built, with eight rounds of changes on top), what the design reviews changed, and what is next. The plan is in `local/plan.md` (gitignored, on Aryan's machine; see `CLAUDE.md`), the design system in `docs/design.md`, and the parked hero key-art in `docs/hero-video-brief.md`.

**Repo:** `github.com/Aryan-Bodhe/Portfolio-Website`. Every change goes through a branch and a PR (see `CLAUDE.md`). `gh` is installed in `~/.local/bin`: once Aryan has logged it in (`! gh auth login`) and says to push, Claude opens the PR with it.
- PR #1 (`chore/session-setup`) is merged as `50144e4`.
- Branch `phase1/round5-fixes` finishes the round-5 critique items (below).

## Where things stand (17 Dec 2026)
This is the latest section: where "Next steps" further down disagrees, this one wins. Each branch below waits as its own PR, and the sections it adds to this file land when it merges.

**Branches** (each passes check, build and Playwright; pushed on 17 Dec, one PR each, for Aryan to merge)
- `phase2/mobile-pass`: the phone Menu button and sheet (its "round 11" section arrives with it).
- `phase2/resume`: the phone-free `public/resume.pdf`, now Aryan's re-export of 17 Dec (Lucy Jul 2026–ongoing). It is titled "Résumé | Aryan Bodhe" for the browser tab, in both the Info dictionary and the XMP, with Canva's design IDs dropped from both. It renders pixel for pixel as his export.
- `phase2/hero-video-prompts`: the hero key-art, tried and parked. `docs/hero-video-brief.md` records what was tried and why it stopped. The hero keeps its code-drawn art; a real photo in About and louder hero type take over the job the key-art was meant to do.
- `phase2/cal-link`: "Book a 30-minute call" opens your Cal.com event, and the Ask console's approval reads "Approve and book". Both come from `calUrl` in `src/config/site.ts`; set it to `null` and they fall back to email.
- `phase3/seo`: search and sharing (below).
- `phase2/copy-answers`: Aryan's answers to the LinkedIn questions.
  - **Rainbow Money:** his real title, "Founder’s Office Intern". The résumé's "Financial Data Analyst Intern" and LinkedIn's "Artificial Intelligence Intern" were descriptions; a title the company never gave would not survive a reference call. The résumé and LinkedIn are to change to match.
  - **COMET:** described in his own public wording, "monitor, diagnose and safely remediate", wherever it is a sentence. The hero headline takes the short form, "COMET diagnoses and fixes 106 Airflow pipelines.", since the full one adds a line on laptops and two on phones. "Triage time" stays: it is the measured metric.
  - **About:** his line on ownership ("Give me a problem and let me own it, and I’ll stay with it until it’s solved."), and one sentence on the E-Cell and TEDxIITHyderabad, kept because forward-deployed work is so much about talking to people outside the team.
- `phase2/about-page`, on top of `phase2/copy-answers` (merge that first): About kept light on the home page (his portrait, two paragraphs, degree and IIT rank, "Read more about me") and a new `/about` with a second photo, the whole story and the education ledger (`docs/design.md`). Photos are his picks: the Atal Tunnel portrait on the home page ("better for my face") and the mountain ledge on `/about` ("the cool one"). They are crops of his own photos, retouched only to take a brand's print off his t-shirt, and saved without camera metadata. Both share one grade (`docs/design.md`): whites down to a soft grey, so the headline stays the brightest thing on the page.
  - Three blind reviews (rounds 63–65). Applied:
    - the deeper grade;
    - a chest-up crop on phones and tablets;
    - a tablet layout for `/about` (the photo and the facts in a row above the words);
    - the degree and the rank side by side down to 1024px;
    - results in white in the ledger, and no closing rule under it.
  - Declined:
    - the portrait nearing the dock at 1280×720: the dock floats over whatever scrolls under it, and that frame is one scroll position;
    - `/about` repeating the home page's two paragraphs: the page has to stand alone for people who land on it from a link or a search, so the introduction leads it. If you'd rather, the second paragraph can go on `/about`;
    - an edge fade on the photos (the media keep their rounded frames), and a few nits (a tighter crop, the flags' saturation, LinkedIn-style language labels): your photo and your words, so yours to call.
- `chore/local-sources`: your request to keep outside files in the project. Everything I use from elsewhere on your PC is copied into `local/`, which is gitignored: the plan, both résumés, the HEIC originals, the photo sources and the grading script. `CLAUDE.md` points there.
- `chore/astro-upgrade`: Node 22.24 (nvm's default now, and `.nvmrc`), Astro 7.5.2, and GSAP, satori and the two fontsource packages removed. The built CSS is byte-identical. What `npm audit` still reports is css-what inside Astro's svgo, which only reads our own SVGs at build time.
- **Merge order:** any order works except `phase2/copy-answers` before `phase2/about-page`. Several branches edit this file and `docs/design.md`, so a later PR may show a conflict once an earlier one is merged: Claude rebases it.
- **Licence:** stays "all rights reserved" (Aryan's decision, on Claude's advice). The site is not a reusable library, and an open licence would let anyone clone the design; the code is still public to read.

**Search and sharing (`phase3/seo`)**
- **Structured data** is one connected JSON-LD graph (`src/lib/schema.ts`):
  - the Person and the WebSite on every page;
  - the home page as his profile (`ProfilePage`);
  - each case study as a `TechArticle` about its repository, and each journal entry as a `BlogPosting`;
  - All projects as a list of the case studies;
  - breadcrumbs on All projects, case studies and entries.
- **Indexing:** the 404 and the empty journal carry `noindex` and no canonical, and the sitemap leaves the journal out until an entry is published (`astro.config.mjs`). Every other page names itself as canonical and allows large image previews.
- **Share cards:** each case study has its own, `public/og/<project>.png`, in the default card's layout: the project's name and the first sentence of its line, with its art at the top right. `make og` re-renders all of them from a running preview.
- **Icons:** `favicon.ico`, the iPhone touch icon, 192px and 512px app icons and `site.webmanifest`, all drawn from `favicon.svg` (`make icons`).
- **Tests:** `tests/seo.spec.ts`, on desktop only, since the head is the same on phones. It checks:
  - every sitemap page is indexable and names itself as canonical;
  - the 404 is `noindex`;
  - the Person is the same node across the graph;
  - each case study's article type, card and breadcrumbs;
  - the icons and the manifest are served.
- **Verified:** `astro check` 0/0/0, the build, and Playwright (104 passed, 20 skipped).
- **Once the domain is bought:**
  - set `site.url` in `src/config/site.ts` and `site` in `astro.config.mjs`;
  - add the site and its sitemap to Search Console;
  - check the cards in LinkedIn's Post Inspector.

**Your answers today**
- **Calls:** 30 minutes, through Cal.com. Done, on `phase2/cal-link`.
- **Journal:** stays on the coming-soon page until you write the first entry.
- **Lucy's dates:** Jul 2026 to now is final. The site says so, and so does your re-exported résumé (on `phase2/resume`).
- **Photos:** chosen and done, on `phase2/about-page`.
- **Still with you:** the two `[brackets]` in the bio, and the domain.

**Next steps**
1. **You:** review and merge the PRs.
2. **Me:**
   - try hero type B (poster size, wide, with a black halo; two arts redrawn so the type doesn't cover their focal points) on its own branch, for Aryan to judge on screen and drop if he doesn't like it;
   - once `phase2/mobile-pass` is merged, add About to the header (five links fit the phone's Menu sheet, not the 2×2 block);
   - once `phase3/seo` and `phase2/about-page` are both merged, make `/about` the `ProfilePage` and give it a share card;
   - a site-structure proposal: COMET is told four times, the proofs scene overlaps Projects, the phone page is about 15 screens, and hero slide 3;
   - page transitions, small leftovers, and the art pass (Lucy, NovaPlay, the solver). (GSAP is removed on `chore/astro-upgrade`.)
3. **You:**
   - Rainbow Money as "Founder’s Office Intern" on the résumé in Canva and on LinkedIn. Your 17 Dec export still says "Financial Data Analyst Intern". Or tell me to put the site back to that.
   - The two `[brackets]` in the bio.
   - The domain.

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
- On desktop, the progress bars and pause button sit on the dock's line, with the caption above them sharing their left edge. Below 1024px they move to the top (the stories pattern).
- On phones each slide shows its own phone-format art at the text column's full width, above the copy. On short screens (an iPhone in Safari leaves about 660px) the art is cropped around its focal point instead of shrinking.
- The floating dock is opaque and hides while you scroll down.

**Ask my portfolio**
- 3 questions, and a "Scripted run" console showing the plan, tool calls and results, then the answer.
- The hire question ends in a `book_call` approval card: Approve and email (or book, once there's a Cal.com link), plus Copy email.
- On wide screens a tool graph sits under the questions. From 768 to 1279px it moves inside the console, and phones don't show it. The running node is a white outline on a faint fill, so it no longer reads as a button.

**Last verified state (round 21, branch `phase1/round5-fixes`)**
- `npx astro check` gave 0 errors, 0 warnings and 0 hints.
- `npm run build` completed.
- Playwright gave 17 passed and 1 skipped (the hover test, which doesn't apply on mobile).
- Screenshots are in `.screens/r21` (gitignored, so local only):
  - 375×667, 360×740, 390×844, 430×932, 768, 1024×768, 1366×768 and 1440;
  - Safari heights `390s` (390×664) and `375s` (375×620);
  - `WxH-hero-N` files at 390×664, 393×659, 430×746, 360×640 and 375×620.

**Run it:** `npm run build && npx astro preview`, then `node scripts/shoot.mjs http://127.0.0.1:4321 .screens/rNN` with `VIEWPORTS=390,768,1440` (any of 375, 360, 390, 430, 768, 1024, 1366, 1440). Regenerate the art with `npm run art`.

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

## Round-5 blind critique (all applied on `phase1/round5-fixes`)
It ran on `.screens/r15`. Its verdict was "mostly reads as designer-made", with three material items.

**A. Short phones (375×667): slivers of art on every slide; "at IIT Hyderabad." ran past the right margin**
- Phone frames for the ball tree and the pipelines (`*-portrait.svg`, from `npm run art`), so all three slides now have one.
- Each slide fits its art to the band above the copy. `hero.ts` marks a slide `is-cramped` when that band is under 110px, and the art and caption are then dropped.
- On short phones (≤760px tall) the art starts at 132px, where the hidden caption was.
- The hero headline is capped at `11.2vw` on portrait screens, so "Hyderabad." fits a 360px phone.

**B. 1024px: the caption's left edge didn't line up with the bars, and the art started about 30px from "106"**
- The caption box now has the controls' exact width (`--controls-w`), so they share one left edge at every desktop width.
- On landscape screens the headline is capped at `min(var(--step-4), 11svh, 7vw)`. The gap at 1024×768 is now 88px; it's 70–166px from 1280 to 1920.

**C. The tool graph was the most template-looking element, and its active node (solid white) looked like a button**
- The running node is now a white outline with a white label on a faint fill (`--wash`), not a solid white pill.
- *Your decision:* keep, restyle or remove the graph. It's in the approved plan. Round 5 suggested replacing it with a span waterfall, which contradicts round 4 calling the lanes decoration.

**Nits**
- *Applied:*
  - a 120px fade under the header, so ball-tree arcs no longer run behind "Résumé";
  - `text-wrap: balance` on the answer text;
  - slide 1's tablet crop starts at the trace's first node (`--fx` 0.6).
- *Declined:*
  - "Done" or "Replay" on the finished row (round 4 wanted one Replay);
  - monospace;
  - the field's right-edge bleed at 1366, which is intentional.
- *Your decision:* yellow currently marks both "waiting on a person" and the failing pipeline. My reasoning is that a failure is waiting on the on-call person.

## Round-6 blind critique
It ran on `.screens/r16`. Its verdict was **"reads as designer-made"** (rounds 4 and 5 said "mostly"), with four material items. Fixes were checked on `.screens/r17` and `r18`. Round 7 then reworked the phone art again (see below).

**Applied**
- **The Replay icon collapsed to a speck at 360.** The header needed 329px and had 320. Below 400px the control now drops its icon and keeps the word. Elsewhere the icon can no longer shrink, and the tool count truncates first if anything must give.
- **Phone art had a different width on every slide;** the pipeline grid stopped about 90px short of the gutter.
  - All three phone frames are now about 1.9:1, so every slide spans the text column edge to edge wherever the band allows. The pipelines frame went to 6×4 here, then to 5×4 in round 7.
  - The ball tree no longer bleeds past the gutter.
- **On desktop and tablet, the pipeline field's last column was cut mid-glyph at the viewport edge.** It now fades out, as the bottom rows do.
- **Nits:**
  - "p50 15 s", "p99 24 s" and "31 GB" no longer split across lines (no-break spaces).
  - A finished question row now says "Done", a status rather than a second replay control.
  - The phone art sits 24px below the caption or progress row, up from 12–14px, and at least 24px above the copy.
  - Clicking a question on a short laptop scrolls the console's foot (where the answer lands) into view.

**Declined, and why**
- **"Show a cropped art strip on 375×667 instead of an empty band."** I declined it here (slivers were round 5's complaint). Round 7 raised it again with a better argument, and it's fixed there.
- **"Reserve the console's final height across questions, and scroll the answer into view."**
  - I tried locking every run to the tallest one. It pushed the answer's buttons below the fold on 1366×768, so I reverted it.
  - A console that changes height between questions grows downward, so nothing in view moves.
  - Following the answer as it lands would scroll the page while someone reads. Instead, a click brings the console into view.
- **The slide-2 headline wraps to four lines on phones** with "pipelines" alone on a line. That's copy, so it's for your voice pass.
- **The caption sits right under the bars at 768 and hides at 360×740.** That's one rule: the caption belongs to the bars (the stories pattern) and hides on screens 760px tall or less.
- **Faint ball-tree arcs behind "Résumé" at 1024–1440.** The header already fades the art. The two arcs left are the tree's outer balls, at about 5% white, and the link stays fully legible.
- **The dock is about 8px inset from the gutters at 390.** I declined it here; round 7 raised it again, and it's fixed there.
- **The answer is narrower than its column on phones.** That comes from `text-wrap: balance`, as in round 4.
- **The left-column flowchart is the most stock-looking element** (rounds 5 and 6 agree). That's your graph decision at gate 3.

## Round-7 blind critique
It ran on `.screens/r18`. Its verdict was **"reads as designer-made"**, with two material items, both fixed and checked on `.screens/r19`.

**Applied**
- **Phones in Safari mostly showed a type-only hero with an empty band where the art should be.**
  - The critic's key point: Safari's toolbars cut a 390×844 iPhone to about 660px of height, so the 375×667 problem was really the common case.
  - Measured at Safari heights, most slides fell under the art threshold.
  - The phone headline cap went from 11.2vw to 10vw, so every slide's headline sets in three lines (slide 2 had four).
  - Short phones use 16px gaps around the art.
  - All three slides now share one art box, sized to the tightest slide's band, so the art keeps its size and place as slides change. The pipelines frame is 5×4 (1.87:1) to match the others.
  - Result: iPhone 12–15 in Safari (390×664, 393×659) and 375×667 now show art. Only an SE in Safari (375×620) and 360×640 went type-only, with the copy moved up under the progress row. (Round 8 replaced this: those now show cropped art too.)
  - `scripts/shoot.mjs` gained `390s` (390×664) and `375s` (375×620), so future rounds shoot the real Safari heights.
- **The dock missed the page margins by 1–8px on phones.** On phones it now spans the margins exactly, with the spare width between items.
- **Nits:**
  - The Replay icon is back at 375 and 390; it drops only below 370px.
  - "my team?" keeps together.
  - Stacked, the question list keeps the side-by-side column's width (36rem), so "Run" stays near its question.

**Declined, and why**
- **The yellow wait node is about 45px from "that" at 1024.** It's beside the headline, not behind it, and it shows the "ask" in "ask before they act".
- **Ball-tree arcs behind "Résumé".** Same as round 6: faint, and legibility is unaffected. (Rounds 5–7 all mentioned it, so you may want to look.)
- **A verb ("Run") and states ("Running", "Done") share one slot.** An arrow on "Run" is on the banned list, and the slot already reads as each row's status.
- **The console is about 45% empty mid-run at 1440, with only the "Answer" label at its foot.** The fixed height keeps the page still and shows where the answer lands. Skeleton placeholder lines would be a template tell.
- **The caption wraps to four lines at 1024.** It's tied to the controls' width so their left edges align (round 5).
- **"I build AI" is a light first line on phones.** That's `text-wrap: balance` on a 3-line headline; it's copy, for your voice pass.
- **The pipeline grid stops about 38px short at 360×740.** It was measured before the round-7 art-box change; at 360×740 the band is now 194px, so the grid is width-limited.

## Round-8 blind critique
It ran on `.screens/r19`. Its verdict was **"reads as designer-made… no template tells"**, with four material items. Two are fixed (checked on `.screens/r20`) and two declined.

**Applied**
- **On Safari-height phones the art read as a thumbnail, and the type-only fallback read as a fallback.** Rounds 6–8 all wanted art kept on short phones.
  - Every phone frame is now drawn at the column's full width.
  - When the band is short, the shared window crops it top and bottom around its focal point, with soft edges: the yellow wait, the failing pipeline, the moons' middle. The focal heights come from `gen-art.mjs` (`data-fy`).
  - The window ends 24px above the headline.
  - Type-only now needs a band under 56px, which no phone reaches at the hero's 620px floor, so every phone in Safari shows art.
- **The phone CTAs in the console were lopsided** (42px in on the left, 16px on the right), and the approval card was inset only 8px.
  - On phones the approval is a band across the console's foot, so both edges match and its status stays on the log's column.
  - Action buttons span the whole row, so the insets are equal on both sides.
- **Nit:** "May–Jul 2026" keeps together. The no-JS test now matches its no-break space.

**Declined, and why**
- **"Cap the console at the viewport height and scroll its steps inside; keep two columns down to 960px; reserve the done height when stacked."**
  - Scrolling inside the console traps scroll, and it would hide the steps inside a scroller.
  - Two columns at 1024 would narrow the console, which makes it taller.
  - Reserving the done height when stacked is what round 4 removed, because the empty space looked broken.
  - A real 1366×768 laptop has about 650px of browser viewport, so no 700px console fits it whichever way it's laid out. Clicking a question brings the console's foot into view.
- **"Hire me" in white reads as the current page.** The current section is a filled white pill; "Hire me" is only a step brighter, as the one conversion link.
- **Completed bars are white while autoplaying and grey when paused.** That's deliberate (round 4): paused, the current slide must stand out.
- **The caption is small grey text.** It's 13px at 5.7:1 (AA) and deliberately a step below meta, so the headline is read first.
- **The approval card's bottom inset at 1440, empty bands around the art at 430×932, the graph ending above the console, faint trace gridlines behind the 1366 headline.** These are minor; the gridlines are at about 5% white.

## Round-9 blind critique
It ran on `.screens/r20`. Its verdict was **"reads as designer-made, not template output"**, with three material items. Fixes are checked on `.screens/r21`.

**Applied**
- **On desktop, slide 1's trace crowded the headline,** and its root bar read as a misplaced header rule. The desktop trace is now drawn bare (no root span, no time grid), with tighter rows. At 1024 and 1366 every span level with the headline, from the yellow wait on, starts right of it.
- **The hero captions read like leaked alt text** ("An illustration of…"). Slide 2's caption is now "COMET’s 106 pipelines as a field of graphs: one has failed and is in triage." That's copy you can revert. On tall phones the art now sits right under its caption, not centred far below it.
- **Ball-tree arcs behind "Résumé"** (the fourth round to mention them). The scrim now has a soft dark corner under the link.
- **Nit:** "May–Jul" no longer breaks after the dash (a word joiner).

**Not applied: your decision**
- **The art on short phones.** Round 9 says the crop "reads as a cropping accident" and wants the art fitted whole. Round 8 said the fitted art "reads as a postage stamp" and asked for exactly this crop. Round 7 said type-only "looks like an image failed to load". Every option has been called material by one round and fixed by the next.
  - **Crop** (now): full column width, cropped around the focal point. See `.screens/r21/390x664-hero-*.png` and `375x620-*`.
  - **Fit:** whole art, smaller, left-aligned. See `.screens/r19/390x664-hero-*.png`.
  - Either way it's interim: the 9:16 video loops replace it.
  - My pick is the crop, because the art keeps its scale and the focal point stays visible. Tell me if you'd rather have fit.

**Declined, and why**
- **The headline sits a line lower on some slides.** Copy is bottom-anchored on purpose, as in the stories pattern. Top-anchoring would move the button instead.
- **Slide 1's body wraps shorter than slide 2's.** That's `text-wrap: pretty` avoiding a one-word last line.
- **At 768 the three arts use different compositions.** Each art keeps its own focal point.
- **The done step is a small grey dot.** Pending is a hollow ring, running a white spinner and done a filled dot; the three are distinct.
- **Monospace for tool calls; the graph's home.** These are yours at gate 3.
- **The question list's right edge differs from the console's when stacked.** Round 7 asked for the cap, so this is a trade-off between two rounds.
- **Replay's icon drops only at 360; the approval is a card on desktop and a band on phones.** Both are deliberate responsive adaptations.
- **A skeleton line while the answer streams.** Skeleton placeholders are a template tell; round 8 got the same answer.

## Where the critique loop stands
Rounds 6–9 all returned "designer-made" with no template tells. Each round still finds layout edge cases, and on the phone art the rounds now contradict each other. I've stopped the loop here and am bringing it to you, rather than running it until it finds nothing, which it hasn't done in nine rounds. If you want another round after your decisions, the brief and viewports are under "Review gates" in `docs/design.md`.

## Gate 3 outcome (16 Dec 2026)
Aryan: "no issues, let's commit what we have and move ahead; we'll return to the design stuff once other things work." So phase 1 is accepted as it stands, and phase 2 can start. The design decisions below are **deferred, not declined**. Until he decides, the current defaults stand:
- the short-phone art is cropped;
- the tool graph stays as restyled;
- tool names are set in sans;
- yellow keeps both of its meanings;
- the copy stays as written.

Come back to them before launch (phase 4's screenshot gates are the natural point).

## Phase 2: the whole page is built (16 Dec 2026)
Aryan asked for the rest of the site to be built out in one go ("chart out the rest of the website… I have a number of changes in mind that we can implement once you build all out"), plus a Makefile. Each unit is its own branch with one commit, stacked in this order. Nothing after `phase1/round5-fixes` is pushed yet.

| Branch | Commit | What it adds |
|---|---|---|
| `phase1/round5-fixes` | `88e7b44` | Phase 1 critique rounds 5–9 (pushed; PR #2) |
| `phase2/experience` | `1013e6c` | Content collections; the Experience timeline |
| `chore/makefile` | `5b4593d` | `make` shortcuts (`make` lists them) |
| `phase2/education` | `a7a952f` | Education and ranks; awards in the Person JSON-LD |
| `phase2/projects` | `02f0797` | Projects carousel; five `/work/<slug>` case studies; two new code-drawn arts |
| `phase2/about-hire` | `e813516` | About (bio draft) and Hire me (four steps, ways to get in touch) |
| `phase2/proofs-scene` | `f1365af` | "From proofs to production", CSS scroll-driven |
| `phase2/footer` | (this commit) | The footer sign-off; this handoff |

**Merging the stack.** Open the PRs in the table's order, each based on the branch above it. After a squash-merge, rebase the next branch onto `main`, for example `git rebase --onto origin/main phase1/round5-fixes phase2/experience`, then the same for each branch after it, using the branch above as the old base.

**Page order (home):** hero, then Ask my portfolio, then:
1. From proofs to production
2. Experience
3. Education
4. Projects
5. About
6. Hire me
7. Footer

About comes before Hire so the page order matches the dock (Experience, Projects, About, Hire me) and ends on the call to action.

**What each unit does** (the design rules are in `docs/design.md` under "Space and layout"):
- **Experience:** one Markdown file per role in `src/content/experience/`. Each row is a timeline row: who and when on the left; one sentence at `--step-2`, then the points, on the right. Rainbow Money's three tools link inline to their public repos (`Rainbow-Money-SWPC`, `-Goal-Calculator`, `-PFHC`).
- **Education:** the one centred section. "All-India rank 2,415 in JEE Advanced." at `--step-4`, then a ledger of JEE Main, UGEE, MHT-CET and the Innov-AI-thon prize, each explained for readers outside India. The data is in `src/data/education.ts`, which also feeds the Person JSON-LD `award` list.
- **Projects:** a native scroll-snap carousel (buttons and "1 of 5" added by `src/scripts/carousel.ts`, no autoplay). There are five case studies in `src/content/projects/`, written only from the résumé and each repo's public README, with teammates unnamed. Each slide and case study shows code-drawn art until your screenshots arrive: Lucy has the agent trace, flight pricing the routes, NovaPlay a new torrent piece map, the equation solver a new crops-to-roots drawing, and the ball tree the ball tree. `HeroArt` gained `frame="slide"`.
- **About:** the bio is in `src/data/about.md`, laid out on the Experience grid. The portrait slot is the left column, under "About".
- **Hire me:** four numbered steps (Scope, Prototype, Harden, Hand over), then "Email me about a project" (it becomes "Book a 20-minute call" once `calUrl` is set), "Copy email" and the address.
- **From proofs to production:** a `--step-5` line slides sideways on scroll, between tilted cards of project art. It uses CSS `view-timeline`, not GSAP. Under reduced motion or without support, it wraps and stands still.
- **Footer:** name and availability, links, then the copyright and a colophon.
- **Makefile:**
  - `make preview` and `make stop` start and stop the background server;
  - `make verify` runs check, build and tests;
  - `make shots` saves to the next free `.screens/rNN`.

**Decisions I made that you can reverse**
- **Hire's steps are a static row, not the slider in the plan.** Four short steps fit side by side, and a slider would hide three of them.
- **The sliding-text scene uses CSS scroll-driven animation instead of GSAP.** That means no script; Firefox gets the static version. GSAP is still a dependency but unused, and can be removed in phase 3.
- **The carousel count reads "1 of 5", not "01 / 05".** Plain words.
- **Code blocks have no syntax colours.** That matches a monochrome site (`markdown.syntaxHighlight: false`).
- **The ball tree's reading list leaves out the third paper in the repo's README.** I couldn't confirm its title.

**Copy for your voice pass** (facts from the résumé and public READMEs only)
- **Experience summaries and points.** EGDQ and XCom are left out as internal names. The performance-review point names two of its three qualities.
- **The goal calculator stands for your résumé's "Statistical Financial Planning Tool"**, going by its README. Correct me if that's wrong.
- **Education:** "That rank took me to Mathematics & Computing at IIT Hyderabad" (replaced in round 3, when the section began leading with the degree).
- **All five case studies**, especially:
  - Lucy's "Version 1.0 runs on GPT-5.4-mini", from its README;
  - the flight model's findings, rounded from the README: $31, about $34, R² to two places.
- **The About bio has two `[brackets]` only you can fill:** what you're looking for after 2027, and life away from a keyboard. Both must be filled before launch.
- **Hire's four steps and the lead line.** They describe how you'd work, so check you'd stand by "a working version in about a week".
- **The footer colophon.**

**Checks (branch `phase2/footer`)**
- `make verify`: 0 errors, 0 warnings, 0 hints. The build has 6 pages.
- Playwright: 41 passed, 1 skipped (the mobile hover test).
- Screenshots:
  - `.screens/r27` has every scene at 390, 768, 1024 and 1440 (`*-experience`, `*-education`, `*-projects`, `*-about`, `*-hire`), plus full pages;
  - `.screens/r26` has the sliding-text scene at 30, 50 and 70% scroll, plus its static version;
  - `.screens/r24` has two case studies.
- The full-page captures show the sliding line out of place. Full-page capture resizes the viewport, which throws off the scroll timeline; the r26 shots at real scroll positions are the true picture.

**Not done, and why**
- **No blind-critique round on the new sections.** Per your direction, design rounds wait until you've given your changes.
- **The Résumé links still 404** until your phone-free PDF lands in `public/resume.pdf`.

## Phase 2, round 2: your changes (16 Dec 2026)
You asked for these changes after going through the built site. Each change has its own branch, stacked on `phase2/footer` in the order below. None of these branches is pushed.

| Branch | Commits | What it does |
|---|---|---|
| `phase2/scroll-motion` | `17bef08` | Desktop frames and a section glide; pins "From proofs to production"; drops the hero's hover pause. |
| `phase2/projects-loop` | `5d99427`, `6edac06` | Projects becomes a loop that opens on Lucy, with the last project at its left and the neighbours dimmed. It moves on every 7s, timed by a ring on its pause button. |
| `phase2/contact` | `cc90a34`, `6d1b1a2` | "Hire me" becomes "Let’s talk" (`#contact`). Monochrome marks sit beside the GitHub, LinkedIn, email and résumé links. Footer links go two by two on phones. |
| `phase2/scroll-feel` | `d5e24ff` | Glides run on one eased curve (`--ease-glide`): quick to pick up, fast through the middle, a soft landing. Links land exactly, even while the trace resizes. The dock gets a "Back to the top" mark and stays put on desktop. |
| `phase2/proofs-impact` | `fe52b31`, `889cf3c`, `700d23f`, `06bdaad` | Proofs cards are sized by impact, 16:10 and bigger on laptops. The line stays in front of every card and centres above the dock. Card places are re-simulated so no two meet and none rests on the dock. `700d23f` is this section of the handoff; `06bdaad` is the "tuck" arrangement that round 3 replaced. |

**What changed, by your points**
1. **Sections glide, with no stops halfway.**
   - On desktop (mouse or trackpad), every section is a full-screen frame.
   - One wheel gesture or key press glides straight to the next frame. There's no native step and pause first any more.
   - Tall sections scroll freely, smoothed, and stop at their edge. A trackpad flick's momentum can't carry past.
   - Phones keep their own momentum scrolling.
   - CSS scroll snap was tried and rejected: in Chrome it traps the mouse wheel in the hero.
2. **Keep "From proofs to production".** It's a pinned scene: the stage holds still while the line crosses, then it releases into Experience.
3. **Projects loop.** It opens on Lucy with Ball tree at its left and moves on by itself (your latest ask).
   - Hover doesn't pause it, same as the hero.
   - Keyboard focus, being off screen or a drag holds it.
   - The pause button stops it.
4. **The hero's hover pause** is gone.
5. **Dock links glide** on the same curve as the sections, on every device. The dock's new mark goes back to the top.
6. **Text and logos.**
   - No text was cut; we revise copy together later.
   - GitHub and LinkedIn marks, plus drawn mail and résumé marks, sit beside their links only, never on their own.
   - No company logos.
7. **Proofs cards** are sized by impact, in steps of about 1 : 1.2 : 1.45 : 1.8:
   - Lucy and COMET largest;
   - then Flight pricing and NovaPlay;
   - then the solver;
   - the ball tree smallest.

   The cards are 16:10 now, so they read bigger without crowding the line.
8. **Cards coming over the text** (the glitch you saw). It wasn't a bug: the old version deliberately brought two cards in front of the line near the end. Now the line stays in front of every card all the way through.

**Bugs found on the way (fixed)**
- **On phones, a link into the page landed about 600px off.**
  - Cause: the trace console starts as the page passes it, shrinks, then grows as it plays.
  - Now the trace waits 400ms in view before it plays by itself, and glides measure their target every frame.
  - CSS smooth scrolling is gone, so links from other pages jump straight to the right place.
- **The projects button label sat off centre.** Whitespace after its hidden text became a flex item.
- **COMET's resting card sat on the dock** on 720–768px-tall laptops (blind critique). The pinned stage now keeps the dock's clearance free at its foot, so the line centres in the space above the dock. The card places were re-simulated on twelve screens, from 360×640 to 1920×1080.

**Blind critique of the proofs scene and the dock**
- The dock: nothing material. Its nits were left as they are: the pill is snug at 360px, and the lit mark is bright over the hero.
- Proofs: the dock collision above is fixed. Its other nits were declined or already handled:
  - the top size didn't read as bigger (now addressed with the wider steps);
  - the right lane was crowded (now addressed: Flight pricing and NovaPlay moved left);
  - mid-scene captions pass under letters, and tilted captions look soft. Both are left: the line is meant to pass over the scene.

**Open questions for you** (blind critics disagreed, so these are your call)
- **Proofs resting frames.** The line ends on whole words, sitting tight to the screen edge. One critic wanted no cut words; another wanted the line anchored on the margins with a word bleeding off. Both can't be true: the 72px margin is wider than a word space.
- **Projects header.** The title sits on the page gutter, like every section's. The count and arrows align to the card's edges. One round asked for the second; the next flagged the split.
- **Proofs card size.** The cards are capped by the screen's height so that, at rest, two cards, the line and the dock all fit. They could go bigger only by tucking partly behind the line at rest. Say if you'd like that. (Answered in round 3: Lucy and COMET now straddle the line at the centre.)

**Checks (branch `phase2/proofs-impact`)**
- `make verify`: 0 errors, 0 warnings, 0 hints. Playwright: 56 passed, 6 skipped (desktop-only or phone-only by design).
- Screenshots:
  - `.screens/r35`–`r36`: projects;
  - `r37`: contact, footer and About;
  - `r38`: the dock;
  - `r39`: proofs at 0, 25, 50, 75 and 100% on eight screens (first version);
  - `r40`: proofs as it stands, on nine screens from 360×640 to 1920 wide, including 1280×720.

**Your To-Do.md** (art ideas per project) is untouched and uncommitted. It feeds the art pass.

## Phase 2, round 3: your changes (16 Dec 2026)
You asked for three things: the proofs cards arranged around the centre by impact, scrolling that crosses the page quickly, and a better home for the JEE rank. Each change has its own branch, stacked on `phase2/proofs-impact` in the order below. None of these branches is pushed.

| Branch | Commits | What it does |
|---|---|---|
| `phase2/scroll-speed` | `2a20958` | Scrolling on while a glide runs carries the page past several sections, then lands on one. |
| `phase2/proofs-centre` | `760e979`, `5f36c3e` | The proofs cards end in a pinwheel around the centre, placed by impact, not by date. The second commit gives the top cards room under the screen's edge (blind critique). |
| `phase2/education-nav` | (this commit) | Education moves after Projects, leads with the degree and joins the dock. The phone dock fits the extra item. |

**Current page order (home):** hero, Ask my portfolio, From proofs to production, Experience, Projects, Education, About, Let’s talk, footer. The dock follows it: the home mark, Experience, Projects, Education, About, Let’s talk.

**What changed, by your points**
1. **Scrolling quickly to the top, or to any section, is fast now.** You've signed this off ("Cool scrolling is all ready").
   - Cause: while a glide ran, every further wheel event in the same direction was dropped. A run of scrolling moved one section per glide, with a wait between.
   - Now, scrolling that holds up while the page moves pushes a target ahead of it: 1.6px for each px scrolled, at most 1.5 screens ahead of the page.
   - The page follows that target as a critically damped spring, fast while it's far and slowing as it nears. 120ms after the scrolling stops, it lands on the nearest section. Each new gesture while it moves heads one section further.
   - A trackpad's fading momentum never pushes, so one gentle swipe still moves exactly one section.
   - Also fixed: "Ask my portfolio" is 16px taller than the screen, which gave it a second resting place that ate a gesture. A section less than 32px taller than the screen now counts as one screen.
2. **Proofs cards around the centre, by impact.**
   - The tuck version (`06bdaad`, `r41`) put Lucy above the line and COMET below it, and let the others rise in date order. You said that read as a timeline, and it did.
   - Landscape ended on a pinwheel (replaced in round 4, below):
     - Lucy and COMET side by side across the middle, with the line running through both;
     - Flight pricing above COMET and NovaPlay below Lucy;
     - the solver in the top-left corner and the ball tree in the bottom-right.
   - The scene opens with just the two corner cards; the other four rise into place.
   - Phones have no room for six cards around a line that size. There the cards rise as one column and the scene ends on Lucy above the line and COMET below it.
   - Simulated clean (no two cards meet, none on the dock, captions clear of the letters) on twelve screens from 360×640 to 1920×1080.
3. **Education. You asked me to decide:** an Education section after Projects, or moving About elsewhere to make room for a life-and-experiences archive like your friend's. My decision:
   - **Education stays on the home page, after Projects, with its own dock item.** It is headline marketing for the next few years, as you said, and a recruiter expects to find it.
   - **It leads with the degree:** "Mathematics & Computing at IIT Hyderabad." That stays true for a whole career. The lead line under it gives "B.Tech, class of 2027" and the rank that got you in, with the exam explained. The ledger is unchanged.
   - **How it ages:** the ranks matter most in the first years after you graduate. Later they can leave the lead line and the ledger without the section changing shape. Much later, Education can shrink into a line in About. Nothing else depends on the ranks except hero slide 3, which will be the first thing to change anyway.
   - **About stays on the home page.** The archive of your life and experiences becomes the writing section: its own page, hidden until the first post, linked from the dock. That is a later unit of its own.
   - **The phone dock.** Five labels plus the home mark overflowed phones by 46–83px. The labels are now set at Mona Sans's narrowest width (75%) with tighter padding. Under 381px wide, the dock's inset and gaps give up a few pixels. Everything fits down to 360px, and a new test checks it.
   - **A sixth item won't fit on phones.** When Writing joins the dock, phones will need a menu instead (the home mark, "Menu" and "Let’s talk", with a sheet listing the sections).

**For the copy pass**
- The Education heading now repeats hero slide 3's headline word for word, and its lead line nearly repeats slide 3's sub. Slide 3's button ("See education and ranks") leads from one to the other. Either slide 3 changes (it's the pedigree slide, which ages first) or the section gets its own sentence. No copy was cut.

**Checks (branch `phase2/education-nav`)**
- `npx astro check`: 0 errors, 0 warnings, 0 hints. `npm run build`: 6 pages.
- Playwright: 60 passed, 8 skipped (desktop-only or phone-only by design).
  - New on `phase2/scroll-speed`: a gentle swipe moves one section; a long run of scrolling carries past at least three sections and lands on one in under 5s (this one fails on the old engine).
  - New here: the dock fits every item at 360, 390 and 1440 (it fails with the old phone CSS, 73px over).
- Screenshots:
  - `.screens/r41`: proofs, the tuck version (replaced);
  - `r42`: proofs as it stands, at 0, 25, 50, 75 and 100% on ten screens;
  - `r43`: every scene on the full critique set, for Education and the dock, plus the proofs scene after the top-edge fix.

**Blind critique (r43 for Education and the dock, r42 for the proofs scene)**
- **Applied:**
  - **Education heading breaks.** No-break spaces keep "& Computing" and "at IIT Hyderabad" together, so it reads "Mathematics / & Computing / at IIT Hyderabad." at every width, as the hero does.
  - **The lead line on phones.** It is balanced, with "I got", "rank of 2,415", "the entrance" and "the IITs" kept whole, so it breaks by sentence and clause: four lines on phones, three wider.
  - **"IIT Hyderabad" and "IIIT Hyderabad"** no longer split in the ledger.
  - **The proofs cards hugged the top edge.** Flight pricing rested 11–16px under the top of the screen and the solver about 20px. Flight moved down 3svh and now clears about 35–50px. The solver moved 0.5svh; any lower and it meets Lucy at 1024×768. Re-simulated clean on all twelve screens. This is a commit on `phase2/proofs-centre`.
- **Left for the art pass:**
  - **The two largest cards' art is hidden behind the line, and every card's art is small, faint and parked top-right.** Both come from one cause: the cards show the hero posters, which are composed around a headline at the lower left. The new proofs art should fill its card and keep its focal point off the line's band: above the line for Lucy, below it for COMET.
  - **Lucy's trace runs into its card's right edge.**
- **Declined:**
  - **A tonal home mark, with "Let’s talk" as the filled pill.** The mark is white only while the hero is on screen: it's the lit state every item gets for its own section. A filled "Let’s talk" would look lit all the time.
  - **Semi-condensed phone labels at 390 and 430.** Measured: 390 needs the narrowest width, since 80% already overflows. One width on every phone keeps them consistent.
  - **An equal gap after the home mark.** The gaps between pills are equal, which is what shows when an item is lit. Matching the spacing between label texts would break the 360px fit.
  - **Ledger descriptions wrapping early.** The description is already the flexible column. The early break is `text-wrap: pretty` keeping a word from sitting alone on the last line.
  - **Captions passing under the line mid-scene, and Lucy's caption above its card.** Both were declined in earlier rounds: the line is meant to pass over the scene, and Lucy's caption sits on the side away from the line.
  - **The ball tree far right at 1024.** It's the pinwheel's bottom-right corner.
  - **The hero at 1100–1300px.** Handled in phase 1: the bars shorten from 1024 to 1199px.
- **Your call (the rounds contradict each other):**
  - **Where the line comes to rest.** This critic wanted "to production" centred, or starting on the page margin. At 1440 it ends about 75px short of the right margin, with "to" against the left edge of the screen. It's the round-2 open question ("Proofs resting frames"): one critic wanted no cut words, another wanted the margins with a word bleeding off. Three rounds have given three answers.
  - **How bright the lit home mark is.** Round 2 called it a nit; this round calls it material.

## Phase 2, round 4: the proofs tiers (16 Dec 2026)
You looked at the pinwheel and said it put all four of the bigger cards in the centre. Your order is Lucy = COMET ≫ Flight pricing = the equation solver (HMER) = NovaPlay > the ball tree, and the next tier shouldn't cluster with the first two: push it out towards the corners.

| Branch | Commits | What it does |
|---|---|---|
| `phase2/proofs-tiers` | (this commit) | Three card sizes for your three tiers. Lucy and COMET alone at the centre; the middle tier out towards the corners. |

**What changed**
- **Sizes follow your order now.** Before, the solver was a size below Flight and NovaPlay, and the step from the top pair down to the next cards was smaller than the step down to the ball tree. That's the reverse of "≫ then >". Now there are three sizes, about 1 : 1.35 : 2.6: Lucy and COMET far the largest, Flight, the solver and NovaPlay one size, the ball tree a clear step smaller (about three-quarters of the middle size, on phones too). (The old second-largest size is gone.)
- **Landscape end frame:**
  - Lucy and COMET, alone, side by side across the middle, COMET a little lower, with the line running in front of both;
  - the solver top left, Flight pricing top right, NovaPlay bottom left;
  - the ball tree bottom right.
- **Every caption now sits under its card**, Lucy's included. The pair rests low enough across the line for their captions to clear its descenders. (The last critique had flagged Lucy's caption as the odd one out.)
- **Motion:** the scene opens on the solver, Flight pricing and the ball tree, which drift up a little. Lucy and COMET rise into the centre, and NovaPlay rises at Lucy's pace under it, so the two never meet.
- **Phones keep their column.** Flight and NovaPlay are a size smaller there now, and the column still ends on Lucy above the line and COMET below it.
- **Checked by simulation on twelve screens,** from 360×640 to 1920×1080: no two cards meet at any point of the scroll, no card rests on the dock or the line, and no caption touches the line. The simulation now uses the six-item dock's width; the old one assumed the narrower dock.

**Then: less symmetrical.** You said the order looked right but the layout felt less artistic, "all at corner and center", and asked for some randomness in places, tilt and so on. I agreed: four near-mirrored corners, a centred pair and tilts all between 3° and 5° read as a grid. A second commit composes the irregularity on purpose:
- the big cards sit nearly level (Lucy −2°, COMET 3°), while the smaller ones are tossed at steeper angles (solver −6°, Flight 8°, NovaPlay 4°, the ball tree −11°);
- no two corners share an inset or a height: the solver sits further in and lower, NovaPlay nearer its edge, Flight high on the right, the ball tree tipped;
- COMET drops lower than Lucy, so the pair isn't a row;
- each card moves at its own pace. The ball tree now rises with COMET, which keeps it clear at 1024, so the scene opens on just the two top cards.

It isn't random on each visit. A fixed composition can be checked for collisions, and every visitor sees the good one. Simulated clean on all twelve screens; screenshots in `.screens/r45`.

**Checks (branch `phase2/proofs-tiers`)**
- `npx astro check`: 0 errors, 0 warnings, 0 hints. Playwright: 60 passed, 8 skipped.
- Screenshots: `.screens/r44` has the scene at 0, 25, 50, 75 and 100% on nine screens.

**Blind critique (r44)**
- **Verdict:** the end frame reads as the intended hierarchy at a glance; the phone sequence works.
- **Applied:**
  - **NovaPlay sat close to Lucy,** reading as its satellite. It moved down and left into the real bottom-left corner, level with the solver's left edge. That also took it out from under the six-item dock at 1024.
  - **Flight pricing nearly touched the top edge** (17–26px). It moved down; the two top cards' highest corners now sit level, 30–48px from the top.
  - **The ball tree was barely smaller than the middle tier** (83% wide, 88% on phones). It's now about three-quarters, and it came in from the right edge as far as COMET allows when it rises at 1024.
  - **The three cards at rest barely moved.** They drift a little more now, so the scene moves as one.
- **Left for the art pass:** the line covers the middle of Lucy's and COMET's cards. Raising them would put their captions on the line's letters, and you want them across the line. The redrawn art will keep its focal point above the line on Lucy and below it on COMET.
- **Declined:**
  - **Brighter captions for the top tier:** the size already says it, and captions stay one quiet style.
  - **Lucy and COMET passing under the dock mid-scroll:** every card rising from below does, for a moment.
  - **Even gaps around the line on phones:** card sizes follow the width on tall phones and the height on short ones, so one placement can't even out both. They're even on 360×640 and uneven on 390×844 (about 77px above, 42px below).

## Phase 2, round 5: the proofs scene as a flow (16 Dec 2026)
You clarified that only the **sizes** should follow impact; the arrangement should simply look good and modern. Every version so far (pinwheel, tiers in corners, "tossed") forced six cards and the line into one resting frame, which ends up crammed or as a ring of cards around the edges. You chose **flow by depth** and **flat cards**.

| Branch | Commits | What it does |
|---|---|---|
| `phase2/proofs-flow` | (this commit) | Flat cards float up at different depths, a few at a time, in the order of the words; the scene rests on the line with Lucy and COMET. |

**How it works**
- **Depth = impact.** Sizes stay in your three tiers, and speed follows them: Lucy and COMET nearest and fastest, the ball tree furthest and slowest.
- **Flat:** no tilt anywhere, the still layout included.
- **Story order:**
  - with "From proofs", the ball tree (top right) and the solver (bottom left) are there from the start and drift out;
  - with "to", NovaPlay and then Flight pricing rise through;
  - with "production", Lucy and COMET rise in and come to rest around the word: Lucy above the line on the left, COMET below it on the right (on a phone, one above the other on the screen's middle). Each keeps exactly one gutter clear of the letters, worked out in CSS from the line's own size, so the gap is the same on every screen.
- **Never more than three cards on screen.** The resting frame is the line and those two alone. The opening and closing diagonals run opposite ways.
- **One speed per tier:** over the whole pinned stretch, the ball tree would travel 1.4 screen heights, the middle tier 2, Lucy and COMET 2.8 (1 : 1.4 : 2).
- **Labels inside the frames,** in the lower-left corner, the name over the year: a card is its frame and nothing else, so its label passes behind the line with it.
- **On the page grid.** Every card stands on a column of the same 12-column grid every section uses: the solver on the left margin, the ball tree and COMET ending on the right margin, NovaPlay from column 4, Flight pricing from column 9, Lucy from column 2.
- **Per-card timing:** each card moves over its own stretch of the scroll (`animation-range` per card), the same stretch either way up, so the staging is exact.
- **Phones:** the column stream stays, flat now, in the same order, ending on Lucy above the line and COMET below, centred.
- **Checked by simulation on twelve screens:** no two cards meet, never more than three on screen, nothing on the dock at rest, speeds within 8% of their tier. In Chrome, the resting gaps measure one gutter (within a pixel) on all twelve.

**Still open:** where the line comes to rest. It matters more now the resting frame is so spare. At 1920 the cards sit in the centred 1440px grid while the line hugs the left edge.

**Checks (branch `phase2/proofs-flow`)**
- `npx astro check`: 0 errors, 0 warnings, 0 hints. `npm run build` completes. Playwright: 60 passed, 8 skipped.
- Screenshots: `.screens/r46` is the first flow; `.screens/r47` is the version after the critique below. Each has 0, 25, 50, 75 and 100% on nine screens, plus every 10% at 1440, 1024 and 390 (`*-step-NN`); r47 adds the still layout (`still-*`).

**Blind critique of r46, and what I did**
- *Applied:*
  - **Resting cards nearly touched the words, differently at each width** (their places were in screen heights, the line's size follows other rules). Both now rest one gutter from the ink, from the line's metrics.
  - **Captions sliced by letters mid-scroll.** Labels moved inside the frames, so they go behind the line with their card.
  - **Speed didn't visibly follow size.** One speed per tier, 1 : 1.4 : 2.
  - **At 390 the Lucy/COMET stagger looked like a misalignment.** Both centre on one axis on phones.
  - *Nit:* **the start and end used the same diagonal with mirrored margins.** The opening flips (ball tree top right, solver bottom left), and COMET now ends on the page's right margin while Lucy starts a column in.
- *Declined:*
  - **The line shrinks to a heading on phones.** Its width cap is what keeps "production" whole at rest; bigger would crop it.
  - *Nit:* **cards cross the "wrong" words.** With six cards and one line, the story order only holds loosely.
  - *Nit:* **an empty lower half at rest on phones.** The dock comes back on any scroll up and fills it.
- *Labels:* when screenshots replace the drawn art, the labels will need a scrim.

## Whole-site inspection (16 Dec 2026)
Two independent reviews: a designer who saw only screenshots (`.screens/r48`: the whole site on six screens, all case studies, the 404), and an engineer who audited the code and the built site. I reproduced the serious claims before recording them.

**Verdict:** well above a typical developer portfolio. The engineering base is sound: about 170 KB compressed for the home page, 5 KB of JS, smooth scrolling, no phone number, CGPA or marks anywhere, facts match the résumé. It is not ready to replace LinkedIn yet. Scores from the designer: visual 7, type 8, layout 6, mobile 6.5, recruiter clarity 7, distinctiveness 7.

**Blocking (verified):**
- Under reduced motion, pressing Play makes the hero and the projects carousel flip 24–26 times a second: the global reduced-motion rule shortens the timer animations they advance on. A flashing risk, for exactly the people who asked for less motion.
- At 320px the page scrolls sideways: the Education heading can't break ("at IIT Hyderabad." is joined by no-break spaces) and the dock overflows by 26px.
- Lucy's code block can't be scrolled by keyboard on phones (axe, serious).
- Focus is lost when the hero changes slide under the keyboard, and hidden when the console's one-time autoplay starts while an answer button is focused.
- No `og:image` anywhere, yet every page asks for a large image card: shares show no picture.
- Known content gaps: the About placeholders, the résumé link (404), the default Astro 404 page (renders at desktop width on phones).

**Should fix:**
- At 1366×768 and 1024 the console's answer and buttons land under the dock; on phones they are a screen below the trace with no cue.
- `scroll-padding-bottom: var(--dock-clear)`, so Tab never scrolls a control under the dock.
- The footer belongs outside `<main>`.
- The page's only h1 is hidden two-thirds of the time (the rotating slide).
- "Copy email" sticks on "Email copied" after a double click.
- Eight buttons do nothing without JS.
- The dock's home link on case studies goes to the home page, not the top.
- Desktop CLS 0.6–0.76 reported on first load, from the carousel's loop class (probably a Chrome mis-attribution, but it counts).
- The glide engine should stand down when the page is pinch-zoomed.
- Each art is inlined two or three times (406 KB of HTML, 89% SVG).
- Trailing slashes differ between links and canonicals.
- Inactive hero bars are 2.3:1 against the 3:1 that UI parts need.

**Design and structure, for you to decide:**
- The home page repeats itself: hero slide 3 and the Education heading are word for word the same; the JEE rank appears three times; the projects appear in the proofs scene and again in the carousel, with the same drawings.
- The designer found the proofs scene the weakest part with today's art: the cards read as empty slabs, it overlaps Projects, and the phone end frame is small. It scores the scene, the pill dock, the story bar, the peeking carousel and the four-step contact strip as familiar patterns; the console, the trace and yellow idea, and the writing as the parts that are his.
- Too much weight on entrance exams for a freelance client; no stated target role anywhere; no portrait yet.
- "31 GB of Expedia data" in the console reads like internal data next to the internship; the case study says it is the public Kaggle dataset.

**Claims I checked and set aside:** the dock covering the footer links on phones (a full-page capture artifact: at the real page end it sits 115px below them); a "stray dot" by the pause button (the autoplay ring at zero length: a nit, a round cap drawing a dot); "229 passing tests" and "6M flight records" as untraceable (both are in the public Lucy architecture doc and the flight README).

## Phase 2, round 6: feel and fixes (16 Dec 2026)
The whole stack went up as one branch, `phase2/build-out` (one PR into `main`; it includes PR #2's commit, so PR #2 can be closed). This round is `phase2/feel-and-fixes`, on top of it.

- **Trackpads scroll natively.** You found the glide ran on while a trackpad swipe was still moving. Now any gesture that doesn't look like a notched mouse wheel is left to the browser, everywhere; mouse wheels and keys glide as before. A swipe that starts with a whole notch and then turns fine is handed back part-way.
- **The proofs line no longer judders.** Measured frame by frame under timed wheel input: each notch eased on its own, so the line surged and nearly stopped between notches (speed swung 4.3× at a notch every 200ms). The free scroll is now a critically damped spring: 1.3×, with a test that fails on the old engine.
- **The inspection's blockers:**
  - the reduced-motion strobe;
  - the 320px overflow;
  - code blocks the keyboard couldn't reach;
  - focus lost or hidden in the hero and console;
  - "Copy email" sticking;
  - the footer landmark;
  - focus scrolling under the dock;
  - the hero bars' contrast;
  - a designed 404.

  Each blocker with behaviour to break has a test, checked to fail without its fix.
- **The flight data is named as a public Kaggle dataset** everywhere: you confirmed it was never internship data.
- **The rest of the inspection is in `docs/backlog.md`.**
- **Videos of the proofs scene under mouse input** were recorded in the scratchpad, which the laptop's crash on 16 Dec cleared. They can be re-recorded over the DevTools protocol if needed.

**Checks:** `npx astro check` 0/0/0, `npm run build`, Playwright 65 passed and 9 skipped.

## Phase 2, round 7: positioning, Work and the journal (16 Dec 2026)
Branch `phase2/positioning`, on top of `phase2/feel-and-fixes`. You asked for a home page that sells AI engineer or forward-deployed engineer at once, a page for every project, and pages about your life beyond the career.

- **Who and what, before anything moves.** The header is now a lockup on every page: "Aryan Bodhe" over "AI engineer". On the home page it is the h1; the slides rotate, so their headlines are h2s. Its links are Work, Journal (once an entry is published) and Résumé. "Work", not "Projects", because the dock's Projects jumps to the home carousel.
- **The hero says what you want.**
  - Slide 1's sub: "I’m Aryan. I shipped one at Expedia, and I’m looking for AI engineering and forward-deployed roles after IIT Hyderabad in 2027."
  - Slide 3 was the Education heading word for word. It is now the forward-deployed pitch: "I build with the people who’ll use it. On-call engineers at Expedia, the founders at Rainbow Money, a professor emailing his class. I start from their day, then ship what they need." The button is "Let’s talk". Its backdrop is the flight-routes art for now; a candid photo of you working with people is the right picture.
  - All of it is my wording for your copy pass.
- **Work (`/work`).** Every project: the five case studies, then "Newer and smaller" (the concept-lattice teaching tool, from its public repo), then GitHub. The carousel links to it.
- **Journal (`/journal`).** Dated entries, newest first, under their year; an entry is one long-form column. Nothing like your friend's archive: no chapters, personas or photo strips, and sentence case. It has one entry, a draft called "How to write an entry" that explains the format. Drafts never reach the live site: the list page, the entry and the header link only appear once an entry is published. `make dev` or `make drafts` shows drafts.
- **Real screens.** From your Drive: the flight project's interactive map (all routes, and long-haul) ends its case study, and a ComputeX frame (a handwritten quadratic, factorised and solved) ends the solver's. Each is cropped to the app, with no browser or desktop chrome. NovaPlay's recording shows film footage and a Google page, so it has none yet.
- **Lucy's case study now matches the code:** Strands Agents with five tools, approval enforced in code before every sensitive tool call, per-session token and cost accounting, 229 offline tests and CI on Python 3.12–3.14. The LangGraph, planning and checkpoint claims are gone (the five-stage LangGraph prototype was replaced before v1.0). The dates still follow your résumé (Jan–Apr 2026); the repo says Jul–Nov 2026. Which is right?
- **A share image** (`public/og.png`): the home page's first screen. `make og` re-renders it.
- **A bug from round 6, fixed.** Clicking or tabbing to a hero bar scrolled the page 451px: the new `scroll-padding-bottom` made the browser think the controls beside the dock were under it. Fixed with a negative `scroll-margin` on those buttons, with a test.
- **Docs:** `docs/design.md` (header, Work, journal, screens, share image), `docs/backlog.md` (fixed items moved, new open ones), the README, and the video brief's slide table.

**Blind critiques (three rounds on the new pages).**
- Round 1 said Work was five identical blocks, "Newer and smaller" was a heading over one item, the column line moved between pages (732, 622, 512px), and the screens were the loudest thing on the site. Applied:
  - Work became Lucy as the one large frame, then rows;
  - the concept-lattice project joined the rows, with code-drawn art of its own (the planets concept lattice, part-built, in `gen-art.mjs`);
  - words start on column 6 on every page with a left column;
  - each case study keeps one screen, in the write-up's column, after the paragraph it shows;
  - the solver art now uses the demo's equation (x² + 5x + 6).
- Round 2 applied:
  - plain links instead of five white buttons (Lucy keeps the page's one);
  - tighter crops (the solver's canvas and result, the map without its layer panel);
  - Lucy's frame 16:9 on phones;
  - sticky facts on case studies;
  - the journal's rules run to the column's end.
- Declined, and logged in `docs/backlog.md`:
  - the two navigations (your call);
  - the phone dock and the phone hero's order (already logged);
  - the art's top-right composition (the art pass);
  - the slide-1 wording (the copy pass);
  - case-study body size;
  - the colophon.
- Round 3 found no layout problems; its two material points were the screens, both fixed. The map is now cropped to the map alone (no title, toolbar or legend). The solver's screen is its two meaningful parts, the handwriting canvas and the result panel, cut from the demo frame and set side by side on `--surface`, with the caption saying so. Also from round 3: the Work intro now says plainly that newer work follows the five, meta lines get a small gap when they wrap, and "Innov-AI-thon" can't break at its hyphens. Declined as minor: the journal year's baseline, and the footer icons' widths on phones.

**Left uncommitted on purpose:** `astro.config.mjs` has a `vite.server.allowedHosts` entry for an ngrok address. It isn't mine: I take it you added it to view the dev server from another device. It shouldn't go into the repo; say if you want it kept another way.

**Checks:** `npx astro check` 0/0/0, `npm run build`, Playwright 75 passed and 9 skipped. Screenshots in `.screens/r49`–`r52`.

## Phase 2, round 8: your answers (16 Dec 2026)
Same branch, `phase2/positioning`.

- **Lucy** is dated Jul 2026–now, since you keep coming back to it. A project's `end` is optional now; without one its dates read "–now".
- **COMET, with your corrections, as strongly as they hold:**
  - "In a team of three interns, I led the design of COMET and built most of it".
  - Two MCP servers, one for SQL database queries and one for Datadog metrics (the site said three).
  - The p50 and p99 are named as measured in LangSmith.
  - The review bullet paraphrases your manager's feedback (framing the problem, design options and trade-offs, leading the team, guardrails around the agent's security and the quality of its answers), without naming or quoting anyone.
  - Slide 2, the share description, both trace answers and About say "led" too.
- **Slide 1 no longer asks for roles.** It says what you do: "I’m Aryan. I shipped one at Expedia, and I take on freelance agent builds alongside my final year at IIT Hyderabad." It dates, so rewrite it when you graduate. The About bracket that asked what you're looking for now asks which problems you'd like brought to you.
- **The concept-lattice project is gone** (your call: a maths course project, not what the site sells), with its art and the more-work list. Work lists the five case studies only, and the carousel's link says "See all five on one page".
- **The dock is on the home page only** (you left it to me). Every other page moves by the header alone, so "two navigations" and "the dock's home mark on case studies" are closed. `html.no-dock` sets `--dock-clear` to 0 there, so the footer and the 404 close up.
- **The flight map reads as the US** (your mid-round ask).
  - The routes art now draws the lower 48 under the routes: a faint landmass (4% white) with a hairline coast (24%).
  - The outline is Natural Earth's 1:50m, which is public domain, simplified into `scripts/data/us-outline.json`, so `npm run art` stays offline.
  - The frame now fits the land rather than the airports, so the northern border clears the header.
  - The coast was brightened from 24% to 42% after the round-8 critique found it vanished on a laptop screen. Phones get their own frame of the whole map, because the wide frame's crop lost the west coast.
  - Your To-Do's "world map with routes" is still open for the art pass.
- **Not featured:**
  - InvoiceDesk stays off: it was a friend's hackathon entry.
  - The Amex hackathon design is a yes, written up as a design rather than a build, as its own unit once you confirm your part and the wording.
- **gh** is installed, and `CLAUDE.md` says Claude opens PRs once you say to push.
- **Round-8 blind critique.**
  - Applied:
    - the map's contrast;
    - the phone map frame;
    - Maine on the margin;
    - room under the 404's links and under every footer (they had closed up with the dock gone);
    - on phones the 404 runs on under the header instead of filling a half-empty screen;
    - in a short phone window the map shrinks to fit instead of being cropped to a strip.
    - "flight-pricing" no longer breaks in slide 3's caption.
  - Logged for the art pass: the art's placement inside case-study and Work frames, and the flight thumbnail breaking the monochrome set.
  - Already logged: the condensed phone dock, "Next project" as a bare title, the phone hero's order, and LA's hub under the headline's "the".
- **Checks:** `npx astro check` 0/0/0, `npm run build` (8 pages), Playwright 75 passed and 9 skipped. Screenshots in `.screens/r53` (slide 3 on four screens, Work, the flight case study and the 404). The critique's second pass found the phone map and the phone 404 still material; both were fixed after it, as above.

## Phase 2, round 9: pages polish (16 Dec 2026)
Branch `phase2/pages-polish`, on top of `phase2/positioning`. Your seven points, in order:

1. **The US map fills its card like the others.** The routes art's wide frame now ends at x 1870, the right edge every other art uses (it ended at 1743, which left the margin you saw). `gen-art.mjs`'s `draw()` takes `align: "end"` for that.
2. **Work in one format.**
   - Lucy's big art is gone. All five projects share one row: a 16:10 thumbnail on the left (the art's drawing, whole and centred, or the project's screen), the text from column 6.
   - Lucy is marked by a raised panel (`--surface`) and a "Featured" pill with a star. On phones the panel runs edge to edge as a band.
   - Every row's "Read the case study" is the solid white button, as you prefer, with Code beside it.
   - **A way home:** every page but the home page starts its header nav with Home. It fits at 320px.
3. **Education is part of About** (the separate section and its dock item are gone).
   - Under the bio, an "Education" subsection: "B.Tech in Mathematics and Computing", the school and years, then "Entrance exams" as a ledger, each exam with its result and one plain line on what it is.
   - The wording no longer says the rank "got you in": About's opening is now "Maths is where I started, and I still want to know why a method works before I build on it."
   - **The sticky heading:** on a laptop, About's title stays put on the left while the bio and Education scroll on the right, and leaves with the section. On phones the title just scrolls.
4. **The Innov-AI-thon prize is on the equation solver:** a line under its title in the carousel and in the case study's facts. The Person JSON-LD still lists it among the awards.
5. **"View all projects"** replaces "See all five on one page", as an outlined button beside the GitHub link, lined up with the card.
6. **The project's name stays with you.** On a case study, once the title scrolls off, the name fades in at the top of the left column, above the facts, and stays pinned as you read. On phones it is a slim bar along the top of the screen. It's hidden from screen readers, since the h1 is already there.
7. **The art no longer pushes the story down.** It sits at the top of the left column as a thumbnail, so the summary and the story start right under the title. Phones don't show it at all: there's no side column there, and it only delayed the text.

**Also this round:**
- The phone dock (now four items) sets its labels at normal width from 390px up and only a touch narrower below (`--wdth-compact` 85%, was 75%), so they don't look squeezed. Measured with no overflow from 320 to 414px.
- `ProjectThumb.astro` is the one thumbnail used by Work and the case studies, and the Icon set gains a star.
- Tests: education inside About; the sticky About title; the Home link; the Work rows and the featured row; "View all projects"; the pinned name. The glide test now accepts a rest anywhere inside a tall section, since the page got shorter.

**This round's blind critique** (on `.screens/r55`):
- Applied:
  - thumbnails on Work and the case studies show each drawing whole and centred (`HeroArt`'s new `thumb` frame), where a zoom on the top-right corner left Lucy's trace running off the edge over an empty frame (I caught that one in my own review);
  - on phones and portrait tablets, the carousel's art panel does the same, so Lucy's trace is no longer cut at the right over a dead band;
  - on Work, an award sits on its own line under the months, as on phones;
  - the entrance-exam rows are set at body weight in `--ink-2`, so the degree leads (in the spirit of your "too much highlighted").
- Declined, as your calls this round:
  - "Work reads as a template, make Lucy bigger and drop the star": you asked for one format with the star and a solid button on every row;
  - "put the art back on the phone case study": your point 7 was that the art pushed the text down.
- Left as they were:
  - the About `[brackets]` (the copy pass);
  - the measure (68ch is the site-wide token; the critique counted about 95 letters a line);
  - dropping UGEE and MHT-CET (your content call: say if you want only JEE Advanced);
  - the case-study body's grey.
- Already logged: "Next project" as a bare title, the carousel's two left edges, the dock's home mark and the header's underlines.
- **Second pass.** Its one material point was the laptop carousel: Lucy's trace was cut at the card's edge and its first spans faded under the copy, and the same fade dimmed the solver's first tiles. Now every card fits its drawing whole in a box of its own to the right of the copy, worked out in CSS from the drawing's bounds, and the fade is gone, since the art can no longer run under the text. Checked on all five cards at 1440×900 and 1280×720. The ball tree's bounds now include its outer rings, so they no longer touch a card's top edge.
- **Third pass** (the art's framing only). Its one material point was the flight thumbnail on Work: the project's real screen, in teal and red, a tangle at that size and a second look for the project beside its monochrome card. Work now shows its map art, like every row; the screen stays in the case study. Its minor points (Lucy's thin trace, the art floating above low copy on a laptop card, the solver's small "²", the ball tree's faint rings) are in the backlog for the art pass.
- The second pass's minor points, left for later: cards of different heights on phones (by design: each slide keeps its own height); a tick on the phone's pause ring; the phone case study's two-up facts squeezing "Built with"; a Work link in the phone's pinned bar; section headings in case studies sized for longer sections; a grey for the header's other links; and white exam names.

**Checks:** `npx astro check` 0/0/0, `npm run build` (8 pages), Playwright 78 passed and 10 skipped. Screenshots in `.screens/r55` (Work, a case study top and scrolled, the carousel and each of its cards at 1440, 1280×720, 768 and 390, About, the 320px header and the phone dock).

## Phase 2, round 10 (16 Dec 2026)
Branch `phase2/round10`. **PR #2** (everything since phase 1, through round 9) is merged into `main`, and this branch is rebased on it.

- **The pinned name reads as the title.** It is set a step under the h1, in its display weight (`t-h2`); at `--step-2` it matched the story's section headings. Under it, a 2px line like the hero's bars fills as you read through the story: pure CSS, scroll-driven. On phones it is the slim bar's bottom edge.
- **The home page is lighter to render, with no loader.**
  - It draws about 5,000 shapes across its arts, which made it the slowest page to settle.
  - The arts now render only near the screen (`content-visibility`), and a hidden hero slide's art isn't drawn until it fades in.
  - At 4× CPU slowdown, DOMContentLoaded went from about 530 ms to 280 ms, and style work from 317 ms to 115 ms. Work dropped from 138 ms to 67 ms to load.
  - A loading bar was declined: a static page has no loading stage to measure. The page's 460 KB of HTML (77 KB gzipped) is still in the backlog.
- **404:** "You’ve wandered off the map." / "This page doesn’t exist, or it has moved. Here’s the way back." (your pick, the safer one).
- **Rainbow Money names its products:** the SWP Calculator (with what an SWP is, for readers outside India), the Financial Goals Calculator and the Personal Finance Health Analyzer, each linked to its repo.
- **A test that relied on speed.** The projects drag test's "short drag" was 20px in four instant steps, which is a flick by the carousel's own rule. It passed only while the page was slow enough to space the steps out. The test now drags slowly, as it means to.
- **Waiting on you:**
  - **A phone-free `resume.pdf`.** The résumé on disk has the phone number in its header, so it can't go on the site as it is.
  - **A candid photo.** The headshots on disk are corporate (suit and tie), which is right for LinkedIn but wrong in tone for this site.
- **Blind critique (r56).** It confirmed that the pinned name reads as the title and that the line reads as reading progress. Its one material point: Lucy's install command wrapped mid-URL at 390 and 1024 ("…/aryan-" over "bodhe/lucy.git"), reading as two commands.
  - Code blocks now never wrap, scroll sideways when wider than their column, and take keyboard focus. That reverses round 6's "wrap instead of scrolling", which was chosen only because a scrolling box needs a focus stop; it now has one. The command uses a shell continuation, so it fits laptops.
  - From its minor points: the pinned name is capped by its column, since "Handwritten" filled it to the pixel at 1024, and Rainbow Money has one bullet per product.
  - Left minor: the progress fill's brightness, `text-wrap: pretty` holes in two paragraphs, the 404's three exit styles, and the "development … development" line (the copy pass).
- Declined, as discussed: a loading bar; dates on the title line on Work; a subheading for About (the portrait fills that column); the manager's review as a quote, until there is a public recommendation in their own words.

## Phase 2, round 10, part 2: your changes (16 Dec 2026)
Same branch, after PR #2 was merged.

- **"Let’s talk" plays once.** When the steps come into view they are all dimmed; then each lights in turn while the line above it fills left to right (1.2s a step), ending with all four lit. No loop. On phones each step waits until you've scrolled to it. Under reduced motion they are simply lit. The pace is one value (`--step-interval` in `tokens.css`).
- **The header comes back on scroll up,** on every page, so Projects and Résumé are one gesture away from anywhere. It leaves again on scroll down. Back, it sits on a band of black that fades into the page, so whatever scrolls under it fades rather than being cut. On a case study the pinned side column moves down to clear it.
- **Work is now Projects** (`/projects`, and `/projects/<slug>` for case studies), in the header too. The hero's first button says "See my projects" and goes to the carousel; it said "See my work" and went to Experience. On the home page the dock and the header both say Projects: the dock's goes to the carousel (a summary of the five), the header's to the full list.
- **The hero's sides are click zones** with a mouse: over the left or right quarter the cursor becomes a round arrow, and a click goes back or on. Touch keeps the swipe.
- **Case studies: the summary is the story's lead.** It moved from under the title to the top of the right-hand column, level with the art, at the lead size in white. That fills the space beside a short title like "Lucy" and puts more of the story on the first screen. A strict two-column page was declined: a long title in four columns stacks into a tower ("Handwritten equation solver"), and the left column already holds the art and the facts. Phones are unchanged.
- **"From projects to production."** "Proofs" assumed the reader knew a mathematician's meaning; "projects" says what the cards are. The size cap was reworked for the longer first words.
- **Projects on the home page:** the GitHub line is gone and "View all projects" is centred under the carousel.
- **Expedia:** the lead sentence is back to "I built and shipped COMET…", without the share of a team of three, which read as bragging. The measured figures (106, $0.10, 15 s and 24 s, 20%, and Rainbow Money's 40%) are bold in white, reading "no highlights on the numbers" as wanting them. Easy to undo if you meant the opposite.
- **A visitor counter: not now, and not public.** Analytics come at deploy time with Cloudflare Web Analytics (no cookies, no banner); a public counter would need a backend and reads as a template feature.
- **Blind critique (r57).** It confirmed that the lead beside the art and the centred button work, and that "From projects to production" tells the story. From its points:
  - **Applied:**
    - The steps were too slow at 2.4s each (about 10s for all four); now 1.2s. On phones each step waits until you've scrolled to it, so steps 3 and 4 no longer light off screen.
    - About's pinned title (and the journal's years) sat under the returning header. Everything sticky now clears it.
    - The bold figures had no single rule ("106 Airflow pipelines" with its words, "15 s" without its 24 s pair). Now only the number and its unit, the measured ones, on first mention, Rainbow Money's 40% included.
    - The lead is white on phones too.
    - "scikit-learn" no longer breaks at its hyphen.
  - **Declined:**
    - Ending the sliding line with "production" on the right margin: with this line length that leaves "projects" sliced at the left edge, and the rule is that no word is cut.
    - An "empty" phone card: a capture artefact. Captures of the screen show the art even 30 ms after jumping to the section; only a capture taller than the screen, which resizes the page for a frame, missed it. The screenshot script now always draws the arts. A second pass found nothing material.
  - **For you:** on the home page the header and the dock both said Projects. The critique suggested "All projects" in the header; you agreed, and it is done in part 3.
- **Tests:** new ones for the header's return, the hero's click zones and the steps (and the steps under reduced motion). 87 pass, 11 skipped by design.

## Phase 2, round 10, part 3: your changes (17 Dec 2026)
Same branch.

- **"All projects."** The header's link and the page are named "All projects", so on the home page it no longer reads as the dock's Projects.
- **A slimmer header when it comes back:** the name alone on half the padding, about 56px instead of 116, with a 16px fade instead of 24. It changes size only while out of sight. The role stays for screen readers, since on the home page the byline is the h1.
- **"Ask my portfolio" fits a laptop's screen.** The console was about 760px tall, so the answer and its buttons ran under the dock on any screen under about 900px. It is now 500–580px:
  - each result is one line, two at most, like a log, with the details left to Experience and the case studies;
  - the answer is a size smaller;
  - the rows are tighter;
  - "Waiting for your approval." sits at the end of its call's line.

  It fits with the dock clear at 1440×790 and 1536×730, the windows that 900px and 864px laptop screens leave once the browser's bars are counted. On a 1366×768 laptop (about 650px of window) the longest two runs still end a little under the dock, and the section scrolls there.
- **"Let’s talk" plays on every visit.** Once the list has left the screen it dims again.
- **Arts draw themselves in.** The carousel's arts were actually still; only the hero's drew in. Now a slide's art draws in as it arrives in the centre, and each art on All projects draws in the first time it comes into view. NovaPlay's piece map fills like a download, and the solver reads the line one character at a time, then works it through; neither had a draw-in before. The case study's art stays still beside the reading. Reduced motion and no script leave every art drawn.
- **Copy:**
  - All projects opens on "Things I’ve built, and the story of how each one works. Have a look around."
  - The equation solver's line now ends "It took third prize at IIT Hyderabad’s Innov-AI-thon." The separate prize line is gone from the carousel, All projects and the case study's facts, so every project has the same parts. The now unused `award` field is removed; the prize stays in the JSON-LD awards.
  - Lucy is "A modular coding agent harness for the terminal.", and her case study says "harness" too (it said "copilot"). **"Model-agnostic" is left out for now:** Lucy's public README says "GPT-5.4-mini powered", lists "Additional model providers" under Roadmap, and `config.py` supports only OpenAI. A recruiter who opens the repo would see the claim contradicted. It goes in once multi-provider support is in the public repo.

- **Blind critique (r58).** It confirmed the slim header, the console fitting the laptop windows, the approval on one line, the solver's draw-in, and the prize inside the solver's line.
  - **Applied:**
    - Console results wrapped at about 470px of the console's 540 (a 62ch cap), each wrap costing a row; side by side they now take the whole column.
    - "k-NN" broke at its hyphen; "JEE Advanced" and "IIT Hyderabad" split across lines.
    - A half-seen art card sat blank until 40% of it showed; arts now start drawing as soon as any of them is on screen.
    - "third prize", written out, in running prose.
    - The All projects intro is balanced, so "a look around." doesn't drop to a line of its own.
    - One verb for the way to the list: "See all projects" under the carousel too.
  - **Left for later:** Lucy's art as the sparsest image on All projects (the art pass), "AIR 2415" in the console against "All-India rank 2,415" in About (the console keeps a log's shorthand), the phone header's spacing with four items, and scrolling to the answer on phones after a run.

## Phase 2, round 10, part 4: the journal in the header, and arts on every visit (17 Dec 2026)
Same branch.

- **Journal is in the header now,** after All projects. Until the first entry is published, `/journal` is a coming-soon page in the 404's layout: "The first stories are on their way.", a line on what the journal is for, and the ways on (home, All projects, get in touch). It carries `noindex`, so search results never show an empty page, and the list replaces it by itself once an entry is published. The name stays "Journal": it fits life stories, and a blog-style post works as a dated entry.
- **A reusable coming-soon page.** The 404's layout is now `src/components/Notice.astro`. Any future page can go up before its content: make the page, render `Notice` with its own heading and line, and pass `noindex` to `Base` while it's empty (README, "A page before its content").
- **Arts draw in on every visit, not in a loop.** An art blanks once it leaves the screen and draws in again when it comes back, like "Let’s talk". On All projects, moving the mouse onto a picture whose draw has finished draws it again. The carousel's centre card redraws each time the carousel comes back into view, and while it plays a new card draws in every 7s anyway. A continuous loop was declined: five pictures blanking and redrawing read as images failing to load and pull the eye off the words, and the hero doesn't loop its art either.
- **The phone header.** Four links (Home, All projects, Journal, Résumé) don't fit in a row beside the name under about 470px; even "All projects" alone was wrapping onto two lines since part 3. A row of their own under the name made the header 30px taller and cost the hero its art on Safari-height phones (65px of art at 390×664; none at 360×640). So on phones the links stack two by two, a block the height of the name and role, and the header keeps its 95px. When it slides back in on a scroll up, it is the links alone in one row (52px).
- **`--page-top`:** the five pages that start under the header share one token for their top padding (`--s-10`).
- **Blind critique (r59).** It found the coming-soon page consistent with the 404 at every width.
  - **Applied:**
    - On the home page, the missing Home link left the phone block an L shape. Home is now on every page, fully underlined on the home page like any current page, so the set never changes shape.
    - The phone links were cramped to tap. The rows are 8px apart now, and each link's target reaches into the gaps.
    - The coming-soon line invites a look at the work, but its filled button went home. It is now a solid "See all projects" and "Get in touch"; the header has Home.
    - On phones the 404's three buttons wrapped into ragged rows. They stack now, each at its own width.
  - **Declined:**
    - Text ghosting under the phone's slim bar: that is the header's fade, as on desktop, where a hard edge was turned down.
    - "life outside work": kept as "outside the work", which matches the journal list's own line.
  - **Second pass:**
    - **Applied:** the slim bar's row ran 10px past the margin at 320px, so its gaps tighten below 360px. At 768 the 404 and the coming-soon page sat at the foot of an empty screen; portrait screens now start them under the header, as phones do.
    - **Declined:** lining both link rows up with the name's and the role's baselines. Those lines are 19px apart, under a comfortable tap pitch, and lining up the first row alone makes the header taller, into the hero's progress row. The block is centred on the lockup instead.
- **Tests:**
  - the journal page and its `noindex` while empty;
  - the header fitting at 320, 390 and 1440 on four pages;
  - arts redrawing on each visit and under the pointer;
  - the carousel's centre art;
  - arts staying drawn under reduced motion.

## Phase 2, round 11: the phone menu (17 Dec 2026)
Branch `phase2/mobile-pass`. You weren't happy with the phone header after round 10, so this round replaces it.

- **On phones the header is the name and a Menu button.** The links two by two beside the name read as a form, so on phones (under 600px) they wait behind a "Menu" pill instead. The header keeps its height (94px), so the hero below it doesn't move.
- **Menu opens a sheet over the page.** The bar stays at the top with "Close" where "Menu" was. Under it, the four pages are in large type, low on the screen where a thumb reaches, with the current one underlined. Email, GitHub and LinkedIn sit under a hairline.
  - It is a modal `<dialog>`: focus moves into it and stays there, Esc or Close shuts it, and focus comes back to Menu.
  - The page behind doesn't scroll while it's open. It closes by itself if the screen widens past a phone's, or when you come back to the page with the back button.
  - Opening it fades the sheet in and lifts the pages into place, together. Nothing moves under reduced motion.
- **Back on a scroll up,** the phone's slim bar is the name and Menu (60px). It used to be the four links in a row.
- **Without JavaScript,** the links stay two by two as before. An inline script in `<head>` sets `html.js` before the first paint, so neither version flashes for the other.
- **A fix the old header hid:** the header's height is measured with a `ResizeObserver`, which watched only its content box. On a 320px phone the slim bar changes only its padding, so `--header-h` kept the full height and sticky elements cleared too much. It now watches the border box.
- **Desktop and tablets are unchanged.**
- **Blind critique (r60).** It found no template tells, and the empty top half of the sheet read as deliberate.
  - **Applied:**
    - The current page's underline broke into pieces under "All projects": at this size the line was cut wherever it met the descenders. It now sits below them, unbroken, and its thickness scales with the type.
    - The slim bar's Menu pill looked pinned to the top of the screen, and at full height it outweighed the one-line name. The bar has more padding now (12px).
    - Menu (44px) and the hero's pause button (36px) were two sizes, one above the other at the right edge. Menu and Close are now drawn at the pause button's 36px (a new token, `--control-h-sm`), and their tap area stays 44px.
    - At 320px the GitHub mark sat as close to "Email" as to its own word. Each mark is closer to its word there now.
  - **Declined, for you to decide:** on the home page, scrolling up brings back the slim bar and the dock together, about 140px of a short phone screen. You asked for the header to come back on any scroll up, and the dock is the home page's contents. If it bothers you on your phone, the options are to keep the dock hidden while the bar is back, or not to bring the bar back on the home page.
  - **Second pass:** nothing material left in the header or the sheet. It spotted one phone issue outside them, now fixed: on a case study, "View it on GitHub" broke over two lines in its half of the facts, with its mark beside neither. On phones, Code now takes a row of its own, and so does Built with when a team shares When's row.
- **Tests:**
  - the Menu button fits beside the name at 320 and 390 on four pages, and the four links fit inside the sheet;
  - the sheet: focus on Close, the current page marked, the page behind held still, no serious axe findings, Esc and Close each shut it with focus back on Menu, and it closes when the screen widens;
  - without JavaScript, the links show in the header and Menu doesn't;
  - the tests that read the page links on a phone now open the sheet first.
- **Screens:** `.screens/r60` (the sheet and bars in `menu/`, the round-10 phone header in `before/`).

## Phase 2, round 12: a night sky, the comet, Experience photos, scrolling by project, launch prep (17 Dec 2026)
Branch `phase2/sky-and-demos`. You asked for life on the plain black stretches, as Uber's careers page has.

- **A night sky** (`src/components/Sky.astro`) runs behind "From projects to production" and on through Experience, fading out into Projects.
  - Three kinds of star, all small and all blinking: discs, glows, and spikes whose four long limbs glint out and back. The first sparkles read as the Gemini logo, and a limb left still read as a stray "+".
  - In Experience each block of text sits on a soft black plate, so no star lands inside a word.
- **A comet into Experience,** for COMET, each time the page comes down onto the Expedia row.
  - It starts small, high and a little left of centre, runs right above the row's sentence, rounds a wide bend near the right edge, then swooshes left, growing, and thickens once past the bend.
  - Its pace comes from the curve: it eases into the bend and speeds out of it, played through the Web Animations API.
  - It flies in front of everything. Flying behind the words was tried; you preferred it in front, since it is there to fill the screen.
- **Photos of you at each job** in Experience: by a wall mural for Expedia, and on a terrace for Rainbow Money, graded like About's. Declined: the webcam frame cropped to you (you found it poor), the desk photo, and the mirror selfie.
- **All projects scrolls a project at a time** on a desktop: one wheel notch or key press brings the next project in whole (`glide.ts`, blocks). The layout is unchanged; a version with one project per screen changed it, and was reverted. Trackpads and phones scroll natively, as everywhere.
- **Case studies keep the art in view:** the title comes back above the art, and the art and facts stay beside the write-up. On a short screen the title is a step smaller and the art shrinks to fit.
- **Demo videos:** none of the project videos is ready to show. The NovaPlay demo linked from the résumé shows the desktop around the app, and should be re-recorded before the résumé goes out with the site. The solver video is low quality.
- **Launch prep:** you bought aryanbodhe.com on Cloudflare. `wrangler.jsonc` deploys the built site as a static Worker (Cloudflare's docs send new Astro sites to Workers, not Pages); `wrangler deploy --dry-run` reads all 71 files.
- **The Amex design is a project now, coming soon.** "Card servicing agent" comes last on All projects with a "Coming soon" pill and a "Read the preview" button, and has a short page: what it does, that you designed it for the American Express hackathon, and a "Coming soon" note for the write-up. It has no Code link (no public repo yet), its stack reads "Planned stack", and it stays off the home page's carousel. Its art is new (`handoff` in `gen-art.mjs`): requests meet at one agent and go out settled, and one goes to a person in yellow. The month is July 2026; say if the hackathon ran in another month.
- **About:** the two `[bracket]` sentences are cut, as you asked.
- **Header:** only the page you're on is underlined. The others lost their dimmed underline at rest and underline only under a mouse.
- **Share cards:** `og.mjs` still hid the case study's art, which now sits inside the sticky column, so the cards came out without it. Fixed, and the new project has its card. The other cards are unchanged.
- **Checks:** `astro check` 0/0/0, build, Playwright (counts in the PR). New tests: every star blinks, the comet's flight and its re-trigger, All projects moving a whole project per notch, and the coming-soon row and page.
- **Screens:** `.screens/r67`–`r70`.
- **Not yet run:** the blind critique of this round.

## Live-site check (18 Dec 2026)
On `phase3/live-check`.

**Lighthouse 12.8, mobile, on https://aryanbodhe.com.** The plan's targets are Performance ≥90 and the rest ≥95.

| Page | Performance | Accessibility | Best Practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| Home | 94 | 100 | 100 | 100 | 2.6s | 0ms | 0.001 |
| `/projects/lucy/` | 98 | 100 | 100 | 100 | 1.9s | 0ms | 0 |
| `/about/` | 96 | 100 | 100 | 100 | 2.4s | 82ms | 0 |
| `/projects/` | 98 | 100 | 100 | 100 | 1.0s | 126ms | 0 |

- **Applied:**
  - `public/_headers`: everything under `/_astro/` (hashed scripts, styles, fonts and images) is cached for a year as immutable. It was `max-age=0, must-revalidate`, so every page view rechecked each one.
  - About's photo, the page's largest element, loads eagerly with `fetchpriority="high"` (it was lazy), and gains a 720px size, because a phone fetched the 960px file to show it at about 650 device pixels.
- **Left as is:**
  - The long-cache and legacy-JavaScript flags are Cloudflare's analytics beacon, not ours.
  - The home page's HTML is 494 KB uncompressed (51 KB sent) with 5,790 elements: each code-drawn art is inlined several times (hero, proofs cards, carousel). It still scores 94. Sharing one copy per art is a refactor for later; the arts' CSS animations need the paths in the page.
- **Search Console:** the page is indexed. Its "2/12 couldn't be loaded" are the font (it loads fine: 200, `font/woff2`) and the analytics beacon. That "Other error" means Googlebot didn't fetch them during the test, not that they're broken.

**Aryan's asks during the check (18 Dec)**
- **A sideways scrollbar at the top of every page** (Windows and Linux, where scrollbars take room): the header's backdrop band was `100vw` wide, which is wider than the page by the scrollbar, and at the top of the page the header is part of it. Once the header was fixed to the screen it no longer counted, which is why the scrollbar went as soon as the header left. The band is now drawn only while the header is fixed (it was invisible at the top anyway). Checked in Chrome with real scrollbars: 5px of sideways overflow on every live page, none on the branch.
- **About in the header:** Home, All projects, Journal, About, Résumé, on every page and in the phone's Menu sheet. Five links broke "All projects" over two lines at 600px, so the Menu button now takes over under 700px (it was 600px). Without JavaScript, phones show the links as a two-by-two block; Home is left out of it, since the name beside it links home and a third row ran into the hero's progress bars.
- **Ask my portfolio:** each answer in the automatic sequence now stays 2.5s before the next question, the same for every answer. It was 2s, or 300ms a word if longer: 2.7s after the first answer and 3.9s after the second.
- **About's title above the photo:** once "About" has scrolled off the top, it opens above the photo with the progress line under it, as a case study's title does above its art (desktop only, where that column stays in view). The case study and About share the script (`src/scripts/title-past.ts`). The side column still fits the screen at 1024×768, 1280×720, 1366×768, 1440×900 and 1920×1080.

**Blind critique of the live site (r80; the branch's screens are in `.screens/r81`).** This is the critique owed since round 12, run on https://aryanbodhe.com at 390, 768 and 1440, on every page.
- **Applied:**
  - **"trade-offs"** in the Expedia entry broke after its hyphen at 768px; a word joiner holds it together.
- **Declined, artifacts of the capture:** a blank Lucy card in the carousel, grey picture slots on All projects and in Experience, and dim Let's talk steps. Each art draws in once it is seen, and each step lights in turn; captured again after waiting, all of them were drawn and lit.
- **Declined, deliberate:**
  - the Ask console standing mostly empty while a run plays on a phone: it keeps each run's finished height, so the page doesn't jump between the runs of the sequence, and it fills in about 3 seconds;
  - Journal in the header with no entries yet: Aryan's call;
  - the card servicing agent's present tense ("runs on Kubernetes", "streams to an audit ledger"): the page opens by saying it is a design rather than a running system, its stack reads "Planned stack", and present tense is how a design document describes the system it designs. Aryan can ask for "would" instead;
  - the play controls ending on the centre slide's edge, the Featured pill and the four entrance exams: earlier decisions.
- **Left for later:** the repeated thesis ("safely", "a person in charge", "asks before it acts") across sections, and some filler lines, for the copy pass; Experience's spacing on phones (phones aren't a focus for now); the About photo's size at 768px; about 400px of black above Let's talk at 768px; Lucy's art panel being a different grey on the carousel and on All projects.
- **Its verdict on looking AI-made:** none of the banned tells.
- **Hero slide 3, desktop, Aryan's call:** the critique found the flight map running under the end of the headline (Los Angeles against "the", routes through "use it."), at most desktop sizes. A smaller map, measured at 36 sizes to keep clear of the copy and checked by a second critique round, was built and then dropped: Aryan preferred the full-size map, overlap and all ("more character"). The map stays as it is on `main`.

## Small fixes from the To-Do (18 Dec 2026)
On `phase2/todo-small-fixes`.

**Applied**
- **Google's favicon:** Google showed a globe beside the site in its results. It shows a site's icon only if it is a multiple of 48px square (or an SVG), and the first icon the page linked was the 32px `.ico`. `scripts/icons.mjs` now writes a `.ico` holding 32 and 48, and `Base.astro` links the 192px PNG too. Google fetches icons on its own schedule: requesting indexing of the home page in Search Console after this merges is what speeds it up, and it can still take days or weeks.
- **Arrow keys:** left and right move whichever carousel (the hero or Projects) crosses the middle of the screen, without clicking into it first (`src/scripts/arrow-keys.ts`). Not while typing, with a modifier, or under the menu sheet; the carousels' own handlers still take the keys when focused.
- **"AI engineer" in the slim bar:** the role stays under the name when the header slides back in on a scroll up. The padding and the 16px fade are unchanged, so the bar stays as tight as Aryan asked.
- **Ask my portfolio:** the questions now play one after another the first time the console comes into view. Each answer stays on screen for 2s, or 300ms a word if that is longer. A pointer over the console, keyboard focus inside it, or the console off screen holds the next question; picking a question or Replay ends the sequence. Aryan's answers:
  - the order is now shipped, then "How does he approach a problem?" (was "How does he think?"), then "Can he build an agent for my team?", so it ends on "Approve and book";
  - the rank is spelled out as "All-India rank 2,415", as on About.
  - The console keeps each run's finished height on every layout now (it did only side by side), so the page below doesn't jump between runs; on a phone the three runs finish within about 10px of each other.
  - On a phone, when a question someone picked finishes below the fold, the page brings its end up, but only if they are still watching the console. It never scrolls during the automatic sequence.
- **Let's talk:** a Design step, second of five, with Aryan's approved text. Under 1200px each step is a row: number and title on the left, text on the right. Five columns were about 22 characters a line at 1024px, and two by two left the fifth alone.
- **Play button:** on phones the empty progress ring showed a hairline tick at 12 o'clock while paused; the ring is now hidden while paused.
- **Résumé:** `public/resume.pdf` is Aryan's export of 18 Dec, which settles the Rainbow Money title as "Founder’s Office Intern", as the site says. Its only change from the 17 Dec export is that line. It is phone-free, titled "Résumé | Aryan Bodhe" with Canva's design IDs and working name dropped from both the Info dictionary and the XMP, and it renders pixel for pixel as his export. Its links are unchanged, so the NovaPlay demo link is still the old video.
- **About:** the photo stays in view with the facts beside the story, as on a case study (Aryan's To-Do); on a short screen it narrows so the column fits (`--about-side-rest`). Checked at 1440×900 and 1280×720: it holds 32px from the top while the story scrolls and leaves with its end.
- **Settled by Aryan:** the card servicing agent stays Aug 2026; no visitor counter; no block-by-block scrolling on other pages for now; the résumé's NovaPlay link and Lucy bullets stay as they are for now; the gate-3 calls are closed as they are (phones aren't a focus for now).

**Not done:** the comet item. Aryan moved it to Deferred ("Let this be for a while unless people actually find it awkward"); a version that kept the comet to the Experience section was built, then reverted.

**Blind critique (r78)**
- **Applied:** the steps as rows under 1200px.
- **Declined, Aryan's own calls:**
  - the comet's path and flying over the words (both his choices; see `docs/design.md`);
  - a longer header fade (he asked for tight margins).
- **Declined, it reads fine:** "Lucy" sitting under the slim bar's lockup on the same left edge. The case study's column clears the bar and its fade, and the title's display size keeps it from reading as part of the name.
- **Declined, nits from before this branch:** Experience's company, title and dates spaced to the photo's height on phones; stars beside bullets; the filled play icon beside stroked chevrons; the steps' small numbers; "Copy email" beside the visible address.
- **Second round, on the rows:** nothing material. Its nits (a narrower title column above 900px, equal padding above and below each row, the number beside the title) are taste, left as they are.

## The card servicing agent written up, Lucy pinned, year lines (18 Dec 2026)
Branch `phase2/amex-writeup`.
- **The write-up:** a full case study from Aryan's hackathon deck (kept in his gitignored `local/`):
  - how a request moves, in five numbered steps;
  - when a person takes over, with a sample handover record;
  - the audit record, the running cost, and limits and assumptions.
  
  It is a design rather than a running system, so `design: true` keeps "Planned stack" on its page and "Planned:" on All projects, and it has no Code link. It is dated Aug 2026, Aryan's recollection (the deck carries no date). Its summary now ends "…with the whole conversation attached", and its share card is redrawn.
- **Order:** `order` is gone. Projects follow `src/lib/projects.ts` everywhere: pinned first, then newest first by the month each ended (the month it started, while ongoing). Aryan asked for the pin: by date the card servicing agent (Aug) comes before Lucy (Jul), and he wants Lucy on top. It is second on the home carousel now ("1 of 6").
- **Year lines on All projects,** Aryan's idea: "2026", then "2024–25" (a year with one project shares a line). Details are in `docs/design.md`.
- **Stack lists** keep a short last word with its name ("Amazon S3" broke on phones).
- **New art (`handoff`):** the card itself, as the flight map is the US.
  - It shows the card's chip, its personal details redacted to dots, and a dashed replacement behind it.
  - Under it is the case study's example: the limit filled to $5,000, with the $10,000 asked for dotted in yellow, waiting for a person.
  - It replaced the fan of requests through one agent, which could have stood for any agent. A line map of the workflow was tried in between and dropped.
  - **Shade:** Aryan picked the outline at 65% white, between a bright version that outshone the other arts and one at the flight map's level that looked faint.
  - **Share card:** it gives this art a box clear of the title, since a solid card faded behind the words read as a collision.
- **GitHub:** Aryan turned on "Automatically delete head branches" (18 Dec), so a merged PR's branch goes by itself.
- **Reviews:** three blind critique rounds; screenshots are in `.screens/r71` to `r74`.
  - **Applied:** numbered steps, the "Planned:" label, copy that said the same thing twice, the summary's ambiguous ending, and a sample record wrapped to fit a phone.
  - **Declined:**
    - dropping the star from "Featured" (existing and signed off);
    - pulling "$236 a month" out as a big figure (banned);
    - the half-width stack column on phone case studies, and text-wrap choices (site-wide, not this change).
  - **Round 3 found nothing material.**
- **Noted for the live-site check:** on phones the carousel's paused play button shows a white tick at 12 o'clock (its progress ring at zero).
- **Checks:** `astro check` 0/0/0, build, Playwright 125 passed and 21 skipped by design.

## Project cards that fit any screen (18 Dec 2026)
Branch `phase2/carousel-fit`. What Aryan reported:
- on his 13.3-inch laptop at 100% zoom and above, the cards cut their text off;
- on his iPhone 14 held sideways, every card cut its title, and sometimes its text;
- once that was fixed, the cards were taller than the screen.

The rules are in `docs/design.md` (Projects).
- **Never cut:** 16:10 is now the card's least height, held by a strut beside the copy, so a card whose copy needs more grows. It was `aspect-ratio`, which Chrome grew to fit the copy and Safari didn't: that is why only the iPhone cut every card.
- **Laptops:** the frame stops at `--slide-min-h` (25rem) and runs on past a short screen, as Experience does; at its foot "See all projects" clears the dock (checked at 1024×545, 1280×681 and 1440×789). The frame now starts at 64rem wide (it was 641px), where the copy's column fits that height; narrower windows flow like a tablet. In Safari a size container's auto row came out as if empty (cards 0 tall, or outside the track), so the track has one explicit row and each card centres itself in it.
- **Phones held sideways** (landscape, 30rem tall or less):
  - the card is nearly full width and its copy takes 62% of it (it was 46%);
  - its least height is the screen's less 64px, so only the copy sets the height;
  - under 22.5rem tall the copy takes 70%, so it keeps its spacing; only the padding above and below it steps down.
  
  iPhone 14: 696×326 full screen, 696×276 with Safari's bar, 611×276 with the bar and the notch's inset. SE with Safari's bar: 536×311.
- **Phones upright:** every card is as tall as the tallest, so "See all projects" no longer moves as the cards turn (the gap under the shorter ones was up to 112px), and the card's button spans its column.
- **Tests:** no card cuts its copy, at 12 sizes; on a phone held sideways every card fits the screen's height, at 5. Checked by hand at 25 sizes in WebKit (Safari's engine) and Chrome.
- **Left as is:** two sizes still have cards taller than the screen, with nothing cut: a first-generation iPhone SE held sideways (568×320), where the art stacks over the copy, and a 700×500 desktop window.
- **Blind critique (r83, the carousel at five sizes):**
  - **Applied:**
    - on the shortest screens the copy's spacing had been squeezed (about 12px from the line to the button, against 24px at 844×390); the column widens to 70% instead, so the spacing holds;
    - the neighbours showed as 15–20px slivers on phones held sideways; the peek is `--s-6` there now (it was `--s-5`).
  - **Declined:**
    - at 1024×545 (a laptop at 125%), where the frame is taller than the screen, scrolling to its foot leaves the card's top above the screen. A lower least height would cut the longest copy again, since a card can't grow in a size container; at the frame's top the whole card shows, with the title;
    - the laptop copy column (46%, about 300px at 1280) being narrower than a phone's held sideways: that is the signed-off laptop layout, not part of this fix. Aryan's call;
    - on upright phones the spare height sits between the line and the button, so the button stays in one place as the cards turn. The critique wanted it given to the picture; a taller picture panel would crop a photo to a portrait slice (NovaPlay's TV falls off it);
    - nits: "credit-card" breaking at its hyphen (an ordinary break), and the laptop neighbours' brightness (unchanged by this branch).

## Scene photos in the project cards (18 Dec 2026)
Also on `phase2/carousel-fit`, in its own commit. Aryan found the carousel too plain and monotone, and wanted bright, lifelike pictures in it, as on Uber's careers carousel. His direction: generated scenes that show his work in use, such as a couple on a sofa with NovaPlay on the TV. He generated them himself, and picked these after a trial on his machine.
- **What shows:** Lucy in a terminal at an evening desk, the routes map on a laptop at a night window seat, NovaPlay's logo on a living-room TV, the solver on a tablet, and the ball tree as glowing nested spheres. The card servicing agent keeps its drawing until it has a scene. All projects and the case studies keep the drawings.
- **Said to be generated:** "The scenes are AI-generated." under the carousel, and every alt text starts "A generated scene". A test checks both.
- **Files:** `src/assets/scenes/<project>.jpg`, 2720×1530, without metadata. The generator's mark was removed from each, at Aryan's request, on the condition that the site credits the scenes.
- **On the card:** each photo fills it, shaded from the left and at the foot for the copy. The line is white on every card, as in the hero. The solver's is the one daylight photo, so its shade is deeper and runs further. On phones held sideways the shade runs as far as the wider copy. On upright phones the photo is the panel above the copy, fading into the card, and the title sits on the fade. The credit is a caption under the cards, on the centre card's left edge.
- **Tests:** the centre-art test now moves to the first card with a drawing (Lucy's has a photo).
- **Blind critique (r84, then r85 after the fixes):**
  - **Applied:**
    - a deeper shade across the copy's column (Lucy's terminal lines and the flight window's city lights showed through the line), and the deeper one for the solver;
    - the line white on every card (one card in grey looked unfinished among the photos);
    - the credit moved from under "See all projects", where it read as that button's caption, to under the cards;
    - the ball tree's crop moved right, so the sphere is whole on phones.
  - **For Aryan (raised in both rounds, or needing new scenes):**
    - on upright phones the spare height of the shorter cards sits between the line and the button (up to about 140px), so the button keeps its place as the cards turn. Both critiques wanted the copy kept together at the foot, with the spare given to the picture: that crops a photo to a tall slice (NovaPlay's TV falls off it). The other choice is to leave the spare between the photo and the title;
    - the laptop copy column (46%) runs to five or six short lines, and at 1440 "Flight pricing model" and "Card servicing agent" break onto two. A wider column would fix it, over more of each photo;
    - photo detail behind the copy (Lucy's terminal, the solver's equation): the cards crop too little of a photo for a new position to move its subject clear, so the fix is Round 2's regenerations, with the subject in the right half;
    - the ball tree's neon render stands apart from the four night interiors, and the card servicing agent's drawing card reads as a missing photo, until it has a scene;
    - declined: Lucy's own "LUCY.AI" banner on the photo's screen beside the title (it is Lucy's real banner).
- **Still open (Aryan):** better versions of some scenes. Lucy's laptop should move into the right half, and the solver could become a laptop scene like the others; the card servicing agent has no scene yet.

## Lucy's art: the spiral (18 Dec 2026)
Also on `phase2/carousel-fit`. Lucy had the sparsest drawing on the site, a ten-span trace of one request. Aryan reviewed four concepts and five placements of the favourite (drafts on his machine, not in the repo) and picked B4, the spiral from the corner, for Lucy and for hero slide 1, which used Lucy's trace.
- **What it is:** one Lucy session as a spiral, a lap per turn of the agent loop, from the centre outwards. Within a lap the angle is that turn's share of time: model calls bright, tool runs dimmer, waits for a person dotted. The last lap ends on a shell command still waiting for approval, the one yellow mark. The tools and the approval rule are Lucy's; the timings are illustrative, from a seeded generator. `scripts/gen-art.mjs` writes `loop.svg` and `loop-portrait.svg`; `spans.svg` and its portrait are gone.
- **Hero:** the spiral comes from the bottom-right corner, and the yellow end lands just after "act." at 1024–1920 wide. Its rings ran under the caption and the progress bars, so on desktop the caption now carries a soft black shade, from its top to the dock's foot and out to the screen's edge. It also hides the spiral's centre, which sat beside the pause button and read as a control. Where no art reaches (the other slides), the shade is black on black. New caption: "One session of my coding agent, Lucy, as a spiral: a lap per turn of its loop, the last one still waiting for approval."
- **Phones:** off a corner, the spiral showed as a slab cut hard at the band's top and foot, so the phone frame has the spiral rising whole from the band's foot instead, at the column's width.
- **How it plays (Aryan's idea):** every lap spins into place round the centre, alternate laps turning opposite ways by different amounts and at different speeds, so they lock into line together and the seam forms last (half a turn to a turn and a half each, over 2.6–3.8s, after Aryan asked for more turning, slower). Then the yellow traces its path dot by dot and the ring lands with one ripple. It settles and stops, so nothing turns while the page is read. Checked in Chrome and WebKit, on the hero, the phone frame and the All projects thumbnail.
- **Blind critique (r86, fixes in r87):**
  - **Applied:**
    - the share image's headline is a size up, and the yellow wait ran behind it, so the spiral moves right there;
    - on a short phone (Safari's toolbars) the band cropped the spiral to a strip without its centre, so it is drawn smaller to fit, as the map is;
    - on portrait tablets the spiral sat low against the copy under a black gap, so it moves up;
    - the shade's top edge showed as a straight line at 1920, so it is now a blurred box.
  - **Declined:**
    - "it doesn't read as a spiral on desktop, only outer laps; rotate it, thin the strokes, close the seam": that is the B4 placement Aryan picked, and the spin-in now shows the laps as a spiral before they lock;
    - the ring close to "act." at 1280 (about 25px): the placement is the point of B4 (at 1920 the tail is about 50px clear);
    - the dotted tail dimming as it runs down into the hero's shade, the dim laps under the dock's end, and the proofs card being heavier than COMET's: minor, and the same weights Aryan reviewed.
- **Elsewhere:** All projects, the case study and the proofs card show it; the carousel keeps Lucy's scene photo. `public/og.png` and `public/og/lucy.png` are re-rendered (the other cards came out unchanged).
- **NovaPlay's scene** is Aryan's updated picture (only the app's logo on the TV), its generator mark removed like the others.
- **Checks:** `astro check` 0/0/0, build, Playwright 136 passed (one carousel autoplay test failed once under load in an earlier run and passed six runs on its own). Screens in `.screens/r86` and `.screens/r87` (with animation frames).

## Friends' reviews: the header, About on the home page, Ask, links and big screens (19 Dec 2026)
On `phase2/review-fixes`. Aryan collected two friends' reviews (his notes, not in the repo), Claude gave a verdict on each point, and he agreed to these, with his own changes on top.
- **The header and the dock repeated each other.** The dock is the home page's table of contents, and the header holds only what isn't a section of it: All projects, Journal and Résumé. Home went (the name goes home), and so did About. "All projects" stayed: the carousel now shows four projects, and a case study or the journal has no dock.
- **About is only on the home page.** `/about` redirects to `/#about` (a meta refresh with `noindex`, left out of the sitemap). The section is one row: the title and the standing photo on the mountain ledge, pinned on the left while the intro, the E-Cell and TEDx sentence, the languages and the education ledger (`#education`) go by. Aryan dropped the Atal Tunnel portrait ("only keep the standing photo there"). Its files left `src/assets/photos/`; the sources stay in `local/`.
- **The carousel shows four projects:** Lucy, the card servicing agent, flight pricing and NovaPlay, each marked `carousel: true`. The equation solver and the ball tree are on All projects. Six slides at 7s made a 42s loop that few saw through.
- **Ask my portfolio said too little about what was playing.** The intro now says it ("Watch an agent answer questions from my work, or pick one yourself."), each question offers "Ask", then shows "Answering" and "Answered", and the console's header line is the question being answered, with "2 scripted tool calls" beside Replay. A row of its own for the question made the frame taller than a 768px laptop, so it went.
- **Email did nothing on click** on a computer without a mail app. The footer's and the phone menu's Email links copy the address and say "Copied" (`src/scripts/copy-email.ts`, one listener for the page).
- **Links that leave the site open in a new tab,** with `rel="noopener"` and "(opens in a new tab)" for screen readers. That covers GitHub, LinkedIn, the booking page, the résumé and each project's code, and Markdown links too (`src/lib/new-tab-plugin.mjs`, a Sätteri plugin: Astro 7.5's Markdown processor doesn't take rehype plugins). `@astrojs/markdown-satteri` is now a direct dependency, pinned.
- **Case studies and journal entries have a real back button,** an outline pill with a back chevron: "All projects" and "All entries" (Aryan found the old text link small and dim).
- **The pause button's ring is brighter** (`--line-ui`).
- **Big screens:**
  - the page box is 1680px wide (it was 1440);
  - on a desktop the type grows with a taller screen, up to 125% (1080p gets about 19px, 1200px-tall screens 20px). Centring each section's content was tried beside it, and Aryan chose the scaling;
  - the last section and the footer share the last screen;
  - the hero stops at the page box. Aryan, at 50% zoom, saw the hero's spiral run past the header into the margin, so the hero is capped at the box and its art is cut there; a test reads the margins' pixels beside it at 2560 and 3840 wide. Everything else keeps running to the screen's edge, as he asked once he'd seen it cropped: the proofs line, the sky and the comet, and the carousel's neighbours. (For a while the comet kept to the box too, and its head came to rest in the margin, still on screen; a test now checks it leaves the screen.)
  - the type scaling pushed the hero's "that" into the ring at the end of Lucy's spiral from 1920×1200 up, so the headline's cap is now a share of the hero's width, not the screen's (19px clear, against 15px at 1440×900). A test holds the gap at five sizes.
  - on a big screen the project card was held by its width and the spare height opened up around it, 123px between the card and its caption at 2560×1440 (192px on main). The track is now no taller than the widest card, and the spare goes under "See all projects".
- **Held, by Aryan's call:**
  - the hero stays at 7s a slide: longer and people scroll on without seeing the other slides, and the arrows and pause are there for reading;
  - no database for the journal: Markdown in the repo does the job until there are live features;
  - the page box stays a fixed 1680px. Claude suggested setting it in rem so it grows with the type (to 2100px at 2560×1440, margins 230px instead of 440), since between 1680 and about 1820 wide the type grows inside a box that doesn't, which is what pushed "that" into the ring. Aryan kept the fixed box: growing a little, then stopping with wider margins, is the right model, and the narrower look on a 27-inch screen stays.
- **Known, and older than this branch:**
  - the hero stops growing at 1200px tall, so on a 1080p screen at 50% zoom Ask shows under it;
  - on a portrait monitor wider than the page box (a 4K screen turned upright) the hero art is drawn small at the top right.
- **Checks:** `astro check` 0/0/0, build, Playwright 139 passed and 29 skipped. Screens in `.screens/r88`, with big-screen shots named `wide-*`.
- **Blind critique (r88):**
  - **Applied:** the gap between the project card and its caption on a big screen, and "that" against the spiral's ring (both above).
  - **Declined:**
    - "on big monitors the box cuts the art off like a rendering fault": Aryan asked for the hero's art to be cut at the box, and saw the rest run out; only the hero is cut now;
    - the hero art drawn small on phones at Safari heights: the r86–87 call (cropped to fit, it lost its centre), and phones aren't the focus for now (gate 3);
    - Lucy's terminal text behind the card's copy at 1366–1440: logged for Aryan since r84; the fix is a regenerated scene with the laptop in the right half;
    - by design: the carousel's controls on the centre card's edge, the phone card's spare height above its button, the phone console keeping its finished height while a run plays, full-width answer buttons on phones, and the dock's narrower letters at 360px;
    - "Experience's photos empty at 768": the capture ran before they loaded; they load.

## The journal's art: the aurora (19 Dec 2026)
Branch `phase2/journal-art`. The journal had no art. It now opens under a night sky: the view north from Rohtang Pass on 11 May 2024, when the northern lights reached Ladakh. The details are in `docs/design.md`, in the journal paragraph and under Motion.

**How it was chosen.** Drafts in `local/drafts/journal-art/` went through:
- the pass by day;
- the view with star trails;
- a moonlit night;
- a clear starry night;
- the aurora.

Aryan cut it to the starry night and the aurora, at 1×, 1.5× and 2× pace, and chose the aurora at 1.5×. The list will become an index of thumbnails, with each story on its own page, and the art works for both.

**What his review changed:**
- **The outline stays bright.** A dimmed skyline was tried, to calm the art behind the words; Aryan rejected it, because the bright outline is the look.
- **The words stay on the first screen.** A layout that pushed them below the fold was rejected. The art takes the room above the heading instead, and the heading is capped at `min(--step-4, 11svh)`.
- **The aurora spans the whole width.** It first moved only in the middle. Now every strip has its own wave and rise.
- **No lag.** The full scene made the browser lag. Every moving part is now its own HTML box, animating only opacity or transform. Measured with Chrome's own counters at 1440×900, as main-thread share (median of three runs):

  | | Before | After |
  |---|---|---|
  | Aurora, drawing in | 40–50% | 18–25% |
  | Aurora, settled | 11.6% | 0.1% |

  The starry night, before it was dropped, went from 21% to 0.1%.
- **No gaps where the light meets the outline.** The aurora's rays now run on under the skyline, behind the land's black, so none show at any point of the rise.
- **The caption stays on desktops, and ends at Ladakh.** The aside saying the aurora's shape is a guess is cut.

**Licence.** The stars come from the HYG database, under CC BY-SA 4.0. The journal's footer credits it (the footer's new `credit` slot). The generated `src/assets/art/journal-aurora.json` carries the same licence in its `about` field. The terrain is SRTM, in the public domain.
- If you'd rather have no credit line, the stars can come from the Yale Bright Star Catalogue instead. It is public domain, but has fewer faint stars, so the sky would thin out.

**Fixed on the way:**
- Under reduced motion, the ridges and the skyline used to stay hidden for their delay. Every animation now sits inside `prefers-reduced-motion: no-preference`.
- A stray line at the bottom right, from a ridge closed inside the frame.

**Tests.** Three new tests:
- **Layout.** At 1210×643, 1366×768, 1440×900, 1920×1080, 2420×1286 and on a phone, it checks that:
  - the skyline sits above the heading and never runs into the header's words (sampled along the path, since its highest peak is mid-page, between them);
  - the caption shows on desktops only;
  - the ways on are on the first screen;
  - there is no sideways scroll.
  - It also checks that the footer credits HYG and that the 404 has no art.
- **Motion.** The life runs on the compositor, with one animation to a box, and under reduced motion the art is still and whole.
- **Phones.** The journal's two ways on share a row, and the 404's three stack.

**Checks:** `astro check` 0/0/0, the build, and Playwright 142 passed and 32 skipped. Screens are in `.screens/r89`. The halo shots are `*-halo.png`, and the phone ways on are `*-actions.png`. They are journal only, the coming-soon page and the list with a draft entry, from a drafts build kept in `local/`.

**Asked on the way (Aryan):**
- **A halo on the words.** Yes: the words over the land carry `--halo`, the page's black close round each letter. It is the share cards' device, and Experience's black plates do the same job. The ridge lines now stop short of the letters (they ran through "their way." on a 13-inch laptop), and since it is black on black, nothing glows.
- **The button's size.** It is consistent: "See all projects" is the site's large button, 52px tall at 17px, the same as the hero's "See my projects" and Contact's "Book a 30-minute call". DevTools' fit-to-window view made it look bigger.
- **"Get in touch" beside the button on phones.** Done. Two ways on now share a row on a phone, and go under each other only on a screen too narrow for both (320px). The 404's three still stack, since three would wrap into ragged rows. A test checks both.
- **"Copied" for the footer's email.** It stays where it is, on the link you clicked. The feedback belongs where the action happened; a pill dropping from the top of the screen is far from a footer link, and it is a stock pattern.

**Blind critique (r89):** "distinctive and well made". Three material items and six nits:
- **Applied:**
  - the caption's last line ("as Ladakh.") is no longer left short (`text-wrap: balance`);
  - the two ways on side by side on phones (Aryan asked the same).
  - a caption on phones, which Aryan asked to try after seeing the critique. It is one short line after the ways on: "Northern lights over Rohtang Pass, 11 May 2024." It fits one line from 360px up. Placed under the art instead, it read as a label on the headline.
- **Declined:**
  - **The art cut hard at the page box on wide screens.** It follows the hero's rule, which is Aryan's call; r88 raised the same about the hero and was declined. A soft fade at the box's edges is possible if Aryan wants it.
  - **More sky on short laptops, with the headline over more of the land.** Aryan asked for the ridges to stay off the words, with the art above them. At 1210×643 there's no room to give: the buttons are 51px from the foot. Fading the top of the aurora further is the dimming he turned down.
  - **A "Journal" label above the line on phones.** It would be an eyebrow label, which the design rules ban. The line under the headline says what the page is, the tab is titled Journal, and the page is `noindex`.
  - **The caption aligned to the list's column, or raised to the art.** It sits at the bottom right, as the hero's caption does.
  - **A straight slope at the lower left.** It's the real mountainside 400 m from the pass, and only shows when the screenshot is brightened 3.5 times.
  - **The headline in three lines at 360px.** It comes from the line's 12ch measure, which the 404 shares.

**Still yours to confirm:** the caption names Rohtang Pass. The drawing really is computed from the terrain north of it, at that place and hour.

## The content pass: deep case studies (20 Dec 2026)
Branch `phase2/content-pass`. Aryan asked for the case studies to "get really technical", and to revise his projects while doing it. Each one was rebuilt from a questionnaire he answered (kept in `local/content/`, gitignored) and from a reading of its public repo.

**The rules he set:**
- A positive image on his own site: two or three considerations at most, written as choices with a next step, and no lists of flaws.
- Real screenshots beside the diagrams, in the text where the words describe them.
- Claude's one firm line, which he accepted: leave things out, but never state what the linked code contradicts. Every claim was checked against the repo, and the ones it didn't back were taken out.

**What each page gained:**
- **Lucy:** a diagram of one turn; the turn's LangSmith trace; the approval gate, with the reason it moved from the prompt into code; skills instead of a longer prompt; the token-counting fix, with the arithmetic; tracing; and six real terminal screens (the trace, the gate, an answer, sessions, login, doctor). The login paragraph covers how the API key is kept: read without echo, stored encrypted in the OS keychain.
- **Card servicing agent:** two diagrams redrawn from his hackathon design (the architecture, and the service workflow ending in three outcomes), each followed by his original from the submission. A new section on where the model stops (the model talks, code decides, and tools that change an account wait for the policy engine). Three example rules, labelled as made up. A section on failures, labelled as thinking since the hackathon. The cost estimate now covers prompt caching. Temporal is out of the stack: it was in the deck by reputation only.
- **Flight pricing:** the pipeline as a diagram, the booking-window chart, the Extended Isolation Forest explained, the three hypothesis tests with their numbers, the model table credited to teammates, and two map screens.
- **NovaPlay:** why he built it (one window instead of a browser, a download manager and VLC, in his college hostel), a flow diagram, a screen of the app, the fullscreen fix, the ad blocker and the library. "Try it" is gone until the repo runs from a clone.
- **Equation solver:** the pipeline with the demo's equation at each step, the cleaning he built, the smaller alphabet, the exponent rule that replaced the centreline, and the result.
- **Ball tree:** the brief and how he took it past the brief to MNIST; a figure drawn by running the project's split and search rules on its two-moons data.

**New pieces:**
- `src/components/diagrams/`: one component per diagram, sharing `diagram.css` (boxes and labelled arrows in real text, so they reflow on phones and read as lists to a screen reader). Yellow appears only on the steps that wait on a person.
- `src/components/Shot.astro`: a real screen in the text, at its own size or the column's, whichever is smaller. Its box is sized before the image loads, so lazy loading never shifts the page (a flaky test found the jump).
- **Reading time** on every case study's facts, on All projects and on journal entries (`src/lib/reading.ts`): words at a study pace (180 a minute; 230 for the journal), plus time for each diagram and screen, rounded up to 1, 2, 5 or 10 minutes. Aryan chose the steps over exact minutes. Today: Lucy, flight pricing and the card servicing agent 10 min; NovaPlay, the solver and the ball tree 5.
- Case studies are `.mdx` now, so a diagram or a screen can sit in the text.

**Still open:**
- Lucy's sessions listing skips sessions with no usage but still counts them, so its rows read 1, 4, 9. The screen on the site has the footer line cropped off and the number column cut out; nothing was redrawn. Once Lucy is fixed, retake the screen.
- Lucy prints the model's Markdown as plain text, so the answer screen shows `###` and `**`. Worth rendering with Rich, then retaking that screen.
- Both fixes, and NovaPlay's small ones, are listed in a `FIXES.md` in each repo on Aryan's PC, for later.

**Blind critique of r91, and what came of it:**

Applied:
- Flight pricing scrolled sideways: a table is not narrowed by `.visually-hidden`'s 1px width, so the fare chart's hidden table widened the page. A `div` now does the hiding.
- The card servicing workflow had "Declined" hanging off the risk step. As in the original, it now declines at the eligibility check, and two outcomes follow the risk score.
- Lucy's sessions screen: the skipped numbers are cut out (above).

Declined:
- Reading times rounded to the nearest minute: Aryan chose the 1, 2, 5, 10 steps.
- One architecture view instead of two: Aryan asked for the hackathon originals under the redraws.
- The narrower LangSmith screen: screens are capped at their natural width so they never upscale.
- Code blocks cut off at 390: they scroll sideways in their own box, as intended.

Later:
- Branch rows on phones: they stack and can read as a sequence. On desktop, no line shows the fan-out.
- Every pipeline uses the same rounded boxes; straight pipelines could be numbered steps on hairlines.
- NovaPlay's only screen is an idle window. The ones with something playing show film names.
- Phone legibility of wide terminal screens, for example by opening them full size on tap.

**Checks:** `astro check` 0/0/0, the build, and Playwright (counts in the PR). Screens are in `.screens/r91` (every case study, All projects and the journal, at 1440 and 390).

## The first journal entry: making this site (20 Dec 2026)
Branch `phase2/journal-making-of`, on top of `phase2/content-pass` (PR #22), which gives journal entries their reading time. Aryan asked for the journal's first entry to be the making of this site, written by Claude in an engaging, story-like voice rather than the case studies' technical one. He wants the journal looking as it should, so he can show it to people.

- **The entry:** `src/content/journal/making-this-site.md`, published (no `draft`).
  - It's written in Aryan's first person. It says he built the site with Claude Code and directed it, which is true, and the decisions it credits to him are his.
  - **Its story:** why he wanted a site of his own; a brief of things not to do; one colour that means "waiting on a person"; treating the agent like a system (rules, handoff, a PR per change, tests, the blind critic); the critic's rounds 7–9 disagreeing about the phone art; the console (with a screenshot of its booking run) and the parked hero clips; launch and the friends' reviews; the aurora; what stayed his.
  - Every fact comes from this file, `docs/design.md`, `docs/hero-video-brief.md` and the git log.
  - It names no friend or teammate, and no company but LinkedIn, Cloudflare and Anthropic.
- **Length:** about 1,045 words and one screenshot, which reads as 5 minutes at the journal's pace (230 a minute, plus 15 seconds for the picture). Adding about 45 words tips it to the next step, 10 minutes.
- **The list with an entry in it** shows for the first time. Two side effects:
  - the header's Journal link now leads somewhere real;
  - the journal test's published branch, never run before, expected no robots tag at all, but indexable pages carry `max-image-preview`. It now checks for no `noindex`, and that the entry links with a trailing slash.
- **Blind critique (r92), and what came of it:**
  - Applied:
    - **Lines ran to about 88 characters.** Mona Sans's `ch` is a wide zero, so `68ch` is wider than it sounds. The entry's column is now `--measure-story` (33em, about 70).
    - **The entry was a wall of grey text that described the yellow without showing it.** A screenshot of the console's booking run now sits under the paragraph about it, with the yellow approval in frame. Images in an entry also got `height: auto`, since their capped width had squashed them.
    - **Stock lines:** the summary's "the code was the easy part", "wasn't a clever prompt. It was…", "taste stops being something you can hand off" and "learn exactly once" are rewritten or cut.
    - **The middle read like a product tour:** the Lucy aside, which needed an explanation, and the sky's performance numbers are cut.
    - **Grammar:** the mail sentence's "which" pointed at the computer.
    - **The yellow was explained three times;** now it's explained once, plus the ending.
  - Declined:
    - **The title as a label:** the journal's own template asks for a title that says what happened, not a teaser.
    - **Subheads wrapping early on phones:** they are balanced (`text-wrap: balance`) by design.
  - For Aryan: the list's subtitle (below).
  - Later: case studies run to about 90 characters a line too, at `--measure` (`68ch`). Bringing them near 70 is a site-wide change, so it gets its own branch.
- **For Aryan:**
  - read it for voice;
  - whether to name Claude Code;
  - a cover photo, if he wants one (the schema takes `cover`);
  - the journal's intro says it is for "what has happened outside the work", and this first entry is about work. The critique flagged the clash. The entry's last paragraph names it; changing the subtitle (for example, "outside the case studies") is his call.

## The journal as postcards, and entries set for reading (20 Dec 2026)
Branch `phase2/journal-postcards`, on top of `phase2/journal-making-of` (the first entry). Aryan asked for a journal that leans editorial and artistic rather than strictly professional: the linear list was "too boring", an entry "plain text on black". Three rounds of drafts (`local/drafts/journal-layouts/`, gitignored: A to E, then F and G, then H with a new entry) settled it, and his picks for the entry were "alegreya, 18, justified, soft, aurore". `docs/design.md` (Journal) has the full description.

- **The list (H):** each entry is a postcard, two to a row under its year. The front is B's full-bleed photo with a postmark, plus G's big block letters cut from the photo under a line in the hand: "Greetings from" and the place, or the entry's own words (frontmatter `postcard: { line, word }`; the first entry's is "Five days on / This site", over Lucy's spiral). Hover or keyboard focus turns it over to the writing side: the summary in Monaspace Radon, a stamp cut from the photo, the postmark, the address lines and the signature. Title, date and reading time sit under it. On phones, where nothing hovers, the summary is printed under the title.
- **An entry:** the sky with only words over it (Aryan: no cover or polaroid on the mountains), "No. 1" and the date, the title and summary in Alegreya, the byline. The story is Alegreya at 18px on every screen (Base's new `reading` prop keeps the big-screen scaling off the page, so only zoom changes it), justified from 761px, in `--ink-read` (#e3e3e3) with white headings. Sections are numbered from 1 in the margin, the opening has a drop cap with its first words in small capitals, and it is signed "Aryan" on the right. The entries either side follow as postcards.
- **Hyphens at build time:** Chrome on Linux and Windows doesn't hyphenate (`hyphens: auto` did nothing on Aryan's laptop), and justified text without hyphens opens gaps. `src/lib/journal-plugin.mjs`, a Sätteri plugin for journal Markdown only, puts in soft hyphens (`hyphen` package, British patterns), never in a name like LinkedIn, an address, a heading or a caption. The same plugin wraps the opening words and turns pictures into figures.
- **Pictures:** `![alt](./x.jpg "Caption")` is a figure with a caption (the console screenshot now has one). `"Polaroid: …"` makes a polaroid, for personal photos of people only: in the side margins on a wide screen, in the column with the words round it under 1180px, centred on phones. Every picture now gets `widths` and `sizes`, so none loads at full size. The making-of entry has no personal photo, so no polaroid; the draft guide shows one, with a photo from About.
- **Fonts:** Alegreya (400, italic, 500), La Belle Aurore and Monaspace Radon, OFL, Latin subsets, loaded only on journal pages (`JournalFonts.astro` through Base's new `head` slot); Alegreya's regular is preloaded on entries. The footer's colophon on an entry says "Set in Alegreya and Mona Sans" (Footer's new `faces` prop).
- **Other changes:** the cover is now the postcard's photo, not shown on the entry (schema `cover.position` for the crop); JournalArt takes `caption={false}`; `tsconfig.json` excludes `local/`, since the drafts' 9.7 MB of vendored hyphen patterns ran `astro check` out of memory.
- **Gotcha:** Astro's content cache doesn't notice a change to the plugin's own file. After editing `journal-plugin.mjs`, delete `node_modules/.astro/data-store.json` before building, or the old render is reused. Cloudflare builds from scratch, so the live site is never stale.
- **Blind critique (r93, r94; screenshots in `.screens/`, drafts build), and what came of it:**
  - Applied:
    - **The big word's fit:** "THIS SITE" filled 58% of its card and "HYDERABAD" 80%, and the outlines touched on phones. The word is now sized by a weighted letter count (an I or a space counts for less), tracked out 0.02em, and the handwritten line sits higher, clear of the letters.
    - **Inline code opened gaps in justified lines.** A paragraph with code stays ragged, and code is set at 0.8em to sit level with Alegreya's short lowercase.
    - **The drop cap sat tight** against its lines: 6px of room now.
    - **Section numbers jumped:** Alegreya's old-style "3" dropped below the line. The margin numbers use lining figures.
  - Not issues: a blank screenshot on phones was the full-page capture's lazy loading; "No. 2" came from the drafts build (production counts published entries only).
  - Declined:
    - the sky stopping at the 1680px page box on a 1920 screen: the site's rule for its art, as on the home page and the list;
    - card titles in Mona Sans while an entry's title is Alegreya, and the polaroid overhanging the column on tablets: both as in the approved draft;
    - the list's caption position and subtitle, and the plain no-cover card: unchanged by this branch, and drafts are the only entries without a cover;
    - nits: ragged and justified paragraphs side by side in a code-heavy entry (only the guide has one), and the I and T nearly touching at 390.
  - For Aryan: the entry's header sits on the page's margin, like every page's title, while the story is centred. The critic read that as two layouts at 1920. Aligning the header with the story column is a small change if he prefers it.
- **Aryan's follow-ups:**
  - **The sign-off:** "Yours," in the hand over the name didn't look right to him. Each entry now ends with a closing line, as letters do: frontmatter `signoff`, "Until next time," by default, set in Alegreya italic over "Aryan" in the hand (`.screens/r95/ending-*`). The draft guide lists others ("More soon,", "Take care,", "Till then,").
  - **The postcards' big letters were empty on his iPhone:** Safari drew only the last of the four chained drop shadows that made the white outline, so the letters, cut from the same photo behind them, disappeared. They are now two layers with no filter (`docs/design.md`), checked in Playwright's WebKit and Chrome, and a test keeps filters off them.
  - **A long press on a postcard on his iPhone** turned it over with the writing mirrored, under Safari's link preview, and once the preview closed the whole card was yellow. Two causes, both fixed in `Postcard.astro`: Safari draws the lifted link without 3D, so `backface-visibility` doesn't hold and the back showed through the front, mirrored (Playwright's Linux WebKit did the same, which earlier looked like the test browser's fault); and the long press selected the card, which the site's `::selection` paints yellow. The back is now hidden while the card lies face up (visible the moment it starts to turn, hidden once it's back, so a turn looks as before), the card isn't selectable, and it turns only where something can hover, keyboard focus included, since a phone prints the summary under the card anyway. The test checks all three. Safari's preview itself stays, as on every link (Open, Copy link, Share); turning it off for the cards is one line (`-webkit-touch-callout: none`) if he'd rather.
  - **The signature's hand:** his shortlist (Augustia, Southampton, Holland, Stampson and the rest) are commercial fonts, free only for personal use. A specimen of "Aryan" in 19 free (OFL) signature hands is in `local/drafts/journal-layouts/shots/r4-signature-1440.png`, the closest to his list being Hurricane, Comforter and Mrs Saint Delafield. He chose between Waterfall and Allison; Allison it is (more like a real signature), for the name at an entry's end and on a postcard's back. La Belle Aurore stays the hand everywhere else.
  - **Block scrolling on the list,** as on All projects: on a desktop each wheel notch or key press brings the next row of postcards wholly into view, a year's first row with its year. `glide.ts` now takes a block as a group of elements (a function returning groups) besides a selector, and with blocks it runs from one block up (the page's top and end are either side).
- **Tests:** a postcard turns over on hover and reads as its title (with the summary printed on phones), a wheel notch on the list brings the first row in whole with its year, a story is 18px at 1210×643, 1920×1200, 2560×1440 and 390×844 and justified only where wide enough, and soft hyphens are present but never in a name, an address or a heading; axe on the list and an entry.
- **For Aryan:**
  - the header's alignment (above);
  - the old journal rule said "no chapters or numbering", to stay clear of your friend's archive. Section numbers are your ask; "No. 1" over the title came from my draft. If "No." reads like his chapters to you, it goes;
  - a photo of people for a polaroid in the making-of entry, if you want one there;
  - whether case studies should get the fixed reading size too (they run to about 90 characters a line at `68ch`).

## Home page copy: less Expedia, About in his words (20 Dec 2026)
Branch `phase2/home-copy`. Aryan's review of the home page's words, each change picked by him from drafts shown in chat.
- **"Built", not "led":** COMET is "I built it at Expedia" on hero slide 2, and the site's description says "He built COMET at Expedia". Aryan: "led its build" could read, to his manager, as taking credit for the manager's job. His manager's review stays paraphrased as the last line of Expedia in Experience (the words are the manager's, so "led our team of three interns" doesn't clash); he is sending the manager the site for a professional review anyway.
- **Less Expedia in the hero:** all three slides named it. Slide 1 keeps "I shipped one at Expedia" (Aryan tried five other lines and found it sounded best), so slide 3 lets it go: it is Rainbow Money alone, "…three planning tools that thousands of people use. I start from their rough requirements and don’t stop until it’s ready for production." (his line). "A professor emailing his class" went: nothing on the site backs it.
- **Ask:** "Can he build an agent for my team?" answered "He has shipped this kind of agent", and "which kind?" was the reader's question. It is now "Yes. He shipped one to production for a team of on-call engineers, and takes on freelance builds." ("to production" and "takes on" are Aryan's; "shipped" is past tense, which the Experience entry backs), leaning on the COMET result just above it rather than naming COMET again. The console screenshot in the making-of entry is retaken to match.
- **About** is rewritten from his answers to a quiz (`src/data/about.md`, one file now; `about-intro.md` is gone): one short lead at `--step-1`, who he is and "Here’s what you need to know about me." (his ask; a whole paragraph at that size read as a slab), how he got into agents (generative AI models rather than product names, with voice agents, vision models and LLM internals next), how he works (the Slack Block Kit story, which he did unasked), life away from the screen (Rohtang Pass, games, pool, go-karts, a Duolingo streak "past 400 days" so the line doesn't date), and a closing line into the journal. Left out by choice: his home town (his security worry; only the city would show, and it is on LinkedIn, but it adds little), the E-Cell and TEDx line (his call left to Claude), the Languages list (it took space; Japanese is in the words), and the Datadog story (internal access and an unstable internal tool: good for interviews, not for a page his manager will read).
- **Not changed:** the journal's subtitle (none of eight drafts appealed; revisit later).
- **The card servicing agent's scene:** the only carousel slide without a photo. Aryan chose a daylight design review at a glass wall over the hackathon table; the prompt is §2 of `local/drafts/carousel/scene-prompts.md`, with one yellow sticky note for the hand-off to a person. Waiting on him to generate it; I then draw the real workflow onto the glass and add the scene.
- Screens: `.screens/r96` and `.screens/r97` (hero slides 1 and 3, About, at 1440 and 390). Copy only, so no blind critique.

## Checks on GitHub (20 Dec 2026)
Branch `chore/ci`, Aryan's ask. `.github/workflows/checks.yml` runs on every pull request and every push to `main`: `npm ci`, `astro check --minimumFailingSeverity hint` (so a warning or a hint fails it, as `CLAUDE.md` asks), the build, and the Playwright suite in the runner's own Google Chrome. A PR shows the result as the "Checks" tick. On GitHub (`CI` set), Playwright forbids a stray `test.only`, retries a failed test once (reported as flaky), and keeps a screenshot of each failure (uploaded as the run's `test-results`). No traces: recording them slowed the two wheel-glide tests enough to fail them locally. Free on a public repo. Not done: a branch rule that blocks merging until the checks pass (a GitHub setting, Aryan's call). The screenshots and the blind critique stay manual.

## Slow connections (21 Dec 2026)
Branch `perf/low-network`. A friend's review: "the website's great, but it glitches on low internet", with a screenshot of the hero's three slides piled up, unstyled. Aryan: check the low-network case and optimise strongly for it.
- **The glitch:** the page's stylesheet hadn't arrived (or a stale cached page pointed at an old one). With `index.*.css` blocked, the live home page looks exactly like the screenshot; with JavaScript off it is fine. **Fix:** every page's CSS is inlined in its HTML (`build.inlineStylesheets: "always"`, about 17 KB compressed), so a page that arrives is always styled, and it saves a round trip before the first paint.
- **The code-drawn arts are files now** (`src/lib/art.ts`, `/art/<art>-<frame>.<hash>.svg`, kept a year by browsers, `public/_headers`). Inline, they were three quarters of the home page's HTML (442 KB; the proofs' arts and the hero's each twice, every hero art in both frames). Only hero slide 1's art and a case study's own art stay inline; the rest are fetched as they come within a screen of view (`src/scripts/lazy-art.ts`, at low priority), and the hero's later slides once the page has loaded. The home page is 203 KB, 47 KB compressed (was 85). Without JavaScript those boxes stay empty; they're decorative.
- **The journal's aurora is a file too** (`src/lib/journal-art.ts`, `/art/night.<hash>.txt`: `.txt`, as Cloudflare redirects a `.html` address and won't compress an unknown type). It was 68 of a journal page's 86 KB compressed, on every journal page; a page is now 13–17 KB, and the drawing comes once for the whole journal. A small inline script fetches it as the page's head arrives, and it draws in as it lands. Pixel-identical once drawn.
- **Scripts:** every page's head now has a `<link rel="modulepreload">` for each script it runs and each module they import (`src/lib/modulepreload.mjs`, an integration that runs after the build). Without it a browser found the home page's shared modules only after the scripts importing them arrived, and its last script only at the end of the HTML.
- **Photos are AVIF** with a WebP fallback (`<Picture>`: the carousel's scenes, the Experience and About photos, the postcard covers), about half the bytes (Lucy's scene at phone size 76 → 40 KB). Screens in case studies stay WebP, where AVIF can soften text. A `<picture>` takes no box (`display: contents`), so the photos lay out as before.
- **Measured** on a phone (390 × 844) with Chrome's network throttling. Before is the live site through Cloudflare; now is this build on a local HTTP/2 server, so expect a little more once it's deployed (the real round trip, Cloudflare's analytics script):

  | | Before | Now |
  |---|---|---|
  | Slow 3G (400 kbps, 2 s round trips): first paint | 5.3 s, blank until the stylesheets land | 2.4 s, styled |
  | Slow 3G: scripts ready (DOMContentLoaded) | 8.0 s | 4.7 s (7.8 s without the preload hints) |
  | Fast 3G (1.6 Mbps, 562 ms): first paint | 1.6 s | 0.8 s |
  | Fast 3G: scripts ready | 2.1 s | 1.3 s |

  On slow 3G the page is laid out with its text by about 4 s, in the fallback font, which has Mona Sans's metrics, so little moves when Mona Sans (98 KB) swaps in. Locally that was at about 10 s, sharing the line with the photos Chrome fetches early on slow connections (it starts lazy images 2,500px ahead); my test server ignores priorities, and Cloudflare honours them (the font is asked for at high priority, the photos at low), so it should come sooner live. **To check after the deploy:** run the same throttled load against the live site.
- **Not done:** subsetting Mona Sans (it has only 276 glyphs: narrowing its axes saved 5%); my own lazy loading for photos, to hold them back until the font is in (only worth it if the live check shows the font still late).
- **Tests:** a "slow connections" group: no page links a stylesheet and every script is preloaded from the head; the home page's arts are files that load as they come near; the journal's drawing is fetched. The journal's art tests wait for the drawing.
- **Checks:** `astro check` 0/0/0, build, Playwright 160 passed and 34 skipped. Screens `.screens/r100`: nothing should look different, and nothing does; the journal's art diffs to zero pixels against the live site.
- **Still open from the friend's review:** the comet "would be nicer if it only came on the COMET block; it's a bit distracting". It is in the To-Do's Deferred list ("a nice quirk"), so it waits for Aryan's call.
## The card servicing agent's scene (21 Dec 2026)
Branch `content/card-scene`. The carousel's last slide without a photo. Aryan generated a daylight design review at a glass wall (§2 of `local/drafts/carousel/scene-prompts.md`); the generator drew the workflow itself, legibly: the brief's three requests (fee reversal, credit limit, replacement card) into a policy check, which either hands the request to a person, with a yellow note reading "Waiting on person", or carries it out.
- **Fixed in the picture:** the second branch read "Manual / Escalation", the same outcome as "Person"; in the design that branch generates a case ID and carries the request out. The label is erased (filled along the glass's vertical bands) and a marker tick drawn in its place, in the marker's ink and stroke. The generator's sparkle over the phone is lifted by reverse blending, its strength fitted to make its outline vanish (the earlier scenes' tool over-corrected on the bright screen). No branding: the card on the table is plain. The cleaned source is `local/drafts/carousel/clean/card-servicing-glass-wall.png`.
- **In the carousel:** `src/assets/scenes/card-servicing-agent.jpg`, with the daylight shade (`light`). Beside the copy the photo is anchored to its left (`besideX`), which moves the drawing about 45px right, so the title clears the handwritten labels; stacked on phones and portrait tablets it stays centred, so the person drawing stays whole. The line still crosses "Replacement card" at some widths, as Lucy's copy sits over its terminal: a regenerated picture with the wall on the right would clear it, if Aryan wants.
- Screens: `.screens/r101` (1440, 1280×720, 1920, 1024×768, 390, 768, 844×390).

## The comet kept to the COMET block; Search Console (21 Dec 2026)
Branch `phase2/comet-in-block`.
- **The comet** crossed the whole screen, in front of everything, each time the page came down onto the Expedia row. A friend's review found it distracting ("nicer if it only came on the COMET block"), and Aryan said to limit it. It now flies inside the Expedia row's box and scrolls with it: in along the gap above the sentence, round a bend at the row's right edge once past the sentence, back across the points, and it burns out before the photo instead of leaving past the screen's edge. On a phone it keeps to the left of the row, over who and when, so it never crosses his face in the photo. It flies only once you stop on the row: the row's top has to come up past the middle of the screen on the way down, and then the page has to rest for 350ms with most of the comet's band on screen. The first version fired the moment the row's top crossed the middle, and Aryan saw it fly as he scrolled quickly past; now a page flung past the row (a wheel's glide or a phone's momentum still counts as moving) gets nothing, and a test flings past at about six screens a second to hold that. Same plan, pace, tail and head as before; `docs/design.md` has the details. The comet tests check that it flies in the row's box, leaves nothing behind, and stays out of a fast scroll, on phones too.
- **Search Console, "/journal/: Excluded by 'noindex' tag":** stale. Google last crawled the journal while it was empty, when it was deliberately `noindex`. Since the first entry (PR #23) it is indexable: the live page has no noindex (its robots tag is `max-image-preview:large`) and it is in the sitemap. **Aryan:** in Search Console, inspect `https://aryanbodhe.com/journal/`, press "Test live URL" (it should say the URL is available to Google), then "Request indexing"; the same for `/journal/making-this-site/`.
- **Search Console, "Page with redirect":** no action. Every redirect is meant: `http://` to `https://`, `www` to the bare domain, an address without its final slash to the one with it (Cloudflare), and `/about/` to the home page's About. Google lists them so they aren't indexed twice; the pages they lead to are. The sitemap lists none of them, and no link on the site points at one (checked over the built pages; a test already holds internal links to the slash form).
- **The name goes to the top on the home page.** Aryan: at the foot of the home page there was no quick way back up, and the name did nothing there (it was the page's h1 and only linked home from other pages). It is still the h1, now with a link to `/#top` inside it, which glides up like the dock's mark. A test scrolls to the foot, back up a little to bring the header in, and clicks it.
- Screens: `.screens/r102` (the comet at 0.5, 1.1, 1.7, 2.3 and 3.2 s, at 1440 and 390).

## The dock on phones; Home in the header and Menu; a tap on the hero (27 Dec 2026)
Branch `fix/dock-and-home` (on top of `content/novaplay-subtitles`).
- **The dock didn't work at times on phones** (Aryan). Two causes, both fixed, each with a test that fails without its fix:
  - A link's glide stopped on any window resize, and a phone's toolbar settling as you scroll up (which is what brings the dock back) resizes the window: the glide stopped a few frames in, short of the section. Now only a change of width stops a glide; its target is measured every frame anyway.
  - A tap on the dock while the page still coasts from that flick only stops the coasting: phones send no click. A short, still touch on a dock link is now a tap; if no click follows within 350 ms, the link is clicked for it. A late click after that is dropped, so nothing fires twice. A touch that moves is left as a scroll; a long press is left to the browser.
  - **2 Jan, on Aryan's iPhone (preview):** a tap on Experience glided, then stuck near Ask about me with the dock hidden; a second tap worked. The glide stopped whenever the page's position differed from where it put it by more than 2 px (its sign of someone else's scroll), and Safari moves the page a little by itself mid-glide, most likely its toolbar shrinking on the way down (so only the first tap, with the toolbar still full). On a touch screen only a touch stops a glide now; on a desktop, someone else's scroll still does. A test shifts the page mid-glide on the phone project; it stopped 3,844 px short before. This was most likely the original "doesn't work at times".
  - **28 Dec, on Aryan's iPhone (preview):** the first version clicked the link inside `touchend`, and every dock tap moved the page a step and stopped. iOS seems to overrule a scroll made while the touch is still ending, and the glide took that as someone else's scroll. Now an ordinary tap goes by the browser's own click, as before 27 Dec, and the test checks that the click is the browser's.
  - Not reproducible here: iOS Safari itself. If it still misses on his iPhone, the next suspect is Safari's collapsed bottom bar taking taps near the screen's foot.
- **Home is back** in the header and the phone's Menu (Aryan: easier to go home; the name still does too). On the home page it is the current page and glides to the top; a Menu link that moves the page shuts the sheet first. Four links fit beside the name from 700px, the Menu fits a 320px phone, and without JavaScript they still stand in two rows.
- **A tap on the hero moves on** (Aryan), on a touch screen, anywhere but its links and buttons; a swipe still goes either way, and a mouse keeps the side zones. Quick taps each count: the double-click rule (no move on a second click, which selects a word) now holds for a mouse only, as a phone reports a quick second tap the same way. No grey tap flash over the hero on iOS. The test fails without either half.
- **The journal's aurora froze** on Aryan's iPhone (iPhone 14, Safari, and Chrome on iOS) after the bounce at the top of the page. Not reproducible here: Linux WebKit has no bounce and plays animations its own way. Most likely cause: `content-visibility: auto` on the art's frame, since WebKit pauses animations inside such a box and has known bugs starting them again. It is removed from the aurora; checked here that reaching the top doesn't move or resize the frame (the header's change of height doesn't reach it). Not yet confirmed on his phone. The home page's star sky (`Sky.astro`) and the project arts keep `content-visibility: auto`. If the sky's twinkling stops on an iPhone after scrolling past and back, give it the same fix.
- Screens: `.screens/r103` (the header at 1440 and 700, the Menu at 390 and 320).

## NovaPlay's page follows its code (22 Dec 2026)
Branch `content/novaplay-subtitles`. NovaPlay's PR #1 (merged) replaced the player's audio delay with subtitle timing and made a magnet link ask before it downloads. The case study and its diagram now say subtitle timing, the magnet paragraph says it asks first, and "What's next" drops those two. Lucy's PR #12 (session numbering, Markdown answers, the key checked at login) is with Aryan; its screenshots on the Lucy page get retaken once it merges.

## Launch: live at https://aryanbodhe.com (17 Dec 2026)
- **Hosting:** the `portfolio-website` Worker serves `dist/` as static files (`wrangler.jsonc`). Workers Builds rebuilds and deploys it on every push to `main` (build `npm run build`, deploy `npx wrangler deploy`). Branches get preview links, deployed with `wrangler preview` (in beta), which refuses to run without a `previews` block in `wrangler.jsonc`: every branch build failed until it was added on 18 Dec. `workers_dev: false` keeps the production workers.dev address off; without it, each deploy turned that address back on.
- **Domain:** `aryanbodhe.com` is a Custom Domain on the Worker (a Route was tried first: it creates no DNS record, so the domain didn't resolve). `www` is a proxied AAAA record to `100::` with the "Redirect from WWW to root" rule (301, path and query kept), and Always Use HTTPS sends `http://` to `https://`.
- **Measuring:** Web Analytics, without cookies, injected by Cloudflare into pages a browser loads. Search Console has a Domain property and the sitemap; its first fetch said "Couldn't fetch", which is common for a sitemap submitted minutes after a domain goes live. Check it again after a day.
- **Links end in a slash** (`/projects/`, `/projects/lucy/`), the address each page is served at: Cloudflare redirected `/projects` to `/projects/` (307), a round trip on every click. The header's current-page check ignores the slash. A test checks every internal link on the main pages.
- **Checks:** `astro check` 0/0/0, build, Playwright (counts in the PR).
- **Branches (18 Dec):** every merged branch is deleted, locally and on GitHub, after checking each matched its merged PR (the branches without a PR were all inside PR #2). Only `main` is left.

## Next steps
1. **After launch: done.** The sitemap is in, the home page reindexed, and Google shows the favicon (19 Dec). GitHub and LinkedIn point at the domain.
2. **You, before sharing the site widely:** re-record or drop the résumé's NovaPlay demo link (the Rainbow Money title and the card servicing agent's month are settled).
3. **Claude:** the rest of the art pass (Lucy's and the journal's are done); page transitions; hero type B on its own branch; media weight. (The live-site check, with Lighthouse on a phone and the blind critique owed since round 12, is done: see "Live-site check".)
4. **You decide:** the structure questions above, the gate-3 calls, and whether other pages should scroll by blocks too.
5. **Deferred:** hero videos (parked), a light theme, project demo videos.
6. **Next (20 Dec):** the content pass (PR #22), the first journal entry and the journal's postcards (above) are done. Next, the home page's content: Aryan will say what to change. Then the fixes listed in `FIXES.md` in the Lucy and NovaPlay repos, and the Lucy screens retaken after them.

## Gate 3: notes for your sign-off (deferred items, see "Gate 3 outcome")
- **Copy I wrote that you can revert:**
  - all three headlines and subs;
  - the slide order (claim → proof → how you work);
  - the button labels ("See my work", "Read about COMET", "Let’s talk");
  - "Ask my portfolio" and its lead line;
  - the three questions and every answer in `src/data/traces.ts` (facts only, from your résumé);
  - the three hero captions in `src/config/site.ts` (slide 2's was rewritten in round 9);
  - "Done" on a finished question row.
- **Honesty labels:**
  - the console is labelled "Scripted run" at every width and shows no timings;
  - each hero backdrop is interim code-drawn art, with a caption saying what it is, until your videos replace it.
- **Monospace for tool names:** contested between critics (see above). It's currently sans.
- **The tool graph:** keep it as restyled, restyle it further, or remove it (round-5 item C; rounds 6, 8 and 9 also call it the most stock-looking element).
- **Short-phone art:** crop (now) or fit; see round 9.
- **Yellow's two uses:** "waiting on a person" and the failing pipeline in slide 2 (round-5 nits).
- **Node update:** you're on Node 22.23.3, and Astro 7.4.2 and later need 22.23.4 or newer.
  - Run `nvm install 22`, then upgrade to Astro 7.5.x.
  - That also clears the 4 moderate `npm audit` warnings.
- **Links that 404:** none. The Résumé links serve `public/resume.pdf` (your phone-free export of 17 Dec), and every dock anchor and `/work/` link resolves.
- **README licence:** it says "Code © Aryan Bodhe, all rights reserved". Say if you'd rather put the code under MIT. The copy, art and résumé would then need their own all-rights-reserved line, since MIT would otherwise cover them too.
- **Show your friend:** a designer's read on the hero and the console is still worth having.

## Phases 2–5
- **Phase 2 (content):** built; see "Phase 2: the whole page is built". What's left is your changes, then your media replacing the interim art.
- **Phase 3 (polish):** OG images, RSS, a designed 404, the favicon monogram, `scripts/encode-hero.sh`, responsive down to 360px, reduced motion, and media weight.
- **Phase 4 (verify):** Lighthouse on mobile (Performance ≥ 90; Accessibility, Best Practices and SEO ≥ 95), external link checks, and screenshot review gates on the finished site.
- **Phase 5 (deploy, confirming each step with you):** a GitHub repo, Cloudflare, buying and attaching the domain, analytics, Search Console, then pointing GitHub, its README and LinkedIn at the domain.
- **Deferred:** I write the hero video prompts and you generate the videos (`docs/hero-video-brief.md`).

## What I need from you
- Sign-off decisions on the gate-3 items above: the graph, yellow, copy and monospace.
- A portrait, and 3–6 candid photos if you have them.
- Project screenshots, videos or GIFs.
- A Cal.com link (a free account with a 20-minute event).
- Your domain choice (`aryanbodhe.com` is recommended, via Cloudflare Registrar).
- The availability line.
- A voice pass on all copy.
- Your list of changes to the built site.
