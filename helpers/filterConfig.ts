/**
 * filterConfig.ts
 *
 * Derives the UI accordion labels from the TSV file column names.
 *
 * WHY: The Explore page filter panel headings are not constant – they mirror
 * the data columns present in the TSV files loaded for a given study.
 * This module reads those column names at runtime and produces the labels
 * that the UI is expected to render, so test code never hardcodes them.
 *
 * CONVENTION: ICDC renders column names in the UI with title-case and
 * underscores replaced by spaces (e.g. "primary_disease_site" → "Primary Disease Site").
 * A thin override map handles any cases where the UI deviates from that rule.
 */

import fs from 'fs';
import path from 'path';

export const DATA_DIR = path.resolve(__dirname, '..', 'Data');

// ---------------------------------------------------------------------------
// Column → UI label override table
// Add an entry here only when the UI label does NOT follow the auto-rule.
// ---------------------------------------------------------------------------
// VERIFIED against live site caninecommons.cancer.gov on 2026-06-16
// Only entries that differ from the auto-rule (snake_case → Title Case) are needed.
const LABEL_OVERRIDES: Record<string, string> = {
  // Study/Program filters
  clinical_study_designation: 'Study',           // UI shows "Study" not "Clinical Study Designation"
  'program.program_acronym':  'Program',          // UI shows "Program" not "Programs"
  clinical_study_type:        'Study Type',

  // Case demographic filters
  breed:                      'Breed',
  sex:                        'Sex',
  neutered_indicator:         'Neutered Status',  // UI shows "Neutered Status" not "Neutered Indicator"
  patient_age_at_enrollment:  'Age',

  // Diagnosis filters
  disease_term:               'Diagnosis',
  primary_disease_site:       'Primary Disease Site',
  stage_of_disease:           'Stage of Disease',
  best_response:              'Response to Treatment', // UI shows "Response to Treatment" not "Best Response"

  // Sample filters
  general_sample_pathology:   'Sample Pathology',
  summarized_sample_type:     'Sample Type',
  physical_sample_type:       'Sample Type',      // maps to same accordion as summarized
  sample_site:                'Sample Site',
};

/**
 * Converts a TSV column name to a UI accordion label using the auto-rule
 * (title-case, underscores → spaces), unless an override is defined.
 */
function columnToLabel(column: string): string {
  if (LABEL_OVERRIDES[column]) return LABEL_OVERRIDES[column];
  return column
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// ---------------------------------------------------------------------------
// TSV column reader
// ---------------------------------------------------------------------------

function getTsvColumns(filename: string): string[] {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) return [];
  const firstLine = fs.readFileSync(filePath, 'utf-8').split('\n')[0];
  return firstLine.split('\t').map((c) => c.trim()).filter(Boolean);
}

/**
 * Auto-discovers all TSV files for a given studyId and returns their column names.
 */
function getAllColumnsForStudy(studyId: string): string[] {
  const all: string[] = [];
  const seen = new Set<string>();
  const files = fs.readdirSync(DATA_DIR).filter(
    (f) => f.startsWith(`${studyId}_`) && f.endsWith('.tsv')
  );
  for (const file of files) {
    for (const col of getTsvColumns(file)) {
      if (!seen.has(col)) { seen.add(col); all.push(col); }
    }
  }
  return all;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export interface FilterMapping {
  /** The TSV column name (e.g. "breed") */
  column: string;
  /** The UI accordion label as rendered (e.g. "Breed") */
  uiLabel: string;
}

/**
 * Returns all filterable columns for the given studyId's TSV files,
 * each paired with its expected UI accordion label.
 *
 * Auto-discovers TSV files from Data/{studyId}_*.tsv — no filenames hardcoded.
 * The "type" and foreign-key columns are excluded.
 */
export function getFilterMappings(studyId = 'OSA04'): FilterMapping[] {
  const tsvFiles = fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.startsWith(`${studyId}_`) && f.endsWith('.tsv'));

  // Columns that are IDs/foreign-keys and are never shown as UI filters
  const EXCLUDED = new Set([
    'type', 'case_id', 'sample_id', 'demographic_id', 'diagnosis_id',
    'clinical_study_id', 'enrollment_id', 'cohort.cohort_id', 'case.case_id',
    'visit.visit_id', 'study.clinical_study_designation', 'program.program_acronym',
    'patient_id', 'patient_first_name', 'additional_breed_detail',
    'date_of_birth', 'date_of_sample_collection', 'sample_chronology',
    'date_of_diagnosis', 'date_of_histology_confirmation',
    'histology_cytopathology', 'pathology_report', 'treatment_data',
    'follow_up_data', 'concurrent_disease', 'concurrent_disease_type',
    'molecular_subtype', 'specific_sample_pathology', 'comment',
    'percentage_tumor', 'length_of_tumor', 'width_of_tumor', 'volume_of_tumor',
    'tumor_grade', 'necropsy_sample', 'tumor_sample_origin', 'sample_site',
    'sample_preservation', 'date_of_iacuc_approval', 'dates_of_conduct',
    'accession_id', 'study_disposition', 'arm_id', 'study_arm.arm_id',
    'clinical_study_name', 'clinical_study_description',
  ]);

  // Study-level filter columns to surface first (controls rendering order)
  const PRIORITY_COLUMNS = [
    'program.program_acronym',
    'clinical_study_designation',
    'clinical_study_type',
  ];

  const seen = new Set<string>();
  const mappings: FilterMapping[] = [];

  // Priority columns first
  for (const col of PRIORITY_COLUMNS) {
    if (!EXCLUDED.has(col) && !seen.has(col)) {
      seen.add(col);
      mappings.push({ column: col, uiLabel: columnToLabel(col) });
    }
  }

  // Then remaining columns from each TSV
  for (const file of tsvFiles) {
    const cols = getTsvColumns(file);
    for (const col of cols) {
      if (!EXCLUDED.has(col) && !seen.has(col)) {
        seen.add(col);
        mappings.push({ column: col, uiLabel: columnToLabel(col) });
      }
    }
  }

  return mappings;
}

/**
 * Look up the UI label for a given TSV column name.
 * Returns the auto-derived label if no entry found (never throws).
 */
export function getUiLabel(column: string): string {
  return LABEL_OVERRIDES[column] ?? columnToLabel(column);
}

/**
 * Convenience map: column → uiLabel, built from TSV files for the given studyId.
 * Defaults to OSA04 for backwards compatibility.
 */
export function buildFilterLabels(studyId = 'OSA04'): Record<string, string> {
  const result: Record<string, string> = {};
  for (const { column, uiLabel } of getFilterMappings(studyId)) {
    result[column] = uiLabel;
  }
  return result;
}

// Backwards-compatible static export (OSA04)
export const FILTER_LABELS: Record<string, string> = buildFilterLabels('OSA04');
