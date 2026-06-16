/**
 * base.fixture.ts
 *
 * Extends Playwright's `test` with ICDC-specific fixtures:
 *  - `studyId`     → the study to test (default: 'OSA04')
 *  - `explorePage` → pre-navigated ExplorePage, modal dismissed
 *  - `tsvData`     → expected values parsed from that study's TSV files
 *
 * Usage:
 *   import { test, expect } from '../../fixtures/base.fixture';
 *
 *   // Override study:
 *   test.use({ studyId: 'OSA01' });
 */

import { test as base, expect } from '@playwright/test';
import { ExplorePage } from '../pages/ExplorePage';
import { getStudyExpected, StudyExpected } from '../helpers/tsvParser';

type ICDCFixtures = {
  studyId:     string;
  explorePage: ExplorePage;
  tsvData:     StudyExpected;
};

export const test = base.extend<ICDCFixtures>({

  studyId: ['OSA04', { option: true }],

  tsvData: async ({ studyId }, use) => {
    await use(getStudyExpected(studyId));
  },

  explorePage: async ({ page }, use) => {
    const ep = new ExplorePage(page);
    await ep.open();
    await use(ep);
    await ep.clearAllFilters().catch(() => {});
  },

});

export { expect };
export type { StudyExpected };
