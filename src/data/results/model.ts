/**
 * Pure model for published step results: validation of the hand-written source
 * file and the split into a page summary and a lazily fetched detail payload.
 * No Astro or Vite imports here, so it stays usable from any context.
 */

export const resultCategories = ['primary', 'cadet', 'junior', 'senior'] as const;
export type ResultCategory = (typeof resultCategories)[number];

export const resultLanguages = ['fr', 'nl', 'de', 'en'] as const;
export type ResultLanguage = (typeof resultLanguages)[number];

export interface ResultTaskSource {
  id: string;
  maxScore: number;
  /** Path after `/{locale}/a/` on beOI Lab, when the task is published there. */
  labSlug?: string;
  name: Record<ResultLanguage, string>;
}

export interface ResultCategorySource {
  /** Score (decimal allowed, as a string key) -> number of participants with that score. */
  scoreCounts: Record<string, number>;
  /** Task id -> average score on that task (same unit as the task's maxScore). */
  taskAverages: Record<string, number>;
}

export interface ResultsSource {
  contest: string;
  publishedOn: string;
  maxScore: number;
  languages: Record<ResultLanguage, number>;
  tasks: ResultTaskSource[];
  categories: Record<ResultCategory, ResultCategorySource>;
}

/** Rendered into the page (works without JavaScript). */
export interface ResultsSummary {
  total: number;
  categories: Record<ResultCategory, number>;
  languages: Record<ResultLanguage, number>;
}

/** Fetched the first time the panel opens. */
export interface ResultsDetail {
  maxScore: number;
  tasks: ResultTaskSource[];
  categories: Record<
    ResultCategory,
    {
      /** [score, count] pairs, highest score first. */
      scoreCounts: [number, number][];
      taskAverages: Record<string, number>;
    }
  >;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/** Throws an Error naming `file` and the problem when `raw` is not a valid results file. */
export function validateResults(raw: unknown, file: string): ResultsSource {
  const fail = (problem: string): never => {
    throw new Error(`Invalid results file ${file}: ${problem}`);
  };

  if (!isRecord(raw)) return fail('expected a JSON object');
  if (typeof raw.contest !== 'string' || !raw.contest) fail('"contest" must be a non-empty string');
  if (typeof raw.publishedOn !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(raw.publishedOn)) {
    fail('"publishedOn" must be a YYYY-MM-DD date');
  }
  if (!isFiniteNumber(raw.maxScore) || raw.maxScore <= 0) fail('"maxScore" must be a positive number');
  const maxScore = raw.maxScore as number;

  if (!isRecord(raw.languages)) return fail('"languages" must be an object');
  for (const key of Object.keys(raw.languages)) {
    if (!(resultLanguages as readonly string[]).includes(key)) fail(`unknown language "${key}"`);
  }
  for (const lang of resultLanguages) {
    if (!isCount(raw.languages[lang])) fail(`languages.${lang} must be a non-negative integer`);
  }

  if (!Array.isArray(raw.tasks) || raw.tasks.length === 0) fail('"tasks" must be a non-empty array');
  const taskIds = new Set<string>();
  const taskMax = new Map<string, number>();
  for (const task of raw.tasks as unknown[]) {
    if (!isRecord(task) || typeof task.id !== 'string' || !task.id) fail('every task needs a string "id"');
    const t = task as Record<string, unknown>;
    const id = t.id as string;
    if (taskIds.has(id)) fail(`duplicate task id "${id}"`);
    taskIds.add(id);
    if (!isFiniteNumber(t.maxScore) || t.maxScore <= 0) fail(`task ${id}: "maxScore" must be a positive number`);
    taskMax.set(id, t.maxScore as number);
    if (t.labSlug !== undefined && (typeof t.labSlug !== 'string' || !t.labSlug)) {
      fail(`task ${id}: "labSlug" must be a non-empty string when present`);
    }
    if (!isRecord(t.name)) return fail(`task ${id}: "name" must be an object`);
    for (const lang of resultLanguages) {
      const label = t.name[lang];
      if (typeof label !== 'string' || !label.trim()) fail(`task ${id}: missing name translation "${lang}"`);
    }
  }

  if (!isRecord(raw.categories)) return fail('"categories" must be an object');
  for (const key of Object.keys(raw.categories)) {
    if (!(resultCategories as readonly string[]).includes(key)) fail(`unknown category "${key}"`);
  }
  for (const cat of resultCategories) {
    const entry = raw.categories[cat];
    if (!isRecord(entry)) return fail(`category "${cat}" is missing`);
    if (!isRecord(entry.scoreCounts)) return fail(`${cat}: "scoreCounts" must be an object`);
    for (const [score, count] of Object.entries(entry.scoreCounts)) {
      const value = Number(score);
      if (score.trim() === '' || !Number.isFinite(value)) fail(`${cat}: score key "${score}" is not a number`);
      if (value < 0 || value > maxScore) fail(`${cat}: score ${score} is outside 0..${maxScore}`);
      if (!isCount(count)) fail(`${cat}: count for score ${score} must be a non-negative integer`);
    }
    if (!isRecord(entry.taskAverages)) return fail(`${cat}: "taskAverages" must be an object`);
    for (const id of Object.keys(entry.taskAverages)) {
      if (!taskIds.has(id)) fail(`${cat}: taskAverages has unknown task id "${id}"`);
    }
    for (const id of taskIds) {
      const avg = entry.taskAverages[id];
      if (!isFiniteNumber(avg)) fail(`${cat}: missing average for task "${id}"`);
      if ((avg as number) < 0 || (avg as number) > (taskMax.get(id) as number)) {
        fail(`${cat}: average ${avg} for task "${id}" is outside 0..${taskMax.get(id)}`);
      }
    }
  }

  return raw as unknown as ResultsSource;
}

function participantCount(scoreCounts: Record<string, number>): number {
  return Object.values(scoreCounts).reduce((sum, n) => sum + n, 0);
}

export function summarizeResults(source: ResultsSource): ResultsSummary {
  const categories = {} as Record<ResultCategory, number>;
  let total = 0;
  for (const cat of resultCategories) {
    categories[cat] = participantCount(source.categories[cat].scoreCounts);
    total += categories[cat];
  }
  return { total, categories, languages: { ...source.languages } };
}

export function detailResults(source: ResultsSource): ResultsDetail {
  const categories = {} as ResultsDetail['categories'];
  for (const cat of resultCategories) {
    const { scoreCounts, taskAverages } = source.categories[cat];
    categories[cat] = {
      scoreCounts: Object.entries(scoreCounts)
        .map(([score, count]): [number, number] => [Number(score), count])
        .filter(([, count]) => count > 0)
        .sort((a, b) => b[0] - a[0]),
      taskAverages: { ...taskAverages },
    };
  }
  return { maxScore: source.maxScore, tasks: source.tasks, categories };
}
