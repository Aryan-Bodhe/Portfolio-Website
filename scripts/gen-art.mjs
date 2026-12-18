#!/usr/bin/env node
/**
 * Generates the hero backdrops from Aryan's own project data (no stock, no decoration):
 *   routes.svg   — airports + hub-to-hub routes from Expedia-Flight-Pricing-Analysis (01. Dataset/data/airportsData.csv),
 *                  over the lower 48's outline (Natural Earth 1:50m, public domain; simplified in data/us-outline.json)
 *   balltree.svg — median-split Ball Tree (port of lib/MedianSplitConstruction.cpp) over Datasets/csv/2D_Moons.csv
 *   loop.svg      — Lucy: one session as a spiral, a lap per turn of the agent loop (Lucy's tools and approval rule,
 *                  illustrative timings), ending on a command that waits for approval
 *   *-portrait.svg — phone compositions (loop, balltree, pipelines, routes), drawn for the text column
 *   pipelines.svg — an illustration of COMET's scale: 106 small DAGs, one failing
 *   pieces.svg    — NovaPlay's torrent client mid-download, as a map of pieces (illustrative)
 *   solver.svg    — the equation solver's pipeline: character crops, the parsed string, the roots (illustrative example)
 *   handoff.svg   — the card servicing agent: a card with its details redacted, a replacement behind it, and the case
 *                  study's credit limit request ($5,000 to $10,000) waiting for a person's approval
 *
 * Output goes to src/assets/art/*.svg and is committed; rerun with `node scripts/gen-art.mjs` after changes.
 * Every drawable element carries class "a" and a --i custom property so the hero can replay it in order.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = (name, svg) => writeFileSync(join(root, "src/assets/art", name), svg);
const W = 1920;
const H = 1080;
const f = (n) => Math.round(n * 10) / 10;

const readCsv = (file) => {
  const [head, ...rows] = readFileSync(join(root, "scripts/data", file), "utf8").trim().split(/\r?\n/);
  const keys = head.split(",");
  return rows.map((r) => Object.fromEntries(r.split(",").map((v, i) => [keys[i], v])));
};

const svgOpen = (label) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}">`;

/* ---------------------------------------------------------------- routes */
{
  // Albers equal-area conic for the contiguous US.
  const rad = Math.PI / 180;
  const [phi1, phi2, phi0, lam0] = [29.5 * rad, 45.5 * rad, 37.5 * rad, -96 * rad];
  const n = (Math.sin(phi1) + Math.sin(phi2)) / 2;
  const C = Math.cos(phi1) ** 2 + 2 * n * Math.sin(phi1);
  const rho0 = Math.sqrt(C - 2 * n * Math.sin(phi0)) / n;
  const albers = (lat, lon) => {
    const rho = Math.sqrt(C - 2 * n * Math.sin(lat * rad)) / n;
    const theta = n * (lon * rad - lam0);
    return [rho * Math.sin(theta), rho0 - rho * Math.cos(theta)];
  };

  const airports = readCsv("airports.csv")
    .map((a) => ({ code: a.AirportCode, lat: +a.Lat, lon: +a.Long }))
    .filter((a) => a.lat > 24 && a.lat < 50 && a.lon > -125 && a.lon < -66);
  const HUBS = ["ATL", "BOS", "CLT", "DEN", "DFW", "DTW", "EWR", "IAD", "JFK", "LAX", "LGA", "MIA", "OAK", "ORD", "PHL", "SFO"];

  const pts = airports.map((a) => ({ ...a, p: albers(a.lat, a.lon) }));
  // The lower 48 under the routes, so the dots read as a map of the US at a glance. Rings of
  // [lon, lat], already simplified to about a pixel at this size. The frame fits the land, which
  // reaches past the outermost airports.
  const outline = JSON.parse(readFileSync(join(root, "scripts/data/us-outline.json"), "utf8"));
  const rings = outline.map((ring) => ring.map(([lon, lat]) => albers(lat, lon)));
  const xs = rings.flat().map((p) => p[0]);
  const ys = rings.flat().map((p) => p[1]);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const aspect = (maxX - minX) / (maxY - minY);
  const byCode = Object.fromEntries(pts.map((a) => [a.code, a]));
  const hubCodes = HUBS.filter((c) => byCode[c]);

  // Draws the land, the airports and the hub-to-hub routes with the land fitted to box, against
  // its right edge (align "end") or centred in it.
  const draw = ({ box, dotR, hubR, hubDot, align = "center" }) => {
    const s = Math.min(box.w / (maxX - minX), box.h / (maxY - minY));
    const spare = box.w - (maxX - minX) * s;
    const proj = ([x, y]) => [box.x + (x - minX) * s + (align === "end" ? spare : spare / 2), box.y + (maxY - y) * s];
    const xy = Object.fromEntries(pts.map((a) => [a.code, proj(a.p)]));
    const land = rings.map((ring) => "M" + ring.map((q) => proj(q).map(f).join(" ")).join("L") + "Z").join("");

    const arcs = [];
    for (let a = 0; a < hubCodes.length; a++) {
      for (let b = a + 1; b < hubCodes.length; b++) {
        const [x1, y1] = xy[hubCodes[a]];
        const [x2, y2] = xy[hubCodes[b]];
        const [dx, dy] = [x2 - x1, y2 - y1];
        const len = Math.hypot(dx, dy);
        let [nx, ny] = [-dy / len, dx / len];
        if (ny > 0) [nx, ny] = [-nx, -ny]; // always bow upward
        const k = 0.2 * len;
        const [cx, cy] = [(x1 + x2) / 2 + nx * k, (y1 + y2) / 2 + ny * k];
        arcs.push({ len, d: `M${f(x1)} ${f(y1)}Q${f(cx)} ${f(cy)} ${f(x2)} ${f(y2)}` });
      }
    }
    arcs.sort((p, q) => p.len - q.len); // short hops draw first

    let i = 0;
    const dots = pts
      .filter((a) => !HUBS.includes(a.code))
      .sort((p, q) => xy[p.code][0] - xy[q.code][0])
      .map((a) => `<circle class="a dot" style="--i:${i++}" cx="${f(xy[a.code][0])}" cy="${f(xy[a.code][1])}" r="${dotR}"/>`);
    i = 0;
    const arcEls = arcs.map((a) => `<path class="a arc" style="--i:${i++}" pathLength="1" d="${a.d}"/>`);
    i = 0;
    const hubEls = hubCodes.map((c) => {
      const [x, y] = xy[c].map(f);
      return `<g class="a hub" style="--i:${i++}"><circle cx="${x}" cy="${y}" r="${hubR}"/><circle cx="${x}" cy="${y}" r="${hubDot}"/></g>`;
    });
    return {
      markup: `<path class="land" d="${land}"/><g class="dots">${dots.join("")}</g><g class="arcs">${arcEls.join("")}</g><g class="hubs">${hubEls.join("")}</g>`,
      arcs: arcs.length,
    };
  };

  // Wide frame: weighted to the upper right, leaving the lower left dark for the headline and the
  // top clear of the site header. The east coast ends at x 1870, where the other arts end, so in a
  // project card the map sits as close to the right edge as they do.
  const wide = draw({ box: { x: 760, y: 100, w: 1110, h: 620 }, dotR: 1.7, hubR: 9, hubDot: 3.2, align: "end" });
  const label = "Flight routes between 16 hub airports, over a map of the United States";
  out("routes.svg", `${svgOpen(label)}${wide.markup}</svg>\n`);
  // Portrait: the whole map on a phone's text column (the wide frame's crop lost the west), at
  // the land's own proportion with a small inset, drawn about 1:1.
  const PW = 352;
  const PH = Math.round((PW - 16) / aspect + 16);
  const phone = draw({ box: { x: 8, y: 8, w: PW - 16, h: PH - 16 }, dotR: 1, hubR: 4.5, hubDot: 1.8 });
  out(
    "routes-portrait.svg",
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW} ${PH}" preserveAspectRatio="xMinYMid meet" class="portrait" data-fy="0.5" role="img" aria-label="${label}">${phone.markup}</svg>\n`,
  );
  console.log(`routes.svg, routes-portrait.svg (${PW}×${PH}): ${pts.length} airports, ${hubCodes.length} hubs, ${wide.arcs} routes`);
}

