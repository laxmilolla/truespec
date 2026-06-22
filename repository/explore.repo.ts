/**
 * explore.repo.ts
 *
 * Object Repository — ALL selectors for the Explore page.
 *
 * SINGLE SOURCE OF TRUTH: every locator string for the Explore page
 * lives here. Page objects import from this file; test specs never
 * reference selectors directly.
 *
 * Verified against: https://caninecommons.cancer.gov/#/explore  (2026-06-22)
 *
 * Pattern: ONE selector per element type, LABELS identify the specific instance.
 * e.g. accordionBtn(labels.diagnosis) — not one selector per accordion.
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
  //
  // PATTERN: one selector per element type, labels identify the instance.
  //   accordionBtn(labels.diagnosis) → clicks the Diagnosis accordion
  //   accordionBtn(labels.breed)     → clicks the Breed accordion
  //
  // labels — verified against live site 2026-06-22.
  // To add a new filter: (1) verify label on live site, (2) add to labels, (3) add TSV mapping in filterConfig.ts
  // -------------------------------------------------------------------------
  filterPanel: {

    /**
     * Verified accordion label constants — ONE source of truth.
     * AI must verify each label on the live site before adding.
     */
    labels: {
      // Filter By Cases
      program:             'Program',
      study:               'Study',
      studyType:           'Study Type',
      biobank:             'Biobank',
      studyParticipation:  'Study Participation',
      breed:               'Breed',
      diagnosis:           'Diagnosis',
      primaryDiseaseSite:  'Primary Disease Site',
      stageOfDisease:      'Stage of Disease',
      responseToTreatment: 'Response to Treatment',
      sex:                 'Sex',
      neuteredStatus:      'Neutered Status',
      // Filter By Samples
      sampleSite:          'Sample Site',
      sampleType:          'Sample Type',
      samplePathology:     'Sample Pathology',
      // Filter By Files
      fileAssociation:     'File Association',
      fileType:            'File Type',
      fileFormat:          'File Format',
    },

    /** Accordion header button — parameterized by label constant */
    accordionBtn: (label: string) => `button:has-text("${label}")`,

    /** Filter value button — parameterized by value text from TSV */
    filterValueBtn: (value: string) => `button:has-text("${value}")`,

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
    /** Spans inside each filter group — index 0 = field, 1+ = value */
    groupSpans:   'span',
  },

  // -------------------------------------------------------------------------
  // Data Table (right panel, tabbed)
  // Tab names include live count: "Cases(7)", "Samples(16)", "Case Files(32)", "Study Files(0)"
  // Use partial match when switching tabs — tabNames constants handle this.
  // -------------------------------------------------------------------------
  dataTable: {
    /** Verified tab name constants — partial match against live "Cases(1029)" etc. */
    tabNames: {
      cases:      'Cases',
      samples:    'Samples',
      caseFiles:  'Case Files',
      studyFiles: 'Study Files',
    },

    /** The tab list container */
    tabList:        '[role="tablist"]',
    /** All tabs */
    allTabs:        '[role="tab"]',
    /** A specific tab by partial name — e.g. tabByName('Cases') matches "Cases(1029)" */
    tabByName:      (name: string) => `[role="tab"]:has-text("${name}")`,
    /** The currently selected/active tab */
    activeTab:      '[role="tab"][aria-selected="true"]',
    /** The data table element */
    table:          'table',
    /** All body rows */
    bodyRows:       'table tbody tr',
    /** All header cells */
    headers:        'table thead th',
    /** Individual data cell */
    dataCell:       'td',
    /** Pagination text element — contains "X-Y of Z" */
    paginationText: 'p:text-matches("\\d+-\\d+ of \\d+")',
  },

} as const;
