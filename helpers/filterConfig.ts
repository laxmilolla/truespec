/**
 * filterConfig.ts
 *
 * Maps TSV column names → verified UI accordion labels from explore.repo.ts.
 *
 * WHY: ExplorePage.filterBy() accepts a TSV column name (e.g. 'disease_term')
 * and needs to resolve it to the exact UI accordion label (e.g. 'Diagnosis').
 * Labels are verified constants in ExploreRepo.filterPanel.labels — never hardcoded here.
 *
 * TO ADD A NEW FILTER:
 *   1. Verify the accordion label on the live site
 *   2. Add it to ExploreRepo.filterPanel.labels in explore.repo.ts
 *   3. Add the TSV column → label mapping below
 */

import { ExploreRepo } from '../repository/explore.repo';

const { labels } = ExploreRepo.filterPanel;

// ---------------------------------------------------------------------------
// TSV column name → UI accordion label
// ---------------------------------------------------------------------------
const COLUMN_TO_LABEL: Record<string, string> = {
  // Study / Program
  'clinical_study_designation': labels.study,
  'program.program_acronym':    labels.program,
  'clinical_study_type':        labels.studyType,

  // Case demographics
  'breed':                      labels.breed,
  'sex':                        labels.sex,
  'neutered_indicator':         labels.neuteredStatus,

  // Diagnosis
  'disease_term':               labels.diagnosis,
  'primary_disease_site':       labels.primaryDiseaseSite,
  'stage_of_disease':           labels.stageOfDisease,
  'best_response':              labels.responseToTreatment,

  // Samples
  'general_sample_pathology':   labels.samplePathology,
  'summarized_sample_type':     labels.sampleType,
  'physical_sample_type':       labels.sampleType,
  'sample_site':                labels.sampleSite,
};

/**
 * Returns the verified UI accordion label for a given TSV column name.
 * Falls back to auto-derived title-case if no mapping exists.
 */
export function getUiLabel(column: string): string {
  return COLUMN_TO_LABEL[column] ?? toTitleCase(column);
}

function toTitleCase(column: string): string {
  return column
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
