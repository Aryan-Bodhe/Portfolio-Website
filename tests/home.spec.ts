import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const activeSlide = (page: Page) => page.locator("[data-slide].is-active");

/** The page's scroll position once it has stopped moving (a glide included). */
async function restingY(page: Page): Promise<number> {
  let last = -1;
  let still = 0;
  for (let i = 0; i < 50 && still < 4; i++) {
    const y = await page.evaluate(() => Math.round(window.scrollY));
    still = y === last ? still + 1 : 0;
    last = y;
    await page.waitForTimeout(100);
  }
  return last;
}
const topOf = (page: Page, selector: string) =>
  page.locator(selector).evaluate((el) => Math.round(el.getBoundingClientRect().top + window.scrollY));

test.describe("home", () => {
  test("renders without console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto("/");
    await expect(page.locator("h1")).toHaveText(/I build AI agents that ask before they.act\./);
    await expect(page).toHaveTitle(/Aryan Bodhe/);
    // Only the chosen question's run is shown.
    await expect(page.locator("[data-run]:visible")).toHaveCount(1);
    expect(errors).toEqual([]);
  });

  test("hero: bars, arrow keys and the pause button", async ({ page }) => {
    await page.goto("/");
    await page.locator("[data-bar]").nth(1).click();
    await expect(activeSlide(page)).toHaveAttribute("aria-label", "2 of 3");
    await expect(page.locator("[data-slide]").first()).toHaveAttribute("aria-hidden", "true");

    await page.locator("[data-bar]").nth(1).focus();
    await page.keyboard.press("ArrowRight");
    await expect(activeSlide(page)).toHaveAttribute("aria-label", "3 of 3");
    await page.keyboard.press("ArrowRight");
    await expect(activeSlide(page)).toHaveAttribute("aria-label", "1 of 3");

    const pause = page.locator("[data-pause]");
    await expect(pause).toHaveAttribute("aria-pressed", "false");
    await pause.click();
    await expect(pause).toHaveAttribute("aria-pressed", "true");
    await expect(pause).toHaveAccessibleName("Play slideshow");
  });

  test("hero autoplays, and keeps going under the pointer and after a click", async ({ page }) => {
    await page.goto("/");
    await page.addStyleTag({ content: ":root{--hero-interval:1200ms}" });
    await expect(activeSlide(page)).toHaveAttribute("aria-label", "2 of 3", { timeout: 6000 });
    // Hover doesn't pause, and neither does the focus a mouse click leaves on a bar.
    await page.mouse.move(700, 300);
    await page.locator("[data-bar]").nth(1).click();
    await expect(page.locator("[data-hero]")).not.toHaveClass(/is-held/);
    await expect(activeSlide(page)).toHaveAttribute("aria-label", "3 of 3", { timeout: 6000 });
  });

  test("hero holds while keyboard focus is inside it", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard focus is a desktop behaviour");
    await page.goto("/");
    await page.locator("[data-bar]").first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("[data-hero]")).toHaveClass(/is-held/);
  });

  test("trace: each question finishes and shows its actions", async ({ page }) => {
    await page.goto("/");
    const console_ = page.locator("#trace-console");
    await console_.scrollIntoViewIfNeeded();

    await page.locator("[data-prompt='hire']").click();
    await expect(page.locator("[data-prompt='hire']")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("[data-count]")).toHaveText("3 tool calls");
    const hire = page.locator("[data-run='hire']");
    await expect(hire.locator(".step--gate")).toHaveClass(/is-done/, { timeout: 8000 });
    await expect(hire.getByText("Waiting for your approval.")).toBeVisible();
    await expect(hire.getByRole("link", { name: /^Approve and (book|email)$/ })).toHaveAttribute(
      "href",
      /^(mailto:|https:\/\/cal\.com\/)/,
    );

    await page.locator("[data-prompt='thinking']").click();
    const thinking = page.locator("[data-run='thinking']");
    await expect(thinking.locator(".step--answer")).toHaveClass(/is-done/, { timeout: 8000 });
    await expect(page.locator("[data-count]")).toHaveText("3 tool calls");
    await expect(thinking.getByText(/JEE Advanced AIR 2415/)).toBeVisible();
    await expect(page.locator("[data-run='hire']")).toBeHidden();
  });

  test("trace: a chosen question is not restarted by the scroll-in autoplay", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.querySelector("#ask")?.scrollIntoView({ block: "start" }));
    // Count how many times the hire run starts (its plan step entering the pending state).
    await page.evaluate(() => {
      const w = window as unknown as { starts: number };
      w.starts = 0;
      const plan = document.querySelector("[data-run='hire'] [data-step]")!;
      let wasPending = false;
      new MutationObserver(() => {
        const pending = plan.classList.contains("is-pending");
        if (pending && !wasPending) w.starts++;
        wasPending = pending;
      }).observe(plan, { attributes: true, attributeFilter: ["class"] });
    });
    await page.locator("[data-prompt='hire']").click();
    const hire = page.locator("[data-run='hire']");
    // Scroll the console fully into view only once the run is under way.
    await expect(hire.locator("[data-step]").first()).toHaveClass(/is-done/);
    await page.evaluate(() => document.querySelector("#trace-console")?.scrollIntoView({ block: "start" }));
    await expect(hire.locator(".step--gate")).toHaveClass(/is-done/, { timeout: 8000 });
    expect(await page.evaluate(() => (window as unknown as { starts: number }).starts)).toBe(1);
  });

  test("footer: availability and the four links", async ({ page }) => {
    await page.goto("/");
    const footer = page.locator("footer");
    await expect(footer.getByText("Open to freelance agent builds.")).toBeVisible();
    await expect(footer.locator(".links a")).toHaveText(["Email", "GitHub", "LinkedIn", "Résumé"]);
  });

  test("dock links point at page sections", async ({ page }) => {
    await page.goto("/");
    const hrefs = await page.locator(".dock a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    expect(hrefs).toEqual(["/#top", "/#experience", "/#projects", "/#education", "/#about", "/#contact"]);
    await expect(page.locator(".dock a.home")).toHaveAccessibleName("Back to the top");
  });

  test("dock: every item fits, down to a 360px phone", async ({ page }) => {
    for (const width of [360, 390, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      const over = await page.locator(".dock ul").evaluate((ul) => ul.scrollWidth - ul.clientWidth);
      expect(over, `dock overflow at ${width}px`).toBe(0);
    }
  });

  test("dock: a link glides to its section and lands on it, and the mark goes back to the top", async ({ page }) => {
    await page.goto("/");
    const dock = page.locator(".dock");
    // On the way to Projects the page passes the trace, which changes height as it starts to play.
    await dock.getByRole("link", { name: "Projects" }).click();
    await expect(page).toHaveURL(/\/#projects$/);
    await restingY(page);
    // Measured on screen, since the trace above may still be growing (the browser keeps what's
    // on screen in place when it does).
    expect(await page.locator("#projects").evaluate((el) => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(1);
    await expect(page.locator("#projects")).toBeFocused();
    await dock.getByRole("link", { name: "Back to the top" }).click();
    expect(await restingY(page)).toBe(0);
    await expect(dock.locator("a.home")).toHaveClass(/is-active/);
  });

  test("dock: at the end of the page the last section stays lit", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await expect(page.locator(".dock a[data-section='contact']")).toHaveClass(/is-active/);
  });

  test("experience: roles newest first, tools linked to their repos", async ({ page }) => {
    await page.goto("/#experience");
    const section = page.locator("#experience");
    await expect(section.locator("h3")).toHaveText(["Expedia Group", "Rainbow Money"]);
    await expect(section.getByText(/^May–\u2060Jul\u00A02026$/)).toBeVisible();
    const repos = await section
      .locator("a[href*='github.com']")
      .evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    expect(repos).toEqual([
      "https://github.com/Aryan-Bodhe/Rainbow-Money-SWPC",
      "https://github.com/Aryan-Bodhe/Rainbow-Money-Goal-Calculator",
      "https://github.com/Aryan-Bodhe/Rainbow-Money-PFHC",
    ]);
  });

  test("education: leads with the degree and the rank that got him in, then the ledger", async ({ page }) => {
    await page.goto("/#education");
    const section = page.locator("#education");
    await expect(section.locator("h2")).toHaveText(/Mathematics &\sComputing at\sIIT\sHyderabad\./);
    await expect(section.locator(".context")).toContainText(/rank\sof\s2,415 in JEE\sAdvanced/);
    // It comes after Projects, as the dock lists it.
    const [projects, education] = await Promise.all(["#projects", "#education"].map((s) => topOf(page, s)));
    expect(education).toBeGreaterThan(projects);
    await expect(section.locator("dt")).toHaveText(["JEE\u00A0Main", "UGEE", "MHT-\u2060CET", "Innov-\u2060AI-\u2060thon"]);
    // The hero's third slide sends people here.
    await expect(page.locator("a[href='#education']").first()).toBeAttached();
  });

  test("projects: a loop that opens on Lucy, with the last project at the left", async ({ page }) => {
    await page.goto("/#projects");
    await restingY(page); // the jump to #projects glides
    const section = page.locator("#projects");
    // The trace above it changes height as it plays, which can move the section after the jump.
    await section.evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
    await section.locator("[data-play]").click(); // no move on its own mid-test
    const links = await section.locator("[data-slide] a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    expect(links).toEqual(["/work/lucy", "/work/flight-pricing", "/work/novaplay", "/work/equation-solver", "/work/ball-tree"]);
    const count = section.locator("[data-current]");
    const centre = section.locator("[data-slide].is-current h3");
    const slide = (title: string) => section.locator("[data-slide]").filter({ has: page.locator("h3", { hasText: title }) });
    await expect(count).toHaveText("1");
    await expect(centre).toHaveText("Lucy");
    // Only the centre slide can be used.
    await expect(section.locator("[data-slide]:not([inert])")).toHaveCount(1);
    // The last project shows at the left of the opener, the next at its right.
    const [left, middle, right] = await Promise.all(
      ["Ball tree k-NN", "Lucy", "Flight pricing model"].map((t) => slide(t).evaluate((el) => el.getBoundingClientRect().toJSON())),
    );
    expect(left.right).toBeLessThan(middle.left);
    expect(right.left).toBeGreaterThan(middle.right);
    expect(right.left).toBeLessThan(page.viewportSize()!.width);
    // Going back from the first comes round to the last, and forward again.
    await section.locator("[data-prev]").click();
    await expect(count).toHaveText("5");
    await expect(centre).toHaveText("Ball tree k-NN");
    await section.locator("[data-next]").click();
    await expect(count).toHaveText("1");
    // A click on the slide at the right brings it to the centre (once the row has settled).
    await page.waitForFunction(() => [...document.querySelectorAll("#projects [data-slide]")].every((el) => !el.getAnimations().length));
    // (It is inert, so the click lands on the track; force skips Playwright's check for that.)
    await slide("Flight pricing model").click({ position: { x: 12, y: 40 }, force: true });
    await expect(count).toHaveText("2");
    // Arrow keys on the focused carousel.
    await section.locator("[data-track]").focus();
    await page.keyboard.press("ArrowRight");
    await expect(count).toHaveText("3");
    await page.keyboard.press("ArrowLeft");
    await expect(count).toHaveText("2");
  });

  test("projects: a drag or a sideways swipe moves one slide, a short drag settles back", async ({ page, isMobile }) => {
    test.skip(isMobile, "mouse drag; touch swipes use the same pointer events");
    await page.goto("/#projects");
    await restingY(page);
    const section = page.locator("#projects");
    await section.locator("[data-play]").click(); // no move on its own mid-test
    const count = section.locator("[data-current]");
    const box = (await section.locator("[data-slide].is-current").boundingBox())!;
    const y = box.y + box.height / 3;
    const x = box.x + box.width / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 20, y, { steps: 4 });
    await page.mouse.up();
    await expect(count).toHaveText("1");
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 300, y, { steps: 12 });
    await page.mouse.up();
    await expect(count).toHaveText("2");
    // The drag didn't open the case study under the pointer.
    await expect(page).toHaveURL(/\/#projects$/);
    // A sideways trackpad swipe moves one slide, and leaves the page where it was.
    const y0 = await restingY(page);
    await page.mouse.move(x, y);
    await page.mouse.wheel(120, 0);
    await expect(count).toHaveText("3");
    expect(await restingY(page)).toBe(y0);
  });

  test("projects: moves on by itself, and the pause button stops it", async ({ page }) => {
    await page.goto("/#projects");
    await restingY(page);
    await page.addStyleTag({ content: ":root{--project-interval:900ms}" });
    const section = page.locator("#projects");
    const count = section.locator("[data-current]");
    const play = section.locator("[data-play]");
    await section.locator("[data-next]").click(); // starts the ring again at the short interval
    await expect(count).toHaveText("2");
    await expect(count).toHaveText("3", { timeout: 5000 });
    // While it moves on by itself, the count isn't announced.
    await expect(section.locator("[data-slide-count]")).toHaveAttribute("aria-live", "off");
    await play.click();
    await expect(play).toHaveAttribute("aria-pressed", "true");
    await expect(play).toHaveAccessibleName("Play the projects slideshow");
    await expect(section.locator("[data-slide-count]")).toHaveAttribute("aria-live", "polite");
    const stopped = await count.textContent();
    await page.waitForTimeout(1500);
    await expect(count).toHaveText(stopped!);
  });

  test("projects: holds while keyboard focus is inside it", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard focus is a desktop behaviour");
    await page.goto("/#projects");
    await restingY(page);
    await page.locator("#projects [data-track]").focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#projects")).toHaveClass(/is-held/);
  });

  test("about and contact: the dock's sections exist and offer a way to get in touch", async ({ page }) => {
    await page.goto("/");
    for (const id of ["experience", "projects", "about", "contact"]) await expect(page.locator(`#${id}`)).toBeAttached();
    const contact = page.locator("#contact");
    await expect(contact.locator("h3")).toHaveText(["Scope", "Prototype", "Harden", "Hand over"]);
    await expect(contact.getByRole("link", { name: /^(Book a 20-minute call|Email me about a project)$/ })).toHaveAttribute(
      "href",
      /^(mailto:|https:\/\/cal\.com\/)/,
    );
    await expect(contact.getByRole("button", { name: "Copy email" })).toBeVisible();
  });

  test("desktop: a wheel step that stops between sections glides on to the next, and back", async ({ page, isMobile }) => {
    test.skip(isMobile, "phones keep plain momentum scrolling");
    await page.goto("/");
    await page.mouse.move(720, 450);
    await page.mouse.wheel(0, 100);
    expect(await restingY(page)).toBe(await topOf(page, "#ask"));
    await page.mouse.wheel(0, -100);
    expect(await restingY(page)).toBe(0);
    // Keys count too.
    await page.keyboard.press("PageDown");
    expect(await restingY(page)).toBe(await topOf(page, "#ask"));
  });

  test("desktop: a gentle swipe still moves one section", async ({ page, isMobile }) => {
    test.skip(isMobile, "phones keep plain momentum scrolling");
    await page.goto("/");
    await page.mouse.move(720, 450);
    // One trackpad swipe: it picks up speed, then fades. Its tail mustn't carry on to the next.
    for (const dy of [30, 60, 90, 80, 60, 40, 30, 20, 10]) {
      await page.mouse.wheel(0, dy);
      await page.waitForTimeout(16);
    }
    expect(await restingY(page)).toBe(await topOf(page, "#ask"));
  });

  test("desktop: scrolling on while it glides carries on past several sections, then lands on one", async ({ page, isMobile }) => {
    test.skip(isMobile, "phones keep plain momentum scrolling");
    await page.goto("/");
    // Every resting place: each section's top, and a tall one's end.
    const stops = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("main > section, main > footer")]
        .flatMap((el) => {
          const top = el.getBoundingClientRect().top + window.scrollY;
          return [top, top + el.offsetHeight - window.innerHeight];
        })
        .map((y) => Math.round(Math.min(Math.max(0, y), document.documentElement.scrollHeight - window.innerHeight))),
    );
    const bottom = Math.max(...stops);
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), bottom);
    await page.mouse.move(720, 450);
    // A wheel spun up for a second, without a pause.
    const began = Date.now();
    for (let i = 0; i < 24; i++) {
      await page.mouse.wheel(0, -100);
      await page.waitForTimeout(40);
    }
    const rest = await restingY(page);
    const passed = [...new Set(stops)].filter((y) => y > rest + 1 && y < bottom - 1).length;
    expect(stops.some((y) => Math.abs(y - rest) <= 1)).toBe(true); // lands on a resting place
    expect(passed).toBeGreaterThanOrEqual(3);
    expect(Date.now() - began).toBeLessThan(5000);
  });

  test("desktop: the proofs scene pins and scrolls freely, then releases into Experience", async ({ page, isMobile }) => {
    test.skip(isMobile, "phones keep plain momentum scrolling");
    await page.goto("/");
    const start = await topOf(page, ".proofs");
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), start);
    await page.mouse.move(720, 450);
    const line = page.locator("#proofs-title");
    const before = await line.evaluate((el) => el.getBoundingClientRect().left);
    await page.mouse.wheel(0, 300);
    expect(await restingY(page)).toBe(start + 300);
    expect(await page.locator(".proofs .stage").evaluate((el) => el.getBoundingClientRect().top)).toBe(0); // pinned
    expect(await line.evaluate((el) => el.getBoundingClientRect().left)).toBeLessThan(before);
    // From the end of the scene, a step down glides to Experience, and a step up glides back.
    const end = await page
      .locator(".proofs")
      .evaluate((el) => Math.round(el.getBoundingClientRect().bottom + window.scrollY - window.innerHeight));
    // A flick that runs into the end stops there: the rest of its momentum doesn't carry on.
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), end - 150);
    for (const dy of [90, 80, 70, 60, 50, 40]) await page.mouse.wheel(0, dy);
    expect(await restingY(page)).toBe(end);
    await page.mouse.wheel(0, 100);
    expect(await restingY(page)).toBe(await topOf(page, "#experience"));
    await page.mouse.wheel(0, -100);
    expect(await restingY(page)).toBe(end);
  });

  test("the proofs line starts and ends on a word boundary", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const [start, end] = await page
      .locator(".proofs")
      .evaluate((el) => {
        const r = el.getBoundingClientRect();
        return [r.top + window.scrollY, r.bottom + window.scrollY - window.innerHeight].map(Math.round);
      });
    for (const top of [start, end]) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top);
      await page.waitForTimeout(200);
      const cut = await page.locator("#proofs-title span").evaluateAll((spans) =>
        spans
          .map((s) => ({ word: s.textContent, r: s.getBoundingClientRect() }))
          .filter(({ r }) => r.left < window.innerWidth && r.right > 0 && (r.left < 0 || r.right > window.innerWidth))
          .map(({ word }) => word),
      );
      expect(cut).toEqual([]);
    }
  });

  test("has no serious accessibility violations", async ({ page }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
});

