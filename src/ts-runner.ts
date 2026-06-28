import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { deepEqual } from './equal.ts';
import type { ProblemMeta, TsCase, TsComparator, TsSolution } from './types.ts';

export interface TsCaseResult {
  name: string;
  passed: boolean;
  input: unknown[];
  actual: unknown;
  expected: unknown;
  /** 執行期錯誤訊息（若有） */
  error?: string;
  elapsedMs: number;
}

export interface TsRunResult {
  /** solution.ts 是否有匯出 solution 函式（尚未作答則為 false） */
  available: boolean;
  results: TsCaseResult[];
  /** 是否全部用例通過 */
  passed: boolean;
}

/** 載入一題的測例與解法（與 SQL 題一致：語意散在 dir 下的各檔案） */
async function loadAssets(dir: string): Promise<{
  cases: TsCase[];
  solution: TsSolution | null;
  compare: TsComparator;
}> {
  const casesMod = await import(pathToFileURL(join(dir, 'cases.ts')).href);
  const cases: TsCase[] = casesMod.cases ?? [];

  let solution: TsSolution | null = null;
  let compare: TsComparator = deepEqual;
  try {
    const mod = await import(pathToFileURL(join(dir, 'solution.ts')).href);
    if (typeof mod.solution === 'function') solution = mod.solution;
    if (typeof mod.compare === 'function') compare = mod.compare;
  } catch {
    solution = null;
  }

  return { cases, solution, compare };
}

/**
 * 真實運行一道 TS 題：對每個測試用例呼叫 solution，
 * 比對回傳值與 expected，逐例判定 PASS/FAIL。
 * 與 SQL 題對齊：solution 由 dir 下的 solution.ts 載入，未作答則 available=false。
 */
export async function runTsProblem(p: ProblemMeta): Promise<TsRunResult> {
  const { cases, solution, compare } = await loadAssets(p.dir);
  if (!solution) return { available: false, results: [], passed: false };

  const results: TsCaseResult[] = [];
  cases.forEach((c, i) => {
    const name = c.name ?? `case #${i + 1}`;
    const start = process.hrtime.bigint();
    try {
      const actual = solution(...c.input);
      const elapsedMs = Number(process.hrtime.bigint() - start) / 1e6;
      results.push({
        name,
        passed: compare(actual, c.expected),
        input: c.input,
        actual,
        expected: c.expected,
        elapsedMs,
      });
    } catch (err) {
      const elapsedMs = Number(process.hrtime.bigint() - start) / 1e6;
      results.push({
        name,
        passed: false,
        input: c.input,
        actual: undefined,
        expected: c.expected,
        error: (err as Error).message,
        elapsedMs,
      });
    }
  });

  return { available: true, results, passed: results.every((r) => r.passed) };
}
