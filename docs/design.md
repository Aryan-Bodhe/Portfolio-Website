# Design system

This is the source of truth for how the site looks and moves. The values live in `src/styles/tokens.css`. If you change one here, change it there too.

## Idea
The site is dark and cinematic, and it tells its story as you scroll. The canvas is pure black and the type is very large and clean. Colour comes only from imagery: video, photos and project media. The one interactive signature is **"Ask my portfolio"**, a scripted agent run over Aryan's real work, designed like an observability tool (LangSmith, Datadog) rather than a fake terminal.

References (inspiration only, copy neither): jobs.uber.com for the cinematic scenes, the story carousel, the giant type and the dock; walker0710.dev for boldness. No Uber brand assets.

## Colour
| Token | Value | Use |
|---|---|---|
| `--canvas` | `#000000` | Page background |
| `--ink` | `#FFFFFF` | Primary text, solid buttons |
| `--ink-2` | `#A3A3A3` | Secondary text (8.3:1 on black) |
| `--ink-3` | `#858585` | Tertiary text and meta (5.7:1 on black, 5.1:1 on `--surface`) |
| `--surface` | `#121212` | Console |
| `--surface-2` | `#1B1B1B` | Hover on surfaces, inset rows |
| `--wash` | `rgb(255 255 255 / 0.08)` | A faint white fill: hover on dark controls, the running graph node |
| `--underline` | `rgb(255 255 255 / 0.35)` | A text link's underline at rest (full `--ink` on hover), offset `--underline-offset` (5px) |
| `--line` | `rgb(255 255 255 / 0.09)` | Hairlines on surfaces |
| `--line-2` | `rgb(255 255 255 / 0.16)` | Stronger dividers, outline buttons |
| `--signal` | `#FFE14D` | **Functional only:** something waiting on a person (the `book_call` approval in the trace, the approval wait in slide 1's art, the failing pipeline in slide 2's), plus focus rings and `::selection` |

Yellow means one thing: a person needs to act. Running states are white (a white spinner, a graph node with a white edge and white label on a `--wash` fill, not a solid white fill: inverted, it read as a button), so yellow never has to compete with progress. Yellow is never decoration: no yellow buttons, headings, backgrounds or highlighted text. No "available for work" dot anywhere: that is a portfolio cliché.

