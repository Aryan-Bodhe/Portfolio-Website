import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/** The site's pages: in the header's bar, or under 700px in the sheet its Menu button opens. */
async function pagesNav(page: Page) {
  if ((page.viewportSize()?.width ?? 1440) < 700) await page.getByRole("button", { name: "Menu" }).click();
  return page.getByRole("navigation", { name: "Pages" });
}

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
    // The page's one h1 is who and what he is; the slides' headlines rotate, so they're h2s.
    await expect(page.locator("h1")).toHaveText("Aryan Bodhe, AI engineer");
    await expect(page.locator("[data-slide].is-active h2")).toHaveText(/I build AI agents that ask before they.act\./);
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
    // The controls sit beside the dock; focusing them must not scroll the hero away.
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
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

  test("hero: with a mouse, its two sides go back and on", async ({ page, isMobile }) => {
    test.skip(isMobile, "the click zones are for a mouse; touch taps and swipes");
    await page.goto("/");
    const hero = page.locator("[data-hero]");
    const cursor = () => page.locator("[data-slides]").evaluate((el) => getComputedStyle(el).cursor);
    await page.mouse.move(100, 300);
    await expect(hero).toHaveAttribute("data-edge", "prev");
    expect(await cursor()).toContain("/cursors/prev.svg");
    await page.mouse.click(100, 300);
    await expect(activeSlide(page)).toHaveAttribute("aria-label", "3 of 3");
    await page.mouse.move(1340, 300);
    await expect(hero).toHaveAttribute("data-edge", "next");
    expect(await cursor()).toContain("/cursors/next.svg");
    await page.mouse.click(1340, 300);
    await expect(activeSlide(page)).toHaveAttribute("aria-label", "1 of 3");
    // The middle is not a zone.
    await page.mouse.move(720, 300);
    await expect(hero).toHaveAttribute("data-edge", "");
    await page.mouse.click(720, 300);
    await expect(activeSlide(page)).toHaveAttribute("aria-label", "1 of 3");
  });

  test("hero: on a touch screen, a tap anywhere moves on, and quick taps each count", async ({ page, isMobile }) => {
    test.skip(!isMobile, "taps are for touch; a mouse has the side zones");
    await page.goto("/");
    const at = async (selector: string) => {
      const box = (await page.locator(`[data-slide].is-active ${selector}`).boundingBox())!;
      return [box.x + box.width / 2, box.y + box.height / 2] as const;
    };
    // The headline: words, not a link.
    const [x, y] = await at(".headline");
    await page.touchscreen.tap(x, y);
    await expect(activeSlide(page)).toHaveAttribute("aria-label", "2 of 3");
    // Two taps in quick succession: each moves on, and the last wraps round to the first.
    await page.touchscreen.tap(x, y);
    await page.touchscreen.tap(x, y);
    await expect(activeSlide(page)).toHaveAttribute("aria-label", "1 of 3");
    // The art above the words moves on too.
    const hero = (await page.locator("[data-hero]").boundingBox())!;
    await page.touchscreen.tap(hero.x + hero.width / 2, hero.y + hero.height * 0.4);
    await expect(activeSlide(page)).toHaveAttribute("aria-label", "2 of 3");
    // The slide's button keeps its own tap: the page goes where it says, the slide stays.
    await page.touchscreen.tap(...(await at(".cta")));
    expect(await restingY(page)).toBeGreaterThan(0);
    await expect(activeSlide(page)).toHaveAttribute("aria-label", "2 of 3");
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
    await expect(page.locator("[data-count]")).toHaveText("3 scripted tool calls");
    const hire = page.locator("[data-run='hire']");
    await expect(hire.locator(".step--gate")).toHaveClass(/is-done/, { timeout: 8000 });
    await expect(hire.getByText("Waiting for your approval.")).toBeVisible();
    await expect(hire.getByRole("link", { name: /^Approve and (book|email)( \(opens in a new tab\))?$/ })).toHaveAttribute(
      "href",
      /^(mailto:|https:\/\/cal\.com\/)/,
    );

    await page.locator("[data-prompt='approach']").click();
    const approach = page.locator("[data-run='approach']");
    await expect(approach.locator(".step--answer")).toHaveClass(/is-done/, { timeout: 8000 });
    await expect(page.locator("[data-count]")).toHaveText("3 scripted tool calls");
    await expect(approach.getByText(/JEE\sAdvanced All-\u2060?India rank\s2,415/)).toBeVisible();
    await expect(page.locator("[data-run='hire']")).toBeHidden();
    // Its "See education" goes down the page to the ledger in About (once a separate page).
    await approach.getByRole("link", { name: "See education" }).click();
    await expect(page).toHaveURL(/#education$/);
    await expect(page.locator("#education")).toBeInViewport();
  });

  test("trace: the questions play by themselves in order, ending on the booking run", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-prompt]")).toHaveText([/shipped/, /approach a\sproblem/, /agent for my\steam/]);
    // Record each run as it starts, then bring the console into view.
    await page.evaluate(() => {
      const w = window as unknown as { order: string[] };
      w.order = [];
      for (const list of document.querySelectorAll<HTMLElement>("[data-run]")) {
        const plan = list.querySelector("[data-step]")!;
        new MutationObserver(() => {
          if (plan.classList.contains("is-pending")) w.order.push(list.dataset.run!);
        }).observe(plan, { attributes: true, attributeFilter: ["class"] });
      }
    });
    await page.evaluate(() => document.querySelector("#trace-console")?.scrollIntoView({ block: "center" }));
    const order = () => page.evaluate(() => (window as unknown as { order: string[] }).order);
    await expect.poll(order, { timeout: 30000 }).toEqual(["shipped", "approach", "hire"]);
    const hire = page.locator("[data-run='hire']");
    await expect(hire.locator(".step--gate")).toHaveClass(/is-done/, { timeout: 8000 });
    await expect(page.locator("[data-prompt='hire']")).toHaveAttribute("aria-pressed", "true");
    // The last one stays.
    await page.waitForTimeout(3000);
    await expect(hire).toBeVisible();
    await expect(hire.locator(".step--gate")).toHaveClass(/is-done/);
  });

  test("trace: picking a question ends the sequence there", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.querySelector("#trace-console")?.scrollIntoView({ block: "center" }));
    await expect(page.locator("[data-prompt='shipped'] [data-run-label]")).toHaveText("Answering");
    // The others offer themselves as questions to ask, and the log opens with the one it answers.
    await expect(page.locator("[data-prompt='approach'] [data-run-label]")).toHaveText("Ask");
    await expect(page.locator("#trace-console [data-question]")).toHaveText("What has Aryan shipped?");
    await page.locator("[data-prompt='approach']").click();
    await expect(page.locator("#trace-console [data-question]")).toHaveText("How does he approach a\u00A0problem?");
    await expect(page.locator("[data-run='approach'] .step--answer")).toHaveClass(/is-done/, { timeout: 8000 });
    await expect(page.locator("[data-prompt='approach'] [data-run-label]")).toHaveText("Answered");
    await page.waitForTimeout(5000);
    await expect(page.locator("[data-run='approach']")).toBeVisible();
    await expect(page.locator("[data-prompt='approach']")).toHaveAttribute("aria-pressed", "true");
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
    // The links that leave the site say so to a screen reader, and open in a new tab.
    await expect(footer.locator(".links a")).toHaveText(["Email", "GitHub (opens in a new tab)", "LinkedIn (opens in a new tab)", "Résumé (opens in a new tab)"]);
    for (const a of await footer.locator(".links a[href^='http'], .links a[href$='.pdf']").all()) {
      await expect(a).toHaveAttribute("target", "_blank");
      await expect(a).toHaveAttribute("rel", "noopener");
    }
  });

  test("footer: Email copies the address instead of opening a mail app, and says so", async ({ page, context, isMobile }) => {
    test.skip(isMobile, "the clipboard needs a desktop browser's permissions here");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");
    const email = page.locator("footer .links a[data-copy-email]");
    await expect(email).toHaveAttribute("href", /^mailto:/); // still a mail link without JavaScript
    await email.evaluate((a) => (a as HTMLElement).click());
    await expect(email).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/@/);
    expect(page.url()).not.toContain("mailto:");
  });

  test("dock links point at page sections", async ({ page }) => {
    await page.goto("/");
    const hrefs = await page.locator(".dock a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    expect(hrefs).toEqual(["/#top", "/#experience", "/#projects", "/#about", "/#contact"]);
    await expect(page.locator(".dock a.home")).toHaveAccessibleName("Back to the top");
  });

  test("dock and page: everything fits, down to a 320px phone", async ({ page }) => {
    for (const width of [320, 360, 390, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      const over = await page.locator(".dock ul").evaluate((ul) => ul.scrollWidth - ul.clientWidth);
      expect(over, `dock overflow at ${width}px`).toBe(0);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(wide, `page scrolls sideways at ${width}px`).toBe(0);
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

  test("dock: a phone's toolbar settling mid-glide doesn't stop it short of the section", async ({ page }) => {
    await page.goto("/");
    await page.locator(".dock").getByRole("link", { name: "Projects" }).click();
    // Scrolling up to bring the dock back brings a phone's toolbar back too, and the window's
    // height changes as it settles: a glide used to stop there, a few frames in.
    await page.waitForTimeout(150);
    await page.evaluate(() => window.dispatchEvent(new Event("resize")));
    await restingY(page);
    expect(await page.locator("#projects").evaluate((el) => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(1);
  });

  test("dock: on a phone, the browser shifting the page mid-glide doesn't stop it, and the dock stays", async ({ page, isMobile }) => {
    test.skip(!isMobile, "on a desktop, someone else's scroll (the scrollbar, find in page) takes over");
    await page.goto("/");
    await page.locator(".dock").getByRole("link", { name: "Experience" }).tap();
    // An iPhone's toolbar shrinking as the page goes down moves it a little, by itself: a glide
    // used to take that for someone else's scroll and stop, near the top, with the dock hidden.
    await page.waitForTimeout(200);
    await page.evaluate(() => window.scrollBy({ top: 40, behavior: "instant" }));
    await restingY(page);
    expect(await page.locator("#experience").evaluate((el) => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(1);
    await expect(page.locator(".dock")).not.toHaveClass(/is-hidden/);
    // A touch still takes over: the page stays where it was caught, short of the section.
    await page.locator(".dock").getByRole("link", { name: "About" }).tap();
    await page.waitForTimeout(200);
    await page.evaluate(() => {
      const t = new Touch({ identifier: 3, target: document.body, clientX: 200, clientY: 400 });
      document.body.dispatchEvent(new TouchEvent("touchstart", { bubbles: true, touches: [t], changedTouches: [t] }));
    });
    const caught = await restingY(page);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => Math.round(window.scrollY))).toBe(caught);
    expect(await page.locator("#about").evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThan(100);
  });

  test("dock: a tap that the browser doesn't turn into a click (the page still coasting) still works, and only once", async ({ page, isMobile }) => {
    test.skip(!isMobile, "touch");
    await page.goto("/");
    const link = page.locator(".dock").getByRole("link", { name: "Projects" });
    // A tap while the page coasts from a flick: the touch arrives, the browser's click doesn't.
    await link.evaluate((a) => {
      const box = a.getBoundingClientRect();
      const at = (type: string) => {
        const t = new Touch({ identifier: 1, target: a, clientX: box.x + 10, clientY: box.y + 10 });
        a.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === "touchend" ? [] : [t], changedTouches: [t] }));
      };
      at("touchstart");
      at("touchend");
    });
    await restingY(page);
    expect(await page.locator("#projects").evaluate((el) => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(1);
    // An ordinary tap goes once, one step in the history, and by the browser's own click: a glide
    // started any earlier, while the touch was still ending, was stopped a frame in on an iPhone.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    const before = await page.evaluate(() => {
      (window as unknown as { clicks: boolean[] }).clicks = [];
      document.addEventListener("click", (e) => (window as unknown as { clicks: boolean[] }).clicks.push(e.isTrusted));
      return history.length;
    });
    await page.locator(".dock").getByRole("link", { name: "About" }).tap();
    await restingY(page);
    expect(await page.locator("#about").evaluate((el) => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(1);
    expect(await page.evaluate(() => history.length)).toBe(before + 1);
    expect(await page.evaluate(() => (window as unknown as { clicks: boolean[] }).clicks)).toEqual([true]);
    // A touch that moves is a scroll, not a tap.
    const y = await page.evaluate(() => window.scrollY);
    await link.evaluate((a) => {
      const box = a.getBoundingClientRect();
      const at = (type: string, dy: number) => {
        const t = new Touch({ identifier: 2, target: a, clientX: box.x + 10, clientY: box.y + 10 + dy });
        a.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === "touchend" ? [] : [t], changedTouches: [t] }));
      };
      at("touchstart", 0);
      at("touchmove", -40);
      at("touchend", -40);
    });
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => window.scrollY)).toBe(y);
  });

  test("Home is in the phone menu too, and on the home page it shuts the sheet and goes back to the top", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto("/");
    await page.evaluate(() => window.scrollTo({ top: 2000, behavior: "instant" }));
    await page.waitForTimeout(200);
    await page.evaluate(() => window.scrollBy({ top: -300, behavior: "instant" }));
    await expect(page.locator("header[data-header]")).toHaveAttribute("data-state", "shown");
    await page.getByRole("button", { name: "Menu" }).click();
    const sheet = page.getByRole("dialog", { name: "Menu" });
    await expect(sheet.getByRole("link")).toHaveText(["Home", "All projects", "Journal", "Résumé (opens in a new tab)", "Email", "GitHub (opens in a new tab)", "LinkedIn (opens in a new tab)"]);
    await sheet.getByRole("link", { name: "Home" }).click();
    await expect(sheet).toBeHidden();
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBeLessThan(2);
    // From another page, it goes home.
    await page.goto("/projects/lucy");
    await page.getByRole("button", { name: "Menu" }).click();
    await sheet.getByRole("link", { name: "Home" }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("on the home page, the name takes you back to the top, even from the foot of the page", async ({ page }) => {
    await page.goto("/");
    const header = page.locator("header[data-header]");
    // Still the page's one h1, read as before.
    await expect(page.locator("h1")).toHaveText("Aryan Bodhe, AI engineer");
    // To the foot (twice: art drawn on the way can make the page longer), then a little way back up.
    const foot = () => page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await foot();
    await page.waitForTimeout(500);
    await foot();
    await page.waitForTimeout(200);
    await page.evaluate(() => window.scrollBy({ top: -300, behavior: "instant" }));
    await expect(header).toHaveAttribute("data-state", "shown");
    await header.locator("h1 a").click();
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBeLessThan(2);
    await expect(header).toHaveAttribute("data-state", "top");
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

  test("about: the only About, in his words, then his education and every rank", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    const about = page.locator("#about");
    await expect(about.locator(".words p").first()).toContainText("I’m Aryan,");
    // Experience, just above, tells COMET's story: About tells one of his own from there, without
    // naming it again (Aryan, 20 Dec: COMET was told too often).
    await expect(about.locator(".words")).not.toContainText("COMET");
    // it ends by pointing to the journal, where the rest of the personal side goes
    await expect(about.locator(".words p").last().getByRole("link", { name: "journal" })).toHaveAttribute("href", "/journal/");
    // One photo, the one of him standing on the mountain ledge.
    await expect(about.locator("img")).toHaveCount(1);
    await expect(about.locator("img.photo")).toHaveAttribute("alt", /mountain ledge/);
    const section = about.locator("#education");
    await expect(section.getByRole("heading", { level: 3 })).toHaveText("Education");
    await expect(section.locator(".degree")).toHaveText(/B\.Tech in Mathematics and\sComputing/);
    await expect(section.locator("dt")).toHaveText(["JEE\u00A0Advanced", "JEE\u00A0Main", "UGEE", "MHT-\u2060CET"]);
    // The hackathon prize is the equation solver's, told on its case study, not here.
    await expect(section).not.toContainText("Innov");
    expect(errors).toEqual([]);
  });

  test("about: the title and the photo stay in view while the words go by, then let go", async ({ page, isMobile }) => {
    test.skip(isMobile, "phones run About as one column");
    await page.goto("/");
    const about = page.locator("#about");
    const side = about.locator(".side");
    const top = () => side.evaluate((el) => Math.round(el.getBoundingClientRect().top));
    const to = (y: number) => about.evaluate((el, y) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + y, behavior: "instant" }), y);
    await to(0);
    const start = await top();
    // Halfway through the words, the column is still where it was pinned, its photo whole on screen.
    await to(400);
    await expect.poll(top).toBeLessThanOrEqual(start);
    expect(await top()).toBeGreaterThanOrEqual(0);
    await expect(about.locator("img.photo")).toBeInViewport({ ratio: 1 });
    // Past the ledger's end it goes with the section.
    const main = await about.locator(".main").evaluate((el) => el.getBoundingClientRect().height);
    await to(main + 200);
    expect(await top()).toBeLessThan(0);
  });

  test("/about, the page About used to be, lands on the home page's About", async ({ page }) => {
    await page.goto("/about/");
    await expect(page).toHaveURL(/\/#about$/);
    await expect(page.locator("#about")).toBeInViewport();
  });

  test("projects: a loop that opens on Lucy, with the last project at the left", async ({ page }) => {
    await page.goto("/#projects");
    await restingY(page); // the jump to #projects glides
    const section = page.locator("#projects");
    // The trace above it changes height as it plays, which can move the section after the jump.
    await section.evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
    await section.locator("[data-play]").click(); // no move on its own mid-test
    // The four newest, marked for it; the older two are on All projects only.
    const links = await section.locator("[data-slide] a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    expect(links).toEqual([
      "/projects/lucy/",
      "/projects/card-servicing-agent/",
      "/projects/flight-pricing/",
      "/projects/novaplay/",
    ]);
    const count = section.locator("[data-current]");
    const centre = section.locator("[data-slide].is-current h3");
    const slide = (title: string) => section.locator("[data-slide]").filter({ has: page.locator("h3", { hasText: title }) });
    await expect(count).toHaveText("1");
    await expect(centre).toHaveText("Lucy");
    // Only the centre slide can be used.
    await expect(section.locator("[data-slide]:not([inert])")).toHaveCount(1);
    // The last project shows at the left of the opener, the next at its right.
    const [left, middle, right] = await Promise.all(
      ["NovaPlay", "Lucy", "Card servicing agent"].map((t) => slide(t).evaluate((el) => el.getBoundingClientRect().toJSON())),
    );
    expect(left.right).toBeLessThan(middle.left);
    expect(right.left).toBeGreaterThan(middle.right);
    expect(right.left).toBeLessThan(page.viewportSize()!.width);
    // Going back from the first comes round to the last, and forward again.
    await section.locator("[data-prev]").click();
    await expect(count).toHaveText("4");
    await expect(centre).toHaveText("NovaPlay");
    await section.locator("[data-next]").click();
    await expect(count).toHaveText("1");
    // A click on the slide at the right brings it to the centre (once the row has settled).
    await page.waitForFunction(() => [...document.querySelectorAll("#projects [data-slide]")].every((el) => !el.getAnimations().length));
    // (It is inert, so the click lands on the track; force skips Playwright's check for that.)
    await slide("Card servicing agent").click({ position: { x: 12, y: 40 }, force: true });
    await expect(count).toHaveText("2");
    // Arrow keys on the focused carousel.
    await section.locator("[data-track]").focus();
    await page.keyboard.press("ArrowRight");
    await expect(count).toHaveText("3");
    await page.keyboard.press("ArrowLeft");
    await expect(count).toHaveText("2");
    // And without focusing it first, while it is the carousel on screen: one move a press.
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.press("ArrowRight");
    await expect(count).toHaveText("3");
    await page.keyboard.press("ArrowLeft");
    await expect(count).toHaveText("2");
  });

  test("the arrow keys move the hero while it is on screen, and leave it once it has gone", async ({ page, isMobile }) => {
    test.skip(isMobile, "a keyboard is a desktop thing");
    await page.goto("/");
    await page.locator("[data-pause]").click(); // hold it still
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    const now = () => activeSlide(page).getAttribute("aria-label");
    const before = await now();
    await page.keyboard.press("ArrowRight");
    await expect.poll(now).not.toBe(before);
    const moved = await now();
    // Scrolled away to the Ask scene, the hero takes no keys.
    await page.evaluate(() => document.querySelector("#ask")?.scrollIntoView({ block: "start", behavior: "instant" }));
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(300);
    expect(await now()).toBe(moved);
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
    // Short and slow (0.125 px/ms): a drag as short but quicker than FLICK in carousel.ts is a
    // flick and moves on, so the pace is set here rather than left to how fast the page runs.
    for (let i = 1; i <= 4; i++) {
      await page.mouse.move(x - 5 * i, y);
      await page.waitForTimeout(40);
    }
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
    await expect(contact.locator("h3")).toHaveText(["Scope", "Design", "Prototype", "Harden", "Hand over"]);
    await expect(contact.getByRole("link", { name: /^(Book a 30-minute call|Email me about a project)( \(opens in a new tab\))?$/ })).toHaveAttribute(
      "href",
      /^(mailto:|https:\/\/cal\.com\/)/,
    );
    await expect(contact.getByRole("button", { name: "Copy email" })).toBeVisible();
  });

  test("contact: the steps wait dimmed, then light one after another, on every visit", async ({ page }) => {
    await page.goto("/");
    await page.addStyleTag({ content: ":root{--step-interval:600ms}" });
    const steps = page.locator("[data-steps]");
    const lit = () => page.locator("#contact .step").evaluateAll((ls) => ls.map((li) => "lit" in (li as HTMLElement).dataset));
    const colours = () => page.locator("#contact h3").evaluateAll((hs) => hs.map((h) => getComputedStyle(h).color));
    const fills = () =>
      page.locator("#contact .step").evaluateAll((ls) => ls.map((li) => getComputedStyle(li, "::before").transform !== "matrix(0, 0, 0, 1, 0, 0)"));
    await expect(steps).toHaveAttribute("data-state", "waiting");
    expect(new Set(await colours())).toEqual(new Set(["rgb(133, 133, 133)"]));
    // The last step in view: every step above it counts as seen, and they light in order.
    await page.locator("#contact .step").last().evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(lit).toEqual([true, false, false, false, false]);
    await expect.poll(lit).toEqual([true, true, true, true, true]);
    await expect.poll(colours).toEqual(Array(5).fill("rgb(255, 255, 255)"));
    await expect.poll(fills).toEqual([true, true, true, true, true]);
    // Away and back: it dims while away, and plays again on the next visit.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect.poll(lit).toEqual([false, false, false, false, false]);
    await page.locator("#contact .step").last().evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(lit).toEqual([true, false, false, false, false]);
    await expect.poll(lit).toEqual([true, true, true, true, true]);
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

  test("desktop: a trackpad scrolls natively, and a mouse wheel still glides after it", async ({ page, isMobile }) => {
    test.skip(isMobile, "phones keep plain momentum scrolling");
    await page.goto("/");
    await page.mouse.move(720, 450);
    // One trackpad swipe, in fine steps: the page follows it and stays where it is put.
    const swipe = [3, 6, 10, 14, 12, 9, 6, 4, 2];
    for (const dy of swipe) {
      await page.mouse.wheel(0, dy);
      await page.waitForTimeout(12);
    }
    const sum = swipe.reduce((a, b) => a + b, 0);
    expect(Math.abs((await restingY(page)) - sum)).toBeLessThanOrEqual(2);
    // A swipe that starts with a whole notch but turns out to be a trackpad is handed back.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(300);
    await page.mouse.wheel(0, 3);
    await page.mouse.wheel(0, 120);
    await page.mouse.wheel(0, 8);
    expect(await restingY(page)).toBeLessThan(await topOf(page, "#ask"));
    // After a pause, a mouse wheel's notch glides again.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(300);
    await page.mouse.wheel(0, 100);
    expect(await restingY(page)).toBe(await topOf(page, "#ask"));
  });

  test("desktop: slow wheel notches move the proofs line without stalling between them", async ({ page, isMobile }) => {
    test.skip(isMobile, "the wheel is a desktop behaviour");
    await page.goto("/");
    await page.evaluate(() => {
      const s = document.querySelector<HTMLElement>(".proofs")!;
      window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
    });
    await page.waitForTimeout(300);
    await page.mouse.move(720, 450);
    // Record the line's place on every frame while a notch arrives every 200ms.
    await page.evaluate(() => {
      const line = document.querySelector<HTMLElement>(".proofs .sweep")!;
      const rec: [number, number][] = [];
      (window as unknown as { rec: typeof rec }).rec = rec;
      const frame = (t: number) => {
        rec.push([t, new DOMMatrix(getComputedStyle(line).transform).e]);
        if (rec.length < 400) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
    const cdp = await page.context().newCDPSession(page);
    await Promise.all(
      Array.from({ length: 8 }, (_, i) =>
        new Promise<void>((done) =>
          setTimeout(() => {
            void cdp.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: 720, y: 450, deltaX: 0, deltaY: 100 }).then(() => done());
          }, i * 200),
        ),
      ),
    );
    await page.waitForTimeout(100);
    const rec = await page.evaluate(() => (window as unknown as { rec: [number, number][] }).rec);
    // Speeds over 50ms windows between the second notch and the last: never close to a standstill.
    const speeds: number[] = [];
    const from = rec.findIndex(([, x]) => x !== rec[0]![1]);
    const t0 = rec[from]![0];
    for (let t = t0 + 300; t < t0 + 1400; t += 50) {
      const a = rec.find(([tt]) => tt >= t)!;
      const b = rec.find(([tt]) => tt >= t + 50)!;
      speeds.push(Math.abs(b[1] - a[1]) / (b[0] - a[0]));
    }
    // (Easing each notch on its own surged and stalled: speed swung 4.3x, down to 0.44 of its mean.)
    const mean = speeds.reduce((a, b) => a + b, 0) / speeds.length;
    expect(Math.min(...speeds)).toBeGreaterThan(0.65 * mean);
    expect(Math.max(...speeds)).toBeLessThan(2 * Math.min(...speeds));
  });

  test("desktop: scrolling on while it glides carries on past several sections, then comes to rest", async ({ page, isMobile }) => {
    test.skip(isMobile, "phones keep plain momentum scrolling");
    await page.goto("/");
    // Every resting place: each section's top, and a tall one's end.
    const stops = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("main > section, body > footer")]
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
    // It rests on a section's edge, or anywhere inside a section taller than the screen, where
    // scrolling is free (glide.ts).
    const tall = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("main > section")]
        .filter((el) => el.offsetHeight > window.innerHeight + 1)
        .map((el) => {
          const top = el.getBoundingClientRect().top + window.scrollY;
          return [top, top + el.offsetHeight - window.innerHeight];
        }),
    );
    expect(stops.some((y) => Math.abs(y - rest) <= 1) || tall.some(([a, b]) => rest > a! && rest < b!)).toBe(true);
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

  test("the proofs scene and Experience sit in a twinkling sky, hidden from screen readers", async ({ page }) => {
    await page.goto("/");
    for (const where of [".proofs", "#experience"]) {
      const sky = page.locator(`${where} .sky`);
      await expect(sky).toHaveAttribute("aria-hidden", "true");
      expect(await sky.locator(".star").count()).toBeGreaterThan(30);
      // Every star on show blinks.
      const [shown, alive] = await sky.locator(".star").evaluateAll((els) => {
        const on = els.filter((el) => getComputedStyle(el).display !== "none");
        return [on.length, on.filter((el) => el.getAnimations().length > 0).length];
      });
      expect(shown).toBeGreaterThan(15);
      expect(alive).toBe(shown);
    }
    // Experience's sky covers the whole section, not one screen at the top of the page.
    const [sky, section] = await page.evaluate(() =>
      ["#experience .sky", "#experience"].map((q) => {
        const r = document.querySelector(q)!.getBoundingClientRect();
        return [Math.round(r.top), Math.round(r.height)];
      }),
    );
    expect(sky).toEqual(section);
    // Three kinds: solid circles, soft glows, and sharp four-limbed spikes.
    for (const kind of [".disc", ".glow", ".spike"]) expect(await page.locator(`.proofs ${kind}`).count()).toBeGreaterThan(0);
  });

  test("a comet crosses the Expedia row each time the page comes down onto it, not on the way up", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("[data-experience]");
    const comet = page.locator(".comet");
    await expect(section).not.toHaveClass(/comet-on/);
    const row = await page.locator("#experience .role").first().evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    const h = await page.evaluate(() => window.innerHeight);
    const to = (y: number) => page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), Math.round(y));
    // The tail's layers and the head fly together: one state for all of them.
    const states = () =>
      page.evaluate(() => [
        ...new Set(
          [...document.querySelectorAll(".comet, .comet-head")].flatMap((el) => el.getAnimations({ subtree: true })).map((a) => a.playState),
        ),
      ]);
    const landed = () =>
      page.evaluate(() =>
        Promise.all(
          [...document.querySelectorAll(".comet, .comet-head")].flatMap((el) => el.getAnimations({ subtree: true })).map((a) => a.finished),
        ).then(() => true),
      );
    await to(row - h * 0.4);
    await expect(section).toHaveClass(/comet-on/);
    expect(await states()).toEqual(["running"]);
    // It flies in the row's own box (a friend found it distracting across the whole screen), on a
    // curve that starts and ends inside it.
    // (both measured at once: the Ask console above can still change height and move the row; the
    // row's box inside its hairline)
    const [frame, box] = await page.evaluate(() => {
      const row = document.querySelector<HTMLElement>("#experience .role")!;
      const r = row.getBoundingClientRect();
      return [document.querySelector(".comet")!.getBoundingClientRect().toJSON(), { left: r.left, top: r.top + row.clientTop, width: r.width, height: r.height - row.clientTop }];
    });
    expect([frame.left, frame.top, frame.width, frame.height].map(Math.round)).toEqual([box.left, box.top, box.width, box.height].map(Math.round));
    const path = await comet.locator("path").first().evaluate((el) => {
      const p = el as SVGPathElement;
      const [a, b] = [p.getPointAtLength(0), p.getPointAtLength(p.getTotalLength())];
      return { curve: /C/.test(p.getAttribute("d") ?? ""), points: [a.x, a.y, b.x, b.y] };
    });
    expect(path.curve).toBe(true);
    for (const [i, v] of path.points.entries()) {
      expect(v).toBeGreaterThan(0);
      expect(v).toBeLessThan(i % 2 ? frame.height : frame.width);
    }
    // It flies in front of the words for a moment, but never takes a click.
    for (const part of [".comet", ".comet-head"]) {
      expect(await page.locator(part).evaluate((el) => getComputedStyle(el).pointerEvents)).toBe("none");
    }
    await landed();
    // Back to the top and down again: another one.
    await to(0);
    await page.waitForTimeout(200);
    await to(row - h * 0.4);
    await expect.poll(states).toEqual(["running"]);
    await landed();
    // From below, coming back up onto the row: none.
    await to(row + h * 3);
    await page.waitForTimeout(200);
    await to(row + 50);
    await page.waitForTimeout(200);
    await to(row - h * 0.3);
    await page.waitForTimeout(300);
    expect(await states()).toEqual(["finished"]);
  });

  test("no comet when the page is flung past the Expedia row without stopping on it", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("[data-experience]");
    const row = await page.locator("#experience .role").first().evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    const h = await page.evaluate(() => window.innerHeight);
    // A quick fling, about six screens a second, from a screen above the row to two below it.
    await page.evaluate(
      ([from, to]) =>
        new Promise<void>((done) => {
          const step = (y: number) => {
            window.scrollTo({ top: y, behavior: "instant" });
            if (y >= to) return done();
            setTimeout(step, 16, Math.min(to, y + window.innerHeight / 10));
          };
          step(from!);
        }),
      [Math.round(row - h), Math.round(row + h * 2)],
    );
    await page.waitForTimeout(800);
    await expect(section).not.toHaveClass(/comet-on/);
    // And stopping on it the next time down still brings one.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(200);
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), Math.round(row - h * 0.4));
    await expect(section).toHaveClass(/comet-on/);
  });

  test("the comet burns out inside the Expedia row, even on a screen far wider than the page", async ({ page, isMobile }) => {
    if (!isMobile) await page.setViewportSize({ width: 2560, height: 1440 });
    await page.goto("/");
    const h = await page.evaluate(() => window.innerHeight);
    const row = await page.locator("#experience .role").first().evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), Math.round(row - h * 0.4));
    await expect(page.locator("[data-experience]")).toHaveClass(/comet-on/);
    await page.evaluate(() =>
      Promise.all([...document.querySelectorAll(".comet, .comet-head")].flatMap((el) => el.getAnimations({ subtree: true })).map((a) => a.finished)),
    );
    // Nothing is left: no ball of light resting in the row, no tail.
    const box = await page.locator("#experience .role").first().evaluate((el) => el.getBoundingClientRect().toJSON());
    const head = await page.locator(".comet-head").evaluate((el) => ({ ...el.getBoundingClientRect().toJSON(), opacity: getComputedStyle(el).opacity }));
    expect(head.opacity).toBe("0");
    expect(await page.locator(".comet").evaluate((el) => getComputedStyle(el).opacity)).toBe("0");
    const [cx, cy] = [head.left + head.width / 2, head.top + head.height / 2];
    expect(cx).toBeGreaterThan(box.left);
    expect(cx).toBeLessThan(box.right);
    expect(cy).toBeGreaterThan(box.top);
    expect(cy).toBeLessThan(box.bottom);
  });

  test("has no serious accessibility violations", async ({ page }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
});

