/**
 * Section glide: the home page on a desktop (mouse or trackpad), when motion is welcome.
 *
 * Every section there is a full-screen frame (global.css). When a wheel or key scroll comes to
 * rest with the edge between two sections on screen, the page glides the rest of the way in the
 * direction the person was going: down brings the next section to the top of the screen, up brings
 * the previous one back (its end, when it is taller than the screen). Inside a section taller than
 * the screen (Experience, the pinned proofs scene) scrolling is free: nothing moves until an edge
 * shows. Scrolling the other way during a glide takes over from it.
 *
 * Only a wheel or a scrolling key starts a glide. Dragging the scrollbar, find in page, tabbing to a
 * control and the dock's links all leave the page where they put it.
 *
 * Why not CSS scroll snap: with snap points a screen apart, Chrome pulls each wheel step back to
 * where it started, so a mouse could not scroll out of the hero. Phones keep plain momentum
 * scrolling: stopping a flick at every section fights the thumb.
 */
const EDGE = 2; // px: an edge this close to the top or bottom of the screen counts as aligned
const STALE = 400; // ms: a wheel or key that hasn't scrolled the page by then didn't scroll it
const REST = 150; // ms of stillness that count as rest where there is no scrollend event

const KEYS: Record<string, 1 | -1> = {
  ArrowDown: 1,
  PageDown: 1,
  End: 1,
  ArrowUp: -1,
  PageUp: -1,
  Home: -1,
};

export function initGlide(): void {
  const frames = [...document.querySelectorAll<HTMLElement>("main > section, main > footer")];
  if (frames.length < 2) return;
  const desktop = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  // The direction of the last wheel or key that scrolled the page; cleared when scrolling rests.
  let intent = 0;
  let stale = 0;
  const note = (dir: number) => {
    intent = dir;
    window.clearTimeout(stale);
    stale = window.setTimeout(() => (intent = 0), STALE);
  };

  window.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return; // pinch zoom, sideways swipe
      note(Math.sign(e.deltaY));
    },
    { passive: true },
  );
  window.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if ((e.target as Element).closest("input, textarea, select, [contenteditable]")) return;
    const dir = e.key === " " ? (e.shiftKey ? -1 : 1) : KEYS[e.key];
    if (dir) note(dir);
  });

  const settle = () => {
    const dir = intent;
    intent = 0;
    if (!dir || !desktop.matches || reduce.matches) return;
    const y = window.scrollY;
    const vh = window.innerHeight;
    for (let i = 1; i < frames.length; i++) {
      const edge = frames[i].getBoundingClientRect().top;
      if (edge <= EDGE || edge >= vh - EDGE) continue;
      const previousTop = frames[i - 1].getBoundingClientRect().top;
      const to = dir > 0 ? edge : Math.max(previousTop, edge - vh);
      const max = document.documentElement.scrollHeight - vh;
      const top = Math.min(Math.max(0, Math.round(y + to)), max);
      if (Math.abs(top - y) > EDGE) window.scrollTo({ top, behavior: "smooth" });
      return;
    }
  };

  if ("onscrollend" in document) {
    window.addEventListener("scroll", () => window.clearTimeout(stale), { passive: true });
    window.addEventListener("scrollend", settle);
  } else {
    // No scrollend event (older Safari): scrolling has rested once it has been still for a moment.
    let rest = 0;
    window.addEventListener(
      "scroll",
      () => {
        window.clearTimeout(stale);
        window.clearTimeout(rest);
        rest = window.setTimeout(settle, REST);
      },
      { passive: true },
    );
  }
}
