# Backlog

Everything the whole-site inspection of 16 Dec 2026 found that is not fixed yet, grouped by kind.
Each item was checked before it went in (see "Whole-site inspection" in `docs/handoff.md`). Fixed
items move to the bottom with the branch that fixed them, so this file stays the one list.

## Content and structure (the positioning pass)
- **About still shows two `[bracketed]` placeholders.**
- **The home page repeats itself.**
  - The projects appear twice, in the proofs scene and in the carousel, with the same drawings.
- **The proofs scene and the Projects carousel overlap.** With today's art the scene's cards read as empty slabs. Decide whether the scene becomes the project index once screenshots exist.
- **The carousel breaks the grid.** The heading sits on the page margin while the card, its controls and the GitHub link align to the card. Four of the five projects sit behind autoplay or clicks.
- **"Hindi (fluent)"** understates the résumé's "Bilingual".
- **NovaPlay leads with its torrent client** ("at speeds close to µTorrent's"). Some readers associate that with piracy, so consider leading with the media player.
- **No portrait yet,** and the cards and carousel still show code-drawn art. Two case studies now end with real screens; NovaPlay's recording shows film footage and a Google page, so it has none yet.
- **Hero slide 3's backdrop** is the flight-routes art, which doesn't illustrate "I build with the people who'll use it". A candid photo of Aryan working with people would.
- **The public `resume.pdf` is missing,** so the Résumé link returns a 404 from every page.

## Design
- **Slide 1 could name the proof** (round-7 critique): "I shipped one at Expedia" is vague next to COMET's numbers on slide 2. For the copy pass, with the role label ("AI engineer") and the "See my work" button.
- **Case-study body text** is the site's body size (17px), smaller than the journal's (20px); the critic would set it larger, since it's what recruiters read most.
- **The footer's colophon** ("Set in Mona Sans and built with Astro.") is a common developer-portfolio line.
- **The console's answer lands under the dock at 1366×768 and 1024.** On phones the answer and its buttons are a screen below the trace, with no cue. Ideas:
  - collapse finished tool outputs to one line;
  - cap the console's height;
  - on phones, scroll the answer into view when a run finishes.
- **The mobile dock's home mark** (a ring with an off-centre dot) has no obvious meaning.
- **The hero on phones** shows the progress bars and the art's caption above the headline. The caption is a footnote promoted over the message.
- **Art in frames** (round-8 critique, for the art pass). The arts are composed for the hero, with the drawing up and to the right. The case studies, Work and the carousel now show each drawing whole, which works, but from the round-9 critique: Lucy's trace is a thin band of hairlines whose yellow wait nearly vanishes on a phone (thicker strokes, a bigger dot, or a composition for small frames); on a laptop card the art is centred while the copy sits low, so the card's top is empty; the solver's "²" tile reads as empty when small and its answer line competes with the title; the ball tree's outer rings fade out at thumbnail size.
- **Contact:**
  - the four-step strip is a familiar freelancer pattern;
  - the step numbers are nearly invisible;
  - there are three ways to email in one row.
- **At 768,** the question list's right edge doesn't line up with the console's.
- **At 1024,** the dock nearly touches the hero's progress bars.
- **Case studies:**
  - "Next project" is a bare title;
  - "The map" in Flight pricing describes an interactive app with no link.

## Accessibility and robustness
- **The page's only h1 is in the rotating hero slide,** so it is hidden two-thirds of the time. Keep a persistent h1 outside the slides.
- **The hero's pause control is last in its tab order.** The WAI-ARIA carousel pattern puts it first.
- **Without JavaScript, eight buttons do nothing:** the three hero bars, the three questions, Replay and Copy email. Hide them until the script runs, as the projects controls already are.
- **At a 200% default text size,** the hero's progress row (fixed px offsets) overlaps the header, and the dock grows past a phone's width.
- **The glide should stand down while the page is pinch-zoomed** (`visualViewport.scale > 1`). A phone's toolbar resize may cut short a link glide (not verified).
- **The trace's live region announces runs that autoplay started,** not just the visitor's own.
- **Space on a focused link scrolls natively** instead of gliding.
- **`scrollend` is missing in Safari,** so the dock's last-item highlight at the page's end may not update there.

## Performance
- **Desktop CLS of 0.6–0.76 on a first, uncached load,** attributed to the projects track when `carousel.ts` adds `.is-loop`. Probably a Chrome mis-attribution (the track is far below the fold), but it counts for Lighthouse and CrUX. Fix: key the loop layout on a `js` class set by an inline head script.
- **Each art is inlined two or three times** (hero, proofs, projects): 460 KB of HTML (77 KB gzipped), and 5,019 of the page's 5,480 elements are SVG. Rendering is handled (`content-visibility` in `phase2/round10`); the bytes aren't. Fix if it matters on a slow network: `<symbol>`/`<use>`, or `<img>` for the decorative copies.

## SEO and sharing
- **Trailing slashes:** links use `/work/lucy` while canonicals and the sitemap use `/work/lucy/`, which costs a redirect on Cloudflare. Pick one (`trailingSlash: "always"`, or `build.format: "file"`).
- The home description is 164 characters (Google cuts at about 155).
- Case studies say `og:type=website`.
- There is no `og:site_name` or apple-touch-icon.
- The same Person JSON-LD is on every page, with `alumniOf` for a current student.
- The footer year is fixed at build time.

