import { deepEqual } from './equal.ts';
import type { TsProblem } from './types.ts';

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
  results: TsCaseResult[];
  /** 是否全部用例通過 */
  passed: boolean;
}

/**
 * 真實運行一道 TS 題：對每個測試用例呼叫 solution，
 * 比對回傳值與 expected，逐例判定 PASS/FAIL。
 */
export function runTsProblem(problem: TsProblem): TsRunResult {
  const compare = problem.compare ?? deepEqual;
  const results: TsCaseResult[] = [];

  problem.cases.forEach((c, i) => {
    const name = c.name ?? `case #${i + 1}`;
    const start = process.hrtime.bigint();
    try {
      const actual = problem.solution(...c.input);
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

  return { results, passed: results.every((r) => r.passed) };
}