// A friend on a slow connection saw the hero's slides piled up, unstyled: the page's stylesheet
// hadn't come. These hold the fixes in place (src/lib/art.ts, src/lib/modulepreload.mjs,
// src/lib/journal-art.ts).
test.describe("slow connections", () => {
  test("a page's styles come in its HTML, and its head asks for every script it runs", async ({ request }) => {
    for (const path of ["/", "/projects/", "/projects/lucy/", "/journal/"]) {
      const html = await (await request.get(path)).text();
      expect(html, path).not.toMatch(/<link[^>]+rel="stylesheet"/);
      expect(html, path).toContain("<style>");
      const head = html.slice(0, html.indexOf("</head>"));
      for (const [, src] of html.matchAll(/<script type="module" src="([^"]+)"/g)) expect(head, `${path}: ${src}`).toContain(`<link rel="modulepreload" href="${src}">`);
    }
  });

  test("the home page draws only the first hero slide's art inline; the others arrive as they come near", async ({ page, request }) => {
    const html = await (await request.get("/")).text();
    const files = [...html.matchAll(/data-art(?:-portrait)?="(\/art\/[^"]+\.svg)"/g)].map((m) => m[1]);
    expect(files.length).toBeGreaterThan(4);
    for (const file of new Set(files)) {
      const res = await request.get(file);
      expect(res.status(), file).toBe(200);
      expect(res.headers()["content-type"], file).toContain("image/svg+xml");
    }
    await page.goto("/");
    // the hero's other slides are fetched once the page has loaded, before they come round, and
    // drawn as they do (the frame for this screen: src/scripts/lazy-art.ts)
    const wanted = await page.locator("[data-hero] .art[data-art]").evaluateAll((boxes) =>
      (boxes as HTMLElement[]).map((box) => (box.dataset.artPortrait && matchMedia("(max-aspect-ratio: 4/5) and (max-width: 560px)").matches ? box.dataset.artPortrait : box.dataset.art)!),
    );
    expect(wanted).toHaveLength(2);
    await expect.poll(() => page.evaluate((urls) => urls.filter((url) => !performance.getEntriesByType("resource").some((e) => e.name.endsWith(url))), wanted)).toEqual([]);
    for (const n of [2, 3]) {
      await page.locator("[data-bar]").nth(n - 1).click();
      await expect(activeSlide(page).locator(".art svg").first()).toBeAttached();
    }
    await page.locator("#projects").scrollIntoViewIfNeeded();
    const slides = page.locator("#projects .slide-art .art");
    for (let i = 0; i < (await slides.count()); i++) await expect(slides.nth(i).locator("svg").first()).toBeAttached();
  });

  test("the journal's drawing is a file of its own, fetched by each journal page", async ({ page, request }) => {
    for (const path of ["/journal/", "/journal/making-this-site/"]) {
      const html = await (await request.get(path)).text();
      expect(html, path).not.toContain('class="land"');
      expect(html, path).toMatch(/data-night="\/art\/night\.\w+\.txt"/);
      await page.goto(path);
      await expect(page.locator(".night .land .skyline"), path).toBeAttached();
    }
  });
});

