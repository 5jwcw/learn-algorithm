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
  /** 載入層級錯誤（未匯出 solution / 匯入失敗）；有值則 results 為空 */
  error?: string;
  results: TsCaseResult[];
  /** 是否全部用例通過 */
  passed: boolean;
}

/** 載入一題的測例與解法（與 SQL 題一致：語意散在 dir 下的各檔案） */
async function loadAssets(dir: string): Promise<{
  cases: TsCase[];
  solution: TsSolution | null;
  compare: TsComparator;
  error?: string;
}> {
  const casesMod = await import(pathToFileURL(join(dir, 'cases.ts')).href);
  const cases: TsCase[] = casesMod.cases ?? [];

  let solution: TsSolution | null = null;
  let compare: TsComparator = deepEqual;
  let error: string | undefined;
  try {
    const mod = await import(pathToFileURL(join(dir, 'solution.ts')).href);
    if (typeof mod.solution === 'function') solution = mod.solution;
    else error = 'solution.ts 未匯出 solution 函式';
    if (typeof mod.compare === 'function') compare = mod.compare;
  } catch (err) {
    error = (err as Error).message;
  }

  return { cases, solution, compare, error };
}

/**
 * 真實運行一道 TS 題：對每個測試用例呼叫 solution，
 * 比對回傳值與 expected，逐例判定 PASS/FAIL。
 * 既然指定要跑，就直接跑；未匯出 / 匯入錯都當錯誤回報（不再略過）。
 */
export async function runTsProblem(p: ProblemMeta): Promise<TsRunResult> {
  const { cases, solution, compare, error } = await loadAssets(p.dir);
  if (error || !solution) {
    return { error: error ?? 'solution.ts 未匯出 solution 函式', results: [], passed: false };
  }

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

  return { results, passed: results.length > 0 && results.every((r) => r.passed) };
}
