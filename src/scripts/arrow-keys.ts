/**
 * The left and right arrow keys move a carousel while it is the one on screen (its section crosses
 * the middle of the screen), without having to focus it first. Not while typing, not with a
 * modifier (Alt with an arrow goes back or forward a page), not under the open menu sheet, and not
 * when something focused has already used the key (the carousel's own handlers mark theirs).
 */
export function onArrowKeys(section: HTMLElement, move: (step: 1 | -1) => void): void {
  window.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if ((e.target as Element).closest("input, textarea, select, [contenteditable]")) return;
    if (document.querySelector("dialog[open]")) return;
    const box = section.getBoundingClientRect();
    const middle = window.innerHeight / 2;
    if (box.top > middle || box.bottom < middle) return;
    e.preventDefault();
    move(e.key === "ArrowLeft" ? -1 : 1);
  });
}
