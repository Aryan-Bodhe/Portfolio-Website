# Hero key-art videos (deferred)

Status: **parked until the site is built.** Claude writes the final prompts; Aryan generates the clips himself; Claude encodes and wires them in.

## What we're making
The home page opens on a three-slide story carousel. Each slide's backdrop becomes a short cinematic loop in the style of jobs.uber.com's hero: a real person, photographed and almost still, inside a surreal scene that moves around him. Ours are about Aryan's own story, use his own photo, and carry no brand logos.

| Slide | Headline (as built; `src/config/site.ts` is the source) | Scene concept |
|---|---|---|
| 1 | I build AI agents that ask before they act. | Aryan seated in a dark room. Through a wall that opens to a night sky, small glowing points (tool calls) travel along the edges of a large graph that forms across the sky, like a slow migration of lights; one point pauses at a gate before moving on. |
| 2 | COMET triages 106 Airflow pipelines from Slack. | Aryan at a desk on a rooftop at dusk. Thin flight paths thread across the sky and merge into tidy parallel lines (pipelines), with one being rerouted. No airline or Expedia branding. |
| 3 | I build with the people who'll use it. | Aryan at a long table with two or three people, mid-conversation, one of them pointing at something on a laptop. Around them, the room's walls dissolve into the shapes of their day (a pager going off, a calendar, a stack of letters) that slowly settle into one simple, working tool on the table. Warm, human, unhurried. A real candid photo works as well as a video here. |

## Specs for every clip
- Length about 5 s, **seamless loop** (the first and last frames match), 24 fps.
- **Static camera.** The subject is nearly still (breathing, blinking, maybe a small head turn); only the environment moves.
- Two cuts: **16:9 at 1920×1080** for desktop and **9:16 at 1080×1920** for mobile, with the subject framed so the headline area (bottom-left on desktop, bottom on mobile) stays dark and uncluttered.
- Grade: deep blacks that blend into the site's `#000` canvas at the edges; no visible vignette ring.
- No text, logos or watermarks in the frame.

## Encoding and integration (Claude does this)
1. Drop the source clips in `src/assets/hero/raw/` (git-ignored).
2. Run `scripts/encode-hero.sh <slide-number> <file>`, which produces an H.264 MP4 and an AV1 WebM (about 2–3 MB each at 1080p) plus an AVIF poster taken from frame 0.
3. Set `video` and `poster` on the matching entry in `heroSlides` (`src/config/site.ts`). No component changes are needed.
4. Run the Lighthouse check again: the poster must stay the LCP image and mobile Performance must stay at 90 or above.

The playback rules are already built into the carousel. Only slide 1 preloads, playback pauses off-screen, and the poster shows alone under `prefers-reduced-motion` or Save-Data.
