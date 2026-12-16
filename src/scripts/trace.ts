/**
 * Plays the scripted agent runs in the "Ask my portfolio" scene.
 * Steps are server-rendered in their finished state (readable without JS);
 * a run resets them to pending and walks through plan → tool calls → answer.
 */
import { copyEmail } from "./copy-email";
import { GAP, LEAD, stepDuration } from "./trace-timing";

const DWELL = 400; // ms the console stays in view before it plays by itself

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
  // Side by side, the console keeps its finished height during a run (the answer waits at the
  // bottom); stacked, it simply grows, since only the footer sits below it. (Locking every run to
  // the tallest one was tried: it pushed the answer below the fold on 768px-tall laptops, and a
  // console that changes height between questions grows downward, so nothing in view moves.)
  const sideBySide = window.matchMedia("(min-width: 1280px)");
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

  const play = (id: string) => {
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
    if (sideBySide.matches) {
      steps.forEach((li) => setStep(li, "done"));
      list.style.minHeight = `${list.offsetHeight}px`;
    }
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
    later(() => finish(list), t);
  };

  // A visitor's own choice always wins over the one-time autoplay below (tapping a question can
  // scroll the console into view, which must not restart the run they just started).
  const choose = (id: string) => {
    hasAutoplayed = true;
    play(id);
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
  prompts.forEach((p) => p.addEventListener("click", () => choose(p.dataset.prompt ?? "")));
  // The locked height equals the finished height, so it can stay after a run; a resize reflows the text.
  window.addEventListener("resize", () => lists.forEach((l) => (l.style.minHeight = "")), { passive: true });
  replay?.addEventListener("click", () => choose(current));

  root.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-copy-email]");
    if (btn) void copyEmail(btn);
  });

  // Finished state is visible until the scene comes into view; then the first run plays once.
  const first = lists[0];
  if (first) finish(first);
  if (live) live.textContent = "";
  // Start only once most of the console is on screen (all of it if it fits), so the run is seen,
  // and has stayed there a moment: a glide passing it on the way to another section shouldn't
  // start it (stacked, the console then grows as it plays, above wherever the page went).
  let dwell = 0;
  new IntersectionObserver(
    ([entry], observer) => {
      if (hasAutoplayed) return;
      window.clearTimeout(dwell);
      const needed = Math.min(0.8, (window.innerHeight * 0.7) / entry.boundingClientRect.height);
      if (!entry.isIntersecting || entry.intersectionRatio < needed) return;
      dwell = window.setTimeout(() => {
        if (hasAutoplayed) return;
        hasAutoplayed = true;
        observer.disconnect();
        // Not while keyboard focus is inside: replaying would hide the focused control (the
        // answer's buttons fade out until the run reaches them). The finished run stays.
        if (!reduce.matches && !root.contains(document.activeElement)) play(current);
      }, DWELL);
    },
    { threshold: [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8] },
  ).observe(consoleEl ?? root);
}