The dock has its own material so it never merges with what scrolls under it: a solid `#1E1E1E` fill (a step lighter than `--surface`; fully opaque, since even 3% transparency ghosts a white button through it), a `rgb(255 255 255 / .12)` edge and a dark halo shadow. On phones it spans the page margins exactly, its edges on the text column, with the spare width between its items; wider, it is sized to its items and centred. It starts with the site's mark (the favicon's ring and dot, without its yellow), a round "Back to the top" button lit while the hero is on screen. On the home page's desktop frames it always shows: every frame keeps room for it, and scrolling up to bring it back would glide a whole section. Elsewhere (phones, case studies) it slides away while you scroll down past half a screen and comes back on any scroll up or keyboard focus; a link in it moving the page doesn't count as scrolling down. At the very end of the page the last item stays lit, since the footer under the middle of the screen has no item. On phones five items share the width: the labels go semi-condensed (`--wdth-compact`, Mona Sans's width axis) and the padding tightens, so nothing leaves the dock. "Let’s talk" is set in full white, the other items in `--ink-2`; hover lays `--wash` under an item. No frosted blur: it smeared over white buttons and reads as a template look. (If blur ever comes back, write `backdrop-filter` unprefixed only; Lightning CSS collapses a prefixed and unprefixed pair into the `-webkit-` one, which Chrome ignores.)

## Type
- **Mona Sans** (variable: weight 200–900, width 75–125%). One family for everything, including the trace's tool names (observability tools set span names in a sans too).
- **Monaspace Neon**, only for code blocks in case studies. Never for labels or UI. (In the trace it read as a system fallback next to Mona Sans.)

| Step | Size | Line-height | Tracking | Weight / width | Use |
|---|---|---|---|---|---|
| `--step--1` | 14px | 1.45 | 0 | 450 / 100 | Meta, captions, controls |
| `--step-0` | 17px | 1.6 | 0 | 400 / 100 | Body |
| `--step-1` | 20→22px | 1.45 | −0.01em | 400 / 100 | Lead paragraphs, hero sub |
| `--step-2` | 24→30px | 1.25 | −0.015em | 520 / 104 | h3 |
| `--step-3` | 34→56px | 1.08 | −0.025em | 520 / 108 | Section titles |
| `--step-4` | 44→96px | 1.0 | −0.035em | 520 / 110 | Hero headlines |
| `--step-5` | 72→208px | 0.92 | −0.04em | 560 / 125 | Sliding-text scene |

Rules:
- Headlines get `text-wrap: balance`, paragraphs `text-wrap: pretty`, measure ≤ 68ch.
- Use proportional figures (the default). Mona Sans’s tabular zero (`zero.tf`) is dotted, so keep `tabular-nums` (`.nums`) for columns of figures that must align, never for labels or counters.
- Keep a figure on the line of its unit or label with a no-break space: "p99&nbsp;24&nbsp;s", "31&nbsp;GB".
- Use real quotes and apostrophes (’ “ ”), en dashes for ranges (2023–27), `&nbsp;` inside "AIR&nbsp;2415", and `&nbsp;` before the last word of a headline when it would otherwise sit alone on a line.
- No all-caps labels, no eyebrow labels above headings, no highlighted single word in a headline.

## Space and layout
- A 4px base. Scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192.
- Page margin `--page-x`: `clamp(20px, 5vw, 72px)`. Max content width 1440px, on a 12-column grid with a `clamp(16px, 2vw, 24px)` gutter.
- Vertical rhythm between scenes `--scene-y`: `clamp(88px, 11vw, 160px)`.
- Text is left-aligned. Only the education statement is centred.
- Hero: the copy sits bottom-left. On desktop the progress bars and pause button sit bottom-right on the dock's centre line (`--dock-bottom`, `--dock-h`), with the backdrop caption above them, set exactly as wide as the controls (`--controls-w`, worked out from the bar count, bar width and pause button) so both share one left edge. Below 1024px the dock owns the bottom, so the bars span the top edge under the header (the stories pattern) with the caption beneath, and the art starts below both. No "01 / 03" counter: the bars already say it.
- On desktops from 1024 to 1199px the progress bars shorten to 40px so the controls keep clear of the centred dock. Paused (or under reduced motion), the slides already seen step back to grey so the current one stands out.
- Phones (portrait, ≤560px): every art has its own portrait frame (`spans-portrait.svg`, `balltree-portrait.svg`, `pipelines-portrait.svg`), redrawn at phone scale rather than cropped from the wide one. All three are about 1.9:1 (the pipelines frame is a 5×4 block of the field), and each is always drawn at the text column's full width, never shrunk to a thumbnail. Every slide shares one window: `hero.ts` measures the band above each slide's copy and takes the tightest (`--band` on the hero), so the art keeps its size and place as slides change. If the art is shorter than the band, it sits at the band's top, so the caption stays with its picture (a caption far above its art reads as a subtitle for the carousel); if taller, the window crops it top and bottom around its focal point (`data-fy` on each frame, written by `gen-art.mjs`: the wait for a person, the failing pipeline, the middle of the moons), with 12px soft edges, so no glyph is cut hard. The window ends 24px (`--art-gap`) above the copy, so the art never runs behind the headline. It starts 24px under the caption (`--art-top` 188px), or on short phones (≤760px tall), where the caption goes, 16px under the progress row (136px). Design for short phones first: in Safari, toolbars leave a 390×844 iPhone about 660px of height, which is where most iPhone visitors see the hero. Only if the band falls under 56px does the whole hero go type-only (`is-cramped`: no art or caption, and the copy moves up under the progress row rather than leaving an empty band); at the hero's 620px floor it doesn't.
- Hero headlines are capped so every line fits and the art keeps clear: `min(var(--step-4), 10vw)` on portrait screens, which sets every slide's headline in three lines on phones ("Airflow pipelines" fits on one line), and `min(var(--step-4), 11svh, 7vw)` on landscape ones, since there the art scales with height and with width, and the type must give way to both.
- Every code-drawn hero backdrop carries a one-line caption saying what it is and which project it comes from. Write it as a caption, naming the thing ("One agent request as a trace…", "COMET’s 106 pipelines as a field of graphs…"), never as alt text ("An illustration of…"). A video loop doesn't need one.
- Behind desktop type, slide 1's trace is drawn bare: no root span (a full-width bar under the header read as a misplaced rule) and no time grid (its lines ran through the headline). Its rows are tight enough that every span level with the headline, from the approval wait on, starts right of it. The phone frame keeps both, since it sits clear of the type.
- The pipeline field runs off the right edge on purpose; its last column fades out over `clamp(96px, 12vw, 200px)`, as its bottom rows do, so no glyph is cut mid-shape.
- Backdrops are drawn at poster scale, not UI scale: 4–5px strokes and 7px dots at 1920 wide, with one bright focal element (the approval wait on slide 1, the failing pipeline on slide 2) and everything else at 30–60% white. Each art has a focal point (`--fx` in `HeroArt.astro`) that stays in frame on portrait screens. The art must illustrate its own slide's headline.
- Hero order: claim (agents) → proof (COMET) → pedigree (IIT Hyderabad).
- "Ask my portfolio" side by side from 1280px: questions in columns 1–5 with the agent graph directly under them, the log in 7–12. Side by side, the console keeps its finished height for the whole run, and the answer is pinned to its foot under an "Answer" label. Stacked below 1280px with the graph back inside the console; no graph under 560px. Stacked, the console grows as the run plays: results unfold, and the answer and the approval gate take no space until they arrive. The run starts only once most of the console is visible, and choosing a question on a stacked layout scrolls the console into view.
- The log has no timeline lanes or waterfall: without an axis they were decoration posing as data, and real durations would be invented. Pacing lives only in the animation (`src/scripts/trace-timing.ts`). Tool arguments may wrap before the opening bracket, never inside. A question row reads "Run", "Running" while it plays, then "Done": a status, not a control, since the console header's Replay is the one replay control. Choosing a question brings the console into view: its top on stacked layouts, its foot (where the answer lands) on a short laptop screen. Below 370px the Replay control drops its icon and keeps the word. Stacked, the question rows keep the side-by-side column's width (36rem), so each status stays near its question.
- The approval request (`book_call`) comes after the answer, as real agents ask permission last, and is set apart as an inset `--surface-2` card with `--r-surface` corners, its status and call kept on the log's columns. On phones it becomes a band across the console's foot (no inset, no corners of its own), so both edges match, and action buttons go full width across the whole row, with equal insets on both sides.
- Experience is a timeline of roles, newest first, one row per role with a `--line-2` hairline on top: who and when on columns 1–4 (company as an h3 at `--step-1`, title in `--ink-2`, months in meta), what on 6–12 (5–12 below 1024px). The "what" opens with one sentence set at `--step-2`, capped at 28ch and balanced, then the points as a list in `--ink-2`, capped at the measure. Below 768px the row stacks. No cards, no logos, no Expedia branding. Repos are linked inline, where the tool is named, as underlined text (`.prose`). Every row is a Markdown file in `src/content/experience/`.
- Education is the one centred section. Its heading is the rank that took Aryan to an IIT, as one sentence at `--step-4` ("All-India rank 2,415 in JEE Advanced.", with a hidden "Education:" for screen readers), then a lead line that explains the exam and names the degree. Under it is a ledger in a centred `--narrow` (56rem) block, its rows read left to right: exam, what it is for someone outside India, result. The rows share columns (subgrid), and on phones the description drops under the name and result. The figures sit in sentences and rows, never in stat tiles. Data in `src/data/education.ts`, which also feeds the Person JSON-LD `award` list.
- Projects is a looping carousel of rounded slides (`--r-media`, `--surface`), one per project, at most `--slide-max` (68rem) wide and 16:10. Lucy opens in the centre with the last project (Ball tree) at its left and the next (Flight pricing) at its right. Side slides are scaled to 92%, dimmed to 40% and show their art only (their copy fades out, so the edges never show half-cut words or greyed buttons). Every art's focal point is on its right, which a right-hand neighbour hides, so there the art moves `--art-shift` (−45%) left to meet the visible edge and slides back as the card comes to the centre. Going past either end carries on round. `carousel.ts` moves it one slide at a time by the round previous/next buttons, arrow keys on the focused carousel, a mouse drag or a swipe (far or fast enough, otherwise it settles back), a sideways trackpad swipe, or a click on a side slide; the move takes `--dur-move` on `--ease-in-out`, and a slide coming round from one side to the other jumps off screen instead of sweeping across. Only the centre slide can be used (the others are `inert`). It moves on by itself every `--project-interval` (7s), timed by a ring that fills round the pause button; every move, by hand or not, starts the ring again, so a slide someone picked gets the full time. Keyboard focus inside, an off-screen carousel, a hidden tab or a drag hold the ring where it is; hover doesn't, since nothing would show why it stopped (the hero's rule). The pause button stops it, and reduced motion starts it paused. The "1 of 5" count is announced only while paused, so a screen reader isn't interrupted every 7s; on phones it is read out but not shown, since the title row has room for the title and three buttons only (narrower than 375px, the buttons end on the page edge rather than the slide's). The controls end on the centre slide's right edge and the GitHub line starts on its left, while the title stays on the page column like every section's. On a desktop frame the slide is sized to the height the title and the GitHub line leave, so the whole carousel fits the screen, and on a short frame (track under 30rem, a 720–800px laptop) the slide widens to 2:1 so the copy keeps its column, and the copy's spacing steps down. Elsewhere it is sized by the width, leaving `--peek` (32–128px) each side for the neighbours. Without JavaScript the track is a native scroller with snap points, its first slide on the page column. A slide is two columns in one card: the copy (title at `--step-2`, a step under the section title; the summary at body size in `--ink-2`; a solid "Read the case study" button at the standard size, so the project name leads) at the lower left on solid surface, which fades into the art on the right, so the art never runs behind the type however short the slide. Phones and portrait tablets get a stacked card: the art as a 4:3 panel above the copy, each slide at its own height in the loop (without JavaScript, the copy sits at the slide's foot so every button lines up). Until real screenshots exist, each slide shows the project's code-drawn art (`HeroArt` with `frame="slide"`, which covers any box and keeps the focal point in view): the agent trace for Lucy, the flight routes, NovaPlay's torrent piece map, the solver's pipeline, the ball tree.
- A case study (`/work/<slug>`) opens with a "See all projects" link, the title at `--step-4` and its one line. Then come the art in a 21:9 rounded frame (4:3 on phones) and the Experience grid: facts on columns 1–4 (When, Team, Recognition, Built with, Code), the write-up on 6–12 at the measure. On phones the facts go two-up above the write-up. It ends on "Next project", whose large title underlines on hover, so a reader can go through all five in turn.
- Rendered Markdown uses `.prose`. h2 sits at `--step-2` in ink with 48px above it. Bold is in ink, and lists have `--ink-3` markers. Tables have hairline rows, names left and numbers right. Code blocks are plain Monaspace on `--surface` with `--r-surface` corners: no syntax colours. Text links anywhere (`.prose a`, `.link`) are underlined in `--underline` and brighten to ink on hover.
- About uses the Experience grid: the title on columns 1–4 (where the portrait will go), the bio on 6–12 at the measure. Its first paragraph is the introduction, at `--step-1` in ink; the rest are body in `--ink-2`. Languages and links follow under a hairline. The bio lives in `src/data/about.md`.
- “Let’s talk” (`#contact`) is the page's last scene. It was “Hire me”, which reads as job-hunting to the freelance clients and the network who also land here; “Let’s talk” fits all three audiences, and the dock says the same. A lead line is followed by the four steps of a build side by side: numbered, since they are a real sequence, each under a hairline. They go two by two below 1024px and stack on phones. Then the ways to start: "Book a 20-minute call" (or "Email me about a project" until there's a Cal.com link), "Copy email", and the address itself as a link. On phones both buttons go full width. The plan's "hire steps" slider became a static row: four short steps fit side by side, and a slider would hide three of them.
- "From proofs to production" sits between the Ask console and Experience, as a pinned scene. The section is 260svh tall and its stage stays on screen while you scroll through it. One line at `--step-5` (capped at 22svh, and by the width so "From proofs" and "production" each fit the page column whole, which only binds on phones; wide, `--wdth-marquee`) crosses from right to left. Six tilted, captioned cards of project art rise behind it in date order (ball tree 2024 to COMET 2026), each sized and placed by its impact. Four sizes, in steps of about 1 : 1.2 : 1.6 : 2.6: Lucy and COMET far the largest, then Flight pricing and NovaPlay, the equation solver, the ball tree smallest. Impact also sets the place: the early maths sits small at the screen's edges, Flight pricing and NovaPlay further in, and Lucy and COMET end as a pair about the screen's centre. Cards are 16:10, and sizes are capped by the screen's height as well as its width. The pinned stage keeps `--dock-clear` free at its foot, so the line sits in the middle of the space above the dock, not of the whole screen. The line stays in front of every card: a card passing over a word read as a glitch. At the resting frames only two cards show, one above the line and one below, and both clear the dock. At the start, the ball tree and the solver sit clear of the line. At the end, Lucy and COMET tuck into the line's lower-case letters, Lucy from above and COMET from below, by a third to four fifths of the x-height, so the line runs across the two largest pieces of work; Lucy's caption sits above its card, so the line never covers a caption. A shallower tuck reads as a collision, a deeper one hides the card. On a phone the line is too small to tuck into, so the pair rests clear of it. No two cards meet while both are on screen. The places were checked by simulation on twelve screens from 360px phones to 1920px, against where the letters measure (the x-height runs from 0.15em above the line's centre to 0.375em below it). Landscape, the cards rise in two columns, the larger cards a little faster, as if nearer; portrait, the cards are too wide for columns, so they rise as one evenly spaced column, alternating sides. Cards carry an anchor (which edge `x` places: left, middle or right) and a landscape and a portrait place (`x`, `y` at the start and end, in vw and svh). A caption stays on one line under its card, or over it when the card tucks in from above. A small script measures the words so the line starts with "From" on the page column's left edge and ends with "production" on its right, nudged so no word is ever cut in half at either edge. Otherwise it's pure CSS scroll-driven animation (`view-timeline`, the `contain` range). Without support, or under reduced motion, the scene is one still screen: the line wraps at `--step-4` on the page column, the cards sit under it, and nothing moves. The cards are decorative (`aria-hidden`); the line is the scene's h2.
- The footer is a quiet sign-off, since “Let’s talk” carries the calls to action. It has the name at `--step-1` with the availability line under it, links on the right in `--ink-2` (ink on hover), each with its mark (two by two on phones, where the four with their marks don't fit one row, and three and one would read as two groups), and a meta row for the copyright and a colophon ("Set in Mona Sans and built with Astro."). Its hairline sits on the text column, like every divider.
- Section titles have no full stop ("Ask my portfolio"). Full stops belong to the hero's sentences.
- A fixed scrim sits over every hero backdrop, art or video: black from the left (.92 → 0 by 62%), from the bottom (.96 → 0 by 58%), a 120px strip from the top (.7 → 0) so the name and Résumé link never sit on art, and a soft corner (.85, an ellipse 32% wide and 128px tall) at the top right, under the Résumé link; below 1024px a taller top band replaces the strip and the left layer. On portrait screens a code-drawn slide's copy also carries its own 72px fade to black above its top edge, so no art runs behind the headline whatever the copy's height on that slide and device (line art behind letters reads as strike-through). Video slides keep their full bleed; a phone art sized to end above the copy needs no fade.

## Shape
Shape says what kind of thing something is. Not everything is a pill.
- `--r-media` **28px** (20px under 640px): big surfaces: media slides, project slides and the console. No outline on these; hairlines only inside.
- `--r-pill` **999px**: buttons (solid white primary, outlined secondary), the dock, the round pause button and the Replay control.
- **6px**: data objects inside a UI, such as the graph's nodes.
- **No shape:** choices in a list (the questions in "Ask my portfolio" are rows with hairlines between them, not chips), the header's Résumé link (underlined text), text blocks and sections.
- `--r-surface` **16px**: small cards that hold text, such as the approval request in the trace.

The dock is the only element with a shadow. Everything else gets its depth from surface colour and hairlines.

## Motion
| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | Things arriving or answering a user action |
| `--ease-in-out` | `cubic-bezier(.65, 0, .35, 1)` | Slides and carousels moving |
| `--ease-press` | `cubic-bezier(.3, 0, .5, 1)` | Press states |
| `--ease-glide` | `cubic-bezier(.3, 0, .1, 1)` | The page moving to a section: picks up quickly, covers the distance fast, lands softly. 560ms plus 320ms per doubling of the distance in screens, at most 1.4s (`glide.ts`) |
| `--dur-press` | 120ms | Press |
| `--dur-hover` | 220ms | Hover |
| `--dur-reveal` | 480ms | Trace rows, small reveals |
| `--dur-slide` | 900ms | Hero cross-fade |
| `--dur-move` | 560ms | A carousel moving one slide |
| `--hero-interval` | 7s | Autoplay per slide |

The choreographed moments:
- the hero story carousel
- the trace run
- the sliding-text collage (pinned)
- the section glide (desktop)
- the projects loop

Nothing else animates by itself: no fade-up on scroll. Hover changes colour or background, never scale.

The hero's autoplay holds while it is off screen, while the tab is hidden and while keyboard focus is inside it. It doesn't hold on hover: nothing shows that hovering pauses it, so it read as a glitch. The visible pause button is how to stop it.

Scrolling:
- In-page links (the dock, the hero's buttons, the trace's actions) glide to their section on `--ease-glide`, on every device, and focus moves to the section. The target is measured again every frame, so a section above that changes height mid-glide can't make it land short or long. No `scroll-behavior: smooth`: a link opened from another page would then animate past sections that change height as they come into view, and land in the wrong place; it jumps instead. Reduced motion jumps everywhere.
- On a desktop (`hover: hover` and `pointer: fine`) every home-page section is a full-screen frame (`.scene`: at least 100svh, clear of the dock), with its title on the same line in every frame (the top padding, `clamp(--s-8, 11svh, --s-9)`), so a glide turns a page instead of shifting the title about, and `src/scripts/glide.ts` carries the page between frames. From a frame's resting place, one wheel gesture or key press glides to the next frame's top, or back to the previous one's resting place (its end, if it is taller than the screen), on `--ease-glide`: no native step first, no pause before the glide. Inside a section taller than the screen, and through the pinned proofs scene, the wheel scrolls freely, smoothed so it eases to a stop; it stops at the section's edge, and the next gesture glides on, so the rest of a trackpad flick can't carry the page past what it was showing. A new gesture is a wheel event after 200ms of quiet, a change of direction, or a surge past the event before (a trackpad's momentum only fades). Turning the wheel the other way mid-glide turns the glide round. Arrow keys move 80px inside a tall section and a section otherwise; Page keys and Space move most of a screen or a section; Home and End glide to either end. Scrollbar drags, find in page and touches take over from a glide.
- Not CSS scroll snap: with snap points a screen apart, Chrome pulls each wheel step back to where it started, so a mouse can't leave the hero.
- Phones keep sections at their natural height and plain momentum scrolling; stopping a flick at every section fights the thumb. Reduced motion turns the glide off.

The trace plays by itself once, when most of its console has been on screen for 400ms: a glide passing it on the way to another section doesn't start it (stacked, the console grows as it plays, above wherever the page went).

`prefers-reduced-motion: reduce` turns off autoplay and scroll-linked motion and serves posters instead of video. The trace jumps to its final state.

## Banned (each one is a known AI or template tell)
- **Default kits:** Tailwind or shadcn defaults (Inter, `gray-500`, `rounded-xl` everywhere, soft grey shadows), identical icon-card grids, bento grids.
- **Decoration:** gradient text, glow or glass blobs, particle and connected-dot backgrounds, cursor-follower blobs.
- **Gimmicks:** typing-effect headlines, "Hi, I’m X 👋", emoji icons, skill bars and percentages, tech-logo marquees, animated stat counters, "scroll to explore" mouse icons.
- **Motion clichés:** `hover:scale-105`, fade-up on every section.
- **Template chrome:** all-caps eyebrows, middle-dot meta strings, `→` tacked onto link text, one coloured word in a headline.
- **Lookalikes:** the cream-and-terracotta look, and anything resembling walker0710.dev (red on black, condensed all-caps, ASCII portraits, side nav).

## Required craft
- Tokens only: no magic numbers in components.
- Designed hover, press and `:focus-visible` states on every control. The focus ring is 2px `--signal` with a 3px offset.
- A designed `::selection` (yellow with black text) and a dark scrollbar.
- Zero layout shift: media always has an aspect ratio, and fonts use metric-matched fallbacks.
- Imagery is graded to one look: deep blacks that melt into the canvas, no stock, no device mockups.
- A custom favicon and OG images, and a designed 404.
- Marks beside links, never on their own (`Icon.astro`): GitHub and LinkedIn as their own monochrome marks, mail and résumé drawn to match their weight, at the text's size and colour, hidden from assistive tech since the text names the link. Used in the footer, About's "Elsewhere" and a case study's repo link. No company logos anywhere: Expedia and Rainbow Money stay as words.
- Copy is specific, with real numbers, in plain words. Never "passionate", "innovative", "cutting-edge", "seamless", "leverage" or "delve"; no rhetorical triads; no puns. Every button label starts with a verb ("See my work", not "Work").
- Explain jargon for readers outside India: "All-India rank 2,415 in JEE Advanced, the entrance exam for the IITs", not just "AIR 2415".
- Honesty in the trace: it is labelled "Scripted run" at every width, and it shows no latencies, since invented timings would be fake precision.

## Review gates (run before showing anything)
1. **Self-critique:** screenshot every scene at 390 and 1440px, then go line by line through the banned and required lists, side by side with the references.
2. **Blind critique:** a fresh reviewer gets only the screenshots and a one-paragraph brief, plays a senior product designer, and flags anything that reads as AI-generated, templated or unpolished. Shoot `VIEWPORTS=375,360,390,430,768,1024,1366,1440,390s,375s`, so the Safari heights are judged too. The brief we use:
   - **Role:** a senior product designer doing a blind critique from screenshots only, with no source or docs.
   - **Context:**
     - the portfolio of a final-year Mathematics & Computing student at IIT Hyderabad who builds AI agents;
     - it replaces LinkedIn for recruiters, freelance clients and his network;
     - it must read as designer-made, not AI-generated or vibe-coded;
     - dark, bold, cinematic, inspired by (not copying) jobs.uber.com.
   - **Scope:** say which sections exist, and that unbuilt ones and the placeholder footer are not to be flagged. Say the hero art is interim until video loops, that reduced motion pauses the carousel, and that ask-* shots start at the section top.
   - **Files:** list the screenshot names.
   - **Report:** a one-line verdict, material issues (file, where, what, fix), then nits. No padding, no invented problems, under 600 words.
   - **Calling it done:** when two rounds contradict each other on an item, stop and take it to Aryan instead of iterating.
3. **Aryan signs off.**
