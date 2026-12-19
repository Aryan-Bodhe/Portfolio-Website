/**
 * Projects carousel: a loop. The first project opens in the centre, with the last one showing at
 * the left and the next at the right, smaller and dimmed; going past either end carries on round.
 * The buttons, the arrow keys (while the carousel is on screen, focused or not: arrow-keys.ts), a
 * drag with the mouse, a swipe, a sideways trackpad swipe and a click on a side slide each move one
 * slide. Only the centre slide can be
 * used (the others are inert).
 *
 * It moves on by itself when the ring on the pause button fills (a CSS animation over
 * --project-interval); every move starts the ring again, so a slide someone picked gets the full
 * time. Keyboard focus inside, an off-screen carousel, a hidden tab or a drag hold the ring where
 * it is; hovering doesn't, since nothing would show why it stopped. The pause button stops it, and
 * reduced motion starts it paused. The "1 of 4" count is announced only while it is paused, so a
 * screen reader isn't interrupted every few seconds.
 *
 * Without this script the track stays a native scroller with snap points, which works by swipe,
 * trackpad and arrow keys too.
 */

import { onArrowKeys } from "./arrow-keys";
import { holdArt, playArt } from "./art-play";

const SWIPE = 0.15; // share of a slide's width a drag must cover to move on
const FLICK = 0.4; // px per ms: a drag this quick moves on whatever its length
const PULL = 0.6; // share of a slide's width a drag can pull the row
const DRAG = 6; // px a press must travel before it becomes a drag
const WHEEL = 40; // px of sideways wheel travel that move one slide
const WHEEL_QUIET = 250; // ms without wheel events before the next wheel move can start

