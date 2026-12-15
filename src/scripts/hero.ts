/**
 * Hero story carousel.
 * - Autoplay advances when the active progress bar's CSS animation ends (--hero-interval).
 * - Autoplay is off under prefers-reduced-motion; a visible button pauses/resumes it.
 * - Hover, keyboard focus, an off-screen hero or a hidden tab hold the timer without losing progress.
 * - Arrow keys and horizontal swipes move between slides.
 * - Each slide's --copy-top (where its copy starts) lets a phone art fit the space above the copy.
 */
type Hold = "hover" | "focus" | "offscreen" | "hidden";

export function initHero(): void {
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  if (!hero) return;
  const slides = [...hero.querySelectorAll<HTMLElement>("[data-slide]")];
  const bars = [...hero.querySelectorAll<HTMLButtonElement>("[data-bar]")];
  const pauseBtn = hero.querySelector<HTMLButtonElement>("[data-pause]");
  // Copy is bottom-anchored and its height differs per slide, so its top moves with both.
  // On phones, a slide whose band between caption and copy is too small to show its art whole is
  // marked cramped, and the art is dropped rather than shown as a sliver (--art-top is phone-only).
  const MIN_BAND = 110;
  const BAND_GAP = 32;
  const copyTop = new ResizeObserver(() => {
    for (const slide of slides) {
      const copy = slide.querySelector<HTMLElement>(".copy");
      if (!copy) continue;
      slide.style.setProperty("--copy-top", `${copy.offsetTop}px`);
      const art = slide.querySelector<HTMLElement>(".art");
      const artTop = art ? parseFloat(getComputedStyle(art).getPropertyValue("--art-top")) : NaN;
      slide.classList.toggle("is-cramped", copy.offsetTop - artTop - BAND_GAP < MIN_BAND);
    }
  });
  for (const slide of slides) {
    copyTop.observe(slide);
    const copy = slide.querySelector(".copy");
    if (copy) copyTop.observe(copy);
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
  hero.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && hold("hover", true));
  hero.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && hold("hover", false));
  hero.addEventListener("focusin", () => hold("focus", true));
  hero.addEventListener("focusout", (e) => {
    if (!hero.contains(e.relatedTarget as Node | null)) hold("focus", false);
  });
  document.addEventListener("visibilitychange", () => hold("hidden", document.hidden));
  new IntersectionObserver(([entry]) => hold("offscreen", !entry.isIntersecting), { threshold: 0.2 }).observe(hero);

  hero.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") go(index + 1);
    else if (e.key === "ArrowLeft") go(index - 1);
  });

  let start: { x: number; y: number } | null = null;
  const surface = hero.querySelector<HTMLElement>("[data-slides]");
  surface?.addEventListener("pointerdown", (e) => (start = { x: e.clientX, y: e.clientY }));
  surface?.addEventListener("pointerup", (e) => {
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) go(index + (dx < 0 ? 1 : -1));
  });

  reduce.addEventListener("change", () => {
    if (reduce.matches) userPaused = true;
    render();
  });

  render();
}
