/**
 * tsvParser.ts
 *
 * Reads TSV files from the Data/ directory and computes expected values
 * used as ground-truth assertions in test specs.
 *
 * STUDY-AGNOSTIC: all public functions accept a studyId (e.g. 'OSA04', 'OSA01').
 * Files are auto-discovered by the pattern Data/{studyId}_*.tsv — no filenames
 * are hardcoded. Drop in new TSV files and the parser picks them up automatically.
 *
 * Design principle: tests contain ZERO hardcoded values – all come from here.
 */

import fs from 'fs';
import path from 'path';

const DATA_DIR = path.resolve(__dirname, '..', 'Data');

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function tsvPath(studyId: string, suffix: string): string {
  return path.join(DATA_DIR, `${studyId}_${suffix}.tsv`);
}

function fileExists(p: string): boolean {
  return fs.existsSync(p);
}

function readTsv(filePath: string): Record<string, string>[] {
  if (!fileExists(filePath)) return [];
  const raw = fs.readFileSync(filePath, 'utf-8');
  const lines = raw.split('\n').filter((l) => l.trim() !== '');
  const headers = lines[0].split('\t').map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const cols = line.split('\t').map((c) => c.trim());
    const row: Record<string, string> = {};
    headers.forEach((h, i) => { row[h] = cols[i] ?? ''; });
    return row;
  });
}

function readTsvForStudy(studyId: string, suffix: string): Record<string, string>[] {
  return readTsv(tsvPath(studyId, suffix));
}

function countBy(rows: Record<string, string>[], column: string): Record<string, number> {
  return rows.reduce((acc, row) => {
    const val = row[column] ?? '(blank)';
    acc[val] = (acc[val] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>);
}

// ---------------------------------------------------------------------------
// Auto-discovery
// ---------------------------------------------------------------------------

/**
 * Returns all TSV file suffixes found for a given studyId.
 * e.g. for 'OSA04' → ['case', 'sample', 'demographic', 'diagnosis', 'study', ...]
 */
export function discoverTsvSuffixes(studyId: string): string[] {
  const prefix = `${studyId}_`;
  return fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.startsWith(prefix) && f.endsWith('.tsv'))
    .map((f) => f.slice(prefix.length, -4));   // strip prefix and .tsv
}

// ---------------------------------------------------------------------------
// Per-entity parsers (all accept studyId)
// ---------------------------------------------------------------------------

export interface CaseSummary {
  count: number;
  ids: string[];
}

export function parseCases(studyId: string): CaseSummary {
  const rows = readTsvForStudy(studyId, 'case').filter((r) => r['type'] === 'case');
  return { count: rows.length, ids: rows.map((r) => r['case_id']) };
}

export interface SampleSummary {
  count: number;
  tumorCount: number;
  normalCount: number;
  ids: string[];
}

export function parseSamples(studyId: string): SampleSummary {
  const rows = readTsvForStudy(studyId, 'sample').filter((r) => r['type'] === 'sample');
  return {
    count: rows.length,
    tumorCount: rows.filter((r) => r['general_sample_pathology'] === 'Malignant').length,
    normalCount: rows.filter((r) => r['general_sample_pathology'] === 'Normal').length,
    ids: rows.map((r) => r['sample_id']),
  };
}

export interface DemographicSummary {
  breeds: Record<string, number>;
  sexes: Record<string, number>;
  neuteredCount: number;
  notNeuteredCount: number;
  ageRange: [number, number];
}

export function parseDemographics(studyId: string): DemographicSummary {
  const rows = readTsvForStudy(studyId, 'demographic').filter((r) => r['type'] === 'demographic');
  const ages = rows.map((r) => parseInt(r['patient_age_at_enrollment'], 10)).filter((n) => !isNaN(n));
  const neuteredCount = rows.filter((r) => r['neutered_indicator'] === 'Yes').length;
  return {
    breeds: countBy(rows, 'breed'),
    sexes: countBy(rows, 'sex'),
    neuteredCount,
    notNeuteredCount: rows.length - neuteredCount,
    ageRange: ages.length ? [Math.min(...ages), Math.max(...ages)] : [0, 0],
  };
}

export interface DiagnosisSummary {
  diseases: Record<string, number>;
  primarySites: Record<string, number>;
  stages: Record<string, number>;
  responses: Record<string, number>;
}

export function parseDiagnosis(studyId: string): DiagnosisSummary {
  const rows = readTsvForStudy(studyId, 'diagnosis').filter((r) => r['type'] === 'diagnosis');
  return {
    diseases: countBy(rows, 'disease_term'),
    primarySites: countBy(rows, 'primary_disease_site'),
    stages: countBy(rows, 'stage_of_disease'),
    responses: countBy(rows, 'best_response'),
  };
}

export interface StudySummary {
  designation: string;
  program: string;
  type: string;
  name: string;
}

export function parseStudy(studyId: string): StudySummary {
  const rows = readTsvForStudy(studyId, 'study');
  const row = rows.find((r) => r['type'] === 'study') ?? {};
  return {
    designation: row['clinical_study_designation'] ?? studyId,
    program: row['program.program_acronym'] ?? '',
    type: row['clinical_study_type'] ?? '',
    name: row['clinical_study_name'] ?? '',
  };
}

export interface PublicationSummary {
  count: number;
  titles: string[];
}

export function parsePublications(studyId: string): PublicationSummary {
  const rows = readTsvForStudy(studyId, 'publication').filter((r) => r['type'] === 'publication');
  return { count: rows.length, titles: rows.map((r) => r['publication_title']) };
}

// ---------------------------------------------------------------------------
// Convenience: everything in one call
// ---------------------------------------------------------------------------

export interface StudyExpected {
  studyId: string;
  cases: CaseSummary;
  samples: SampleSummary;
  demographics: DemographicSummary;
  diagnosis: DiagnosisSummary;
  study: StudySummary;
  publications: PublicationSummary;
  /** All TSV suffixes found on disk for this study */
  availableTsvs: string[];
}

export function getStudyExpected(studyId: string): StudyExpected {
  return {
    studyId,
    cases: parseCases(studyId),
    samples: parseSamples(studyId),
    demographics: parseDemographics(studyId),
    diagnosis: parseDiagnosis(studyId),
    study: parseStudy(studyId),
    publications: parsePublications(studyId),
    availableTsvs: discoverTsvSuffixes(studyId),
  };
}

// Backwards-compatible alias
export type OSA04Expected = StudyExpected;
export const getOSA04Expected = (): StudyExpected => getStudyExpected('OSA04');