test.describe("missing pages", () => {
  test("an unknown address gets the site's own page, sized for the screen", async ({ page }) => {
    const res = await page.goto("/no-such-page");
    expect(res?.status()).toBe(404);
    await expect(page.locator("h1")).toHaveText("You’ve wandered off the map.");
    await expect(page.getByRole("link", { name: "Go to the home page" })).toHaveAttribute("href", "/");
    await expect(page.getByRole("contentinfo")).toBeAttached();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
});

test.describe("pages", () => {
  test("All projects gives each case study's reading time beside its dates", async ({ page }) => {
    await page.goto("/projects");
    const rows = page.locator(".rows .text");
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      await expect(rows.nth(i).locator(".when")).toHaveText(/\d{4}.*\d+\s*min read/);
    }
  });

  test("desktop: on All projects, each wheel notch or key press brings the next project in whole", async ({ page, isMobile }) => {
    test.skip(isMobile, "phones keep plain momentum scrolling");
    await page.goto("/projects");
    await page.mouse.move(720, 450);
    const rows = page.locator(".rows > li");
    const count = await rows.count();
    const cut = (edge: "top" | "foot") =>
      rows.evaluateAll(
        (els, edge) =>
          els.some((el) => {
            const r = el.getBoundingClientRect();
            return edge === "foot" ? r.top < innerHeight && r.bottom > innerHeight : r.top < 0 && r.bottom > 0;
          }),
        edge,
      );
    // Down, a notch at a time: the next project comes in whole, and none is left half in at the foot.
    for (let i = 1; i < count; i++) {
      await page.mouse.wheel(0, 100);
      await restingY(page);
      const box = await rows.nth(i).evaluate((el) => el.getBoundingClientRect().toJSON());
      expect(box.top).toBeGreaterThanOrEqual(0);
      expect(box.bottom).toBeLessThanOrEqual(900);
      expect(await cut("foot")).toBe(false);
    }
    // Up, by key: the project above comes back whole under the header, none half in at the top.
    await page.keyboard.press("ArrowUp");
    await restingY(page);
    expect(await cut("top")).toBe(false);
  });

  test("the header says who this is on every page, and links home from each", async ({ page }) => {
    await page.goto("/projects");
    await expect(page.locator("h1")).toHaveText("All projects");
    await expect(page.getByRole("link", { name: "Aryan Bodhe, AI engineer: home" })).toHaveAttribute("href", "/");
    let nav = await pagesNav(page);
    await expect(nav.getByRole("link", { name: "All projects" })).toHaveAttribute("aria-current", "page");
    await page.goto("/projects/lucy");
    nav = await pagesNav(page);
    await expect(nav.getByRole("link", { name: "All projects" })).toHaveAttribute("aria-current", "page");
    // Home, as well as the name: not everyone thinks to press the name (Aryan, 27 Dec).
    await expect(nav.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    await expect(nav.getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current", "page");
    await page.goto("/");
    nav = await pagesNav(page);
    await expect(nav.getByRole("link", { name: "All projects" })).not.toHaveAttribute("aria-current", "page");
    // On the home page, Home is the page you're on, and goes back to the top.
    await expect(nav.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
    await expect(nav.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/#top");
    // Then only the places that aren't a section of the home page: the dock reaches those (a
    // friend's review found About repeating the dock).
    await expect(nav.getByRole("link")).toHaveText(["Home", "All projects", "Journal", "Résumé (opens in a new tab)"]);
    await expect(nav.getByRole("link", { name: /^Résumé/ })).toHaveAttribute("target", "_blank");
  });

  test("/projects: Lucy pinned on top, then the rest newest first under their year lines", async ({ page }) => {
    await page.goto("/projects");
    const titles = page.locator("main .title a");
    expect(await titles.evaluateAll((as) => as.map((a) => a.getAttribute("href")))).toEqual([
      "/projects/lucy/",
      "/projects/card-servicing-agent/",
      "/projects/flight-pricing/",
      "/projects/novaplay/",
      "/projects/equation-solver/",
      "/projects/ball-tree/",
    ]);
    await expect(page.getByRole("link", { name: /^Read the case study: / })).toHaveCount(6);
    // Every project with public code links it; the card servicing agent is a design, with none.
    await expect(page.getByRole("link", { name: /^Code for / })).toHaveCount(5);
    const items = page.locator(".rows > li");
    await expect(items.nth(1).getByRole("link", { name: /^Code for / })).toHaveCount(0);
    await expect(items.nth(1)).toContainText("Planned: Python, LangGraph");
    // Lucy's row, and only hers, is the featured one, a section of its own above the timeline.
    await expect(page.locator(".row--featured")).toHaveCount(1);
    await expect(page.locator(".row--featured h2")).toHaveText("Lucy");
    await expect(page.locator(".row--featured")).toContainText("Featured");
    await expect(page.locator(".tag", { hasText: "Coming soon" })).toHaveCount(0);
    // The year lines: 2026 heads the timeline, and 2024 and 2025, a project each, share one.
    await expect(page.locator(".year")).toHaveText(["2026", "2024–25"]);
    await expect(items.nth(1).locator(".year")).toHaveText("2026");
    await expect(items.nth(4).locator(".year")).toHaveText("2024–25");
    await expect(page.getByRole("heading", { level: 3 })).toHaveCount(5);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });

  test("the home page's projects lead on to /projects", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#projects a[href='/projects/']")).toHaveText("See all projects");
  });

  test("the Résumé link serves the PDF, without Canva's file name as its title", async ({ request }) => {
    const res = await request.get("/resume.pdf");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toBe("application/pdf");
    const body = await res.body();
    expect(body.subarray(0, 5).toString()).toBe("%PDF-");
    expect(body.includes("Resume_Full")).toBe(false);
  });

  test("journal: drafts stay off the live site, and until an entry is up the page says they're on their way", async ({ page }) => {
    const draft = await page.goto("/journal/how-to-write-an-entry");
    expect(draft?.status()).toBe(404);
    const list = await page.goto("/journal");
    expect(list?.status()).toBe(200);
    const robots = page.locator('meta[name="robots"]');
    if ((await page.locator(".entry").count()) === 0) {
      await expect(page.locator("h1")).toHaveText("The first stories are on their way.");
      await expect(page.getByRole("link", { name: "See all projects" })).toHaveAttribute("href", "/projects/");
      await expect(robots).toHaveAttribute("content", "noindex");
    } else {
      // Indexable pages carry robots too (max-image-preview), just never noindex.
      await expect(robots).not.toHaveAttribute("content", /noindex/);
      await expect(page.locator(".entry a").first()).toHaveAttribute("href", /^\/journal\/[\w-]+\/$/);
    }
    await page.goto("/");
    const nav = await pagesNav(page);
    await expect(nav.getByRole("link", { name: "Journal" })).toHaveAttribute("href", "/journal/");
  });

  test("journal: the aurora heads the page, its skyline just above the line and under the header, the ways on still on the first screen", async ({ page, isMobile }) => {
    test.skip(isMobile, "the sizes are set here, a phone's among them");
    // Aryan's 13.3-inch laptop at 100% (1210 × 643), a short laptop, desktops, and that laptop at 50%
    for (const [width, height] of [[1210, 643], [1366, 768], [1440, 900], [1920, 1080], [2420, 1286], [390, 844]] as const) {
      await page.setViewportSize({ width, height });
      await page.goto("/journal/");
      const at = `${width} × ${height}`;
      await expect(page.locator(".night"), at).toHaveAttribute("aria-hidden", "true");
      const sky = (await page.locator(".night .skyline").boundingBox())!;
      const line = (await page.locator("main h1").boundingBox())!;
      expect(sky.y + sky.height, at).toBeLessThan(line.y);
      // the skyline never runs up into the header's words (its highest peak is mid-page, between them)
      const crossed = await page.evaluate(() => {
        const path = document.querySelector<SVGPathElement>(".night .skyline")!;
        const ctm = path.getScreenCTM()!;
        const length = path.getTotalLength();
        const points = Array.from({ length: 800 }, (_, i) => path.getPointAtLength((i / 799) * length).matrixTransform(ctm));
        const words = [...document.querySelectorAll<HTMLElement>("header[data-header] > .byline, header[data-header] nav a, header[data-header] button")].filter((el) => el.offsetParent);
        return words.filter((el) => { const r = el.getBoundingClientRect(); return points.some((p) => p.x >= r.left && p.x <= r.right && p.y <= r.bottom); }).map((el) => el.textContent!.trim());
      });
      expect(crossed, at).toEqual([]);
      // the caption names the scene: beside the words on a desktop, after them in one short line on a phone
      await expect(page.locator(".caption"), at).toBeVisible();
      if (width <= 560) {
        const caption = (await page.locator(".caption").boundingBox())!;
        const last = (await page.locator(".art-host > :not(.caption)").last().boundingBox())!;
        expect(caption.y, at).toBeGreaterThan(last.y + last.height);
        const lineHeight = await page.locator(".caption").evaluate((el) => parseFloat(getComputedStyle(el).lineHeight));
        expect(caption.height, at).toBeLessThan(1.5 * lineHeight);
      }
      if ((await page.locator(".entry").count()) === 0) await expect(page.locator(".notice .actions"), at).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), at).toBe(0);
    }
    // its stars are HYG's, under a licence that asks for credit
    await expect(page.getByRole("contentinfo").getByRole("link", { name: /HYG database/ })).toHaveAttribute("href", "https://github.com/astronexus/HYG-Database");
    await page.goto("/no-such-page");
    await expect(page.locator(".night")).toHaveCount(0);
  });

  test("on a phone, two ways on share a row (the journal's) and three stack (the 404's)", async ({ page, isMobile }) => {
    test.skip(!isMobile, "a phone's layout");
    const rows = async () => {
      const tops = await page.locator(".notice .actions > *").evaluateAll((els) => els.map((el) => { const r = el.getBoundingClientRect(); return Math.round(r.top + r.height / 2); }));
      return new Set(tops).size;
    };
    await page.goto("/journal/");
    if ((await page.locator(".entry").count()) === 0) expect(await rows()).toBe(1);
    await page.goto("/no-such-page");
    expect(await rows()).toBe(3);
  });

  test("journal: the art's life runs on the compositor, one animation to a box, and under reduced motion it is still and whole", async ({ page, isMobile }) => {
    test.skip(isMobile, "the same art as on a desktop");
    await page.goto("/journal/");
    await page.locator(".night .land").waitFor({ state: "attached" }); // the drawing is fetched
    // Every animation that keeps going (twinkles, the aurora's wave and lift) is on an HTML box of
    // its own and moves only opacity or transform, which the compositor plays without the page
    // repainting; on one drawing of ~4,000 shapes they made Chrome repaint all of it every frame.
    const life = await page.evaluate(() =>
      document.getAnimations().flatMap((a) => {
        const effect = a.effect as KeyframeEffect;
        const box = effect.target;
        if (!box?.closest(".night") || effect.getComputedTiming().iterations !== Infinity) return [];
        const props = [...new Set(effect.getKeyframes().flatMap((k) => Object.keys(k)))].filter((p) => !["offset", "computedOffset", "easing", "composite"].includes(p));
        return [{ html: box instanceof HTMLElement, alone: box.getAnimations().length === 1, props: props.join() }];
      }),
    );
    expect(life.length).toBeGreaterThan(200);
    expect(life.filter((l) => !l.html || !l.alone || !["opacity", "transform"].includes(l.props))).toEqual([]);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/journal/");
    await page.locator(".night .land").waitFor({ state: "attached" });
    expect(await page.evaluate(() => document.getAnimations().filter((a) => (a.effect as KeyframeEffect).target?.closest(".night")).length)).toBe(0);
    await expect(page.locator(".night .skyline")).toHaveCSS("stroke-dashoffset", "0px");
  });

  // The published entries, from the list (none until the first is up).
  const journalLinks = async (page: Page) => {
    await page.goto("/journal/");
    return page.locator(".entry .postcard").evaluateAll((els) => els.map((el) => el.getAttribute("href")!));
  };

  test("journal: each entry is a postcard that turns over to its summary, named by its title", async ({ page, isMobile }) => {
    const links = await journalLinks(page);
    test.skip(links.length === 0, "no entry is up yet");
    const first = page.locator(".entry").first();
    // the card is a picture of the entry: the link reads as the title, date and reading time
    await expect(first.locator(".card")).toHaveAttribute("aria-hidden", "true");
    const title = (await first.locator(".title").textContent())!.trim();
    await expect(first.getByRole("link")).toHaveAccessibleName(new RegExp(`^${title}`));
    // its big word draws its outline and shadow without a CSS filter: Safari drew only the last of a
    // chain of drop shadows, and on an iPhone the letters vanished into the photo
    for (const big of await first.locator(".big").all()) await expect(big).toHaveCSS("filter", "none");
    // A long press on an iPhone selected the whole card in yellow, and Safari's link preview, drawn
    // without 3D, showed the back mirrored over the front: the card isn't selectable, and its back
    // is hidden while it lies face up.
    await expect(first.locator(".postcard")).toHaveCSS("user-select", "none");
    const back = first.locator(".back");
    await expect(back).toHaveCSS("visibility", "hidden");
    const turned = () => first.locator(".flip").evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m11);
    expect(await turned()).toBeCloseTo(1);
    if (isMobile) {
      // nothing to hover with: the summary is printed under the card, and the card stays face up,
      // even with focus
      await expect(first.locator(".summary")).toHaveCSS("position", "static");
      expect((await first.locator(".summary").boundingBox())!.height).toBeGreaterThan(20);
      await first.locator(".postcard").focus();
      expect(await turned()).toBeCloseTo(1);
      await expect(back).toHaveCSS("visibility", "hidden");
    } else {
      await expect(first.locator(".summary")).toHaveCSS("position", "absolute");
      await first.locator(".postcard").hover();
      await expect(back).toHaveCSS("visibility", "visible");
      await expect.poll(turned).toBeCloseTo(-1);
      // and it hides again only once the card is face up
      await page.mouse.move(0, 0);
      await expect.poll(turned).toBeCloseTo(1);
      await expect(back).toHaveCSS("visibility", "hidden");
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });

  test("journal: a story is read at 18px on any screen, justified where it's wide enough, with no serious accessibility violations", async ({ page, isMobile }) => {
    test.skip(isMobile, "the sizes are set here, a phone's among them");
    const links = await journalLinks(page);
    test.skip(links.length === 0, "no entry is up yet");
    // Aryan's laptop at 100%, a big desktop (where the rest of the site scales up), and a phone
    for (const [width, height] of [[1210, 643], [1920, 1200], [2560, 1440], [390, 844]] as const) {
      await page.setViewportSize({ width, height });
      await page.goto(links[0]);
      const at = `${width} × ${height}`;
      const p = page.locator(".story > p").first();
      await expect(p, at).toHaveCSS("font-size", "18px");
      await expect(p, at).toHaveCSS("text-align", width > 760 ? "justify" : "start");
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), at).toBe(0);
    }
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });

  test("journal: hyphens are put in at build time, never inside a name, an address or a heading", async ({ page }) => {
    const links = await journalLinks(page);
    test.skip(links.length === 0, "no entry is up yet");
    await page.goto(links[0]);
    const text = await page.locator(".story").evaluate((el) => el.textContent!);
    expect(text).toContain("\u00AD");
    // a capital after the first letter (LinkedIn), or a dot between letters (aryanbodhe.com)
    const words = text.match(/[\p{L}\u00AD.]+/gu)!.filter((w) => w.includes("\u00AD"));
    expect(words.filter((w) => /\p{Ll}\u00AD?\p{Lu}|\.\p{L}/u.test(w))).toEqual([]);
    expect(await page.locator(".story h2, figcaption").evaluateAll((els) => els.filter((el) => el.textContent!.includes("\u00AD")).length)).toBe(0);
  });

  test("desktop: on the journal, a wheel notch brings the next row of postcards in whole, its year with it", async ({ page, isMobile }) => {
    test.skip(isMobile, "phones keep plain momentum scrolling");
    const links = await journalLinks(page);
    test.skip(links.length === 0, "no entry is up yet");
    await page.mouse.move(720, 450);
    await page.mouse.wheel(0, 100);
    expect(await restingY(page)).toBeGreaterThan(0);
    const year = (await page.locator(".year-title").first().boundingBox())!;
    const row = await page.locator(".year").first().locator(".entry").evaluateAll((els) =>
      els.filter((el) => el.getBoundingClientRect().top === els[0]!.getBoundingClientRect().top).map((el) => el.getBoundingClientRect().bottom),
    );
    expect(year.y).toBeGreaterThanOrEqual(0);
    for (const bottom of row) expect(bottom).toBeLessThanOrEqual(900);
    // and back up to the top of the page
    await page.keyboard.press("ArrowUp");
    expect(await restingY(page)).toBe(0);
  });

  test("every link to a page of the site ends in a slash, the address the page is served at", async ({ page }) => {
    // Cloudflare serves /projects/ and redirects /projects to it, which costs a round trip a click.
    for (const path of ["/", "/projects/", "/journal/", "/projects/lucy/", "/projects/card-servicing-agent/", "/nope"]) {
      await page.goto(path);
      const hrefs = await page.locator("a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""));
      // A file (/resume.pdf) or a place on the home page (/#projects) is served as it is.
      const pages = hrefs.map((h) => h.split("#")[0]!).filter((h) => h !== "" && !/\.[a-z0-9]+$/i.test(h));
      expect(pages.filter((h) => !h.endsWith("/")), path).toEqual([]);
    }
  });

  test("the header's links fit beside the name on every page; under 700px, a Menu button does, down to 320px", async ({ page }) => {
    for (const width of [320, 390, 699, 700, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      for (const path of ["/", "/projects", "/journal", "/projects/lucy"]) {
        await page.goto(path);
        const at = `${path} at ${width}px`;
        const byline = await page.locator("header[data-header] > .byline").boundingBox();
        const beside = width < 700 ? page.getByRole("button", { name: "Menu" }) : page.getByRole("navigation", { name: "Pages" }).getByRole("link").first();
        await expect(beside, at).toBeInViewport({ ratio: 1 });
        expect((await beside.boundingBox())!.x, at).toBeGreaterThan(byline!.x + byline!.width);
        const links = (await pagesNav(page)).getByRole("link");
        await expect(links).toHaveCount(4);
        for (let i = 0; i < 4; i++) await expect(links.nth(i), at).toBeInViewport({ ratio: 1 });
        // One row in the bar: "All projects" broke over two lines at 600px before the Menu took over.
        if (width >= 700) expect(new Set(await links.evaluateAll((as) => as.map((a) => Math.round(a.getBoundingClientRect().height)))).size, at).toBe(1);
        if (width < 700) await page.keyboard.press("Escape");
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
      }
    }
  });

  test("phones: the pages open in a sheet, which Esc or Close shuts, back on the Menu button", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto("/projects/lucy");
    const open = page.getByRole("button", { name: "Menu" });
    const sheet = page.getByRole("dialog", { name: "Menu" });
    await expect(sheet).toBeHidden();
    await open.click();
    await expect(sheet).toBeVisible();
    await expect(sheet.getByRole("button", { name: "Close" })).toBeFocused();
    await expect(sheet.getByRole("link", { name: "All projects" })).toHaveAttribute("aria-current", "page");
    await expect(sheet.getByRole("link", { name: "Email" })).toHaveAttribute("href", /^mailto:/);
    // The page behind stays put while the sheet is up.
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe("hidden");
    const results = await new AxeBuilder({ page }).include(".menu").analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(open).toBeFocused();
    await open.click();
    await sheet.getByRole("button", { name: "Close" }).click();
    await expect(sheet).toBeHidden();
    // Wider than a phone, the links are back in the bar and the sheet goes.
    await open.click();
    await page.setViewportSize({ width: 1024, height: 800 });
    await expect(sheet).toBeHidden();
    await expect(open).toBeHidden();
    await expect(page.getByRole("navigation", { name: "Pages" }).getByRole("link", { name: "Journal" })).toBeVisible();
  });

  test("All projects: each art draws in whenever it comes into view, and again under the pointer", async ({ page, isMobile }) => {
    await page.goto("/projects");
    const art = page.locator(".rows .art").first();
    const drawing = () => art.evaluate((el) => el.getAnimations({ subtree: true }).some((a) => a.playState === "running"));
    await expect(art).toHaveClass(/is-playing/);
    await expect(art).not.toHaveClass(/is-waiting/);
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await expect(art).toHaveClass(/is-waiting/);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(art).not.toHaveClass(/is-waiting/);
    if (isMobile) return;
    await expect.poll(drawing, { timeout: 10_000 }).toBe(false);
    await page.mouse.move(0, 0);
    await page.locator(".rows .thumb").first().hover();
    await expect.poll(drawing).toBe(true);
  });

  test("projects carousel: no slide cuts its copy off, at any size or orientation", async ({ page, isMobile }) => {
    // Phones upright and sideways; laptops (a 13-inch one, and zoomed to 125%), a small window and
    // a big screen. Each slide's copy must sit inside its slide, and each slide inside the track.
    const sizes = isMobile
      ? [[320, 568], [390, 844], [667, 375], [740, 360], [844, 390], [932, 430]]
      : [[700, 500], [900, 600], [1024, 545], [1280, 681], [1366, 657], [1920, 960]];
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      const cut = await page.locator("#projects [data-track]").evaluate((track: HTMLElement) =>
        [...track.querySelectorAll<HTMLElement>("[data-slide]")].map((s) => {
          const c = s.querySelector<HTMLElement>(".copy")!;
          const copy = Math.max(-c.offsetTop, c.offsetTop + c.offsetHeight - s.clientHeight);
          const slide = Math.max(-s.offsetTop, s.offsetTop + s.offsetHeight - track.clientHeight);
          return Math.max(0, copy, slide);
        }),
      );
      // 2px of rounding is inside the copy's padding
      expect(Math.max(...cut), `a slide's copy is cut off at ${width}×${height}`).toBeLessThanOrEqual(2);
    }
  });

  test("projects carousel: on a phone held sideways, every slide fits the screen's height", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phones only");
    // An iPhone 14 in Safari with its bar showing, inset from the notch or not; an SE; a Pro Max.
    for (const [width, height] of [[844, 390], [844, 340], [750, 340], [667, 325], [932, 380]]) {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      const tallest = await page.locator("#projects [data-track]").evaluate((track: HTMLElement) =>
        Math.max(...[...track.querySelectorAll<HTMLElement>("[data-slide]")].map((s) => s.offsetHeight)),
      );
      expect(tallest, `a slide is taller than the screen at ${width}×${height}`).toBeLessThanOrEqual(height);
    }
  });

  test("the projects carousel draws its centre art each time it comes into view", async ({ page }) => {
    // Only a card without a scene photo has a drawing: move to the first such card.
    await page.goto("/");
    const track = page.locator("#projects [data-track]");
    const steps = await track.evaluate((t) => [...t.querySelectorAll("[data-slide]")].findIndex((s) => s.querySelector(".art")));
    test.skip(steps < 0, "every project has a scene photo");
    await track.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    for (let i = 0; i < steps; i++) await page.locator("#projects [data-next]").click();
    const art = page.locator("#projects [data-slide].is-current .art");
    await expect(art).not.toHaveClass(/is-waiting/);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(art).toHaveClass(/is-waiting/);
    await track.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(art).not.toHaveClass(/is-waiting/);
  });

  test("projects carousel: the scene photos are said to be generated", async ({ page }) => {
    await page.goto("/");
    const alts = await page.locator("#projects .slide-scene img").evaluateAll((imgs) => imgs.map((i) => i.getAttribute("alt") ?? ""));
    test.skip(alts.length === 0, "no scene photos");
    for (const alt of alts) expect(alt).toMatch(/^A generated scene: /);
    await expect(page.locator("#projects")).toContainText("The scenes are AI-generated.");
  });
});

