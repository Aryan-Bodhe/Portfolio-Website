/**
 * Scrolling on the home page, All projects and the journal's list, when motion is welcome.
 *
 * Glides. An in-page link (the dock, the hero's buttons, the trace's actions) moves the page along
 * one curve, --ease-glide: it gathers speed, covers the distance fast, then slows into place. A
 * longer distance takes longer, up to a cap. The target is measured again on every frame, so a
 * section above that changes height mid-glide (the trace console as it plays) can't make it land
 * in the wrong place. Any touch, scrollbar drag or other scroll takes over.
 *
 * Desktop frames (a mouse wheel that turns in notches, and the keys). Every section there is a
 * full-screen frame (global.css), and the wheel and the scrolling keys move between them:
 * - From a frame's resting place, one wheel gesture or key press glides to the next frame's top,
 *   or back to the previous one's resting place (its end, when it is taller than the screen).
 * - A glide takes a little more scrolling in its stride. Scroll on past that (a spinning wheel, a
 *   longer swipe, a held key) and the glide carries on: from the speed it has, the page follows
 *   where the scrolling takes it, fast while that is far ahead, and once the scrolling stops it
 *   slows into the nearest resting place. A new gesture while the page moves heads one resting
 *   place further. So a quick run of scrolling crosses the page in one movement, through frames
 *   taller than the screen, and lands on one. Only scrolling that holds up carries it on.
 * - Inside a frame taller than the screen (Experience, the pinned proofs scene) the wheel scrolls
 *   freely, smoothed by a critically damped spring: its speed never jumps, so a run of notches
 *   reads as one continuous movement rather than a surge and a stall per notch (an easing per
 *   notch made the proofs line judder). It stops at the frame's edge: the next gesture glides on,
 *   and so does scrolling on past the edge.
 * - Turning the wheel the other way during a glide turns the glide round.
 * Desktop blocks (All projects, the journal). The same, but the resting places are where a block
 * comes wholly into view: going down, the next block's foot just above the screen's foot
 * (BLOCK_EDGE); going up, the previous one's top just under the header's bar. So one notch or key
 * press brings the next project, or the next row of postcards, in whole, never half of it at the
 * foot. A block can be several elements, from the highest top to the lowest foot: a row of
 * postcards, with its year when it's the year's first. The page's top and end are resting places too.
 * A trackpad, or a wheel that scrolls in fine steps, is left alone: the page scrolls natively under
 * it, everywhere. Its scrolling is already smooth and follows the finger, and a glide that runs on
 * while the finger is still moving feels like the page running away. Each gesture is judged by its
 * first event (a new gesture starts after a quiet moment); one that turns out to be a trackpad
 * part-way is handed back to the browser. A new wheel gesture is one that starts after a quiet
 * moment, turns direction, or surges while the last one was fading.
 *
 * Why not CSS scroll snap: with snap points a screen apart, Chrome pulls each wheel step back to
 * where it started, so a mouse could not scroll out of the hero. Phones keep their own momentum
 * scrolling (stopping a flick at every section fights the thumb), but links glide there too.
 * With reduced motion none of this runs: links jump, and the wheel scrolls as the browser does.
 */
const EDGE = 2; // px: a position this close to a resting place counts as there
const SPARE = 32; // px a frame can run past the screen and still be one screen: its foot is padding
const QUIET = 200; // ms without wheel events that end a gesture
const BLOCK_EDGE = 32; // px kept between a block and the screen's foot, or the header's bar
const SURGE = 1.6; // a wheel event this much stronger than the last starts a new gesture
const LINE = 16; // px per line, for wheels that count in lines
const ARROW = 80; // px an arrow key moves inside a tall frame
const PAGE = 0.85; // share of the screen a page key moves inside a tall frame
const FREE = 9; // per second: how tightly a free scroll follows the wheel (a critically damped spring)
const NOTCH = 40; // px: the least one notch of a mouse wheel scrolls; a trackpad's first events are finer
const HOLD = 0.25; // screens of further scrolling a glide takes in its stride before it carries on
const GAIN = 1.6; // px a carried-on glide's aim moves for each px scrolled past HOLD...
const LEAD = 1.5; // ...up to this many screens ahead of the page, so letting go stops soon
const SETTLE = 120; // ms without scrolling that holds up, after which a carried-on glide lands
const CARRY = 9; // per second: how tightly a carried-on glide follows its aim (a critically damped spring)
const CARRY_MAX = 6; // px per ms: the fastest a carried-on glide moves
const GLIDE_BASE = 560; // ms: a glide takes this...
const GLIDE_PER = 320; // ...plus this for each doubling of its distance in screens...
const GLIDE_MAX = 1400; // ...and no longer than this