/* -------------------------------------------------------------- balltree */
{
  const data = readCsv("moons-2d.csv").map((r) => ({ x: +r.Feature1, y: +r.Feature2, t: +r.Target }));
  const LEAF = 3; // the C++ project used 50 for MNIST; 3 shows the structure on 100 points
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const median = (set) => {
    const m = (vals) => {
      const v = [...vals].sort((a, b) => a - b);
      const k = v.length;
      return k % 2 ? v[(k - 1) / 2] : (v[k / 2 - 1] + v[k / 2]) / 2;
    };
    return { x: m(set.map((p) => p.x)), y: m(set.map((p) => p.y)) };
  };
  const farthest = (set, from) => set.reduce((best, p) => (dist(p, from) > best[1] ? [p, dist(p, from)] : best), [set[0], -1]);

  const balls = [];
  const build = (set, depth) => {
    const c = median(set);
    balls.push({ c, r: farthest(set, c)[1], depth });
    if (set.length <= LEAF) return;
    const p1 = farthest(set, c)[0];
    const p2 = farthest(set, p1)[0];
    const L = [];
    const R = [];
    for (const p of set) (dist(p, p1) <= dist(p, p2) ? L : R).push(p);
    if (!L.length || !R.length) return;
    build(L, depth + 1);
    build(R, depth + 1);
  };
  build(data, 0);

  const xs = data.map((p) => p.x);
  const ys = data.map((p) => p.y);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const maxDepth = Math.max(...balls.map((b) => b.depth));
  balls.sort((a, b) => a.depth - b.depth || b.r - a.r);
  const byX = [...data].sort((a, b) => a.x - b.x);

  // box: where the points go. fits: keep only balls inside this rectangle (the phone frame drops
  // the huge top-level balls, which would spill over the caption and the headline).
  const draw = ({ box, ptR, fits }) => {
    const s = Math.min(box.w / (maxX - minX), box.h / (maxY - minY));
    const P = (p) => [box.x + (p.x - minX) * s, box.y + (maxY - p.y) * s];
    let i = 0;
    const circles = balls
      .map((b) => ({ b, c: P(b.c), r: Math.max(b.r * s, ptR + 1) }))
      .filter(({ c, r }) => !fits || (c[0] - r >= fits.x && c[0] + r <= fits.x + fits.w && c[1] - r >= fits.y && c[1] + r <= fits.y + fits.h))
      .map(
        ({ b, c, r }) =>
          `<circle class="a ball" style="--i:${i++};--d:${b.depth}" data-depth="${b.depth}" pathLength="1" cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r)}"/>`,
      );
    i = 0;
    const points = byX.map((p) => {
      const [cx, cy] = P(p);
      return `<circle class="a pt pt${p.t}" style="--i:${i++}" cx="${f(cx)}" cy="${f(cy)}" r="${ptR}"/>`;
    });
    return { markup: `<g class="balls" style="--max-depth:${maxDepth}">${circles.join("")}</g><g class="pts">${points.join("")}</g>`, n: circles.length };
  };

  const wide = draw({ box: { x: 1110, y: 96, w: 760, h: 450 }, ptR: 3.4 });
  out("balltree.svg", `${svgOpen("Ball Tree partition of a two-moons dataset")}${wide.markup}</svg>\n`);
  // Portrait: the text column's width at 1.9:1, the proportion all three phone frames share, so
  // each spans the column edge to edge; the moons are inset so nested balls fit inside the frame.
  const PW = 352;
  const PH = 185;
  const phone = draw({ box: { x: 20, y: 20, w: PW - 40, h: PH - 40 }, ptR: 2.4, fits: { x: 0, y: 0, w: PW, h: PH } });
  out(
    "balltree-portrait.svg",
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW} ${PH}" preserveAspectRatio="xMinYMid meet" class="portrait" data-fy="0.5" role="img" aria-label="Ball Tree partition of a two-moons dataset">${phone.markup}</svg>\n`,
  );
  console.log(`balltree.svg: ${data.length} points, ${wide.n} balls, depth ${maxDepth}; portrait keeps ${phone.n} balls`);
}