/** The brightest value of any pixel in an area of the screen, 0 (black) to 255. */
async function brightest(page: Page, clip: { x: number; y: number; width: number; height: number }) {
  const png = (await page.screenshot({ clip })).toString("base64");
  return page.evaluate(async (src) => {
    const img = new Image();
    img.src = `data:image/png;base64,${src}`;
    await img.decode();
    const g = new OffscreenCanvas(img.width, img.height).getContext("2d")!;
    g.drawImage(img, 0, 0);
    const px = g.getImageData(0, 0, img.width, img.height).data;
    let max = 0;
    for (let i = 0; i < px.length; i += 4) max = Math.max(max, px[i], px[i + 1], px[i + 2]);
    return max;
  }, png);
}

test.describe("big screens", () => {
  // The art drawn in full and still, as it ends up.
  test.use({ reducedMotion: "reduce" });

  test("desktop: wider than the page, the hero stops at the page's box, its art cut between even black margins", async ({ page, isMobile }) => {
    test.skip(isMobile, "a desktop monitor");
    // A 27-inch monitor, and a 1080p one zoomed out to 50%.
    for (const [width, height] of [[2560, 1440], [3840, 2160]]) {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      const hero = await page.locator(".hero").evaluate((el) => {
        const r = el.getBoundingClientRect();
        return { width: r.width, height: r.height, left: r.left, right: r.right, page: document.documentElement.clientWidth };
      });
      expect(hero.width, `at ${width}px`).toBe(1680);
      expect(Math.abs(hero.left - (hero.page - hero.right)), `at ${width}px`).toBeLessThanOrEqual(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
      // Beside the hero is bare canvas: Lucy's spiral is cut at the box's edge.
      for (const [x, w] of [[0, hero.left], [hero.right, hero.page - hero.right]]) {
        expect(await brightest(page, { x, y: 0, width: w, height: hero.height }), `at ${width}px, x ${x}`).toBe(0);
      }
      // The header, back on a scroll up, keeps to the same box.
      await page.goto("/projects/lucy/");
      const end = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
      for (const y of [end - 400, end, end - 200]) {
        await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y);
        await page.waitForTimeout(100);
      }
      const header = page.locator("header[data-header]");
      await expect(header).toHaveAttribute("data-state", "shown");
      const bar = await header.evaluate((el) => el.getBoundingClientRect().toJSON());
      expect([bar.left, bar.width]).toEqual([hero.left, 1680]);
    }
  });

  test("desktop: the headline keeps clear of the ring at the end of Lucy's spiral, however big the screen", async ({ page, isMobile }) => {
    test.skip(isMobile, "phones draw the spiral above the headline");
    for (const [width, height] of [[1280, 800], [1440, 900], [1920, 1080], [1920, 1200], [2560, 1440]]) {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      const gap = await page.locator("[data-slide].is-active").evaluate((slide) => {
        // The ring is the largest yellow mark in the drawing (the dots on its tail are smaller).
        const ring = [...slide.querySelectorAll("svg:not(.portrait) *")]
          .filter((el) => /255, 225, 77/.test(getComputedStyle(el).stroke + getComputedStyle(el).fill))
          .map((el) => el.getBoundingClientRect())
          .sort((a, b) => b.width * b.height - a.width * a.height)[0];
        const range = document.createRange();
        range.selectNodeContents(slide.querySelector(".headline")!);
        return Math.min(
          ...[...range.getClientRects()].map((line) =>
            Math.hypot(Math.max(ring.left - line.right, line.left - ring.right, 0), Math.max(ring.top - line.bottom, line.top - ring.bottom, 0)),
          ),
        );
      });
      expect(gap, `${width}×${height}`).toBeGreaterThanOrEqual(12);
    }
  });

  test("desktop: a taller screen gets bigger type, so a page fills it the way it fills a laptop", async ({ page, isMobile }) => {
    test.skip(isMobile, "phones keep the browser's size");
    const rootSize = () => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
    // A laptop keeps the browser's own 16px; 1080p and taller screens grow it, up to 125%.
    for (const [width, height, size] of [[1440, 900, 16], [1280, 800, 16], [1920, 1080, 18.9], [1920, 1200, 20], [2560, 1440, 20]]) {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      expect(await rootSize(), `${width}×${height}`).toBeCloseTo(size, 1);
    }
    // Held sideways, a narrow window, or upright: no scaling.
    for (const [width, height] of [[1000, 1400], [900, 1100]]) {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      expect(await rootSize(), `${width}×${height}`).toBe(16);
    }
  });
});

