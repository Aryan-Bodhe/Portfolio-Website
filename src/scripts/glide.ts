/**
 * Scrolling on the home page, when motion is welcome.
 *
 * Glides. An in-page link (the dock, the hero's buttons, the trace's actions) moves the page along
 * one curve, --ease-glide: it gathers speed, covers the distance fast, then slows into place. A
 * longer distance takes longer, up to a cap. The target is measured again on every frame, so a
 * section above that changes height mid-glide (the trace console as it plays) can't make it land
 * in the wrong place. Any touch, scrollbar drag or other scroll takes over.
 *
 * Desktop frames (a mouse or trackpad). Every section there is a full-screen frame (global.css),
 * and the wheel and the scrolling keys move between them:
 * - From a frame's resting place, one wheel gesture or key press glides to the next frame's top,
 *   or back to the previous one's resting place (its end, when it is taller than the screen).
 * - Inside a frame taller than the screen (Experience, the pinned proofs scene) the wheel scrolls
 *   freely, smoothed so it eases to a stop. It stops at the frame's edge, and the next gesture
 *   glides on, so the rest of a trackpad flick can't carry the page past what it was showing.
 * - Turning the wheel the other way during a glide turns the glide round.
 * A trackpad sends one swipe as a run of wheel events that fade out. A new gesture is one that
 * starts after a quiet moment, turns direction, or surges past the event before.
 *
 * Why not CSS scroll snap: with snap points a screen apart, Chrome pulls each wheel step back to
 * where it started, so a mouse could not scroll out of the hero. Phones keep their own momentum
 * scrolling (stopping a flick at every section fights the thumb), but links glide there too.
 * With reduced motion none of this runs: links jump, and the wheel scrolls as the browser does.
 */
const EDGE = 2; // px: a position this close to a resting place counts as there
const QUIET = 200; // ms without wheel events that end a gesture
const SURGE = 1.6; // a wheel event this much stronger than the last starts a new gesture
const LINE = 16; // px per line, for wheels that count in lines
const ARROW = 80; // px an arrow key moves inside a tall frame
const PAGE = 0.85; // share of the screen a page key moves inside a tall frame
const SMOOTH = 0.14; // share of the remaining distance a free scroll covers per 60th of a second
const GLIDE_BASE = 560; // ms: a glide takes this...
const GLIDE_PER = 320; // ...plus this for each doubling of its distance in screens...
const GLIDE_MAX = 1400; // ...and no longer than this

/** A resting place: a frame's top, or for a frame taller than the screen, its end too. */
type Stop = { el: HTMLElement; edge: "top" | "end" };
type Run =
  | { kind: "glide"; dir: number; from: number; to: () => number; start: number; dur: number }
  | { kind: "free"; pos: number; goal: number; last: number };

/** cubic-bezier(x1, y1, x2, y2) as a function of progress, as CSS draws it. */
function bezier(x1: number, y1: number, x2: number, y2: number): (x: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const X = (t: number) => ((ax * t + bx) * t + cx) * t;
  const dX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  const Y = (t: number) => ((ay * t + by) * t + cy) * t;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const err = X(t) - x;
      if (Math.abs(err) < 1e-5) return Y(t);
      const d = dX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    let lo = 0;
    let hi = 1;
    t = x;
    for (let i = 0; i < 30; i++) {
      if (X(t) < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return Y(t);
  };
}

/** The --ease-glide token, so the curve lives with the other motion tokens. */
function glideEase(): (x: number) => number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--ease-glide");
  const n = raw.match(/-?[\d.]+/g)?.map(Number);
  return n?.length === 4 ? bezier(n[0]!, n[1]!, n[2]!, n[3]!) : bezier(0.3, 0, 0.1, 1);
}

