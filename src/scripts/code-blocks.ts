/**
 * Code blocks in rendered Markdown keep each command on one line and scroll sideways when wider
 * than their column (global.css): wrapped, a URL read as two commands. A box that scrolls has to
 * take keyboard focus to be reachable (WCAG 2.1.1), and Markdown renders a bare <pre>, so the
 * focus stop is added here, as Astro's own highlighter does.
 */
for (const pre of document.querySelectorAll<HTMLElement>(".prose pre")) pre.tabIndex = 0;
