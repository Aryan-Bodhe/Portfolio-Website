/**
 * "Copy email" buttons: copy the address, say so on the button for a moment, then restore the label.
 * Where the clipboard isn't available (an insecure context, a refused permission), open the mail app.
 */
export async function copyEmail(btn: HTMLButtonElement): Promise<void> {
  const email = btn.dataset.copyEmail ?? "";
  const label = btn.textContent;
  try {
    await navigator.clipboard.writeText(email);
    btn.textContent = btn.dataset.doneLabel ?? "Copied";
  } catch {
    window.location.href = `mailto:${email}`;
    return;
  }
  window.setTimeout(() => (btn.textContent = label), 2400);
}