/* ------------------------------------------------------------------ loop */
{
  // Lucy, the coding agent: one session drawn as a spiral, one lap per turn of the agent loop
  // (the model thinks, tools run, back to the model), from the centre outwards like a tree's
  // rings. Within a lap, the angle is the share of that turn's time: the model's call bright, tool
  // runs quieter, waits for a person dotted. Lucy asks before every editor, shell and Python REPL
  // call (its SENSITIVE_TOOLS), and once it hands a question back to you; the last lap stops on a
  // shell command still waiting for approval, the one yellow mark. The tools and the approval rule
  // are Lucy's; the timings are illustrative, from a seeded generator, so every run draws the same.
  let seed = 2026;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const between = (a, b) => a + rand() * (b - a);
  const SENSITIVE = new Set(["editor", "shell", "python_repl"]);
  const RUN = { editor: [0.3, 1.4], shell: [1.5, 9], python_repl: [0.8, 3.5], current_time: [0.1, 0.2], handoff_to_user: [0.2, 0.3] };
  // 28 turns: mostly reading and editing files and running tests in the shell, now and then the
  // Python REPL, the clock once, one question handed back to you; the last call is the shell.
  const pick = () => {
    const r = rand();
    return r < 0.5 ? "editor" : r < 0.78 ? "shell" : r < 0.93 ? "python_repl" : "editor";
  };
  const plan = Array.from({ length: 28 }, (_, n) => {
    if (n === 9) return ["current_time"];
    if (n === 17) return ["handoff_to_user"];
    if (n === 27) return ["shell"];
    const k = rand() < 0.25 ? 2 + Math.floor(rand() * 2) : 1;
    return Array.from({ length: k }, pick);
  });
  // Each turn as its parts in order, [kind, seconds]. The last turn is only its model call: the
  // shell command after it is still waiting.
  const turns = plan.map((calls, n) => {
    const parts = [["model", between(2.2, 6.5)]];
    between(1.2, 3.4); // the context's growth, which the drafts drew; kept so the session stays the one approved
    if (n === plan.length - 1) return parts;
    for (const tool of calls) {
      if (SENSITIVE.has(tool)) parts.push(["waited", between(1.4, 5.5)]);
      if (tool === "handoff_to_user") parts.push(["waited", between(14, 22)]); // the question, and your answer
      parts.push(["tool", Math.max(0.6, between(...RUN[tool]))]);
    }
    return parts;
  });

  // g: C the centre, R0 the first lap's radius, GAP between laps, start the angle (degrees, 0 = 3
  // o'clock, clockwise) where every lap starts and the last one ends, w and h the frame (for the
  // bounds). Arcs are drawn as circular arcs of at most 30°: the radius grows a twelfth of the gap
  // across one, so none is off the spiral by more than a hair, and the file stays small.
  const draw = (g) => {
    const th0 = (g.start * Math.PI) / 180;
    const radius = (lap, u) => g.R0 + (lap + u) * g.GAP;
    const at = (lap, u) => {
      const th = th0 + u * 2 * Math.PI;
      return [g.C[0] + radius(lap, u) * Math.cos(th), g.C[1] + radius(lap, u) * Math.sin(th)];
    };
    const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    const grow = (u0, u1, lap) => {
      for (let u = u0; u <= u1; u += 1 / 96) {
        const [x, y] = at(lap, u);
        if (x < 0 || x > g.w || y < 0 || y > g.h) continue;
        [b.x0, b.y0, b.x1, b.y1] = [Math.min(b.x0, x), Math.min(b.y0, y), Math.max(b.x1, x), Math.max(b.y1, y)];
      }
    };
    const arc = (lap, u0, u1) => {
      const n = Math.max(1, Math.ceil((u1 - u0) * 12));
      const [x0, y0] = at(lap, u0);
      let d = `M${f(x0)} ${f(y0)}`;
      for (let k = 1; k <= n; k++) {
        const u = u0 + ((u1 - u0) * k) / n;
        const r = f(radius(lap, u - (u1 - u0) / (2 * n)));
        const [x, y] = at(lap, u);
        d += `A${r} ${r} 0 0 1 ${f(x)} ${f(y)}`;
      }
      grow(u0, u1, lap);
      return d;
    };
    const gap = 0.012; // of a lap, between parts, so each reads on its own
    const laps = turns.map((parts, lap) => {
      const d = { model: "", tool: "", waited: "" };
      if (lap === turns.length - 1) {
        d.model = arc(lap, 0, 0.55 - gap); // the model's share, then the wait runs on round
      } else {
        const total = parts.reduce((n, [, s]) => n + s, 0);
        let t = 0;
        for (const [kind, s] of parts) {
          const [u0, u1] = [t / total, (t + s) / total];
          t += s;
          if (u1 - u0 > gap * 1.5) d[kind] += arc(lap, u0, u1 - gap);
        }
      }
      return (
        `<g class="a lap" style="--i:${lap}">` +
        Object.entries(d)
          .filter(([, path]) => path)
          .map(([kind, path]) => `<path class="${kind}" d="${path}"/>`)
          .join("") +
        `</g>`
      );
    });
    const last = turns.length - 1;
    const end = at(last, 1);
    const k = Math.sqrt(g.GAP / 7.8); // the marks' scale, from the first draft's gap
    const inFrame = g.C[0] <= g.w && g.C[1] <= g.h;
    // The wait as dots, one every `step` along the last lap, so it can trace its path when the art
    // plays. Only the dots inside the frame are kept (most of the lap runs off it), and --f (0–1)
    // is how far along those a dot is, so the trace starts where it comes into view. They stop at
    // the ring.
    const ringR = 7 * k;
    const step = 8.3 * k;
    const dots = [];
    let [px, py] = at(last, 0.55);
    let run = step / 2;
    for (let u = 0.55; u <= 1; u += 1 / 4096) {
      const [x, y] = at(last, u);
      run += Math.hypot(x - px, y - py);
      [px, py] = [x, y];
      if (run < step || Math.hypot(x - end[0], y - end[1]) < ringR + step / 2) continue;
      run = 0;
      if (x >= 0 && x <= g.w && y >= 0 && y <= g.h) dots.push([x, y]);
    }
    grow(0.55, 1, last);
    const wait =
      dots.map(([x, y], j) => `<circle class="dot" style="--f:${(j / (dots.length - 1)).toFixed(3)}" cx="${f(x)}" cy="${f(y)}" r="${f(1.5 * k)}"/>`).join("") +
      `<circle class="ping" cx="${f(end[0])}" cy="${f(end[1])}" r="${f(ringR)}"/>` +
      `<circle class="ring" cx="${f(end[0])}" cy="${f(end[1])}" r="${f(ringR)}"/>`;
    // How each lap comes in when the art plays: it spins into place from --r (alternate laps
    // turning opposite ways, each by its own amount) over its own time (--d), so the laps lock into
    // line together and the seam forms last; then the wait traces its path (from --t0).
    seed = 7;
    const spins = turns.map((_, lap) => [(lap % 2 ? 1 : -1) * Math.round(180 + rand() * 360), Math.round(2600 + rand() * 1200)]);
    const t0 = Math.max(...spins.map(([, d]) => d)) + 80;
    const svg =
      laps.map((lap, n) => lap.replace(`style="--i:${n}"`, `style="--i:${n};--r:${spins[n][0]}deg;--d:${spins[n][1]}ms"`)).join("") +
      (inFrame ? `<circle class="a core" cx="${f(g.C[0])}" cy="${f(g.C[1])}" r="${f(6 * k)}"/>` : "") +
      `<g class="a wait">${wait}</g>`;
    // On the svg: the centre the laps turn round, and when the wait starts.
    const vars = `--cx:${f(g.C[0])}px;--cy:${f(g.C[1])}px;--t0:${t0}ms`;
    return { svg, b, end, vars };
  };

  // Wide: from the bottom-right corner, big, its last lap ending on the yellow just after the
  // headline's last word; the rings run off the right and bottom edges.
  const wide = draw({ C: [1780, 1010], R0: 40, GAP: 22.5, start: 222, w: W, h: H });
  out(
    "loop.svg",
    `${svgOpen("One Lucy session as a spiral, one lap per turn of the agent loop").replace("<svg ", `<svg style="${wide.vars}" `)}${wide.svg}</svg>\n`,
  );
  // Portrait: the text column's width (352 units) and 1.9:1, like the other phone frames. Off a
  // corner it showed as a slab cut at the band's top and foot, so here the spiral rises whole from
  // the band's foot, its outer lap the band's width. data-fy is the wait's height, where a short
  // band crops.
  const PW = 352;
  const PH = 185;
  const phone = draw({ C: [PW / 2, PH - 12], R0: 4, GAP: 5.85, start: 215, w: PW, h: PH });
  out(
    "loop-portrait.svg",
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW} ${PH}" preserveAspectRatio="xMinYMid meet" class="portrait" style="${phone.vars}" data-fy="${(phone.end[1] / PH).toFixed(3)}" role="img" aria-label="One Lucy session as a spiral">` +
      `${phone.svg}</svg>\n`,
  );
  const m = 24;
  const [bx, by] = [Math.floor(wide.b.x0 - m), Math.floor(wide.b.y0 - m)];
  const box = [bx, by, Math.ceil(Math.min(W, wide.b.x1 + m) - bx), Math.ceil(wide.b.y1 + m - by)];
  console.log(`loop.svg, loop-portrait.svg: ${turns.length} turns; wide drawing bounds ${box.join(" ")}`);
}