export function initGlide(): void {
  const root = document.documentElement;
  const frames = [...document.querySelectorAll<HTMLElement>("main > section, main > footer")];
  const desktop = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ease = glideEase();

  const maxY = () => root.scrollHeight - window.innerHeight;
  const clampY = (y: number) => Math.min(Math.max(0, y), maxY());
  const topOf = (el: HTMLElement) => el.getBoundingClientRect().top + window.scrollY;
  const placeOf = (s: Stop) =>
    clampY(s.edge === "top" ? topOf(s.el) : topOf(s.el) + s.el.offsetHeight - window.innerHeight);

  // ---- A glide or a free scroll, run a frame at a time ----
  let run: Run | null = null;
  let raf = 0;
  let lastSet = NaN; // where this script last put the page, to tell its scrolls from anyone else's

  const set = (y: number) => {
    lastSet = y;
    window.scrollTo({ top: y, behavior: "instant" });
  };
  const stop = () => {
    run = null;
    cancelAnimationFrame(raf);
    root.style.removeProperty("overflow-anchor");
    delete root.dataset.linkGlide;
  };
  const tick = (now: number) => {
    if (!run) return;
    if (run.kind === "glide") {
      const p = Math.min(1, (now - run.start) / run.dur);
      const to = clampY(run.to());
      set(run.from + (to - run.from) * ease(p));
      if (p >= 1) return stop();
    } else {
      const k = 1 - Math.pow(1 - SMOOTH, (now - run.last) / (1000 / 60));
      run.last = now;
      run.pos += (run.goal - run.pos) * k;
      if (Math.abs(run.goal - run.pos) < 0.5) {
        set(run.goal);
        return stop();
      }
      set(run.pos);
    }
    raf = requestAnimationFrame(tick);
  };
  const begin = (next: Run) => {
    const running = run !== null;
    run = next;
    // The target is measured every frame, so the browser mustn't also shift the page when
    // content above changes height.
    root.style.overflowAnchor = "none";
    if (!running) raf = requestAnimationFrame(tick);
  };

  const glideTo = (to: () => number, dir = 0) => {
    const from = window.scrollY;
    const dist = clampY(to()) - from;
    if (Math.abs(dist) <= EDGE) return stop();
    const screens = Math.abs(dist) / window.innerHeight;
    const dur = Math.min(GLIDE_MAX, GLIDE_BASE + GLIDE_PER * Math.log2(1 + screens));
    begin({ kind: "glide", dir: dir || Math.sign(dist), from, to, start: performance.now(), dur });
  };
  const scrollFreely = (goal: number) => {
    if (run?.kind === "free") run.goal = goal;
    else begin({ kind: "free", pos: window.scrollY, goal, last: performance.now() });
  };

  // Anyone else's scroll (a touch, the scrollbar, find in page) takes over.
  window.addEventListener(
    "scroll",
    () => {
      if (run && Math.abs(window.scrollY - lastSet) > EDGE) stop();
    },
    { passive: true },
  );
  window.addEventListener("touchstart", stop, { passive: true });
  window.addEventListener("resize", stop, { passive: true });

  // ---- In-page links, on every device ----
  document.addEventListener("click", (e) => {
    if (reduce.matches || e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as Element).closest<HTMLAnchorElement>("a[href*='#']");
    if (!link || link.classList.contains("skip-link")) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname) return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    if (url.hash !== location.hash) history.pushState(null, "", url.hash);
    // Focus moves where the link points, as it would after a jump, without a jump of its own.
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    glideTo(() => topOf(target));
    // The dock stays out while a link it holds is moving the page (Dock.astro).
    if (run) root.dataset.linkGlide = "";
  });

  // ---- Desktop frames: the wheel and the scrolling keys ----
  if (frames.length < 2) return;
  const framed = () => desktop.matches && !reduce.matches;

  /** Every resting place, top to bottom, and the stretches between a tall frame's top and end. */
  const layout = () => {
    const stops: { y: number; stop: Stop }[] = [];
    const free: { top: number; end: number }[] = [];
    for (const el of frames) {
      const top = placeOf({ el, edge: "top" });
      const end = placeOf({ el, edge: "end" });
      stops.push({ y: top, stop: { el, edge: "top" } });
      if (end - top > EDGE) {
        stops.push({ y: end, stop: { el, edge: "end" } });
        free.push({ top, end });
      }
    }
    return { stops, free };
  };

  /** Glides to the next resting place past `y` that way. */
  const glideOn = (dir: number, y: number) => {
    const { stops } = layout();
    const ahead = dir > 0 ? stops.find((s) => s.y > y + EDGE) : stops.findLast((s) => s.y < y - EDGE);
    if (ahead) glideTo(() => placeOf(ahead.stop), dir);
    else if (dir > 0) glideTo(maxY, dir);
  };

  /**
   * One wheel event or key press: `by` px that way inside a tall frame, or, for a new gesture at a
   * resting place, a glide to the next one.
   */
  const step = (dir: number, by: number, fresh: boolean) => {
    if (run?.kind === "glide") {
      if (dir !== run.dir) glideOn(dir, window.scrollY); // turns round
      return;
    }
    // Where the page is headed: a free scroll still easing out counts as already there.
    const y = run?.kind === "free" ? run.goal : window.scrollY;
    const zone = layout().free.find((z) => y >= z.top - EDGE && y <= z.end + EDGE);
    if (zone && (dir > 0 ? y < zone.end - EDGE : y > zone.top + EDGE)) {
      scrollFreely(Math.min(Math.max(y + by, zone.top), zone.end));
      return;
    }
    if (fresh) glideOn(dir, y);
  };

  /** True when the wheel is over something that scrolls by itself that way (a code block). */
  const scrollsItself = (from: EventTarget | null, dy: number) => {
    for (let el = from instanceof Element ? from : null; el && el !== document.body; el = el.parentElement) {
      if (el.scrollHeight <= el.clientHeight) continue;
      const overflow = getComputedStyle(el).overflowY;
      if (overflow !== "auto" && overflow !== "scroll") continue;
      if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
    }
    return false;
  };

  let lastWheel = -Infinity;
  let lastDir = 0;
  let lastSize = 0;
  window.addEventListener(
    "wheel",
    (e) => {
      if (!framed() || e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return; // zoom, sideways
      if (scrollsItself(e.target, e.deltaY)) return;
      e.preventDefault();
      const dy = e.deltaY * (e.deltaMode === 1 ? LINE : e.deltaMode === 2 ? window.innerHeight : 1);
      const dir = Math.sign(dy);
      const size = Math.abs(dy);
      const fresh = e.timeStamp - lastWheel > QUIET || dir !== lastDir || size > lastSize * SURGE;
      lastWheel = e.timeStamp;
      lastDir = dir;
      lastSize = size;
      step(dir, dy, fresh);
    },
    { passive: false },
  );

  const KEYS: Record<string, [dir: 1 | -1, by: "arrow" | "page" | "all"]> = {
    ArrowDown: [1, "arrow"],
    ArrowUp: [-1, "arrow"],
    PageDown: [1, "page"],
    PageUp: [-1, "page"],
    End: [1, "all"],
    Home: [-1, "all"],
  };
  window.addEventListener("keydown", (e) => {
    if (!framed() || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const target = e.target as Element;
    if (target.closest("input, textarea, select, [contenteditable]")) return;
    let key = KEYS[e.key];
    if (e.key === " ") {
      if (target.closest("a, button, summary, [role='button']")) return; // Space presses a control
      key = [e.shiftKey ? -1 : 1, "page"];
    }
    if (!key) return;
    e.preventDefault();
    const [dir, by] = key;
    if (by === "all") return glideTo(() => (dir > 0 ? maxY() : 0), dir);
    step(dir, dir * (by === "arrow" ? ARROW : window.innerHeight * PAGE), !e.repeat);
  });
}
