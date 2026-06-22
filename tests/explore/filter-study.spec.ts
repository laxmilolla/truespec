/**
 * filter-study.spec.ts
 *
 * Runs the study-filter suite for a study set via STUDY_ID env var.
 * Only runs when STUDY_ID is explicitly set — prevents double OSA04 run in CI.
 *
 * Examples:
 *   STUDY_ID=OSA01 npx playwright test filter-study.spec.ts
 *   STUDY_ID=OSA04 npx playwright test filter-study.spec.ts
 */

import { test } from '../../fixtures/base.fixture';
import { registerStudyFilterTests } from './studyFilterSuite';

const envStudyId = process.env.STUDY_ID;

if (!envStudyId) {
  test('skipped — set STUDY_ID env var to run this suite', async () => {
    test.skip(true, 'STUDY_ID not set — use filter-study-OSA04.spec.ts for OSA04');
  });
} else {
  test.use({ studyId: envStudyId });
  registerStudyFilterTests(test);
}
