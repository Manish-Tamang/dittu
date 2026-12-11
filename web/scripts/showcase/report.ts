import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { CloneManifest, ReportResult, Scores } from './types.ts';

const DESKTOP = 1440;
const MOBILE = 390;
const HOME_ROUTES = new Set(['/', '/home']);

function readJson<T>(file: string): T | undefined {
  try {
    return JSON.parse(readFileSync(file, 'utf8')) as T;
  } catch {
    return undefined;
  }
}

export function readManifest(dir: string): CloneManifest {
  return readJson<CloneManifest>(join(dir, 'dittu.json')) ?? {};
}

export function readResults(dir: string): ReportResult[] {
  return readJson<{ results: ReportResult[] }>(join(dir, 'report/report.json'))?.results ?? [];
}

const asPercent = (score: number) => Math.round(score * 10000) / 100;

function scoreAt(results: readonly ReportResult[], width: number): number | null {
  const atWidth = results.filter((result) => result.width === width);
  const home = atWidth.filter((result) => HOME_ROUTES.has(result.route));
  const pool = home.length > 0 ? home : atWidth;
  const pick = pool.find((result) => result.target === 'preview') ?? pool[0];
  return pick ? asPercent(pick.diff.score) : null;
}

export function summarizeScores(results: readonly ReportResult[]): Scores {
  const built = results.filter((result) => result.target !== 'preview').map((result) => result.diff.score);
  return {
    desktop: scoreAt(results, DESKTOP),
    mobile: scoreAt(results, MOBILE),
    built: built.length > 0 ? asPercent(Math.min(...built)) : null,
  };
}
