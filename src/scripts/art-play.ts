/**
 * Draws a project's art in (HeroArt's `.is-playing`), as the hero does with its own. Without a
 * script, or under reduced motion, every art simply stays fully drawn.
 */
const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Draws an art in again from blank. */
export function playArt(art: Element | null | undefined): void {
  if (!art || reduce()) return;
  art.classList.remove("is-playing", "is-waiting");
  void (art as HTMLElement).offsetWidth; // a reflow, so the draw starts over
  art.classList.add("is-playing");
}

/** Each art waits blank, then draws itself in once, as soon as any of it is on screen (a card
 *  half in view and still blank read as an image that failed to load). */
export function playOnView(arts: Iterable<Element>): void {
  if (reduce()) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.remove("is-waiting");
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0 },
  );
  for (const art of arts) {
    art.classList.add("is-playing", "is-waiting");
    observer.observe(art);
  }
}