test.describe("case studies", () => {
  const slugs = ["lucy", "flight-pricing", "novaplay", "equation-solver", "ball-tree"];
  for (const slug of slugs) {
    test(`/work/${slug} renders with its repo link and the next project`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const res = await page.goto(`/work/${slug}`);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toBeVisible();
      await expect(page.getByRole("link", { name: "View it on GitHub" })).toHaveAttribute("href", /^https:\/\/github\.com\/Aryan-Bodhe\//);
      const next = slugs[(slugs.indexOf(slug) + 1) % slugs.length];
      await expect(page.getByRole("navigation", { name: "Next project" }).locator("a")).toHaveAttribute("href", `/work/${next}`);
      expect(errors).toEqual([]);
    });
  }

  test("a case study has no serious accessibility violations", async ({ page }) => {
    await page.goto("/work/flight-pricing");
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("no autoplay; trace shows its finished state at once", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-hero]")).not.toHaveClass(/is-autoplay/);
    await expect(page.locator("[data-pause]")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#projects [data-play]")).toHaveAttribute("aria-pressed", "true");
    await page.locator("#trace-console").scrollIntoViewIfNeeded();
    await page.locator("[data-prompt='thinking']").click();
    await expect(page.locator("[data-run='thinking'] .step--answer")).toHaveClass(/is-done/);
  });

  test("desktop: a wheel step stays where it stops", async ({ page, isMobile }) => {
    test.skip(isMobile, "phones never glide");
    await page.goto("/");
    await page.mouse.move(720, 450);
    await page.mouse.wheel(0, 100);
    expect(await restingY(page)).toBe(100);
  });

  test("the sliding line stands still and wraps", async ({ page }) => {
    await page.goto("/");
    const line = page.locator("#proofs-title");
    await expect(line).toHaveText("From proofs to production");
    expect(await line.evaluate((el) => getComputedStyle(el).whiteSpace)).not.toBe("nowrap");
    expect(await line.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("content is readable", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("[data-run='shipped']")).toBeVisible();
    await expect(page.getByText(/COMET at Expedia, May–\u2060?Jul\s2026/)).toBeVisible();
    await expect(page.locator("#experience h3").first()).toHaveText("Expedia Group");
  });
});