/* ------------------------------------------------------------- pipelines */
{
  // An illustration of COMET's scale: 106 small DAGs (the Airflow pipelines it watches), one of
  // them failing. The field runs off the top and right edges and fades out with distance from the
  // failure, so it never sits as a box behind the headline. Shapes are seeded, so builds are stable.
  let seed = 106;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  // Seven rows, so the field ends well above the slide's caption; it runs off the right instead.
  const COLS = 16;
  const ROWS = 7;
  const cw = 128;
  const ch = 88;
  // The failure sits right of the headline and below the header. It is in the grid's second
  // column, so the field starts well clear of the headline's right edge and runs off the right
  // of the frame; on phones it sits high enough to stay above the copy.
  const FAIL = [2, 1]; // row, col
  const focal = { x: 1500, y: 330 };
  const origin = { x: focal.x - (FAIL[1] + 0.5) * cw, y: focal.y - (FAIL[0] + 0.5) * ch };
  // 112 cells; drop the six farthest from the failure so exactly 106 remain.
  const all = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) all.push([r, c]);
  const centre = ([r, c]) => [origin.x + (c + 0.5) * cw, origin.y + (r + 0.5) * ch];
  const dist = (cell) => Math.hypot(centre(cell)[0] - focal.x, centre(cell)[1] - focal.y);
  const cells = [...all].sort((p, q) => dist(p) - dist(q)).slice(0, 106);

  const gw = cw * 0.62;
  const gh = ch * 0.46;
  const R = 700; // fade radius
  const dagOf = new Map();
  const dags = cells.map((cell, n) => {
    const [cx0, cy] = centre(cell);
    const left = cx0 - gw / 2;
    const k = 3 + Math.floor(rand() * 3); // columns of tasks
    const cols = Array.from({ length: k }, (_, j) => (j === 0 || j === k - 1 ? 1 : 1 + Math.floor(rand() * 3)));
    const pts = cols.map((m, j) =>
      Array.from({ length: m }, (_, q) => [left + (j * gw) / (k - 1), cy + (m === 1 ? 0 : (q / (m - 1) - 0.5) * gh)]),
    );
    const key = ([x, y]) => `${f(x)} ${f(y)}`;
    const edges = [];
    for (let j = 1; j < k; j++) {
      const prev = pts[j - 1];
      pts[j].forEach((to, q) => {
        const from = prev[Math.min(prev.length - 1, Math.round((q / Math.max(1, pts[j].length - 1)) * (prev.length - 1)))];
        edges.push(`M${key(from)}L${key(to)}`);
      });
      prev.forEach((from, q) => {
        // every task feeds at least one downstream task
        if (!edges.some((e) => e.startsWith(`M${key(from)}L`))) edges.push(`M${key(from)}L${key(pts[j][Math.min(pts[j].length - 1, q)])}`);
      });
    }
    const failed = cell[0] === FAIL[0] && cell[1] === FAIL[1];
    const failAt = failed ? Math.floor(k / 2) : -1; // the failed task; everything after it is blocked
    const nodes = pts
      .flatMap((col, j) => col.map(([x, y]) => [x, y, j]))
      .map(([x, y, j]) => {
        const cls = j === failAt ? "node fail" : failed && j > failAt ? "node blocked" : "node";
        return `<circle class="${cls}" cx="${f(x)}" cy="${f(y)}" r="${j === failAt ? 7 : 4}"/>`;
      });
    const fade = Math.max(0, 1 - dist(cell) / R);
    // The column nearest the headline is quieter, so the field recedes toward the copy.
    const lean = Math.min(1, 0.45 + (0.55 * (cx0 - origin.x)) / (2 * cw));
    // and the bottom rows fade out, so the field never sits behind the caption.
    const sink = Math.min(1, Math.max(0, (760 - cy) / 200));
    const tone = failed ? 1 : f((0.08 + 0.5 * fade ** 1.4) * lean * sink * (rand() < 0.14 ? 1.6 : 1));
    const g = `<g class="a dag${failed ? " is-failed" : ""}" style="--i:${n};--o:${tone}"><path class="edges" d="${edges.join("")}"/>${nodes.join("")}</g>`;
    dagOf.set(`${cell[0]},${cell[1]}`, g);
    return g;
  });

  out("pipelines.svg", `${svgOpen("106 pipelines, one failing")}${dags.join("")}</svg>\n`);
  // Portrait: the five-by-four block of the field that holds the failure, cropped by viewBox.
  // Five columns give it about the other phone frames' 1.9:1, so all three share one art box;
  // its far columns fade with distance from the failure, as the wide field does.
  const PC = 5;
  const PR = 4;
  const block = [];
  for (let r = 0; r < PR; r++) for (let c = 0; c < PC; c++) if (dagOf.has(`${r},${c}`)) block.push(dagOf.get(`${r},${c}`));
  const vb = { x: origin.x + (cw - gw) / 2 - 8, y: origin.y + (ch - gh) / 2 - 10, w: (PC - 1) * cw + gw + 16, h: (PR - 1) * ch + gh + 20 };
  out(
    "pipelines-portrait.svg",
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f(vb.x)} ${f(vb.y)} ${f(vb.w)} ${f(vb.h)}" preserveAspectRatio="xMinYMid meet" class="portrait" data-fy="${((focal.y - vb.y) / vb.h).toFixed(3)}" role="img" aria-label="${block.length} of the pipelines, one failing">${block.join("")}</svg>\n`,
  );
  console.log(`pipelines.svg: ${dags.length} DAGs, failure at ${focal.x},${focal.y} (${f(focal.x / W)} of width)`);
}

