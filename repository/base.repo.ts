/**
 * base.repo.ts
 *
 * Object Repository — shared selectors used across all pages.
 *
 * SOURCE OF TRUTH for selectors that appear on every page:
 * navigation bar, warning modal, footer.
 *
 * Verified against: https://caninecommons.cancer.gov  (2026-06-16)
 */

export const BaseRepo = {

  /** Warning modal shown on first-ever browser session */
  modal: {
    /** The "Continue" button that dismisses the modal */
    continueBtn: 'button:has-text("Continue")',
  },

  /** Top navigation bar */
  nav: {
    homeLink:    'a[href="#/home"]',
    exploreLink: 'a[href="#/explore"]',
    cartLink:    'a[href="#/fileCentricCart"]',
  },

} as const;
