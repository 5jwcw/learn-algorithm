import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import { Kysely } from 'kysely';
import { PGliteDialect } from './pglite-dialect.ts';
import { deepEqual } from './equal.ts';
import type { Row, SqlCase, SqlProblem } from './types.ts';

/** 要跑哪種 SQL 解：原生 SQL（solution.sql）或 Kysely（solution.ts） */
export type SqlVariant = 'sql' | 'kysely';

/** 單一 case 的結果 */
export interface CaseOutcome {
  name: string;
  passed: boolean;
  actual: Row[];
  expected: Row[];
  error?: string;
}

/** 一種解法跑完所有 case 的結果 */
export interface SqlSolutionRun {
  variant: SqlVariant;
  /** 載入層級錯誤（檔案缺失 / 尚未作答 / 未匯出 solution）；有值則 outcomes 為空 */
  error?: string;
  outcomes: CaseOutcome[];
  passed: boolean;
}

type KyselySolution = (db: Kysely<any>) => Promise<Row[]>;

/** 去掉 SQL 註解與空白後是否還有實際語句（判斷書寫區是否「尚未作答」） */
function hasSqlStatement(sql: string): boolean {
  const stripped = sql
    .replace(/\/\*[\s\S]*?\*\//g, '') // 區塊註解 /* ... */
    .split('\n')
    .map((line) => line.replace(/--.*$/, '')) // 行註解 --
    .join('\n')
    .trim();
  return stripped.length > 0;
}

async function loadCases(p: SqlProblem): Promise<SqlCase[]> {
  const casesMod = await import(pathToFileURL(join(p.dir, 'cases.ts')).href);
  return casesMod.cases ?? [];
}

/** 對單一 case：建庫 → 灌 seed → 跑 → 比對 expected */
async function runCase(
  c: SqlCase,
  run: (pg: PGlite) => Promise<Row[]>,
): Promise<CaseOutcome> {
  const pg = new PGlite();
  try {
    await pg.exec(c.seed);
    const actual = await run(pg);
    return { name: c.name, passed: deepEqual(actual, c.expected), actual, expected: c.expected };
  } catch (err) {
    return {
      name: c.name,
      passed: false,
      actual: [],
      expected: c.expected,
      error: (err as Error).message,
    };
  } finally {
    await pg.close();
  }
}

/** 載入指定解法的執行函式；無法載入（缺檔 / 尚未作答 / 未匯出）則回傳 error 訊息 */
async function loadRunner(
  p: SqlProblem,
  variant: SqlVariant,
): Promise<{ run?: (pg: PGlite) => Promise<Row[]>; error?: string }> {
  if (variant === 'sql') {
    let raw: string;
    try {
      raw = readFileSync(join(p.dir, 'solution.sql'), 'utf8').trim();
    } catch {
      return { error: 'solution.sql 不存在' };
    }
    if (!hasSqlStatement(raw)) return { error: 'solution.sql 尚未作答（書寫區僅註解）' };
    return { run: async (pg) => (await pg.query<Row>(raw)).rows };
  }

  // variant === 'kysely'：既然指定要跑，就直接跑；未匯出 / 匯入錯都當錯誤回報。
  let mod: { solution?: unknown };
  try {
    mod = await import(pathToFileURL(join(p.dir, 'solution.ts')).href);
  } catch (err) {
    return { error: (err as Error).message };
  }
  if (typeof mod.solution !== 'function') return { error: 'solution.ts 未匯出 solution 函式' };
  const solution = mod.solution as KyselySolution;
  return { run: async (pg) => solution(new Kysely<any>({ dialect: new PGliteDialect(pg) })) };
}

/** 跑一題「指定一種」SQL 解：不再兩種都跑、也不再略過未作答（未作答即報錯） */
export async function runSqlSolution(
  p: SqlProblem,
  variant: SqlVariant,
): Promise<SqlSolutionRun> {
  const cases = await loadCases(p);
  const { run, error } = await loadRunner(p, variant);
  if (error || !run) {
    return { variant, error: error ?? '無法載入解法', outcomes: [], passed: false };
  }
  const outcomes = await Promise.all(cases.map((c) => runCase(c, run)));
  return { variant, outcomes, passed: outcomes.length > 0 && outcomes.every((o) => o.passed) };
}
