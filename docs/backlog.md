# Backlog

Everything the whole-site inspection of 16 Dec 2026 found that is not fixed yet, grouped by kind.
Each item was checked before it went in (see "Whole-site inspection" in `docs/handoff.md`). Fixed
items move to the bottom with the branch that fixed them, so this file stays the one list.

## Content and structure (the positioning pass)
- **About still shows two `[bracketed]` placeholders.**
- **The home page repeats itself.**
  - The JEE Advanced rank appears twice (Education, About).
  - The projects appear twice, in the proofs scene and in the carousel, with the same drawings.
- **The proofs scene and the Projects carousel overlap.** With today's art the scene's cards read as empty slabs. Decide whether the scene becomes the project index once screenshots exist.
- **The carousel breaks the grid.** The heading sits on the page margin while the card, its controls and the GitHub link align to the card. Four of the five projects sit behind autoplay or clicks.
- **Too much weight on entrance exams for a freelance client.** Three exams are listed under Education, and "IIIT Hyderabad's entrance exam" next to "IIT Hyderabad" reads like a typo.
- **Lucy's dates.** The site keeps the résumé's Jan–Apr 2026; the public repo's history starts with the v1.0 release on 15 Jul 2026 and runs to 30 Nov 2026. Aryan to say which is right.
- **"Hindi (fluent)"** understates the résumé's "Bilingual".
- **NovaPlay leads with its torrent client** ("at speeds close to µTorrent's"). Some readers associate that with piracy, so consider leading with the media player.
- **No portrait yet,** and the cards and carousel still show code-drawn art. Two case studies now end with real screens; NovaPlay's recording shows film footage and a Google page, so it has none yet.
- **Hero slide 3's backdrop** is the flight-routes art, which doesn't illustrate "I build with the people who'll use it". A candid photo of Aryan working with people would.
- **The concept-lattice project's live site** (fca-project.vercel.app, the repo's homepage) returns 404, so the Work page links only its code.
- **The public `resume.pdf` is missing,** so the Résumé link returns a 404 from every page.

## Design
- **Two navigations** (round-7 critique). The header has Work, Journal and Résumé; the dock has the home page's sections, and on other pages its items jump back to the home page. The critic's fix: the dock on the home page only. Aryan to decide, since the dock was his "quick way back".
- **Slide 1 could name the proof** (round-7 critique): "I shipped one at Expedia" is vague next to COMET's numbers on slide 2, and "forward-deployed" is one phrase. For the copy pass, with the role label ("AI engineer") and the "See my work" button.
- **Case-study body text** is the site's body size (17px), smaller than the journal's (20px); the critic would set it larger, since it's what recruiters read most.
- **The footer's colophon** ("Set in Mona Sans and built with Astro.") is a common developer-portfolio line.
- **The console's answer lands under the dock at 1366×768 and 1024.** On phones the answer and its buttons are a screen below the trace, with no cue. Ideas:
  - collapse finished tool outputs to one line;
  - cap the console's height;
  - on phones, scroll the answer into view when a run finishes.
- **The mobile dock.** Its condensed labels look squeezed, and the home mark (a ring with an off-centre dot) has no obvious meaning.
- **The hero on phones** shows the progress bars and the art's caption above the headline. The caption is a footnote promoted over the message.
- **Contact:**
  - the four-step strip is a familiar freelancer pattern;
  - the step numbers are nearly invisible;
  - there are three ways to email in one row.
- **Education** is the only centred section and the only one without a section title.
- **At 768,** the question list's right edge doesn't line up with the console's.
- **At 1024,** the dock nearly touches the hero's progress bars.
- **Case studies:**
  - "Next project" is a bare title;
  - the meta column is empty for most of the page;
  - "The map" in Flight pricing describes an interactive app with no link.

## Accessibility and robustness
- **The page's only h1 is in the rotating hero slide,** so it is hidden two-thirds of the time. Keep a persistent h1 outside the slides.
- **The hero's pause control is last in its tab order.** The WAI-ARIA carousel pattern puts it first.
- **Without JavaScript, eight buttons do nothing:** the three hero bars, the three questions, Replay and Copy email. Hide them until the script runs, as the projects controls already are.
- **On a case study, the dock's home mark goes to the home page,** not the top of the page you are on.
- **At a 200% default text size,** the hero's progress row (fixed px offsets) overlaps the header, and the dock grows past a phone's width.
- **The glide should stand down while the page is pinch-zoomed** (`visualViewport.scale > 1`). A phone's toolbar resize may cut short a link glide (not verified).
- **The trace's live region announces runs that autoplay started,** not just the visitor's own.
- **Space on a focused link scrolls natively** instead of gliding.
- **`scrollend` is missing in Safari,** so the dock's last-item highlight at the page's end may not update there.

## Performance
- **Desktop CLS of 0.6–0.76 on a first, uncached load,** attributed to the projects track when `carousel.ts` adds `.is-loop`. Probably a Chrome mis-attribution (the track is far below the fold), but it counts for Lighthouse and CrUX. Fix: key the loop layout on a `js` class set by an inline head script.
- **Each art is inlined two or three times** (hero, proofs, projects): 406 KB of HTML, 89% of it SVG, and 5,143 DOM nodes. Fix: `<symbol>`/`<use>`, or `<img>` for the decorative copies.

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
- **Dead code:** `degree.years` is unused. Unused dependencies: GSAP, satori, sharp, `@astrojs/rss`, `@astrojs/mdx` (there are no .mdx files) and both `@fontsource` packages.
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
  - the dock's home mark on case studies;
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
- **The site says what he is, and what he wants, at once.** The header names him and his role on every page ("Aryan Bodhe, AI engineer", the home page's h1), and slide 1 names the roles: AI engineering and forward-deployed, after IIT Hyderabad in 2027.
- **Hero slide 3 no longer repeats the Education heading.** It is now how he works: with the people who'll use what he builds.
- **Lucy's case study matches the code:** Strands Agents with five tools, an approval gate enforced in code, per-session token and cost accounting, 229 offline tests, CI on Python 3.12–3.14. No LangGraph, planning stage or checkpoints.
- **Every page has a share image** (`public/og.png`, with its size and alt text).
- **A Work page lists every project,** with newer work under the five case studies; the Journal gets its own pages; both live in the header, so the dock needs no sixth item.
- **Focusing a hero bar or its pause button no longer scrolls the hero away.** The page's `scroll-padding-bottom` (from `phase2/feel-and-fixes`) made the browser think the controls beside the dock were under it.
