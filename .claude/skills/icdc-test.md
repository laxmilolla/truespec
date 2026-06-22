# ICDC Test Generation Skill

## Purpose
Generate Playwright TypeScript test specs for the ICDC Canine Commons (https://caninecommons.cancer.gov) from a user story.

## Trigger phrases
- "write a test for …"
- "generate a spec for …"
- "add a test that verifies …"
- "create a Playwright test for …"

---

## MANDATORY WORKFLOW — follow every step, no exceptions

### Step 1 — Read the TSV data FIRST
Read `Data/{studyId}_*.tsv` files relevant to the user story.
Never hardcode a count or value that can be derived from a TSV file.

### Step 2 — Check the Object Repository
Read `repository/explore.repo.ts` and check:
- Is the accordion label already in `filterPanel.labels`?
- Is the selector already defined?

If YES to both → go to Step 4.
If NO → go to Step 3.

### Step 3 — Verify on live site, then update repo
1. Navigate to `https://caninecommons.cancer.gov/#/explore`
2. Dismiss the Warning modal (click Continue)
3. Find the exact accordion label text in the DOM
4. Add it to `ExploreRepo.filterPanel.labels` in `repository/explore.repo.ts`
5. Add the TSV column → label mapping in `helpers/filterConfig.ts`
6. Add any new selectors to `repository/explore.repo.ts`
7. Add any new page actions to `pages/ExplorePage.ts`
NEVER add selectors or labels anywhere else.

### Step 4 — Write the spec
Create `tests/explore/{feature-name}.spec.ts`.

**For a new study** (e.g. OSA01):
```typescript
import { test } from '../../fixtures/base.fixture';
import { registerStudyFilterTests } from './studyFilterSuite';

test.use({ studyId: 'OSA01' });
registerStudyFilterTests(test);
```

**For a new feature test:**
```typescript
import { test, expect } from '../../fixtures/base.fixture';
import { ExploreRepo } from '../../repository/explore.repo';

test.describe('Explore page – <scenario>', () => {
  test('<what it verifies>', async ({ explorePage, tsvData }) => {
    await explorePage.filterByStudy(tsvData.study.designation);
    const stats = await explorePage.getStats();
    expect(stats.cases).toBe(tsvData.cases.count);
  });
});
```

### Step 5 — Run the tests (MANDATORY before committing)
```bash
npx playwright test <spec-file> --headed
```
Fix ALL failures before proceeding. Do not commit a failing test.

### Step 6 — Commit only when green
```bash
git add .
git commit -m "test: <what this tests>"
git push
```

---

## Architecture

```
.
├── Data/                          # TSV files — source of truth (committed to repo)
├── repository/
│   ├── base.repo.ts               # Selectors shared across all pages (modal, nav)
│   └── explore.repo.ts            # ALL Explore page selectors + verified labels
├── pages/
│   ├── BasePage.ts                # Modal dismiss, navigation helpers
│   └── ExplorePage.ts             # All Explore page actions — tests call only this
├── helpers/
│   ├── tsvParser.ts               # Reads TSV → returns StudyExpected
│   └── filterConfig.ts            # Maps TSV column names → repo label constants
├── fixtures/
│   └── base.fixture.ts            # Wires studyId + explorePage + tsvData into every test
└── tests/
    └── explore/
        ├── studyFilterSuite.ts    # Shared 7-test suite (not a spec file)
        ├── filter-study-OSA04.spec.ts
        └── filter-study.spec.ts   # Only runs when STUDY_ID env var is set
```

## Design rules (non-negotiable)

| Rule | Detail |
|------|--------|
| Zero selectors in tests | All selectors live in `repository/*.repo.ts` |
| Zero hardcoded values | All counts/names come from `helpers/tsvParser.ts` |
| Zero hardcoded labels | All accordion labels live in `ExploreRepo.filterPanel.labels` |
| Repo first | Always check/update repo BEFORE writing the test |
| Verify on live site | Every new label/selector must be confirmed on live site |
| Run before commit | Every generated test must pass before committing |
| Modal handled once | `base.fixture.ts` dismisses before every test |

---

## Available ExplorePage methods

```typescript
// Navigation
await explorePage.open()

// Stats bar
await explorePage.getStats()           // → { cases, samples, studies, programs, ... }

// Filtering — pass TSV column name, label resolved from repo automatically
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

// Data table — use repo tab name constants
await explorePage.switchTab(ExploreRepo.dataTable.tabNames.cases)
await explorePage.switchTab(ExploreRepo.dataTable.tabNames.samples)
await explorePage.getTotalRowCount()
await explorePage.getVisibleRowCount()
await explorePage.getVisibleRows()      // → [{ colHeader: cellValue }]
```

## tsvData shape

```typescript
tsvData.studyId                        // 'OSA04'
tsvData.study.designation              // 'OSA04'
tsvData.cases.count                    // number of cases
tsvData.samples.count                  // number of samples
tsvData.demographics.breeds            // { 'Golden Retriever': 3, ... }
tsvData.demographics.sexes             // { 'Male': 4, 'Female': 3 }
tsvData.diagnosis.diseases             // { 'Osteosarcoma': 7 }
tsvData.diagnosis.primarySites         // { 'Bone (Appendicular)': 7 }
```

## Adding a new filter — checklist

- [ ] Verify label on live site
- [ ] Add to `ExploreRepo.filterPanel.labels` in `explore.repo.ts`
- [ ] Add TSV column → label mapping in `filterConfig.ts`
- [ ] Add convenience method to `ExplorePage.ts` if needed
- [ ] Write the spec
- [ ] Run and confirm green
- [ ] Commit

## Run against different environments
```bash
BASE_URL=https://staging.caninecommons.cancer.gov npx playwright test
STUDY_ID=OSA01 npx playwright test filter-study.spec.ts
```
