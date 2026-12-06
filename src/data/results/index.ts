import {
  detailResults,
  summarizeResults,
  validateResults,
  type ResultsDetail,
  type ResultsSummary,
} from './model';

export * from './model';

/**
 * One JSON file per step id (e.g. `step-initial.json`) in this folder.
 * Its existence enables the "Results & stats" button; see README.md.
 */
const files = import.meta.glob<unknown>('./*.json', { eager: true, import: 'default' });

const detailsByStep = new Map<string, ResultsDetail>();
const summariesByStep = new Map<string, ResultsSummary>();

for (const [path, raw] of Object.entries(files)) {
  const stepId = path.replace(/^\.\//, '').replace(/\.json$/, '');
  const source = validateResults(raw, `src/data/results/${stepId}.json`);
  summariesByStep.set(stepId, summarizeResults(source));
  detailsByStep.set(stepId, detailResults(source));
}

export function resultsStepIds(): string[] {
  return [...detailsByStep.keys()];
}

export function getResultsDetail(stepId: string): ResultsDetail | undefined {
  return detailsByStep.get(stepId);
}

/** Props for StepSection: summary + URL of the lazily fetched detail asset. */
export function getStepResults(
  stepId: string,
): { summary: ResultsSummary; detailUrl: string } | undefined {
  const summary = summariesByStep.get(stepId);
  if (!summary) return undefined;
  return { summary, detailUrl: `/results/${stepId}.json` };
}
