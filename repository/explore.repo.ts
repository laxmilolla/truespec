/**
 * explore.repo.ts
 *
 * Object Repository — ALL selectors for the Explore page.
 *
 * SINGLE SOURCE OF TRUTH: every locator string for the Explore page
 * lives here. Page objects import from this file; test specs never
 * reference selectors directly.
 *
 * Verified against: https://caninecommons.cancer.gov/#/explore  (2026-06-16)
 *
 * Structure mirrors the page layout:
 *   StatsBar → FilterPanel → QueryTag → DataTable
 */

export const ExploreRepo = {

  // -------------------------------------------------------------------------
  // Stats Bar
  // 7 tiles: Data Volume | Programs | Studies | Cases | Samples | Case Files | Study Files
  // Each tile has stable DOM ids: statsbar_count_N and statsbar_title_N (1-indexed)
  // -------------------------------------------------------------------------
  statsBar: {
    /** All count value elements across all tiles */
    allCounts:  '[id^="statsbar_count_"]',
    /** All label elements across all tiles */
    allTitles:  '[id^="statsbar_title_"]',
    /** Count element for a specific tile index (1-indexed) */
    countById:  (n: number) => `#statsbar_count_${n}`,
    /** Title element for a specific tile index (1-indexed) */
    titleById:  (n: number) => `#statsbar_title_${n}`,
  },

  // -------------------------------------------------------------------------
  // Filter Panel (left sidebar)
  // Accordions are <button> elements with exact text labels (verified live).
  // Filter value buttons have accessible name: "facet filter checkbox {value} ({id}) {count}"
  // -------------------------------------------------------------------------
  filterPanel: {
    /** Accordion header button — pass the exact UI label (e.g. 'Study', 'Breed') */
    accordionBtn: (uiLabel: string) => `button:has-text("${uiLabel}")`,

    /** All filter value buttons (inside any expanded accordion) */
    allFilterValueBtns: '[aria-label*="facet filter checkbox"], button:has-text("facet filter checkbox")',

    /**
     * A specific filter value button — matched by the value text.
     * Accessible name format: "facet filter checkbox {value} ({accession}) {count}"
     * Use .filter({ hasText: value }) in the page object for scoping.
     */
    filterValueBtnByText: (value: string) => `button:has-text("${value}")`,

    /** "CLEAR ALL" button — resets all active filters */
    clearAllBtn: 'button:has-text("CLEAR ALL")',
  },

  // -------------------------------------------------------------------------
  // Query Tag bar (active filter display above the table)
  // Stable classes: .icdc_query_bar and .filter-by-cases
  // -------------------------------------------------------------------------
  queryTag: {
    /** Outer container for the entire query bar */
    container:    '.icdc_query_bar',
    /** "Clear Query" button inside the query bar */
    clearBtn:     '.icdc_query_bar button:has-text("Clear Query")',
    /** Each active filter group (one per applied filter) */
    filterGroup:  '.filter-by-cases',
  },

  // -------------------------------------------------------------------------
  // Data Table (right panel, tabbed)
  // Tab names include live count: "Cases(7)", "Samples(16)", "Case Files(32)", "Study Files(0)"
  // Use partial match (regex) when switching tabs.
  // -------------------------------------------------------------------------
  dataTable: {
    /** The tab list container */
    tabList:          '[role="tablist"]',
    /** All tabs */
    allTabs:          '[role="tab"]',
    /** A specific tab by partial name — e.g. tabByName('Cases') matches "Cases(7)" */
    tabByName:        (name: string) => `[role="tab"]:has-text("${name}")`,
    /** The currently selected/active tab */
    activeTab:        '[role="tab"][aria-selected="true"]',
    /** The data table element */
    table:            'table',
    /** All body rows */
    bodyRows:         'table tbody tr',
    /** All header cells */
    headers:          'table thead th',
    /** Pagination text element — contains "X-Y of Z" */
    paginationText:   'p:text-matches("\\d+-\\d+ of \\d+")',
  },

} as const;