/**
 * A resting place: a frame's top, or for a frame taller than the screen, its end too; or a block's
 * top just under the header ("head") or its foot just above the screen's foot ("foot").
 */
type Stop = { el: HTMLElement | HTMLElement[]; edge: "top" | "end" | "head" | "foot" };
type Glide = { kind: "glide"; dir: number; from: number; to: () => number; start: number; dur: number };
/**
 * A carried-on glide: the page follows `to` as a spring, from the speed it had. Once scrolling has
 * pushed it on (`pushed`), `to` is `aim`, which the scrolling moves; when the scrolling pauses or
 * fades it is `landing`, and `to` measures the resting place it settled on.
 */
type Carry = {
  kind: "carry";
  dir: number;
  to: () => number;
  aim: number;
  pushed: boolean;
  landing: boolean;
  input: number; // when scrolling last moved the aim
  pos: number;
  vel: number;
  last: number;
};
type Free = { kind: "free"; pos: number; vel: number; goal: number; last: number };
type Run = Glide | Carry | Free;

/**
 * One step of a critically damped spring from `off` (position minus target) and `vel`, over `dt` ms
 * with stiffness `w` per ms, solved exactly so any frame length is stable: it never overshoots,
 * and its speed follows the distance left.
 */
function spring(off: number, vel: number, w: number, dt: number): [off: number, vel: number] {
  const fade = Math.exp(-w * dt);
  return [(off + (vel + w * off) * dt) * fade, (vel - w * (vel + w * off) * dt) * fade];
}

/**
 * Whether a wheel event comes from a wheel that turns in notches: lines or pages (Firefox reports
 * lines only when deltaMode is read before the deltas, so read it first), or a whole notch of
 * pixels with nothing sideways, counted by the browser in whole notches (wheelDeltaY, 120 a notch).
 * A trackpad starts a gesture with fine steps, often with some sideways movement.
 */
