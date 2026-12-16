/**
 * Projects carousel: a loop. The first project opens in the centre, with the last one showing at
 * the left and the next at the right, smaller and dimmed; going past either end carries on round.
 * The buttons, the arrow keys on the focused carousel, a drag with the mouse, a swipe, a sideways
 * trackpad swipe and a click on a side slide each move one slide. Only the centre slide can be
 * used (the others are inert), and the "1 of 5" count is announced as it changes.
 *
 * Without this script the track stays a native scroller with snap points, which works by swipe,
 * trackpad and arrow keys too.
 */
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
  if (!track || slides.length < 3 || !controls || !prev || !next || !current) return;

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
      places[i] = d;
      slide.style.setProperty("--d", String(d));
      slide.classList.toggle("is-current", d === 0);
      slide.classList.toggle("is-after", d > 0);
      slide.inert = d !== 0;
    });
    void track.offsetWidth; // apply those places before transitions come back
    for (const slide of slides) slide.style.removeProperty("transition");
    current.textContent = String(index + 1);
  };

  const move = (step: number) => {
    const hadFocus = slides[index]?.contains(document.activeElement);
    index = (index + step + n) % n;
    render();
    if (hadFocus) track.focus({ preventScroll: true }); // the slide that had focus is inert now
  };

  prev.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  track.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    move(e.key === "ArrowLeft" ? -1 : 1);
  });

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
}
