/**
 * Plays the scripted agent runs in the "Ask my portfolio" scene.
 * Steps are server-rendered in their finished state (readable without JS);
 * a run resets them to pending and walks through plan → tool calls → answer.
 *
 * The first time the console comes into view, the questions play by themselves, in order: each
 * waits until the answer before it has had time to be read, and the last one (booking a call)
 * stays. A pointer over the console, keyboard focus inside it, or the console off screen holds the
 * next question until they're gone; picking a question or Replay ends the sequence there.
 */
import { copyEmail } from "./copy-email";
import { GAP, LEAD, stepDuration } from "./trace-timing";

const DWELL = 400; // ms the console stays in view before it plays by itself
const READ_MIN = 2000; // ms a finished answer stays before the next question plays by itself...
const READ_PER_WORD = 300; // ...or this for each of its words, if that is longer

export function initTrace(): void {
  const root = document.querySelector<HTMLElement>("[data-trace]");
  if (!root) return;
  const prompts = [...root.querySelectorAll<HTMLButtonElement>("[data-prompt]")];
  const lists = [...root.querySelectorAll<HTMLOListElement>("[data-run]")];
  const count = root.querySelector<HTMLElement>("[data-count]");
  const live = root.querySelector<HTMLElement>("[data-live]");
  const replay = root.querySelector<HTMLButtonElement>("[data-replay]");
  // The graph is rendered twice (beside the console on wide screens, inside it on tablets).
  const graphs = [...root.querySelectorAll<SVGSVGElement>("[data-graph]")];
  const consoleEl = root.querySelector<HTMLElement>(".console");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  // The console keeps the run's finished height while it plays (the answer waits at the bottom),
  // so the page below it stays put as one question follows another. (Locking every run to the
  // tallest one was tried: it pushed the answer below the fold on 768px-tall laptops, and a
  // console that changes height between questions grows downward, so nothing in view moves.)
  const label = (id: string, text: string) => {
    for (const p of prompts) {
      const slot = p.querySelector<HTMLElement>("[data-run-label]");
      if (slot) slot.textContent = p.dataset.prompt === id ? text : "Run";
    }
  };

  let current = lists[0]?.dataset.run ?? "";
  let timers: number[] = [];
  let hasAutoplayed = false;

  const clearTimers = () => {
    timers.forEach((t) => window.clearTimeout(t));
    timers = [];
  };
  const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));

  const setNode = (id: string, state: "idle" | "running" | "done") => {
    if (!id) return;
    for (const graph of graphs) {
      const node = graph.querySelector(`[data-node="${id}"]`);
      node?.classList.toggle("is-running", state === "running");
      node?.classList.toggle("is-done", state === "done");
      graph.querySelectorAll<SVGPathElement>(`path[data-to="${id}"]`).forEach((edge) => {
        const fromDone = graph.querySelector(`[data-node="${edge.dataset.from}"].is-done`);
        edge.classList.toggle("is-lit", state !== "idle" && Boolean(fromDone));
      });
    }
  };
  const resetGraph = () =>
    graphs[0]?.querySelectorAll<SVGGElement>("[data-node]").forEach((n) => setNode(n.dataset.node ?? "", "idle"));

  const setStep = (li: HTMLElement, state: "pending" | "running" | "done") => {
    li.classList.toggle("is-pending", state === "pending");
    li.classList.toggle("is-running", state === "running");
    li.classList.toggle("is-done", state === "done");
  };

  const finish = (list: HTMLOListElement) => {
    const steps = [...list.querySelectorAll<HTMLElement>("[data-step]")];
    steps.forEach((li) => setStep(li, "done"));
    resetGraph();
    setNode("question", "done");
    steps.forEach((li) => setNode(li.dataset.node ?? "", "done"));
    // The console header's Replay is the one replay control; the chosen row reports its status.
    label(list.dataset.run ?? "", "Done");
    const answer = list.querySelector(".answer-text")?.textContent ?? "";
    if (live) live.textContent = `Run finished. ${answer}`;
  };

  const play = (id: string, then?: (list: HTMLOListElement) => void) => {
    clearTimers();
    const list = lists.find((l) => l.dataset.run === id);
    if (!list) return;
    current = id;
    lists.forEach((l) => (l.hidden = l !== list));
    prompts.forEach((p) => p.setAttribute("aria-pressed", String(p.dataset.prompt === id)));
    if (count) count.textContent = list.dataset.countLabel ?? "";

    if (reduce.matches) {
      finish(list);
      return;
    }

    const steps = [...list.querySelectorAll<HTMLElement>("[data-step]")];
    list.classList.add("is-measuring");
    list.style.minHeight = "";
    steps.forEach((li) => setStep(li, "done"));
    list.style.minHeight = `${list.offsetHeight}px`;
    steps.forEach((li) => setStep(li, "pending"));
    void list.offsetHeight;
    list.classList.remove("is-measuring");
    label(id, "Running");
    resetGraph();
    setNode("question", "done");
    if (live) live.textContent = "Running…";

    let t = LEAD;
    steps.forEach((li) => {
      const node = li.dataset.node ?? "";
      const dur = stepDuration(Number(li.dataset.ms ?? 400));
      later(() => {
        setStep(li, "running");
        setNode(node, "running");
      }, t);
      t += dur;
      later(() => {
        setStep(li, "done");
        setNode(node, "done");
      }, t);
      t += GAP;
    });
    later(() => {
      finish(list);
      then?.(list);
    }, t);
  };

  // The questions in order, after the first one played by itself (see the top of this file).
  let sequence = false;
  let due = false; // the next question's turn has come, but something holds it
  let seeing = false; // enough of the console is on screen to watch a run
  let pointerIn = false;
  let wait = 0;
  const held = () => !seeing || pointerIn || root.contains(document.activeElement);
  const advance = () => {
    window.clearTimeout(wait);
    const next = lists[lists.findIndex((l) => l.dataset.run === current) + 1]?.dataset.run;
    if (!sequence || !next) {
      sequence = due = false;
      return;
    }
    due = held();
    if (!due) play(next, read);
  };
  const read = (list: HTMLOListElement) => {
    if (!sequence) return;
    const words = (list.querySelector(".answer-text")?.textContent ?? "").trim().split(/\s+/).length;
    wait = window.setTimeout(advance, Math.max(READ_MIN, words * READ_PER_WORD));
  };
  /** Something that held the next question has gone: it plays after a pause. */
  const resume = (pause: number) => {
    if (!due || held()) return;
    window.clearTimeout(wait);
    wait = window.setTimeout(advance, pause);
  };
  consoleEl?.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") pointerIn = true;
  });
  consoleEl?.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "mouse") return;
    pointerIn = false;
    resume(READ_MIN);
  });
  root.addEventListener("focusout", (e) => {
    if (!root.contains(e.relatedTarget as Node | null)) window.setTimeout(() => resume(READ_MIN));
  });

  // A visitor's own choice always wins over the one-time autoplay below (tapping a question can
  // scroll the console into view, which must not restart the run they just started).
  const choose = (id: string) => {
    hasAutoplayed = true;
    sequence = due = false;
    window.clearTimeout(wait);
    play(id, showEnd);
    // Stacked layouts put the console below the questions: bring it up so the run is seen. Side
    // by side on a short screen, its foot (where the answer lands) can sit just below the fold:
    // bring that up instead.
    if (!consoleEl) return;
    const box = consoleEl.getBoundingClientRect();
    const behavior = reduce.matches ? "auto" : "smooth";
    if (box.top > window.innerHeight * 0.6) consoleEl.scrollIntoView({ behavior, block: "start" });
    else if (box.bottom > window.innerHeight && box.height <= window.innerHeight)
      consoleEl.scrollIntoView({ behavior, block: "nearest" });
  };
  // On a phone the console is taller than the screen, so the answer to a question someone picked
  // can land below the fold: once it's in, bring it up, if they are still watching the console.
  // (Not for the questions that play by themselves: the page doesn't move unasked.)
  const showEnd = (list: HTMLOListElement) => {
    const end = list.querySelector<HTMLElement>("[data-step]:last-child");
    if (!end || !consoleEl) return;
    const top = consoleEl.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight / 2) return;
    end.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "nearest" });
  };
  prompts.forEach((p) => p.addEventListener("click", () => choose(p.dataset.prompt ?? "")));
  // The locked height equals the finished height, so it can stay after a run; a resize reflows the text.
  window.addEventListener("resize", () => lists.forEach((l) => (l.style.minHeight = "")), { passive: true });
  replay?.addEventListener("click", () => choose(current));

  root.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-copy-email]");
    if (btn) void copyEmail(btn);
  });

  // Finished state is visible until the scene comes into view; then the questions play once.
  const first = lists[0];
  if (first) finish(first);
  if (live) live.textContent = "";
  // Start only once most of the console is on screen (all of it if it fits), so the run is seen,
  // and has stayed there a moment: a glide passing it on the way to another section shouldn't
  // start it. The same holds the next question while the console is away.
  let dwell = 0;
  new IntersectionObserver(
    ([entry]) => {
      window.clearTimeout(dwell);
      const needed = Math.min(0.8, (window.innerHeight * 0.7) / entry.boundingClientRect.height);
      seeing = entry.isIntersecting && entry.intersectionRatio >= needed;
      if (!seeing) return;
      if (hasAutoplayed) {
        resume(DWELL);
        return;
      }
      dwell = window.setTimeout(() => {
        if (hasAutoplayed) return;
        hasAutoplayed = true;
        // Not while keyboard focus is inside: replaying would hide the focused control (the
        // answer's buttons fade out until the run reaches them). The finished run stays.
        if (reduce.matches || root.contains(document.activeElement)) return;
        sequence = true;
        play(current, read);
      }, DWELL);
    },
    { threshold: [0, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8] },
  ).observe(consoleEl ?? root);
}
