/**
 * "Copy email" buttons: copy the address, say so on the button for a moment, then restore the label.
 * Where the clipboard isn't available (an insecure context, a refused permission), open the mail app.
 */
const COPIED_FOR = 2400; // ms the button says the address was copied

export async function copyEmail(btn: HTMLButtonElement): Promise<void> {
  const email = btn.dataset.copyEmail ?? "";
  // The label to come back to is kept on the button the first time, so a second press while it
  // still says "copied" doesn't make that the label for good.
  btn.dataset.label ??= btn.textContent ?? "";
  try {
    await navigator.clipboard.writeText(email);
    btn.textContent = btn.dataset.doneLabel ?? "Copied";
  } catch {
    window.location.href = `mailto:${email}`;
    return;
  }
  window.clearTimeout(Number(btn.dataset.reset));
  btn.dataset.reset = String(window.setTimeout(() => (btn.textContent = btn.dataset.label ?? ""), COPIED_FOR));
}
