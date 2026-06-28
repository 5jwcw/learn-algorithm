import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { runSqlProblem, type SolutionOutcome } from './sql-runner.ts';
import { runTsProblem } from './ts-runner.ts';
import type { Difficulty, Kind, ProblemMeta, Source } from './types.ts';

const PROJECT_ROOT = dirname(import.meta.dirname);
const ROOTS: Record<Kind, string> = {
  sql: join(PROJECT_ROOT, 'problems', 'sql'),
  ts: join(PROJECT_ROOT, 'problems', 'ts'),
};

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];
const DIR_RE = /^(\d+)-(lc|custom)-(.+)$/;

const LINE = '═'.repeat(64);
const DASH = '─'.repeat(64);

// ───────────────── 掃描（SQL / TS 共用） ─────────────────

function listDirs(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
}

/** 取 TOPIC.md 第一個 H1 當標題（frontmatter 不含 H1，故直接掃描即可） */
function readTitle(dir: string, fallback: string): string {
  const file = join(dir, 'TOPIC.md');
  if (!existsSync(file)) return fallback;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^#\s+(.+?)\s*$/);
    if (m) return m[1]!;
  }
  return fallback;
}

/** 掃描 problems/<kind>/<主題>/<難度>/<編號-來源-題名>/ */
function loadProblems(kind: Kind): ProblemMeta[] {
  const root = ROOTS[kind];
  const problems: ProblemMeta[] = [];
  for (const topic of listDirs(root)) {
    const topicDir = join(root, topic);
    for (const difficulty of DIFFICULTIES) {
      const diffDir = join(topicDir, difficulty);
      for (const name of listDirs(diffDir)) {
        const m = name.match(DIR_RE);
        if (!m) continue;
        const [, id, source, slug] = m;
        const dir = join(diffDir, name);
        problems.push({
          kind,
          id: id!,
          source: source as Source,
          topic,
          difficulty,
          slug: slug!,
          title: readTitle(dir, slug!),
          dir,
        });
      }
    }
  }
  return problems.sort((a, b) => a.id.localeCompare(b.id));
}

function loadAll(): ProblemMeta[] {
  return [...loadProblems('sql'), ...loadProblems('ts')];
}

// ───────────────── list ─────────────────

function printGroup(title: string, items: ProblemMeta[]): void {
  console.log(title);
  if (items.length === 0) console.log('  (無)');
  let topic = '';
  for (const p of items) {
    if (p.topic !== topic) {
      topic = p.topic;
      console.log(`  [${topic}]`);
    }
    console.log(`    ${p.id}-${p.source}-${p.slug}  ${p.title}  (${p.difficulty})`);
  }
}

function cmdList(): void {
  const all = loadAll();
  printGroup('SQL 題（PostgreSQL / PGlite）：', all.filter((p) => p.kind === 'sql'));
  console.log('');
  printGroup('TS 題（算法 / 資料結構）：', all.filter((p) => p.kind === 'ts'));
}

// ───────────────── solve ─────────────────

function header(p: ProblemMeta): void {
  console.log(LINE);
  console.log(`${p.kind.toUpperCase()} ${p.id}-${p.source}-${p.slug}：${p.title}`);
  console.log(`主題 ${p.topic} / 難度 ${p.difficulty} / 來源 ${p.source}`);
  console.log(DASH);
}

function reportSolution(label: string, s: SolutionOutcome): boolean {
  if (!s.available) {
    console.log(`  ${label}：(尚未作答，略過)`);
    return true;
  }
  const ok = s.outcomes.filter((o) => o.passed).length;
  console.log(`  ${label}：${s.passed ? '✅ PASS' : '❌ FAIL'}  (${ok}/${s.outcomes.length} 測例)`);
  for (const o of s.outcomes) {
    console.log(`     ${o.passed ? '✅' : '❌'} ${o.caseName}`);
    if (!o.passed) {
      if (o.error) console.log(`        error:    ${o.error}`);
      else {
        console.log(`        expected: ${JSON.stringify(o.expected)}`);
        console.log(`        actual:   ${JSON.stringify(o.actual)}`);
      }
    }
  }
  return s.passed;
}

async function solveSql(p: ProblemMeta): Promise<boolean> {
  header(p);
  const res = await runSqlProblem(p);
  const a = reportSolution('SQL 解   (solution.sql)', res.sql);
  const b = reportSolution('Kysely 解 (solution.ts) ', res.kysely);
  return a && b;
}

async function solveTs(p: ProblemMeta): Promise<boolean> {
  header(p);
  const { available, results, passed } = await runTsProblem(p);
  if (!available) {
    console.log('  解 (solution.ts)：(尚未作答，略過)');
    return true;
  }
  const ok = results.filter((r) => r.passed).length;
  console.log(`  解 (solution.ts)：${passed ? '✅ PASS' : '❌ FAIL'}  (${ok}/${results.length} 測例)`);
  for (const r of results) {
    console.log(`     ${r.passed ? '✅' : '❌'} ${r.name}`);
    if (!r.passed) {
      console.log(`        input:    ${JSON.stringify(r.input)}`);
      if (r.error) console.log(`        error:    ${r.error}`);
      else {
        console.log(`        expected: ${JSON.stringify(r.expected)}`);
        console.log(`        actual:   ${JSON.stringify(r.actual)}`);
      }
    }
  }
  return passed;
}

function solveOne(p: ProblemMeta): Promise<boolean> {
  return p.kind === 'sql' ? solveSql(p) : solveTs(p);
}

function matches(p: ProblemMeta, token: string): boolean {
  return (
    p.id === token ||
    p.id === token.padStart(4, '0') ||
    p.slug === token ||
    p.topic === token
  );
}

async function cmdSolve(arg?: string): Promise<void> {
  const all = loadAll();
  let targets: ProblemMeta[];
  if (!arg) {
    targets = all;
  } else {
    let pool = all;
    let token = arg;
    if (arg.startsWith('ts/')) {
      pool = all.filter((p) => p.kind === 'ts');
      token = arg.slice(3);
    } else if (arg.startsWith('sql/')) {
      pool = all.filter((p) => p.kind === 'sql');
      token = arg.slice(4);
    }
    targets = pool.filter((p) => matches(p, token));
  }

  if (!targets.length) {
    console.log(`找不到題目：${arg}`);
    process.exitCode = 1;
    return;
  }

  let pass = 0;
  let fail = 0;
  for (const p of targets) (await solveOne(p)) ? pass++ : fail++;

  console.log(LINE);
  console.log(`完成：${pass} 通過 / ${fail} 失敗 / 共 ${pass + fail} 項`);
  if (fail > 0) process.exitCode = 1;
}

async function main(): Promise<void> {
  const [cmd, arg] = process.argv.slice(2);
  switch (cmd) {
    case 'list':
      cmdList();
      break;
    case 'solve':
    case undefined:
      await cmdSolve(arg);
      break;
    default:
      console.log('用法：');
      console.log('  pnpm list:problems        列出所有題目');
      console.log('  pnpm solve 0001           跑某題（題號 / slug / 主題名，跨 SQL/TS）');
      console.log('  pnpm solve sql/0001       限定 SQL；ts/0001 限定 TS');
      console.log('  pnpm solve hashmap        跑整個主題');
      console.log('  pnpm solve                跑全部');
      console.log('  pnpm index                重建各主題 PROBLEMS.md');
      process.exitCode = 1;
  }
}

await main();
