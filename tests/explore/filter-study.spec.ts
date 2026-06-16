/**
 * filter-study.spec.ts
 *
 * Runs the study-filter suite with the studyId set via STUDY_ID env var.
 * Default: OSA04.
 *
 * Examples:
 *   npx playwright test filter-study.spec.ts               # OSA04
 *   STUDY_ID=OSA01 npx playwright test filter-study.spec.ts
 */

import { test } from '../../fixtures/base.fixture';
import { registerStudyFilterTests } from './studyFilterSuite';

const envStudyId = process.env.STUDY_ID;
if (envStudyId) test.use({ studyId: envStudyId });

registerStudyFilterTests(test);
