/**
 * Projects carousel. The track is a native scroller with snap points, so swipe, trackpad and arrow
 * keys work without this script; it adds previous/next buttons and keeps the "1 of 5" count in
 * step with whatever moved the track.
 */
export function initCarousel(root: HTMLElement): void {
  const track = root.querySelector<HTMLElement>("[data-track]");
  const slides = [...root.querySelectorAll<HTMLElement>("[data-slide]")];
  const controls = root.querySelector<HTMLElement>("[data-controls]");
  const prev = root.querySelector<HTMLButtonElement>("[data-prev]");
  const next = root.querySelector<HTMLButtonElement>("[data-next]");
  const current = root.querySelector<HTMLElement>("[data-current]");
  if (!track || !slides.length || !controls || !prev || !next || !current) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const inset = () => parseFloat(getComputedStyle(track).scrollPaddingInlineStart) || 0;
  /** Where the track must scroll for a slide to sit on the page column. */
  const stop = (slide: HTMLElement) => slide.offsetLeft - inset();
  const last = slides.length - 1;
  let index = 0;

  const render = () => {
    current.textContent = String(index + 1);
    prev.setAttribute("aria-disabled", String(index === 0));
    next.setAttribute("aria-disabled", String(index === last));
  };

  const go = (i: number) => {
    const target = slides[Math.max(0, Math.min(last, i))];
    if (target) track.scrollTo({ left: stop(target), behavior: reduced.matches ? "auto" : "smooth" });
  };

  // The current slide is the one whose stop is nearest the scroll position; at the far end the
  // last slide can't reach its stop, so the end of the track counts as the last slide.
  let frame = 0;
  track.addEventListener(
    "scroll",
    () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const x = track.scrollLeft;
        const atEnd = x >= track.scrollWidth - track.clientWidth - 2;
        let nearest = 0;
        slides.forEach((s, i) => {
          if (Math.abs(stop(s) - x) < Math.abs(stop(slides[nearest]!) - x)) nearest = i;
        });
        index = atEnd ? last : nearest;
        render();
      });
    },
    { passive: true },
  );

  prev.addEventListener("click", () => go(index - 1));
  next.addEventListener("click", () => go(index + 1));
  controls.hidden = false;
  render();
}