/* ---------------------------------------------------------------- pieces */
{
  // NovaPlay's torrent client, mid-download: the file as a map of pieces, as libtorrent tracks
  // them. Pieces arrive rarest-first, so the ones it has are scattered rather than a solid bar;
  // a handful are downloading now (bright outlines), the rest are still to come (faint).
  // Weighted to the upper right like the other backdrops, quieter toward the headline.
  let seed = 2026;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const COLS = 30;
  const ROWS = 17;
  const cell = 22;
  const gap = 7;
  const x0 = 1880 - COLS * (cell + gap);
  const y0 = 96;
  const pieces = [];
  let have = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c;
      const roll = rand();
      const state = roll < 0.012 ? "get" : roll < 0.62 ? "have" : "miss";
      if (state === "have") have++;
      // the columns nearest the headline recede, and the bottom rows fade before the copy
      const lean = Math.min(1, 0.35 + (0.65 * c) / (COLS * 0.6));
      const sink = Math.min(1, Math.max(0, (ROWS - r) / 6));
      const x = x0 + c * (cell + gap);
      const y = y0 + r * (cell + gap);
      pieces.push(
        `<rect class="a piece ${state}" style="--i:${i};--o:${f(lean * sink)}" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3"/>`,
      );
    }
  }
  out("pieces.svg", `${svgOpen("A torrent's pieces, mid-download")}${pieces.join("")}</svg>\n`);
  console.log(`pieces.svg: ${pieces.length} pieces, ${have} downloaded`);
}