function notched(e: WheelEvent): boolean {
  if (e.deltaMode !== WheelEvent.DOM_DELTA_PIXEL) return true;
  if (e.deltaX !== 0 || Math.abs(e.deltaY) < NOTCH) return false;
  const ticks = (e as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY;
  return typeof ticks !== "number" || ticks % 120 === 0;
}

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

/**
 * `blocks`: the page moves between these, as blocks, not between full-screen frames: a selector,
 * one block to an element (All projects), or a function giving the blocks as groups of elements,
 * measured again each time the page moves (the journal's rows, which change with the screen's width).
 */
export function initGlide(blocks?: string | (() => HTMLElement[][])): void {
  const root = document.documentElement;
  const frames = blocks ? [] : [...document.querySelectorAll<HTMLElement>("main > section, body > footer")];
  const blockEls = (): HTMLElement[][] =>
    typeof blocks === "function"
      ? blocks()
      : blocks
        ? [...document.querySelectorAll<HTMLElement>(blocks)].map((el) => [el])
        : [];
  const desktop = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ease = glideEase();
  const duration = (dist: number) =>
    Math.min(GLIDE_MAX, GLIDE_BASE + GLIDE_PER * Math.log2(1 + Math.abs(dist) / window.innerHeight));

  const maxY = () => root.scrollHeight - window.innerHeight;
  const clampY = (y: number) => Math.min(Math.max(0, y), maxY());
  const topOf = (el: HTMLElement) => el.getBoundingClientRect().top + window.scrollY;
  // The header's bar comes back on any scroll up (Header.astro), so a block going up stops under it.
  const headerH = () => parseFloat(root.style.getPropertyValue("--header-h")) || 0;
  const placeOf = (s: Stop) => {
    const els = Array.isArray(s.el) ? s.el : [s.el];
    const top = Math.min(...els.map(topOf));
    const foot = Math.max(...els.map((el) => topOf(el) + el.offsetHeight));
    if (s.edge === "head") return clampY(top - headerH() - BLOCK_EDGE);
    if (s.edge === "foot") return clampY(foot - window.innerHeight + BLOCK_EDGE);
    return clampY(s.edge === "top" ? top : foot - window.innerHeight);
  };

  // ---- A glide, a carried-on glide or a free scroll, run a frame at a time ----
  let run: Run | null = null;
  let raf = 0;
  let lastSet = NaN; // where this script last put the page, to tell its scrolls from anyone else's
  let speed = 0; // px per ms the page moved over the last frame, while a run lasts
  let lastFrame = 0;
  // The gesture under way: how far it has scrolled that hasn't moved the page on yet (`credit`),
  // and where it heads before scrolling carries it further (`base`).
  let credit = 0;
  let base = 0;

  const set = (y: number) => {
    lastSet = y;
    window.scrollTo({ top: y, behavior: "instant" });
  };
  const stop = () => {
    run = null;
    speed = 0;
    lastFrame = 0;
    credit = 0;
    cancelAnimationFrame(raf);
    root.style.removeProperty("overflow-anchor");
    delete root.dataset.linkGlide;
  };
  const tick = (now: number) => {
    if (!run) return;
    const before = lastSet;
    if (run.kind === "glide") {
      const p = Math.min(1, (now - run.start) / run.dur);
      const to = clampY(run.to());
      set(run.from + (to - run.from) * ease(p));
      if (p >= 1) return stop();
    } else if (run.kind === "carry") {
      if (run.pushed && !run.landing && performance.now() - run.input > SETTLE) land(run);
      // A spring towards `to`, from the speed the page has.
      const dt = Math.min(now - run.last, 64);
      run.last = now;
      const to = clampY(run.to());
      const off = run.pos - to;
      let [next, vel] = spring(off, run.vel, CARRY / 1000, dt);
      if (Math.abs(vel) > CARRY_MAX) {
        vel = Math.sign(vel) * CARRY_MAX;
        next = off + vel * dt;
      }
      if ((Math.abs(next) < 0.5 && Math.abs(vel) < 0.05) || Math.sign(next) * Math.sign(off) < 0) {
        if (run.landing || !run.pushed) {
          set(to);
          return stop();
        }
        // At the aim while scrolling still moves it: wait there for the next push, or the landing.
        next = 0;
        vel = 0;
      }
      run.pos = to + next;
      run.vel = vel;
      set(run.pos);
    } else {
      const dt = Math.min(now - run.last, 64);
      run.last = now;
      const [off, vel] = spring(run.pos - run.goal, run.vel, FREE / 1000, dt);
      run.pos = run.goal + off;
      run.vel = vel;
      if (Math.abs(off) < 0.5 && Math.abs(vel) < 0.02) {
        set(run.goal);
        return stop();
      }
      set(run.pos);
    }
    if (lastFrame && now > lastFrame) speed = (lastSet - before) / (now - lastFrame);
    lastFrame = now;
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

  /**
   * Glides to `to`: from rest, on the --ease-glide curve. If the page is already moving that way (a
   * free scroll pushed on past its frame's edge, a link chosen mid-glide), it carries on there from
   * the speed it has instead of starting again from rest.
   */
  const glideTo = (to: () => number, dir = 0) => {
    const at = window.scrollY;
    const left = clampY(to()) - at;
    if (Math.abs(left) <= EDGE) return stop();
    const sign = Math.sign(left);
    base = clampY(to());
    if (run && speed * sign > 0) {
      const last = lastFrame || performance.now();
      begin({ kind: "carry", dir: dir || sign, to, aim: base, pushed: false, landing: false, input: 0, pos: at, vel: speed, last });
      return;
    }
    begin({ kind: "glide", dir: dir || sign, from: at, to, start: performance.now(), dur: duration(left) });
  };
  /** Carries the moving page on towards `aim`, where the scrolling has taken it. */
  const carryOn = (dir: number, aim: number): Carry => {
    if (run?.kind === "carry") {
      const carry = run;
      carry.aim = aim;
      carry.to = () => carry.aim;
      carry.pushed = true;
      carry.landing = false;
      carry.input = performance.now();
      return carry;
    }
    const now = performance.now();
    const carry: Carry = {
      kind: "carry",
      dir,
      to: () => carry.aim,
      aim,
      pushed: true,
      landing: false,
      input: now,
      pos: window.scrollY,
      vel: speed,
      last: lastFrame || now,
    };
    begin(carry);
    return carry;
  };
  const scrollFreely = (goal: number) => {
    if (run?.kind === "free") run.goal = goal;
    else begin({ kind: "free", pos: window.scrollY, vel: run ? speed : 0, goal, last: lastFrame || performance.now() });
  };

  // Anyone else's scroll (the scrollbar, find in page) takes over. Not on a touch screen, where a
  // person takes over with a touch (below) and the browser moves the page a little by itself: an
  // iPhone's toolbar shrinking as the page goes down shifted it mid-glide, and a dock link's glide
  // stopped near the top of the page, its dock hidden, until a second tap (2 Jan).
  window.addEventListener(
    "scroll",
    () => {
      if (run && desktop.matches && Math.abs(window.scrollY - lastSet) > EDGE) stop();
    },
    { passive: true },
  );
  window.addEventListener("touchstart", stop, { passive: true });
  // A real resize (a turned phone, a resized window) stops a glide, but not a phone's toolbar
  // sliding in or out, which changes only the height: scrolling up to bring the dock back brings
  // the toolbar back too, and a tap on the dock just after had its glide stopped a few frames in.
  // The target is measured every frame, so a change of height doesn't throw it off.
  let width = window.innerWidth;
  window.addEventListener(
    "resize",
    () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      stop();
    },
    { passive: true },
  );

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

  // ---- Desktop frames or blocks: the wheel and the scrolling keys ----
  // Frames need two to move between; a block has the page's top and end either side of it.
  if (blocks ? blockEls().length === 0 : frames.length < 2) return;
  const framed = () => desktop.matches && !reduce.matches;

  /**
   * Every resting place, top to bottom, and the stretches between a tall frame's top and end. A
   * frame only a little taller than the screen (SPARE) has just its top, so a gesture is never
   * spent on the last few pixels of its foot padding. Blocks rest by their foot on the way down
   * and by their top on the way up (`dir`), between the page's top and end.
   */
  const layout = (dir = 0) => {
    if (blocks) {
      const edges: Stop["edge"][] = dir > 0 ? ["foot"] : dir < 0 ? ["head"] : ["head", "foot"];
      const ends: Stop[] = [
        { el: root, edge: "top" },
        { el: root, edge: "end" },
      ];
      const all = [...ends, ...blockEls().flatMap((el) => edges.map((edge): Stop => ({ el, edge })))];
      const stops = all.map((stop) => ({ y: placeOf(stop), stop })).sort((a, b) => a.y - b.y);
      return { stops, free: [] as { top: number; end: number }[] };
    }
    const stops: { y: number; stop: Stop }[] = [];
    const free: { top: number; end: number }[] = [];
    for (const el of frames) {
      const top = placeOf({ el, edge: "top" });
      const end = placeOf({ el, edge: "end" });
      stops.push({ y: top, stop: { el, edge: "top" } });
      if (end - top > SPARE) {
        stops.push({ y: end, stop: { el, edge: "end" } });
        free.push({ top, end });
      }
    }
    return { stops, free };
  };

  /** The next resting place past `y` that way, if there is one. */
  const nextStop = (dir: number, y: number) => {
    const { stops } = layout(dir);
    // A block's resting place this close to where the page is would spend a gesture on nothing.
    const near = blocks ? BLOCK_EDGE : EDGE;
    return dir > 0 ? stops.find((s) => s.y > y + near) : stops.findLast((s) => s.y < y - near);
  };

  /** Glides to the next resting place past `y` that way. */
  const glideOn = (dir: number, y: number) => {
    const ahead = nextStop(dir, y);
    if (ahead) glideTo(() => placeOf(ahead.stop), dir);
    else if (dir > 0 && maxY() > y + EDGE) glideTo(maxY, dir);
  };

  /**
   * Once the scrolling that carried a glide on pauses or fades, it lands: inside a frame taller
   * than the screen, where it was headed; otherwise on the resting place nearest that.
   */
  const land = (carry: Carry) => {
    carry.landing = true;
    const aim = clampY(carry.aim);
    const { stops, free } = layout(carry.dir);
    if (free.some((z) => aim > z.top + EDGE && aim < z.end - EDGE)) {
      carry.to = () => aim;
      return;
    }
    const near = stops.reduce<(typeof stops)[number] | undefined>(
      (best, s) => (!best || Math.abs(s.y - aim) < Math.abs(best.y - aim) ? s : best),
      undefined,
    );
    if (!near) return;
    carry.aim = near.y;
    carry.to = () => placeOf(near.stop);
  };

  /**
   * One wheel event or key press: `by` px that way inside a tall frame, or, for a new gesture at a
   * resting place, a glide to the next one. More scrolling the same way carries a glide on, if it
   * holds up (`steady`: not a run of events that is fading).
   */
  const step = (dir: number, by: number, fresh: boolean, steady: boolean) => {
    const size = Math.abs(by);
    if (fresh) credit = 0;
    const hold = HOLD * window.innerHeight;

    if (run && run.kind !== "free") {
      if (dir !== run.dir) return glideOn(dir, window.scrollY); // turns round
      if (fresh) {
        // A new gesture heads one resting place further than the page was headed.
        const headed = run.kind === "carry" && run.pushed && !run.landing ? run.aim : clampY(run.to());
        base = nextStop(dir, headed)?.y ?? headed;
        carryOn(dir, base);
        return;
      }
      if (!steady) return; // momentum fading: it lands SETTLE after the scrolling stopped holding up
      credit += size;
      const push = Math.max(0, credit - hold) * GAIN;
      if (run.kind === "glide" && !push) return; // within the glide's stride
      // Pushed on no further than LEAD ahead of the page (or of where the gesture was headed).
      const lead = LEAD * window.innerHeight;
      const reach = dir > 0 ? Math.max(base, window.scrollY + lead) : Math.min(base, window.scrollY - lead);
      const aim = dir > 0 ? Math.min(base + push, reach) : Math.max(base - push, reach);
      carryOn(dir, aim);
      return;
    }

    // Where the page is headed: a free scroll still easing out counts as already there.
    const y = run?.kind === "free" ? run.goal : window.scrollY;
    const zone = layout().free.find((z) => y >= z.top - EDGE && y <= z.end + EDGE);
    if (zone && (dir > 0 ? y < zone.end - EDGE : y > zone.top + EDGE)) {
      const goal = Math.min(Math.max(y + by, zone.top), zone.end);
      scrollFreely(goal);
      // Scrolling that runs on past the frame's edge counts towards gliding on.
      if (steady) credit += Math.abs(y + by - goal);
      if (credit > hold) {
        glideOn(dir, goal);
        credit = 0;
      }
      return;
    }
    if (steady) credit += size;
    if (fresh || credit > hold) {
      glideOn(dir, y);
      credit = 0;
    }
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
  let fading = false; // the gesture has been fading since it peaked (held through level events)
  let lastAny = -Infinity; // the last wheel event of any kind, for where a gesture starts
  let native = false; // the gesture under way is a trackpad's: the browser scrolls it
  window.addEventListener(
    "wheel",
    (e) => {
      const isNotched = notched(e); // first: it reads deltaMode before the deltas
      const startsGesture = e.timeStamp - lastAny > QUIET;
      lastAny = e.timeStamp;
      if (startsGesture) native = !isNotched;
      else if (!native && !isNotched) {
        // A trackpad after all (a fast swipe can start with a whole notch): hand it back.
        native = true;
        stop();
      }
      if (native) return;
      if (!framed() || e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return; // zoom, sideways
      if (scrollsItself(e.target, e.deltaY)) return;
      e.preventDefault();
      const dy = e.deltaY * (e.deltaMode === 1 ? LINE : e.deltaMode === 2 ? window.innerHeight : 1);
      const dir = Math.sign(dy);
      const size = Math.abs(dy);
      // A surge counts only while the last gesture was fading, so a swipe that is still picking up
      // speed is never read as several.
      const fresh = e.timeStamp - lastWheel > QUIET || dir !== lastDir || (fading && size > lastSize * SURGE);
      const weaker = !fresh && size < lastSize;
      fading = weaker || (fading && !fresh && size <= lastSize);
      lastWheel = e.timeStamp;
      lastDir = dir;
      lastSize = size;
      step(dir, dy, fresh, !weaker);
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
    step(dir, dir * (by === "arrow" ? ARROW : window.innerHeight * PAGE), !e.repeat, true);
  });
}
