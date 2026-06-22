/**
 * ExplorePage.ts
 *
 * Page object for https://caninecommons.cancer.gov/#/explore
 *
 * ALL selectors come from repository/explore.repo.ts — none defined here.
 * Accordion UI labels come from helpers/filterConfig.ts — derived from TSV columns.
 *
 * Tests interact only with this class. No test ever touches a selector or repo directly.
 */

import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { ExploreRepo } from '../repository/explore.repo';
import { getUiLabel } from '../helpers/filterConfig';

export type TableTab = 'Cases' | 'Samples' | 'Case Files' | 'Study Files' | string;

// ---------------------------------------------------------------------------
// Stat counter shape returned by getStats()
// ---------------------------------------------------------------------------
export interface StatCounters {
  dataVolume?: string;
  programs?: number;
  studies?: number;
  cases?: number;
  samples?: number;
  caseFiles?: number;
  studyFiles?: number;
  raw: Record<string, number | string>;
}

// ---------------------------------------------------------------------------
// Active filter tag shape returned by getActiveTags()
// ---------------------------------------------------------------------------
export interface ActiveTag {
  field: string;   // e.g. "Study"
  value: string;   // e.g. "OSA04 (000018)"
  text:  string;   // full text of filter group
}

export interface TableRow {
  [column: string]: string;
}

// ---------------------------------------------------------------------------
// ExplorePage
// ---------------------------------------------------------------------------
export class ExplorePage extends BasePage {

  private static readonly URL = '/#/explore';

  constructor(page: Page) {
    super(page);
  }

  // =========================================================================
  // Navigation
  // =========================================================================

  /** Navigate to Explore page, dismiss modal, wait for stats to load. */
  async open(): Promise<void> {
    await this.goto(ExplorePage.URL);
    await this.dismissModalIfVisible();
    await this.waitForStatsLoad();
  }

  // =========================================================================
  // Stats Bar
  // =========================================================================

  /** Wait until at least one statsbar_count_ element is visible. */
  async waitForStatsLoad(): Promise<void> {
    await this.page
      .locator(ExploreRepo.statsBar.allCounts)
      .first()
      .waitFor({ state: 'visible', timeout: 15_000 });
  }

  /** Read all 7 stat counters. Returns structured + raw map. */
  async getStats(): Promise<StatCounters> {
    await this.waitForStatsLoad();

    const raw: Record<string, number | string> = await this.page.evaluate(() => {
      const result: Record<string, number | string> = {};
      document.querySelectorAll('[id^="statsbar_title_"]').forEach((titleEl) => {
        const idx   = titleEl.id.replace('statsbar_title_', '');
        const count = document.querySelector(`#statsbar_count_${idx}`)?.textContent?.trim() ?? '';
        const label = titleEl.textContent?.trim() ?? '';
        const key   = label.toLowerCase().replace(/\s+/g, '_');
        const num   = parseFloat(count.replace(/,/g, ''));
        result[key] = isNaN(num) ? count : num;
      });
      return result;
    });

    return {
      dataVolume: raw['data_volume'] as string | undefined,
      programs:   raw['programs']   as number | undefined,
      studies:    raw['studies']    as number | undefined,
      cases:      raw['cases']      as number | undefined,
      samples:    raw['samples']    as number | undefined,
      caseFiles:  raw['case_files'] as number | undefined,
      studyFiles: raw['study_files'] as number | undefined,
      raw,
    };
  }

  // =========================================================================
  // Filter Panel
  // =========================================================================

  /** Expand an accordion by its verified UI label if not already open. */
  private async expandAccordion(uiLabel: string): Promise<void> {
    const btn = this.page.locator(ExploreRepo.filterPanel.accordionBtn(uiLabel));
    await btn.scrollIntoViewIfNeeded();

    const isExpanded = await btn.evaluate((el) => {
      const attr = el.getAttribute('aria-expanded');
      if (attr !== null) return attr === 'true';
      const sibling = el.nextElementSibling ?? el.parentElement?.nextElementSibling;
      return sibling?.getAttribute('role') === 'region' &&
             window.getComputedStyle(sibling).display !== 'none';
    });

    if (!isExpanded) {
      await btn.click();
      await this.page.waitForTimeout(300);
    }
  }

  /**
   * Expand the accordion identified by a TSV column name and click the value.
   * UI label is resolved from filterConfig at runtime — never hardcoded.
   *
   * @param tsvColumn - e.g. 'clinical_study_designation', 'breed', 'sex'
   * @param value     - e.g. 'OSA04', 'Golden Retriever', 'Male'
   */
  async filterBy(tsvColumn: string, value: string): Promise<void> {
    const uiLabel = getUiLabel(tsvColumn);
    await this.expandAccordion(uiLabel);

    // Filter value buttons: accessible name "facet filter checkbox {value} ({id}) {count}"
    const filterBtn = this.page
      .locator(ExploreRepo.filterPanel.filterValueBtn(value))
      .first();

    await filterBtn.scrollIntoViewIfNeeded();
    await filterBtn.click();
    await this.page.waitForLoadState('networkidle');
    await this.waitForStatsLoad();
  }

