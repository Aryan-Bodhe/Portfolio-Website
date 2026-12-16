/**
 * Draws a project's art in (HeroArt's `.is-playing`), as the hero does with its own. Every visit
 * gets the draw: an art blanks again once it is off screen and draws in when it comes back. It
 * doesn't loop while you look at it, which would read as a picture failing to load and pull the
 * eye off the words beside it. Without a script, or under reduced motion, every art simply stays
 * fully drawn.
 */
const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Sets an art blank, its draw held at the start until `.is-waiting` comes off. */
export function holdArt(art: Element | null | undefined): void {
  if (!art || reduce()) return;
  art.classList.remove("is-playing");
  void (art as HTMLElement).offsetWidth; // a reflow, so the draw starts over
  art.classList.add("is-playing", "is-waiting");
}

/** Draws an art in again from blank, now. */
export function playArt(art: Element | null | undefined): void {
  if (!art || reduce()) return;
  art.classList.remove("is-playing", "is-waiting");
  void (art as HTMLElement).offsetWidth;
  art.classList.add("is-playing");
}

/** Whether an art is partway through its draw. */
export const isDrawing = (art: Element): boolean =>
  art.getAnimations({ subtree: true }).some((a) => a.playState === "running");

/** Each art waits blank and draws itself in as soon as any of it is on screen (a card half in view
 *  and still blank read as an image that failed to load), then blanks again once it has gone. */
export function playOnView(arts: Iterable<Element>): void {
  if (reduce()) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) entry.target.classList.remove("is-waiting");
        else holdArt(entry.target);
      }
    },
    { threshold: 0 },
  );
  for (const art of arts) {
    holdArt(art);
    observer.observe(art);
  }
}
