/**
 * Links that leave the site (GitHub, LinkedIn, the booking page, a paper) and the résumé PDF open
 * in a new tab, so the site stays open behind them: a friend's review (19 Dec) expected it. Spread
 * onto the <a> with `{...newTab}`, and put <NewTab /> inside it, which tells a screen reader.
 * Links within the site keep the same tab. Markdown gets the same from rehype-new-tab.mjs.
 */
export const newTab = { target: "_blank", rel: "noopener" } as const;
