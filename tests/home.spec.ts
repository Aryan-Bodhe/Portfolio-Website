import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const activeSlide = (page: Page) => page.locator("[data-slide].is-active");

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

  test("hero autoplays, and holds while the pointer is over it", async ({ page, isMobile }) => {
    await page.goto("/");
    await page.addStyleTag({ content: ":root{--hero-interval:1200ms}" });
    await expect(activeSlide(page)).toHaveAttribute("aria-label", "2 of 3", { timeout: 6000 });
    test.skip(isMobile, "hover hold is a pointer-device behaviour");
    await page.mouse.move(700, 300);
    await expect(page.locator("[data-hero]")).toHaveClass(/is-held/);
    await page.waitForTimeout(1800);
    await expect(activeSlide(page)).toHaveAttribute("aria-label", "2 of 3");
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
    expect(hrefs).toEqual(["/#experience", "/#projects", "/#about", "/#hire"]);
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

  test("education: leads with the JEE Advanced rank, then the ledger", async ({ page }) => {
    await page.goto("/#education");
    const section = page.locator("#education");
    await expect(section.locator("h2")).toHaveText(/All-\u2060?India rank\s2,415 in JEE\sAdvanced\./);
    await expect(section.locator("dt")).toHaveText(["JEE\u00A0Main", "UGEE", "MHT-\u2060CET", "Innov-\u2060AI-\u2060thon"]);
    // The hero's third slide sends people here.
    await expect(page.locator("a[href='#education']").first()).toBeAttached();
  });

  test("projects: the carousel steps through five case studies", async ({ page }) => {
    await page.goto("/#projects");
    const section = page.locator("#projects");
    const links = await section.locator("[data-slide] a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    expect(links).toEqual(["/work/lucy", "/work/flight-pricing", "/work/novaplay", "/work/equation-solver", "/work/ball-tree"]);
    const count = section.locator("[data-current]");
    await expect(count).toHaveText("1");
    await expect(section.locator("[data-prev]")).toHaveAttribute("aria-disabled", "true");
    await section.locator("[data-next]").click();
    await expect(count).toHaveText("2");
    await section.locator("[data-next]").click();
    await expect(count).toHaveText("3");
    await section.locator("[data-prev]").click();
    await expect(count).toHaveText("2");
  });

  test("about and hire: the dock's sections exist and offer a way to get in touch", async ({ page }) => {
    await page.goto("/");
    for (const id of ["experience", "projects", "about", "hire"]) await expect(page.locator(`#${id}`)).toBeAttached();
    const hire = page.locator("#hire");
    await expect(hire.locator("h3")).toHaveText(["Scope", "Prototype", "Harden", "Hand over"]);
    await expect(hire.getByRole("link", { name: /^(Book a 20-minute call|Email me about a project)$/ })).toHaveAttribute(
      "href",
      /^(mailto:|https:\/\/cal\.com\/)/,
    );
    await expect(hire.getByRole("button", { name: "Copy email" })).toBeVisible();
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
    await page.locator("#trace-console").scrollIntoViewIfNeeded();
    await page.locator("[data-prompt='thinking']").click();
    await expect(page.locator("[data-run='thinking'] .step--answer")).toHaveClass(/is-done/);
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
