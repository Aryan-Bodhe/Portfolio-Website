/**
 * Hero story carousel.
 * - Autoplay advances when the active progress bar's CSS animation ends (--hero-interval).
 * - Autoplay is off under prefers-reduced-motion; a visible button pauses/resumes it.
 * - Keyboard focus inside the hero, an off-screen hero or a hidden tab hold the timer without losing
 *   progress. Hover doesn't: nothing shows that it pauses, so it read as a glitch. The visible
 *   pause button is the way to stop it.
 * - Arrow keys (while the hero is on screen, focused or not: arrow-keys.ts) and horizontal swipes
 *   move between slides. On a touch screen a tap anywhere but a link or button moves on, as a story
 *   does. With a mouse, the hero's two sides are click zones: an arrow cursor over either, and a
 *   click moves back or on.
 * - On phones, --band (the free height above the tightest slide's copy) sizes one art box shared
 *   by every slide; when it is too small for any art, the hero goes type-only (.is-cramped).
 */
import { onArrowKeys } from "./arrow-keys";

type Hold = "focus" | "offscreen" | "hidden";

export function initHero(): void {
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  if (!hero) return;
  const slides = [...hero.querySelectorAll<HTMLElement>("[data-slide]")];
  const bars = [...hero.querySelectorAll<HTMLButtonElement>("[data-bar]")];
  const pauseBtn = hero.querySelector<HTMLButtonElement>("[data-pause]");
  // Copy is bottom-anchored and its height differs per slide, so its top moves with both. On
  // phones every slide's art shares one window, the band above the tightest slide's copy, so the
  // art keeps its size and place as slides change (HeroArt crops it around its focal point when
  // the band is short). If the band is too small even for that, the whole hero goes type-only,
  // and its copy moves up under the progress row (.is-cramped). --art-top/--art-gap: phones only.
  const MIN_BAND = 56; // a window this short still shows the focal point between its soft edges
  // Custom properties come back as written, so a spacing token reads "1rem": convert it.
  const px = (value: string) =>
    parseFloat(value) * (value.trim().endsWith("rem") ? parseFloat(getComputedStyle(document.documentElement).fontSize) : 1);
  const fit = new ResizeObserver(() => {
    hero.classList.remove("is-cramped"); // measure the bottom-anchored layout (no paint between)
    let band = Infinity;
    for (const slide of slides) {
      const copy = slide.querySelector<HTMLElement>(".copy");
      const art = slide.querySelector<HTMLElement>(".has-portrait");
      if (!copy || !art) continue;
      const css = getComputedStyle(art);
      const artTop = px(css.getPropertyValue("--art-top"));
      const gap = px(css.getPropertyValue("--art-gap"));
      if (Number.isNaN(artTop) || Number.isNaN(gap)) continue;
      band = Math.min(band, copy.offsetTop - artTop - gap);
    }
    if (band === Infinity) return;
    hero.style.setProperty("--band", `${band}px`);
    hero.classList.toggle("is-cramped", band < MIN_BAND);
  });
  for (const slide of slides) {
    fit.observe(slide);
    const copy = slide.querySelector(".copy");
    if (copy) fit.observe(copy);
  }

  if (slides.length < 2 || !pauseBtn) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const holds = new Set<Hold>();
  let index = 0;
  let userPaused = reduce.matches;
  pauseBtn.hidden = false;

  const syncVideos = () => {
    slides.forEach((slide, i) => {
      const video = slide.querySelector<HTMLVideoElement>("video[data-video]");
      if (!video) return;
      const shouldPlay = i === index && !reduce.matches && !holds.has("offscreen") && !holds.has("hidden");
      if (shouldPlay) video.play().catch(() => {});
      else video.pause();
    });
  };

  const render = () => {
    hero.classList.toggle("is-autoplay", !userPaused);
    hero.classList.toggle("is-held", holds.size > 0);
    pauseBtn.setAttribute("aria-pressed", String(userPaused));
    pauseBtn.setAttribute("aria-label", userPaused ? "Play slideshow" : "Pause slideshow");
    syncVideos();
  };

  const restart = (el: Element | null, cls: string) => {
    if (!el) return;
    el.classList.remove(cls);
    void (el as HTMLElement).offsetWidth; // reflow so the animation runs again
    el.classList.add(cls);
  };

  const go = (target: number) => {
    const next = (target + slides.length) % slides.length;
    if (next === index) return;
    const prev = slides[index];
    const cur = slides[next];
    const hadFocus = prev.contains(document.activeElement);
    prev.classList.remove("is-active");
    prev.setAttribute("aria-hidden", "true");
    prev.inert = true;
    cur.classList.add("is-active");
    cur.removeAttribute("aria-hidden");
    cur.inert = false;
    restart(cur.querySelector(".art"), "is-playing");

    bars.forEach((bar, i) => {
      bar.classList.toggle("is-done", i < next);
      bar.classList.remove("is-active");
      bar.removeAttribute("aria-current");
    });
    restart(bars[next], "is-active");
    bars[next].setAttribute("aria-current", "true");

    index = next;
    render();
    // The slide that had keyboard focus is inert now: focus moves to the same control on the new
    // slide (its button), instead of falling back to the page.
    if (hadFocus) cur.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
  };

  bars.forEach((bar, i) => {
    bar.addEventListener("click", () => go(i));
    bar.querySelector(".fill")?.addEventListener("animationend", () => {
      if (i === index && !userPaused) go(index + 1);
    });
  });

  pauseBtn.addEventListener("click", () => {
    userPaused = !userPaused;
    render();
  });

  const hold = (h: Hold, on: boolean) => {
    if (on) holds.add(h);
    else holds.delete(h);
    render();
  };
  // Only keyboard focus holds: a mouse click on a bar also focuses it, and that pause would be
  // just as invisible as a hover one.
  hero.addEventListener("focusin", (e) => hold("focus", (e.target as Element).matches(":focus-visible")));
  hero.addEventListener("focusout", (e) => {
    if (!hero.contains(e.relatedTarget as Node | null)) hold("focus", false);
  });
  document.addEventListener("visibilitychange", () => hold("hidden", document.hidden));
  new IntersectionObserver(([entry]) => hold("offscreen", !entry.isIntersecting), { threshold: 0.2 }).observe(hero);

  hero.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault(); // handled: the page-wide arrow keys below leave it
    go(index + (e.key === "ArrowRight" ? 1 : -1));
  });
  onArrowKeys(hero, (step) => go(index + step));

  let start: { x: number; y: number } | null = null;
  let swiped = false;
  let pointer = ""; // the kind of pointer that pressed last: a click doesn't say in every browser
  const surface = hero.querySelector<HTMLElement>("[data-slides]");
  surface?.addEventListener("pointerdown", (e) => {
    start = { x: e.clientX, y: e.clientY };
    pointer = e.pointerType;
  });
  surface?.addEventListener("pointerup", (e) => {
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    start = null;
    swiped = Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4;
    if (swiped) go(index + (dx < 0 ? 1 : -1));
  });

  // With a mouse, a quarter of the hero's width at each side is a click zone. The cursor shows
  // which way it goes (HeroCarousel.astro: data-edge); links and buttons keep their own click.
  const EDGE = 0.25;
  const mouse = window.matchMedia("(hover: hover) and (pointer: fine)");
  const edgeAt = (x: number): "prev" | "next" | "" => {
    if (!mouse.matches) return "";
    const box = hero.getBoundingClientRect();
    if (x < box.left + box.width * EDGE) return "prev";
    if (x > box.right - box.width * EDGE) return "next";
    return "";
  };
  surface?.addEventListener("pointermove", (e) => {
    const edge = e.pointerType === "mouse" ? edgeAt(e.clientX) : "";
    if (hero.dataset.edge !== edge) hero.dataset.edge = edge;
  });
  surface?.addEventListener("pointerleave", () => (hero.dataset.edge = ""));
  surface?.addEventListener("click", (e) => {
    // A tap moves on, wherever it lands: a story's way, and the bars are small under a thumb. Taps
    // in quick succession each count (on touch, a second tap selects nothing).
    const touch = pointer === "touch" || pointer === "pen";
    // Not after a drag, a double click or a text selection, which are reading, not asking to move.
    if (swiped || (!touch && e.detail > 1) || !window.getSelection()?.isCollapsed) return;
    if ((e.target as Element).closest("a, button")) return;
    if (touch) return go(index + 1);
    const edge = edgeAt(e.clientX);
    if (edge) go(index + (edge === "next" ? 1 : -1));
  });

  reduce.addEventListener("change", () => {
    if (reduce.matches) userPaused = true;
    render();
  });

  render();
}
