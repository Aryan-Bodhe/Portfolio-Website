# Hero key-art (parked)

Status: **parked on 17 Dec 2026.** The hero keeps its code-drawn art: the agent trace, the field of 106 pipelines and the flight routes, each drawn from Aryan's own work.

## What we tried
The plan deferred a set of AI key-art loops for the hero, in the style of jobs.uber.com's carousel: a real person, nearly still, inside a surreal scene. On 17 Dec we got as far as the stills:
1. A reference set of Aryan (front, three-quarter, profile, seated and back views, in a black t-shirt with the site's mark), made from his photos with an image model.
2. Three scene stills, one per slide, made in Gemini:
   - paper planes waiting in his room for his signal;
   - a field of sky lanterns over a city at dusk, one of them in his hands;
   - a paper robot stepping off a sketch at a café table.
3. Each was to become a 7-second clip, in Google Flow, made from first and last frames.

## Why it's parked
- **The art is true; the scenes were invented.** Every art slide is drawn from his real work. The scenes were made-up pictures of him. On a site that replaces LinkedIn, being believable counts for more than spectacle.
- **They read as AI-made.** The design bar is that nothing looks generated. Small tells, such as garbled text on a screen or a face that shifts slightly from scene to scene, are exactly what this audience notices: recruiters and people buying AI agents.
- **The idea was the reference's, not ours.** The plan asks for a copy of neither reference, and these scenes were the careers site's concept with a different face.
- **The cost:**
  - phone versions of every scene;
  - clips of 2–3 MB each;
  - a disclosure caption;
  - in return, little that visitors would see. iPhones in Low Power Mode don't autoplay video, and reduced-motion and Save-Data visitors get the still anyway.

What the art lacks is better solved another way:
- **Aryan isn't visible.** A real photo in About shows him better than a generated one.
- **The first three seconds are quiet.** Louder hero type gives the hero a signature moment in the site's own language.

## What we learned, if media ever goes in the hero
- **What made the reference frames work wasn't brightness or saturation.** Measured, they were no brighter or more colourful than our stills. What they had:
  - one impossible thing close to the person, which is also the light that falls on them;
  - a warm light and a cool light meeting on the person;
  - haze in the air;
  - the person large and facing the camera;
  - a colour mood of its own on each slide.
- **The layout leaves media a small safe area.** At 1440×900 the headline covers the left half and the dock band the bottom third. A subject has to sit in the right half, above the bottom third.
- **The scrim is set for dark art.** `.scrim` in `HeroCarousel.astro` darkens the left 62% and the bottom 58%, which drains colourful media. A photo or video would need a lighter one, checked again for text contrast.
- **The carousel still supports a video.** Give a slide a `video` in `heroSlides` in place of its art.

The reference set and stills are kept outside the repo.
