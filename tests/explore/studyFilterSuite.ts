/**
 * studyFilterSuite.ts  (NOT a spec file — no .spec suffix)
 *
 * Shared test definitions for the study-filter regression suite.
 * Import and call registerStudyFilterTests() inside any .spec.ts file.
 *
 * Usage:
 *   import { test } from '../../fixtures/base.fixture';
 *   import { registerStudyFilterTests } from './studyFilterSuite';
 *   test.use({ studyId: 'OSA01' });
 *   registerStudyFilterTests(test);
 */

import { expect } from '../../fixtures/base.fixture';
import { ExploreRepo } from '../../repository/explore.repo';
import type { test as TestType } from '../../fixtures/base.fixture';

type FixtureTest = typeof TestType;

export function registerStudyFilterTests(test: FixtureTest): void {

  test.describe('Explore page – study filter', () => {

    test('stats bar shows correct case count', async ({ explorePage, tsvData }) => {
      await explorePage.filterByStudy(tsvData.study.designation);
      const stats = await explorePage.getStats();
      expect(stats.cases, `Expected ${tsvData.cases.count} cases for ${tsvData.studyId}`).toBe(tsvData.cases.count);
    });

    test('stats bar shows correct sample count', async ({ explorePage, tsvData }) => {
      await explorePage.filterByStudy(tsvData.study.designation);
      const stats = await explorePage.getStats();
      expect(stats.samples, `Expected ${tsvData.samples.count} samples for ${tsvData.studyId}`).toBe(tsvData.samples.count);
    });

    test('stats bar shows exactly 1 study', async ({ explorePage, tsvData }) => {
      await explorePage.filterByStudy(tsvData.study.designation);
      const stats = await explorePage.getStats();
      expect(stats.studies).toBe(1);
    });

    test('query tag appears for the selected study', async ({ explorePage, tsvData }) => {
      await explorePage.filterByStudy(tsvData.study.designation);
      expect(await explorePage.hasActiveTag(tsvData.study.designation)).toBe(true);
    });

    test('Cases tab row count matches TSV', async ({ explorePage, tsvData }) => {
      await explorePage.filterByStudy(tsvData.study.designation);
      await explorePage.switchTab(ExploreRepo.dataTable.tabNames.cases);
      expect(await explorePage.getTotalRowCount()).toBe(tsvData.cases.count);
    });

    test('Samples tab row count matches TSV', async ({ explorePage, tsvData }) => {
      await explorePage.filterByStudy(tsvData.study.designation);
      await explorePage.switchTab(ExploreRepo.dataTable.tabNames.samples);
      expect(await explorePage.getTotalRowCount()).toBe(tsvData.samples.count);
    });

    test('clearing the query restores unfiltered results', async ({ explorePage, tsvData }) => {
      await explorePage.filterByStudy(tsvData.study.designation);
      expect(await explorePage.hasActiveTag(tsvData.study.designation)).toBe(true);
      await explorePage.clearQuery();
      expect(await explorePage.hasActiveTag(tsvData.study.designation)).toBe(false);
      const stats = await explorePage.getStats();
      expect(stats.cases).toBeGreaterThan(tsvData.cases.count);
    });

  });
}