test.describe("case studies", () => {
  const slugs = ["lucy", "card-servicing-agent", "flight-pricing", "novaplay", "equation-solver", "ball-tree"];
  const nextOf = (slug: string) => slugs[(slugs.indexOf(slug) + 1) % slugs.length];
  for (const slug of slugs.filter((s) => s !== "card-servicing-agent")) {
    test(`/projects/${slug} renders with its repo link and the next project`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const res = await page.goto(`/projects/${slug}`);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toBeVisible();
      // The way back is a button above the title, named as the header names the page.
      await expect(page.locator("main .head a.btn")).toHaveText("All projects");
      await expect(page.locator("main .head a.btn")).toHaveAttribute("href", "/projects/");
      await expect(page.getByRole("link", { name: "View it on GitHub" })).toHaveAttribute("href", /^https:\/\/github\.com\/Aryan-Bodhe\//);
      await expect(page.locator(".facts")).toContainText("Built with");
      // How long the write-up takes, beside when the project ran.
      await expect(page.locator(".facts")).toContainText(/Reading time\s*\d+\s*min/);
      await expect(page.getByRole("navigation", { name: "Next project" }).locator("a")).toHaveAttribute("href", `/projects/${nextOf(slug)}/`);
      expect(errors).toEqual([]);
    });
  }

  test("/projects/card-servicing-agent is a design: its stack is planned, and it has no code link", async ({ page }) => {
    const res = await page.goto("/projects/card-servicing-agent");
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveText("Card servicing agent");
    await expect(page.getByRole("heading", { name: "When a person takes over" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Coming soon" })).toHaveCount(0);
    await expect(page.locator(".facts")).toContainText("Planned stack");
    await expect(page.locator(".facts")).toContainText("Aug 2026");
    await expect(page.getByRole("link", { name: "View it on GitHub" })).toHaveCount(0);
    await expect(page.getByRole("navigation", { name: "Next project" }).locator("a")).toHaveAttribute("href", `/projects/${nextOf("card-servicing-agent")}/`);
  });

  test("the project's name stays in view once its title scrolls away", async ({ page }) => {
    await page.goto("/projects/novaplay");
    const pinned = page.locator(".pinned");
    await expect(page.locator("[data-case]")).not.toHaveClass(/is-past/);
    await page.locator("h1").evaluate((h) => window.scrollTo({ top: h.getBoundingClientRect().bottom + window.scrollY + 400, behavior: "instant" }));
    await expect(page.locator("[data-case]")).toHaveClass(/is-past/);
    await expect(pinned).toHaveText("NovaPlay");
    await expect(pinned).toBeInViewport();
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(page.locator("[data-case]")).not.toHaveClass(/is-past/);
  });

  test("the header leaves while you scroll down, and comes back as you scroll up", async ({ page, isMobile }) => {
    await page.goto("/projects/lucy");
    const header = page.locator("header[data-header]");
    await expect(header).toHaveAttribute("data-state", "top");
    for (const y of [900, 1100]) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y);
      await page.waitForTimeout(100);
    }
    await expect(header).toHaveAttribute("data-state", "hidden");
    await expect(header).not.toBeInViewport();
    await page.evaluate(() => window.scrollTo({ top: 950, behavior: "instant" }));
    await expect(header).toHaveAttribute("data-state", "shown");
    await expect(header).toBeInViewport();
    // The role stays under the name in the slim bar too.
    const role = header.locator(".byline").first().locator(".role");
    await expect(role).toBeVisible();
    expect(await role.evaluate((el) => el.getBoundingClientRect().width)).toBeGreaterThan(40);
    // The way on to the other pages: the links, or on a phone the button that opens them.
    await expect(isMobile ? header.getByRole("button", { name: "Menu" }) : header.getByRole("link", { name: "All projects" })).toBeVisible();
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(header).toHaveAttribute("data-state", "top");
  });

  test("the line under the pinned name fills as the story is read", async ({ page }) => {
    await page.goto("/projects/lucy");
    const filled = () =>
      page.locator(".progress-fill").evaluate((el) => el.getBoundingClientRect().width / (el.parentElement?.getBoundingClientRect().width || 1));
    expect(await filled()).toBeLessThan(0.05);
    await page.locator(".story").evaluate((s) => {
      const r = s.getBoundingClientRect();
      window.scrollTo({ top: r.top + window.scrollY + (r.height - window.innerHeight) / 2, behavior: "instant" });
    });
    await expect.poll(filled).toBeGreaterThan(0.4);
    expect(await filled()).toBeLessThan(0.6);
    await page.locator(".story").evaluate((s) => {
      const r = s.getBoundingClientRect();
      window.scrollTo({ top: r.bottom + window.scrollY - window.innerHeight, behavior: "instant" });
    });
    await expect.poll(filled).toBeGreaterThan(0.95);
  });

  test("real screens from a project end its write-up, each described", async ({ page }) => {
    await page.goto("/projects/equation-solver");
    const region = page.getByRole("region", { name: "Screens from the project" });
    // In the write-up's column, after its last paragraph, not a second header.
    await expect(page.locator(".story").getByRole("region", { name: "Screens from the project" })).toHaveCount(1);
    const shots = region.locator("figure");
    await expect(shots).toHaveCount(1);
    for (const img of await shots.locator("img").all()) {
      expect((await img.getAttribute("alt"))?.length).toBeGreaterThan(40);
    }
  });

  test("a case study's diagrams and screens sit in its text, each described", async ({ page }) => {
    const withScreens = ["lucy", "flight-pricing", "novaplay"];
    for (const slug of [...withScreens, "ball-tree", "equation-solver"]) {
      await page.goto(`/projects/${slug}`);
      const prose = page.locator(".story .prose");
      await expect(prose.locator("figure.diagram").first()).toBeVisible();
      const shots = prose.locator("figure.shot-figure");
      if (withScreens.includes(slug)) expect(await shots.count()).toBeGreaterThan(0);
      for (const figure of await shots.all()) {
        expect((await figure.locator("img").getAttribute("alt"))?.length).toBeGreaterThan(40);
        await expect(figure.locator("figcaption")).not.toBeEmpty();
      }
    }
  });

  test("no case study has serious accessibility violations", async ({ page }) => {
    for (const slug of slugs) {
      await page.goto(`/projects/${slug}`);
      const results = await new AxeBuilder({ page }).analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${slug} ${v.id}: ${v.nodes.length}`)).toEqual([]);
    }
  });

  // A diagram's hidden data table once widened flight pricing past the screen.
  test("no case study scrolls sideways", async ({ page }) => {
    for (const slug of slugs) {
      await page.goto(`/projects/${slug}/`);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(wide, `${slug} scrolls sideways`).toBe(0);
    }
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
    await page.locator("[data-prompt='approach']").click();
    await expect(page.locator("[data-run='approach'] .step--answer")).toHaveClass(/is-done/);
  });

  test("the project arts stay fully drawn, never blank or redrawing", async ({ page }) => {
    await page.goto("/projects");
    await expect(page.locator(".rows .art.is-playing, .rows .art.is-waiting")).toHaveCount(0);
    await page.goto("/");
    await expect(page.locator("#projects .art.is-playing, #projects .art.is-waiting")).toHaveCount(0);
  });

  test("pressing Play runs each slideshow at its own pace, never flashing", async ({ page }) => {
    await page.goto("/");
    // How many times the shown slide changes in the second after Play.
    const changesAfterPlay = (play: string, current: string) =>
      page.evaluate(
        ([play, current]) =>
          new Promise<number>((done) => {
            const shown = () =>
              document.querySelector(current)?.textContent ??
              [...document.querySelectorAll("[data-slide]")].findIndex((el) => !(el as HTMLElement).inert).toString();
            document.querySelector<HTMLButtonElement>(play)!.click();
            let last = shown();
            let changes = 0;
            const start = performance.now();
            const frame = () => {
              const now = shown();
              if (now !== last) changes++;
              last = now;
              if (performance.now() - start < 1000) requestAnimationFrame(frame);
              else done(changes);
            };
            requestAnimationFrame(frame);
          }),
        [play, current],
      );
    expect(await changesAfterPlay("[data-pause]", "[data-none]")).toBeLessThanOrEqual(1);
    await page.locator("#projects").scrollIntoViewIfNeeded();
    expect(await changesAfterPlay("#projects [data-play]", "#projects [data-current]")).toBeLessThanOrEqual(1);
  });

  test("desktop: a wheel step stays where it stops", async ({ page, isMobile }) => {
    test.skip(isMobile, "phones never glide");
    await page.goto("/");
    await page.mouse.move(720, 450);
    await page.mouse.wheel(0, 100);
    expect(await restingY(page)).toBe(100);
  });

  test("the Let’s talk steps are all lit from the start", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-steps]")).not.toHaveAttribute("data-state");
    const colours = await page.locator("#contact h3").evaluateAll((hs) => hs.map((h) => getComputedStyle(h).color));
    expect(colours).toEqual(Array(5).fill("rgb(255, 255, 255)"));
  });

  test("the sky is still, and no comet crosses", async ({ page }) => {
    await page.goto("/");
    expect(await page.locator(".proofs .star").evaluateAll((els) => els.filter((el) => el.getAnimations().length > 0).length)).toBe(0);
    const row = await page.locator("#experience .role").first().evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    await page.evaluate((y) => window.scrollTo({ top: y - 200, behavior: "instant" }), row);
    await page.waitForTimeout(500);
    await expect(page.locator("[data-experience]")).not.toHaveClass(/comet-on/);
  });

  test("the sliding line stands still and wraps", async ({ page }) => {
    await page.goto("/");
    const line = page.locator("#proofs-title");
    await expect(line).toHaveText("From projects to production");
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

  test("on a phone the header shows the links themselves, with no Menu button", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto("/projects/lucy");
    await expect(page.getByRole("button", { name: "Menu" })).toBeHidden();
    const links = page.getByRole("navigation", { name: "Pages" }).getByRole("link");
    // Two rows, the name's height: a third hit the hero. The name beside the block links home too.
    await expect(links).toHaveText(["Home", "All projects", "Journal", "Résumé (opens in a new tab)"]);
    for (let i = 0; i < 4; i++) await expect(links.nth(i)).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("link", { name: "Aryan Bodhe, AI engineer: home" })).toBeVisible();
  });
});
