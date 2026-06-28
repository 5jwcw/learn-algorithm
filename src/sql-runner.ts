import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import { Kysely } from 'kysely';
import { PGliteDialect } from './pglite-dialect.ts';
import { deepEqual } from './equal.ts';
import type { Row, SqlCase, SqlProblem } from './types.ts';

/** 單一解法（sql 或 kysely）對單一 case 的結果 */
export interface CaseOutcome {
  caseName: string;
  passed: boolean;
  actual: Row[];
  expected: Row[];
  error?: string;
}

/** 一種解法跑完所有 case 的結果 */
export interface SolutionOutcome {
  kind: 'sql' | 'kysely';
  available: boolean; // 該解法檔是否存在/可用
  outcomes: CaseOutcome[];
  passed: boolean;
}

export interface SqlRunResult {
  sql: SolutionOutcome;
  kysely: SolutionOutcome;
}

type KyselySolution = (db: Kysely<any>) => Promise<Row[]>;

/** 去掉 SQL 註解與空白後是否還有實際語句（用來判斷書寫區是否「尚未作答」） */
function hasSqlStatement(sql: string): boolean {
  const stripped = sql
    .replace(/\/\*[\s\S]*?\*\//g, '') // 區塊註解 /* ... */
    .split('\n')
    .map((line) => line.replace(/--.*$/, '')) // 行註解 --
    .join('\n')
    .trim();
  return stripped.length > 0;
}

/** 載入一題的測例與兩種解法 */
async function loadAssets(p: SqlProblem): Promise<{
  cases: SqlCase[];
  sqlText: string | null;
  kysely: KyselySolution | null;
}> {
  const casesMod = await import(pathToFileURL(join(p.dir, 'cases.ts')).href);
  const cases: SqlCase[] = casesMod.cases ?? [];

  let sqlText: string | null = null;
  try {
    const raw = readFileSync(join(p.dir, 'solution.sql'), 'utf8').trim();
    // 只有註解 / 空白視為「尚未作答」，與 Kysely 解、TS 題的略過行為一致。
    sqlText = hasSqlStatement(raw) ? raw : null;
  } catch {
    sqlText = null;
  }

  let kysely: KyselySolution | null = null;
  try {
    const mod = await import(pathToFileURL(join(p.dir, 'solution.ts')).href);
    if (typeof mod.solution === 'function') kysely = mod.solution;
  } catch {
    kysely = null;
  }

  return { cases, sqlText, kysely };
}

/** 對單一 case：建庫 → 灌 seed → 用 runner 取得結果 → 比對 expected */
async function runCase(
  c: SqlCase,
  run: (pg: PGlite) => Promise<Row[]>,
): Promise<CaseOutcome> {
  const pg = new PGlite();
  try {
    await pg.exec(c.seed);
    const actual = await run(pg);
    return {
      caseName: c.name,
      passed: deepEqual(actual, c.expected),
      actual,
      expected: c.expected,
    };
  } catch (err) {
    return {
      caseName: c.name,
      passed: false,
      actual: [],
      expected: c.expected,
      error: (err as Error).message,
    };
  } finally {
    await pg.close();
  }
}

export async function runSqlProblem(p: SqlProblem): Promise<SqlRunResult> {
  const { cases, sqlText, kysely } = await loadAssets(p);

  // SQL 解：直接把 solution.sql 丟給 PGlite 查詢
  const sqlOutcomes: CaseOutcome[] = sqlText
    ? await Promise.all(
        cases.map((c) =>
          runCase(c, async (pg) => {
            const res = await pg.query<Row>(sqlText);
            return res.rows;
          }),
        ),
      )
    : [];

  // Kysely 解：在同一個已灌好 seed 的 PGlite 上建 Kysely 並執行
  const kyOutcomes: CaseOutcome[] = kysely
    ? await Promise.all(
        cases.map((c) =>
          runCase(c, async (pg) => {
            const db = new Kysely<any>({ dialect: new PGliteDialect(pg) });
            return kysely(db);
          }),
        ),
      )
    : [];

  return {
    sql: {
      kind: 'sql',
      available: sqlText !== null,
      outcomes: sqlOutcomes,
      passed: sqlText !== null && sqlOutcomes.every((o) => o.passed),
    },
    kysely: {
      kind: 'kysely',
      available: kysely !== null,
      outcomes: kyOutcomes,
      passed: kysely !== null && kyOutcomes.every((o) => o.passed),
    },
  };
}
