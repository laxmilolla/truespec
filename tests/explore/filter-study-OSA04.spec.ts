/**
 * filter-study-OSA04.spec.ts
 *
 * Runs the full study-filter regression suite against OSA04.
 * To add a new study: copy this file, change studyId, done.
 */

import { test } from '../../fixtures/base.fixture';
import { registerStudyFilterTests } from './studyFilterSuite';

test.use({ studyId: 'OSA04' });
registerStudyFilterTests(test);
