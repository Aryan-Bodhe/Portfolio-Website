/**
 * "Copy email" controls: copy the address, say so on the control for a moment, then restore the
 * label. Where the clipboard isn't available (an insecure context, a refused permission), open the
 * mail app. A control with a [data-copy-label] child (a link with an icon) changes only that.
 *
 * The footer's and the menu's "Email" are mailto: links that copy instead when JavaScript runs: a
 * friend's review (19 Dec) clicked one and nothing happened, as a mailto: link does on a computer
 * with no mail app set up, which is most people who use their mail in a browser.
 */
const COPIED_FOR = 2400; // ms the button says the address was copied

export async function copyEmail(btn: HTMLElement): Promise<void> {
  const email = btn.dataset.copyEmail ?? "";
  const label = btn.querySelector<HTMLElement>("[data-copy-label]") ?? btn;
  // The label to come back to is kept on the control the first time, so a second press while it
  // still says "copied" doesn't make that the label for good.
  btn.dataset.label ??= label.textContent ?? "";
  try {
    await navigator.clipboard.writeText(email);
    label.textContent = btn.dataset.doneLabel ?? "Copied";
  } catch {
    window.location.href = `mailto:${email}`;
    return;
  }
  window.clearTimeout(Number(btn.dataset.reset));
  btn.dataset.reset = String(window.setTimeout(() => (label.textContent = btn.dataset.label ?? ""), COPIED_FOR));
}

/** Every copy control on the page, wherever it is (Let's talk, the footer, the menu). */
export function listenForCopy(): void {
  document.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-copy-email]");
    if (!el) return;
    e.preventDefault(); // a mailto: link copies instead
    void copyEmail(el);
  });
}
