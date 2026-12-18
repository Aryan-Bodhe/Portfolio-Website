/**
 * Marks `root` with .is-past once `heading` has scrolled up out of view, and clears it on the way
 * back up, so a sticky side column can show the page's title again (case studies and About).
 */
export function markTitlePast(root: HTMLElement, heading: HTMLElement): void {
  new IntersectionObserver(([entry]) => {
    if (entry) root.classList.toggle("is-past", !entry.isIntersecting && entry.boundingClientRect.bottom < 0);
  }).observe(heading);
}