  // Convenience wrappers — resolve TSV column → UI label automatically
  async filterByStudy(designation: string):  Promise<void> { await this.filterBy('clinical_study_designation', designation); }
  async filterByProgram(acronym: string):    Promise<void> { await this.filterBy('program.program_acronym', acronym); }
  async filterByBreed(breed: string):        Promise<void> { await this.filterBy('breed', breed); }
  async filterBySex(sex: string):            Promise<void> { await this.filterBy('sex', sex); }
  async filterByDiagnosis(diagnosis: string):Promise<void> { await this.filterBy('disease_term', diagnosis); }

  /** Remove all active filters. */
  async clearAllFilters(): Promise<void> {
    const clearBtn = this.page.locator(ExploreRepo.filterPanel.clearAllBtn);
    if (await clearBtn.isVisible()) {
      await clearBtn.click();
      await this.page.waitForLoadState('networkidle');
      await this.waitForStatsLoad();
    }
  }

  // =========================================================================
  // Query Tag bar
  // =========================================================================

  /** Returns all active filter tags displayed in the query bar. */
  async getActiveTags(): Promise<ActiveTag[]> {
    const bar = this.page.locator(ExploreRepo.queryTag.container);
    if (!await bar.isVisible().catch(() => false)) return [];

    // NOTE: browser evaluate() cannot import repo constants — selectors below
    // mirror ExploreRepo.queryTag.filterGroup and ExploreRepo.queryTag.groupSpans
    return this.page.evaluate(() => {
      return Array.from(document.querySelectorAll('.filter-by-cases')).map((group) => {
        const spans = Array.from(group.querySelectorAll('span'))
          .map((s) => s.textContent?.trim() ?? '')
          .filter(Boolean);
        return {
          field: spans[0] ?? '',
          value: spans.slice(1).join(' ').replace(/^IS\s+/i, '').trim(),
          text:  group.textContent?.trim() ?? '',
        };
      });
    });
  }

  /** Returns true if any active tag value contains the given string. */
  async hasActiveTag(value: string): Promise<boolean> {
    const tags = await this.getActiveTags();
    const lower = value.toLowerCase();
    return tags.some((t) => t.value.toLowerCase().includes(lower) || t.text.toLowerCase().includes(lower));
  }

  /** Remove the active query by clicking "Clear Query". */
  async clearQuery(): Promise<void> {
    const btn = this.page.locator(ExploreRepo.queryTag.clearBtn);
    if (await btn.isVisible()) {
      await btn.click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  // =========================================================================
  // Data Table
  // =========================================================================

  /**
   * Switch to a table tab by partial name.
   * e.g. switchTab('Cases') matches the "Cases(7)" tab.
   */
  async switchTab(tabName: TableTab): Promise<void> {
    const tab = this.page.locator(ExploreRepo.dataTable.tabByName(tabName));
    await tab.scrollIntoViewIfNeeded();
    await tab.click();
    await this.page.waitForLoadState('networkidle');
    await this.page.locator(ExploreRepo.dataTable.table).waitFor({ state: 'visible' });
  }

  /** Returns the total row count from pagination text "X-Y of Z" → Z. */
  async getTotalRowCount(): Promise<number> {
    const p = this.page.locator(ExploreRepo.dataTable.paginationText).first();
    try {
      const text  = await p.textContent({ timeout: 5_000 });
      const match = text?.match(/of\s+([\d,]+)/i);
      if (match) return parseInt(match[1].replace(/,/g, ''), 10);
    } catch { /* small result set — no pagination */ }
    return this.page.locator(ExploreRepo.dataTable.bodyRows).count();
  }

  /** Returns the count of rows currently visible in tbody. */
  async getVisibleRowCount(): Promise<number> {
    return this.page.locator(ExploreRepo.dataTable.bodyRows).count();
  }

  /** Returns visible rows as objects keyed by column header text. */
  async getVisibleRows(): Promise<TableRow[]> {
    const headers = await this.page.locator(ExploreRepo.dataTable.headers).allTextContents();
    const trimmed = headers.map((h) => h.trim()).filter(Boolean);
    const rows    = this.page.locator(ExploreRepo.dataTable.bodyRows);
    const count   = await rows.count();
    const result: TableRow[] = [];

    for (let i = 0; i < count; i++) {
      const cells = await rows.nth(i).locator(ExploreRepo.dataTable.dataCell).allTextContents();
      const row: TableRow = {};
      trimmed.forEach((h, idx) => { row[h] = cells[idx]?.trim() ?? ''; });
      result.push(row);
    }
    return result;
  }
}
