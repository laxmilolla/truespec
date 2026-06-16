# ICDC Test Generation Skill

## Purpose
Generate Playwright TypeScript test specs for the ICDC Canine Commons (https://caninecommons.cancer.gov) from a user story.

## Trigger phrases
- "write a test for …"
- "generate a spec for …"
- "add a test that verifies …"
- "create a Playwright test for …"

---

## Architecture (read this first)

```
.
├── Data/                          # TSV files — source of truth (committed to repo)
│   ├── OSA04_case.tsv
│   ├── OSA04_sample.tsv
│   ├── OSA04_demographic.tsv
│   ├── OSA04_diagnosis.tsv
│   └── OSA04_study.tsv
├── repository/
│   ├── base.repo.ts               # Selectors shared across all pages (modal, nav)
│   └── explore.repo.ts            # ALL Explore page selectors — edit here when UI changes
├── pages/
│   ├── BasePage.ts                # Modal dismiss, navigation helpers
│   └── ExplorePage.ts             # All Explore page actions — tests call only this
├── helpers/
│   ├── tsvParser.ts               # Reads TSV → returns StudyExpected
│   └── filterConfig.ts            # Maps TSV column names → UI accordion labels
├── fixtures/
│   └── base.fixture.ts            # Wires studyId + explorePage + tsvData into every test
└── tests/
    └── explore/
        ├── studyFilterSuite.ts    # Shared 7-test suite (not a spec file)
        ├── filter-study-OSA04.spec.ts
        └── filter-study.spec.ts   # Env-var driven (STUDY_ID=OSA01 npx playwright test)
```

### Key design rules (non-negotiable)

| Rule | Detail |
|------|--------|
| Zero selectors in tests | All selectors live in `repository/*.repo.ts` |
| Zero hardcoded values | All counts/names come from `helpers/tsvParser.ts` |
| Modal handled once | `base.fixture.ts` dismisses before every test |
| TSV files are ground truth | `Data/*.tsv` committed to repo; CI reads them |
| Labels derived at runtime | `helpers/filterConfig.ts` maps column → UI label |

---

## Workflow to generate a new test

### Step 1 – Read the TSV data
Read the relevant `Data/{studyId}_*.tsv` files. Never hardcode a count or value that can be derived from the TSV.

### Step 2 – Explore the live UI (if needed)
For anything NOT in TSV files (new UI elements, new pages), use Playwright browser tools to:
1. Navigate to `https://caninecommons.cancer.gov/#/explore`
2. Dismiss the warning modal (click **Continue**)
3. Apply the relevant filter(s)
4. Inspect DOM to discover real selectors
5. Add new selectors to `repository/explore.repo.ts` — **never in the test or page object**
6. Add new methods to `pages/ExplorePage.ts` — **never in the test spec**

### Step 3 – Write the spec

**For a new study** (e.g. OSA01) — copy the OSA04 spec and change the studyId:
```typescript
// tests/explore/filter-study-OSA01.spec.ts
import { test } from '../../fixtures/base.fixture';
import { registerStudyFilterTests } from './studyFilterSuite';

test.use({ studyId: 'OSA01' });
registerStudyFilterTests(test);
```
Drop the TSV files into `Data/` and done.

**For a new feature test** — write a standalone spec:
```typescript
// tests/explore/my-new-test.spec.ts
import { test, expect } from '../../fixtures/base.fixture';

test.describe('Explore page – <scenario>', () => {
  test('<what it verifies>', async ({ explorePage, tsvData }) => {
    await explorePage.filterByStudy(tsvData.study.designation);

    const stats = await explorePage.getStats();
    expect(stats.cases).toBe(tsvData.cases.count);
  });
});
```

### Step 4 – Update ExplorePage if a new action is needed
Add the method to `pages/ExplorePage.ts`. If it needs a new selector, add it to `repository/explore.repo.ts` first.

---

## Available ExplorePage methods

```typescript
// Navigation
await explorePage.open()

// Stats bar
await explorePage.getStats()           // → { cases, samples, studies, programs, ... }
await explorePage.waitForStatsLoad()

// Filtering (pass TSV column name, not UI label)
await explorePage.filterBy('clinical_study_designation', 'OSA04')
await explorePage.filterByStudy('OSA04')
await explorePage.filterByProgram('PRECINCT')
await explorePage.filterByBreed('Golden Retriever')
await explorePage.filterBySex('Male')
await explorePage.filterByDiagnosis('Osteosarcoma')
await explorePage.clearAllFilters()

// Query tag bar
await explorePage.getActiveTags()       // → [{ field, value, text }]
await explorePage.hasActiveTag('OSA04') // → boolean
await explorePage.clearQuery()

// Data table
await explorePage.switchTab('Cases')
await explorePage.getTotalRowCount()    // total from pagination
await explorePage.getVisibleRowCount()  // rows currently on screen
await explorePage.getVisibleRows()      // → [{ colHeader: cellValue }]
```

## tsvData shape (from fixtures)

```typescript
tsvData.studyId                  // 'OSA04'
tsvData.study.designation        // 'OSA04'
tsvData.cases.count              // number of cases
tsvData.samples.count            // number of samples
tsvData.demographics             // breed/sex distributions
tsvData.diagnosis                // diagnosis terms
tsvData.availableTsvs            // list of TSV files found for this study
```

---

## Common patterns

### New study — full regression
1. Add `Data/OSA01_*.tsv` files
2. Create `tests/explore/filter-study-OSA01.spec.ts` (2 lines — see Step 3)
3. Run `npx playwright test`

### Assert stats bar
```typescript
const stats = await explorePage.getStats();
expect(stats.cases).toBe(tsvData.cases.count);
expect(stats.samples).toBe(tsvData.samples.count);
expect(stats.studies).toBe(1);
```

### Assert query tag appears
```typescript
expect(await explorePage.hasActiveTag(tsvData.study.designation)).toBe(true);
```

### Assert table row count
```typescript
await explorePage.switchTab('Cases');
expect(await explorePage.getTotalRowCount()).toBe(tsvData.cases.count);
```

### Run against a different environment
```bash
BASE_URL=https://staging.caninecommons.cancer.gov npx playwright test
```
