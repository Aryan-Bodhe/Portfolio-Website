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
| `--line` | `rgb(255 255 255 / 0.09)` | Hairlines on surfaces |
| `--line-2` | `rgb(255 255 255 / 0.16)` | Stronger dividers, outline buttons |
| `--signal` | `#FFE14D` | **Functional only:** something waiting on a person (the `book_call` approval in the trace, the approval wait in slide 1's art, the failing pipeline in slide 2's), plus focus rings and `::selection` |

Yellow means one thing: a person needs to act. Running states are white (a white spinner, a white-inverted graph node, a white growing lane), so yellow never has to compete with progress. Yellow is never decoration: no yellow buttons, headings, backgrounds or highlighted text. No "available for work" dot anywhere: that is a portfolio cliché.

The dock has its own material so it never merges with what scrolls under it: a solid `#1E1E1E` fill (a step lighter than `--surface`; fully opaque, since even 3% transparency ghosts a white button through it), a `rgb(255 255 255 / .12)` edge and a dark halo shadow. It slides away while you scroll down past half a screen and comes back on any scroll up or keyboard focus. "Hire me" is set in full white, the other items in `--ink-2`. No frosted blur: it smeared over white buttons and reads as a template look. (If blur ever comes back, write `backdrop-filter` unprefixed only; Lightning CSS collapses a prefixed and unprefixed pair into the `-webkit-` one, which Chrome ignores.)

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
- Use real quotes and apostrophes (’ “ ”), en dashes for ranges (2023–27), `&nbsp;` inside "AIR&nbsp;2415", and `&nbsp;` before the last word of a headline when it would otherwise sit alone on a line.
- No all-caps labels, no eyebrow labels above headings, no highlighted single word in a headline.

## Space and layout
- A 4px base. Scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192.
- Page margin `--page-x`: `clamp(20px, 5vw, 72px)`. Max content width 1440px, on a 12-column grid with a `clamp(16px, 2vw, 24px)` gutter.
- Vertical rhythm between scenes `--scene-y`: `clamp(88px, 11vw, 160px)`.
- Text is left-aligned. Only the education statement is centred.
- Hero: the copy sits bottom-left. On desktop the progress bars and pause button sit bottom-right on the dock's centre line (`--dock-bottom`, `--dock-h`), with the backdrop caption above them. Below 1024px the dock owns the bottom, so the bars span the top edge under the header (the stories pattern) with the caption beneath, and the art starts below both. No "01 / 03" counter: the bars already say it.
- On desktops from 1024 to 1199px the progress bars shorten to 40px so the controls keep clear of the centred dock. Paused (or under reduced motion), the slides already seen step back to grey so the current one stands out.
- Phones (portrait, ≤560px): an art with its own portrait frame (`spans-portrait.svg`) is shown whole on the text column instead of a crop of the wide one, scaled into the band between the caption and the copy (`--copy-top`, measured per slide by `hero.ts`) and centred in it. On short phones (≤760px tall) the caption goes and the art moves up into its place.
- Hero headlines are capped by height as well as width (`min(var(--step-4), 11svh)`): on short laptop screens the art scales with height while type scales with width, and the cap keeps the headline clear of both the art and the header.
- Every code-drawn hero backdrop carries a one-line caption saying what it is and which project it comes from. A video loop doesn't need one.
- Backdrops are drawn at poster scale, not UI scale: 4–5px strokes and 7px dots at 1920 wide, with one bright focal element (the approval wait on slide 1, the failing pipeline on slide 2) and everything else at 30–60% white. Each art has a focal point (`--fx` in `HeroArt.astro`) that stays in frame on portrait screens. The art must illustrate its own slide's headline.
- Hero order: claim (agents) → proof (COMET) → pedigree (IIT Hyderabad).
- "Ask my portfolio" side by side from 1280px: questions in columns 1–5 with the agent graph directly under them, the log in 7–12. Side by side, the console keeps its finished height for the whole run, and the answer is pinned to its foot under an "Answer" label. Stacked below 1280px with the graph back inside the console; no graph under 560px. Stacked, the console grows as the run plays: results unfold, and the answer and the approval gate take no space until they arrive. The run starts only once most of the console is visible, and choosing a question on a stacked layout scrolls the console into view.
- The log has no timeline lanes or waterfall: without an axis they were decoration posing as data, and real durations would be invented. Pacing lives only in the animation (`src/scripts/trace-timing.ts`). Tool arguments may wrap before the opening bracket, never inside. A question row reads "Run", "Running" while it plays, then nothing: the console header's Replay is the one replay control.
- The approval request (`book_call`) comes after the answer, as real agents ask permission last, and is set apart as an inset `--surface-2` card with `--r-surface` corners, its status and call kept on the log's columns.
- Section titles have no full stop ("Ask my portfolio"). Full stops belong to the hero's sentences.
- A fixed scrim sits over every hero backdrop, art or video: black from the left (.92 → 0 by 62%) and from the bottom (.96 → 0 by 58%); below 1024px a top band replaces the left one. On portrait screens a code-drawn slide's copy also carries its own 72px fade to black above its top edge, so no art runs behind the headline whatever the copy's height on that slide and device (line art behind letters reads as strike-through). Video slides keep their full bleed; a phone art sized to end above the copy needs no fade.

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
| `--dur-press` | 120ms | Press |
| `--dur-hover` | 220ms | Hover |
| `--dur-reveal` | 480ms | Trace rows, small reveals |
| `--dur-slide` | 900ms | Hero cross-fade |
| `--hero-interval` | 7s | Autoplay per slide |

The choreographed moments:
- the hero story carousel
- the trace run
- the sliding-text collage
- the two carousels (projects, hire steps)

Nothing else animates by itself: no fade-up on scroll. Hover changes colour or background, never scale.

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
- Copy is specific, with real numbers, in plain words. Never "passionate", "innovative", "cutting-edge", "seamless", "leverage" or "delve"; no rhetorical triads; no puns. Every button label starts with a verb ("See my work", not "Work").
- Explain jargon for readers outside India: "All-India rank 2,415 in JEE Advanced, the entrance exam for the IITs", not just "AIR 2415".
- Honesty in the trace: it is labelled "Scripted run" at every width, and it shows no latencies, since invented timings would be fake precision.

## Review gates (run before showing anything)
1. **Self-critique:** screenshot every scene at 390 and 1440px, then go line by line through the banned and required lists, side by side with the references.
2. **Blind critique:** a fresh reviewer gets only the screenshots and a one-paragraph brief, plays a senior product designer, and flags anything that reads as AI-generated, templated or unpolished.
3. **Aryan signs off.**
