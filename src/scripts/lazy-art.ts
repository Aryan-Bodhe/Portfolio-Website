/**
 * Fetches the code-drawn arts that aren't drawn into the page (HeroArt's `data-art`) as they come
 * within a screen of view, and draws them in. src/lib/art.ts says why they're files.
 *
 * - One request per drawing, shared by every box that shows it, at low priority: an art is
 *   decoration, so the font and the scripts go first on a slow line.
 * - A hero art with a phone frame fetches only the frame the screen shows (the CSS in HeroArt picks
 *   one), and the other if the screen turns.
 * - The box is laid out before its drawing arrives, so nothing moves. If .is-playing is on, the
 *   drawing draws itself in as it lands, as a fresh art does (art-play.ts).
 * - A failed fetch leaves the box empty, and the next time it comes into view tries again.
 */
const PHONE = "(max-aspect-ratio: 4/5) and (max-width: 560px)"; // HeroArt's phone frame

const fetched = new Map<string, Promise<string>>();
function get(url: string): Promise<string> {
  let markup = fetched.get(url);
  if (!markup) {
    markup = fetch(url, { priority: "low" } as RequestInit).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))));
    markup.catch(() => fetched.delete(url));
    fetched.set(url, markup);
  }
  return markup;
}

/** The frame this screen shows. */
const frameUrl = (box: HTMLElement) => {
  const portrait = box.dataset.artPortrait;
  return portrait && window.matchMedia(PHONE).matches ? portrait : box.dataset.art;
};

const drawn = new WeakMap<HTMLElement, Set<string>>();
function load(box: HTMLElement): void {
  const url = frameUrl(box);
  if (!url) return;
  const done = drawn.get(box) ?? new Set<string>();
  drawn.set(box, done);
  if (done.has(url)) return;
  done.add(url);
  get(url).then(
    (markup) => box.insertAdjacentHTML("beforeend", markup),
    () => done.delete(url),
  );
}

let started = false;
/** Watches every art box on the page that waits for its drawing. Safe to call more than once. */
export function lazyArt(): void {
  if (started) return;
  started = true;
  const boxes = [...document.querySelectorAll<HTMLElement>(".art[data-art]")];
  if (boxes.length === 0) return;
  // A screen ahead in every direction: the carousels move sideways.
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) if (entry.isIntersecting) load(entry.target as HTMLElement);
    },
    { rootMargin: "100% 100%" },
  );
  for (const box of boxes) observer.observe(box);
  // The hero's later slides are out of view until the carousel turns to them: fetch theirs once
  // the page has settled (or after a few seconds on a slow line), so each slide has its drawing
  // when it comes up.
  const heroes = boxes.filter((box) => box.closest("[data-hero]"));
  if (heroes.length > 0) {
    let warmed = false;
    const warm = () => {
      if (warmed) return;
      warmed = true;
      for (const box of heroes) {
        const url = frameUrl(box);
        if (url) get(url).catch(() => {});
      }
    };
    window.addEventListener("load", warm, { once: true });
    setTimeout(warm, 4000);
  }
  // A turned screen may want the hero's other frame.
  window.matchMedia(PHONE).addEventListener("change", () => {
    for (const box of boxes) if (box.dataset.artPortrait && drawn.has(box)) load(box);
  });
}