## Code health
- **Magic numbers against the tokens-only rule:**
  - Dock: 5px, `rgb(30 30 30)`, 2px, 42px, 18px, 38px.
  - HeroCarousel: 620/1200px; 800/90/180ms; 0.8125rem, which is off the scale.
  - HeroArt: 150/188/136px, coupled to HeroCarousel by a comment.
  - ToolGraph: 13px.
  - AgentTrace: 200px, 184px, 700ms.
  - global.css: `#333`, `#d9dde1`.
  - Header: 600, −0.02em.
  - Eight ad-hoc breakpoints: 369, 374, 380, 560, 640, 767, 1023, 1279.
- **Duplicated logic:**
  - the booking link and label in AgentTrace repeat `site.ts`;
  - `NBSP` and `WJ` are defined three times;
  - the copy-email click handling is wired twice;
  - `hero.ts` and `carousel.ts` each re-implement the same hold and autoplay machinery;
  - the site URL lives in both `astro.config.mjs` and `site.ts`;
  - the proofs cards hard-code project names instead of reading the collection.
- **Dead code:** `degree.years` is unused. GSAP, satori and the two `@fontsource` packages are removed (17 Dec). `sharp` stays: it is the image service behind `astro:assets`. `@astrojs/rss` waits for the journal's first entry, and `@astrojs/mdx` for a first `.mdx` file.
- **Fragile parsing:**
  - `hero.ts` reads `--art-top` with `parseFloat`;
  - `glide.ts` regex-parses `--ease-glide`;
  - the proofs scene's ink ratios (0.36/0.545) are measured for Mona Sans and break if the font changes.
- **Fonts:**
  - "µ" is missing from the Mona Sans subset;
  - the metric-matched fallback relies on `local("Arial")`, which most Linux systems lack.

## Tests
- Not covered:
  - CLS;
  - text zoom;
  - the dead controls without JavaScript;
  - copy email.
- axe runs only on the first state of the home page, so states after interaction aren't checked.
- `scripts/serve-dist.mjs` doesn't redirect directories to a trailing slash.
- There is no CI workflow.

## Fixed in `phase2/feel-and-fixes`
- **A trackpad scrolls natively everywhere.** The glide only takes a notched mouse wheel and the keys.
- **The proofs line no longer judders.** Free scrolling is a critically damped spring instead of an easing per notch.
- **Under reduced motion, Play no longer flips the slideshows 24–26 times a second.**
- **At 320px nothing scrolls sideways:** the Education heading and the dock fit.
- **Case-study code blocks wrap** instead of scrolling, so the keyboard can reach all of their text.
- **Focus is kept:**
  - when the hero changes slide under the keyboard, focus moves to the new slide's button;
  - the console's one-time autoplay waits while focus is inside it.
- **"Copy email" no longer sticks** on its confirmation after a double press.
- **The footer sits outside `<main>`,** as the page's contentinfo landmark.
- **Tab-scrolled controls stop clear of the dock** (`scroll-padding-bottom`). The proofs timeline's inset is pinned, so the padding doesn't move the scene's end.
- **The inactive hero bars meet 3:1 contrast** (`--line-ui`).
- **A designed 404 page,** sized for phones.
- **The flight project's data is named as a public Kaggle dataset** everywhere, not internship data.
- **The projects timer ring no longer shows a dot** while it is empty.

## Fixed in `phase2/positioning`
- **The site says what he is at once.** The header names him and his role on every page ("Aryan Bodhe, AI engineer", the home page's h1), and slide 1 says what he does: he shipped one at Expedia and takes on freelance agent builds.
- **Hero slide 3 no longer repeats the Education heading.** It is now how he works: with the people who'll use what he builds.
- **Lucy's case study matches the code:** Strands Agents with five tools, an approval gate enforced in code, per-session token and cost accounting, 229 offline tests, CI on Python 3.12–3.14. No LangGraph, planning stage or checkpoints.
- **Every page has a share image** (`public/og.png`, with its size and alt text).
- **A Work page lists every project with a write-up;** the Journal gets its own pages; both live in the header, so the dock needs no sixth item.
- **Focusing a hero bar or its pause button no longer scrolls the hero away.** The page's `scroll-padding-bottom` (from `phase2/feel-and-fixes`) made the browser think the controls beside the dock were under it.
- **Lucy is dated from the repo:** Jul 2026–now.
- **COMET is described as Aryan confirmed it:** a team of three that he led, two MCP servers (SQL database queries, Datadog metrics), latencies measured in LangSmith.
- **One navigation per page.** The dock is the home page's only; other pages use the header. This closes "two navigations" and the dock's home mark on case studies.
- **The concept-lattice project is off the site,** so its dead live link is moot.
- **The flight-routes art shows the outline of the lower 48,** so it reads as a map of the US.

## Fixed in `phase2/pages-polish`
- **Education is a subsection of About,** under its own title, with the degree, then the entrance exams as a ledger. Nothing on the home page is centred now, the JEE Advanced rank appears once, and each exam is explained in plain words ("The entrance exam for the International Institute of Information Technology, Hyderabad"), so it no longer reads like a typo for IIT.
- **The Innov-AI-thon prize sits on its project** (the equation solver), in the carousel and on the case study.
- **The phone dock's labels** are set at normal width from 390px up, and only a touch narrower below that.
- **Case studies use their side column:** the project's art as a thumbnail, then the facts, and the project's name pinned above them once the title scrolls away (a slim bar along the top on phones).
- **Every page but the home page has a Home link** in the header.
- **The carousel's link says "View all projects"** and is a button.