export function initCarousel(root: HTMLElement): void {
  const track = root.querySelector<HTMLElement>("[data-track]");
  const slides = [...root.querySelectorAll<HTMLElement>("[data-slide]")];
  const controls = root.querySelector<HTMLElement>("[data-controls]");
  const prev = root.querySelector<HTMLButtonElement>("[data-prev]");
  const next = root.querySelector<HTMLButtonElement>("[data-next]");
  const current = root.querySelector<HTMLElement>("[data-current]");
  const count = root.querySelector<HTMLElement>("[data-slide-count]");
  const play = root.querySelector<HTMLButtonElement>("[data-play]");
  const ring = root.querySelector<SVGElement>("[data-ring]");
  if (!track || slides.length < 3 || !controls || !prev || !next || !current || !count || !play || !ring) return;

  const n = slides.length;
  let index = 0;
  /** A slide's place relative to the centre one, going the short way round: -2…2 for five. */
  const place = (i: number) => {
    const d = (((i - index) % n) + n) % n;
    return d > n / 2 ? d - n : d;
  };
  const places = slides.map((_, i) => place(i));

  /** Puts every slide in its place: instantly the first time, then with a transition. */
  const render = (instant = false) => {
    slides.forEach((slide, i) => {
      const d = place(i);
      // A slide coming round from one side to the other moves off screen: no transition, or it
      // would sweep across the row.
      if (instant || Math.abs(d - places[i]!) > 1) slide.style.transition = "none";
      // The slide arriving in the centre draws its art in as it comes; one leaving it finishes
      // its draw, so a side slide is never left blank.
      if (!instant && d === 0 && places[i] !== 0) playArt(slide.querySelector(".art"));
      if (d !== 0) slide.querySelector(".art")?.classList.remove("is-waiting");
      places[i] = d;
      slide.style.setProperty("--d", String(d));
      slide.classList.toggle("is-current", d === 0);
      slide.classList.toggle("is-after", d > 0);
      slide.inert = d !== 0;
    });
    void track.offsetWidth; // apply those places before transitions come back
    for (const slide of slides) slide.style.removeProperty("transition");
    current.textContent = String(index + 1);
    // The ring starts again for the new slide.
    ring.style.animation = "none";
    void ring.getBoundingClientRect();
    ring.style.removeProperty("animation");
  };

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  type Hold = "focus" | "offscreen" | "hidden" | "drag";
  const holds = new Set<Hold>();
  let paused = reduce.matches;
  const sync = () => {
    root.classList.toggle("is-autoplay", !paused);
    root.classList.toggle("is-held", holds.size > 0);
    play.setAttribute("aria-pressed", String(paused));
    play.setAttribute("aria-label", paused ? "Play the projects slideshow" : "Pause the projects slideshow");
    count.setAttribute("aria-live", paused ? "polite" : "off");
  };
  const hold = (h: Hold, on: boolean) => {
    if (on) holds.add(h);
    else holds.delete(h);
    sync();
  };

  const move = (step: number) => {
    const hadFocus = slides[index]?.contains(document.activeElement);
    index = (index + step + n) % n;
    render();
    if (hadFocus) track.focus({ preventScroll: true }); // the slide that had focus is inert now
  };

  prev.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  play.addEventListener("click", () => {
    paused = !paused;
    sync();
  });
  ring.addEventListener("animationend", () => {
    if (!paused && holds.size === 0) move(1);
  });
  // Only keyboard focus holds: a click on a button also focuses it.
  root.addEventListener("focusin", (e) => hold("focus", (e.target as Element).matches(":focus-visible")));
  root.addEventListener("focusout", (e) => {
    if (!root.contains(e.relatedTarget as Node | null)) hold("focus", false);
  });
  document.addEventListener("visibilitychange", () => hold("hidden", document.hidden));
  new IntersectionObserver(([entry]) => hold("offscreen", !entry!.isIntersecting), { threshold: 0.5 }).observe(track);
  reduce.addEventListener("change", () => {
    if (reduce.matches) paused = true;
    sync();
  });
  track.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    move(e.key === "ArrowLeft" ? -1 : 1);
  });
  onArrowKeys(root, move);

  // A sideways trackpad swipe moves one slide, however long its momentum runs on.
  let wheel = 0;
  let wheelMoved = false;
  let quiet = 0;
  track.addEventListener(
    "wheel",
    (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); // and no back-swipe through history
      window.clearTimeout(quiet);
      quiet = window.setTimeout(() => {
        wheel = 0;
        wheelMoved = false;
      }, WHEEL_QUIET);
      if (wheelMoved) return;
      wheel += e.deltaX;
      if (Math.abs(wheel) >= WHEEL) {
        move(Math.sign(wheel));
        wheelMoved = true;
      }
    },
    { passive: false },
  );

  // Dragging pulls the row along; letting go far or fast enough moves one slide, otherwise it
  // settles back. A vertical drag is left to the page (touch-action: pan-y).
  let press: { id: number; x: number; y: number } | null = null;
  let dragging = false;
  let lastX = 0;
  let lastT = 0;
  let speed = 0;
  let swallowClick = false;
  const width = () => slides[index]!.offsetWidth;
  const release = (e: PointerEvent, cancelled: boolean) => {
    if (!press || e.pointerId !== press.id) return;
    if (dragging) {
      const dx = e.clientX - press.x;
      const far = Math.abs(dx) > width() * SWIPE || Math.abs(speed) > FLICK;
      track.classList.remove("is-dragging");
      track.style.setProperty("--drag", "0px");
      hold("drag", false);
      if (!cancelled && far) move(dx < 0 ? 1 : -1);
      swallowClick = !cancelled;
    }
    press = null;
    dragging = false;
  };
  track.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    swallowClick = false; // a touch drag ends without a click to swallow
    press = { id: e.pointerId, x: e.clientX, y: e.clientY };
    lastX = e.clientX;
    lastT = e.timeStamp;
    speed = 0;
  });
  track.addEventListener("pointermove", (e) => {
    if (!press || e.pointerId !== press.id) return;
    const dx = e.clientX - press.x;
    if (!dragging) {
      if (Math.abs(dx) < DRAG) return;
      if (Math.abs(e.clientY - press.y) > Math.abs(dx)) {
        press = null;
        return;
      }
      dragging = true;
      track.setPointerCapture(e.pointerId);
      track.classList.add("is-dragging");
      hold("drag", true);
    }
    if (e.timeStamp > lastT) speed = (e.clientX - lastX) / (e.timeStamp - lastT);
    lastX = e.clientX;
    lastT = e.timeStamp;
    const pull = width() * PULL;
    track.style.setProperty("--drag", `${Math.max(-pull, Math.min(pull, dx))}px`);
  });
  track.addEventListener("pointerup", (e) => release(e, false));
  track.addEventListener("pointercancel", (e) => release(e, true));
  track.addEventListener("dragstart", (e) => e.preventDefault()); // links and art aren't dragged out

  // A click that ended a drag does nothing; a click on a side slide (inert, so the click lands on
  // the track) brings that slide to the centre.
  track.addEventListener(
    "click",
    (e) => {
      if (swallowClick) {
        swallowClick = false;
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const centre = slides[index]!;
      if (centre.contains(e.target as Node)) return;
      const box = centre.getBoundingClientRect();
      if (e.clientX < box.left) move(-1);
      else if (e.clientX > box.right) move(1);
    },
    true,
  );

  // The controls and the GitHub line align to the slide's edges, so CSS needs its width.
  new ResizeObserver(() => root.style.setProperty("--slide-w", `${slides[0]!.offsetWidth}px`)).observe(slides[0]!);

  root.classList.add("is-loop");
  controls.hidden = false;
  render(true);
  // The centre slide draws in whenever any of the carousel comes into view (half in view and still
  // blank would read as a failed image), and blanks again once it has gone. The side slides stay
  // drawn: one draw at a time.
  const centreArt = () => slides[index]!.querySelector(".art");
  holdArt(centreArt());
  new IntersectionObserver(([entry]) => {
    if (entry!.isIntersecting) centreArt()?.classList.remove("is-waiting");
    else holdArt(centreArt());
  }).observe(track);
  sync();
}