/* ---------------------------------------------------------------- solver */
{
  // The equation solver's pipeline, top to bottom: the handwritten line cut into one crop per
  // character (each box is what the CNN sees), the string the rules assemble from its
  // predictions, and the roots SymPy returns. The example is illustrative; the glyphs are set in
  // the page's type, not handwriting.
  // The same equation as the demo recording on the case study.
  const glyphs = ["x", "²", "+", "5", "x", "+", "6", "=", "0"];
  const bw = 92;
  const bh = 118;
  const gap = 14;
  const x0 = 1880 - glyphs.length * (bw + gap) + gap;
  const y0 = 120;
  const crops = glyphs.map((g, i) => {
    const x = x0 + i * (bw + gap);
    const sup = g === "²";
    return (
      `<g class="a crop" style="--i:${i}"><rect x="${x}" y="${y0}" width="${bw}" height="${bh}" rx="6"/>` +
      `<text x="${x + bw / 2}" y="${y0 + (sup ? 62 : 86)}" text-anchor="middle" class="glyph${sup ? " sup" : ""}">${g}</text></g>`
    );
  });
  const right = x0 + glyphs.length * (bw + gap) - gap;
  const lines = [
    { cls: "parsed", y: y0 + bh + 120, text: "x² + 5x + 6 = 0" },
    { cls: "step", y: y0 + bh + 220, text: "(x + 2)(x + 3) = 0" },
    { cls: "roots", y: y0 + bh + 340, text: "x = −2,  x = −3" },
  ].map(
    (l, i) => `<text class="a line ${l.cls}" style="--i:${glyphs.length + i}" x="${right}" y="${l.y}" text-anchor="end">${l.text}</text>`,
  );
  out("solver.svg", `${svgOpen("A handwritten polynomial, segmented, read and solved")}${crops.join("")}${lines.join("")}</svg>\n`);
  console.log(`solver.svg: ${glyphs.length} crops`);
}

/* --------------------------------------------------------------- handoff */
{
  // The card servicing agent: the card itself, as a line drawing at a real card's proportions
  // (ID-1, 85.60 × 53.98 mm), with the chip's contacts drawn out and every personal detail
  // already redacted, as the agent sees it (the number as dots, the name and expiry as
  // placeholders). Behind it, dashed, the replacement card on its way. Under it, the case study's
  // example: the credit limit, $5,000 filled, and the $10,000 asked for, dotted in yellow to a
  // ring: flagged high risk, it waits for a person's approval (yellow means waiting on a person).
  const CW = 600;
  const CH = f((CW * 53.98) / 85.6);
  const CR = f((CW * 3.18) / 85.6);
  const card = { x: 1040, y: 150 };
  const back = { x: card.x + 64, y: card.y - 52 };
  const rrect = (x, y, w, h, r) =>
    `M${f(x + r)} ${f(y)}H${f(x + w - r)}A${r} ${r} 0 0 1 ${f(x + w)} ${f(y + r)}V${f(y + h - r)}` +
    `A${r} ${r} 0 0 1 ${f(x + w - r)} ${f(y + h)}H${f(x + r)}A${r} ${r} 0 0 1 ${f(x)} ${f(y + h - r)}V${f(y + r)}` +
    `A${r} ${r} 0 0 1 ${f(x + r)} ${f(y)}Z`;

  // The replacement, behind: its outline only, dashed, and its chip.
  const chipAt = (x, y) => {
    const [w, h, r] = [92, 70, 12];
    const [c1, c2] = [x + w / 3, x + (2 * w) / 3];
    return (
      `<path d="${rrect(x, y, w, h, r)}"/>` +
      `<path d="M${f(c1)} ${y}V${f(y + h * 0.26)}M${f(c1)} ${f(y + h * 0.74)}V${y + h}M${f(c2)} ${y}V${f(y + h * 0.26)}M${f(c2)} ${f(y + h * 0.74)}V${y + h}"/>` +
      `<path d="M${x} ${f(y + h / 3)}H${f(c1)}M${x} ${f(y + (2 * h) / 3)}H${f(c1)}M${f(c2)} ${f(y + h / 3)}H${x + w}M${f(c2)} ${f(y + (2 * h) / 3)}H${x + w}"/>` +
      `<path d="${rrect(c1, y + h * 0.26, w / 3, h * 0.48, 6)}"/>`
    );
  };
  const behind =
    `<g class="a spare" style="--i:0"><path class="outline" d="${rrect(back.x, back.y, CW, CH, CR)}"/>` +
    `<g class="chip">${chipAt(back.x + 64, back.y + 118)}</g></g>`;

  // The card: outline, chip, then the redacted details.
  let i = 0;
  const number = [];
  for (let g = 0; g < 4; g++) {
    for (let d = 0; d < 4; d++) {
      const x = card.x + 66 + g * 118 + d * 22;
      number.push(`<circle class="a digit" style="--i:${i++}" cx="${x}" cy="${f(card.y + 250)}" r="6"/>`);
    }
  }
  // The name, two words of dots, and the expiry, "•• / ••", smaller than the number's.
  const small = (x, y) => `<circle class="a digit small" style="--i:${i++}" cx="${f(x)}" cy="${f(y)}" r="4"/>`;
  const lineY = card.y + 316;
  const name = [...Array(6).keys()].map((k) => small(card.x + 66 + k * 15, lineY));
  name.push(...[...Array(8).keys()].map((k) => small(card.x + 66 + 6 * 15 + 18 + k * 15, lineY)));
  const ex = card.x + 418;
  const expiry =
    small(ex, lineY) +
    small(ex + 15, lineY) +
    `<path class="a digit slash" style="--i:${i++}" d="M${ex + 36} ${lineY + 8}L${ex + 46} ${lineY - 8}"/>` +
    small(ex + 67, lineY) +
    small(ex + 82, lineY);
  const front =
    `<g class="a card"><path class="face" d="${rrect(card.x, card.y, CW, CH, CR)}"/>` +
    `<path class="outline" pathLength="1" d="${rrect(card.x, card.y, CW, CH, CR)}"/>` +
    `<g class="chip">${chipAt(card.x + 64, card.y + 118)}</g></g>` +
    number.join("") +
    name.join("") +
    expiry;

  // The credit limit under the card, on a scale of $0–10,000: filled to $5,000, the rest asked for.
  const L = { x0: card.x, x1: card.x + CW, y: card.y + CH + 92 };
  const at = (v) => f(L.x0 + (v / 10000) * (L.x1 - L.x0));
  const ticks = Array.from({ length: 11 }, (_, k) => k * 1000).map(
    (v) => `<path class="a tick${v > 5000 ? " ask" : ""}" style="--i:${v / 1000}" d="M${at(v)} ${L.y + 16}V${L.y + (v % 5000 ? 26 : 34)}"/>`,
  );
  const limit =
    `<path class="track" d="M${L.x0} ${L.y}H${L.x1}"/>` +
    `<path class="a held-limit" pathLength="1" d="M${L.x0} ${L.y}H${at(5000)}"/>` +
    `<circle class="a now" cx="${at(5000)}" cy="${L.y}" r="7"/>` +
    ticks.join("") +
    `<g class="a wait"><path d="M${f(+at(5000) + 18)} ${L.y}H${f(L.x1 - 17)}"/><circle cx="${L.x1}" cy="${L.y}" r="15"/></g>`;

  out(
    "handoff.svg",
    `${svgOpen("A credit card with its details redacted, a replacement behind it, and a credit limit raise waiting for a person's approval")}` +
      `${behind}${front}${limit}</svg>\n`,
  );
  console.log(`handoff.svg: card ${CW}×${CH}, limit bar at y ${L.y}`);
}
