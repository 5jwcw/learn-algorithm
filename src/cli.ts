import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { runSqlSolution } from './sql-runner.ts';
import { runTsProblem } from './ts-runner.ts';
import type { Difficulty, Kind, ProblemMeta, Source } from './types.ts';

const PROJECT_ROOT = dirname(import.meta.dirname);
const ROOTS: Record<Kind, string> = {
  sql: join(PROJECT_ROOT, 'problems', 'sql'),
  ts: join(PROJECT_ROOT, 'problems', 'ts'),
};

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];
const SOURCES: Source[] = ['lc', 'custom'];
const DIR_RE = /^(\d+)-(.+)$/; // 葉資料夾 <編號>-<題名>（來源已上移為父目錄）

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

/** 掃描 problems/<kind>/<主題>/<難度>/<來源>/<編號-題名>/ */
function loadProblems(kind: Kind): ProblemMeta[] {
  const root = ROOTS[kind];
  const problems: ProblemMeta[] = [];
  for (const topic of listDirs(root)) {
    const topicDir = join(root, topic);
    for (const difficulty of DIFFICULTIES) {
      const diffDir = join(topicDir, difficulty);
      for (const source of SOURCES) {
        const srcDir = join(diffDir, source);
        for (const name of listDirs(srcDir)) {
          const m = name.match(DIR_RE);
          if (!m) continue;
          const [, id, slug] = m;
          const dir = join(srcDir, name);
          problems.push({
            kind,
            id: id!,
            source,
            topic,
            difficulty,
            slug: slug!,
            title: readTitle(dir, slug!),
            dir,
          });
        }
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

/** 選題副檔名：決定要跑哪個 solution 檔（不帶則用該題 kind 的預設） */
type Ext = 'ts' | 'sql';

/** 單一 case 在報表中的共同形狀（SQL / TS 對齊） */
interface ReportItem {
  name: string;
  passed: boolean;
  error?: string;
  input?: unknown[];
  expected: unknown;
  actual: unknown;
}

function reportRun(
  label: string,
  run: { error?: string; passed: boolean },
  items: ReportItem[],
): boolean {
  if (run.error) {
    console.log(`  ${label}：❌ ${run.error}`);
    return false;
  }
  const ok = items.filter((o) => o.passed).length;
  console.log(`  ${label}：${run.passed ? '✅ PASS' : '❌ FAIL'}  (${ok}/${items.length} 測例)`);
  for (const o of items) {
    console.log(`     ${o.passed ? '✅' : '❌'} ${o.name}`);
    if (!o.passed) {
      if (o.input !== undefined) console.log(`        input:    ${JSON.stringify(o.input)}`);
      if (o.error) console.log(`        error:    ${o.error}`);
      else {
        console.log(`        expected: ${JSON.stringify(o.expected)}`);
        console.log(`        actual:   ${JSON.stringify(o.actual)}`);
      }
    }
  }
  return run.passed;
}

/** 跑單題的「一種」解：ext 決定跑哪個檔；不帶 ext 時 SQL→.sql、TS→.ts */
async function solveOne(p: ProblemMeta, ext: Ext | null): Promise<boolean> {
  header(p);
  const variant: Ext = ext ?? p.kind; // 預設用該題 kind 的副檔名
  try {
    if (p.kind === 'sql') {
      const run = await runSqlSolution(p, variant === 'ts' ? 'kysely' : 'sql');
      const label = run.variant === 'kysely' ? 'Kysely 解 (solution.ts)' : 'SQL 解 (solution.sql)';
      return reportRun(label, run, run.outcomes);
    }
    // TS 題：沒有 .sql 解
    if (variant === 'sql') {
      console.log('  ❌ TS 題沒有 .sql 解（請用 .ts 或不帶副檔名）');
      return false;
    }
    const run = await runTsProblem(p);
    return reportRun('解 (solution.ts)', run, run.results);
  } catch (err) {
    console.log(`  ❌ 載入失敗：${(err as Error).message}`);
    return false;
  }
}

/** 選題 token：一律指向「具體某題」（不再支援主題 / 來源整組） */
function matches(p: ProblemMeta, token: string): boolean {
  const id = token.padStart(4, '0'); // 容許 `1` 對上 `0001`
  return (
    p.id === token ||
    p.id === id ||
    p.slug === token ||
    `${p.id}-${p.source}` === token || // 同號跨來源時的消歧：0001-lc / 0001-custom
    `${id}-${p.source}` === token ||
    `${p.id}-${p.source}-${p.slug}` === token // 完整資料夾名（最精準）
  );
}

async function cmdSolve(arg: string): Promise<void> {
  const all = loadAll();

  // 1) kind 前綴：sql/ ts/
  let pool = all;
  let token = arg;
  if (token.startsWith('ts/')) {
    pool = all.filter((p) => p.kind === 'ts');
    token = token.slice(3);
  } else if (token.startsWith('sql/')) {
    pool = all.filter((p) => p.kind === 'sql');
    token = token.slice(4);
  }

  // 2) 副檔名：.ts / .sql 決定跑哪個解
  let ext: Ext | null = null;
  if (token.endsWith('.ts')) {
    ext = 'ts';
    token = token.slice(0, -3);
  } else if (token.endsWith('.sql')) {
    ext = 'sql';
    token = token.slice(0, -4);
  }
  // .sql 只存在於 SQL 題：先縮到 sql kind，避免對 TS 題誤報
  if (ext === 'sql') pool = pool.filter((p) => p.kind === 'sql');

  const targets = pool.filter((p) => matches(p, token));
  if (targets.length === 0) {
    console.log(`找不到題目：${arg}`);
    process.exitCode = 1;
    return;
  }
  // 永遠只跑一題：符合多題時列出候選，要求改用更精準的 token
  if (targets.length > 1) {
    console.log(`「${arg}」符合多題，請指定其中一題（每次只跑一題）：`);
    for (const p of targets) {
      console.log(`  ${p.kind}/${p.id}-${p.source}-${p.slug}  ${p.title}`);
    }
    process.exitCode = 1;
    return;
  }

  const ok = await solveOne(targets[0]!, ext);
  console.log(LINE);
  if (!ok) process.exitCode = 1;
}

function printUsage(): void {
  console.log('用法（solve 每次只跑「一題＋一個解」，預設：SQL→.sql、TS→.ts）：');
  console.log('  pnpm list:problems        列出所有題目');
  console.log('  pnpm solve 0001           跑某題（題號 / slug；符合多題會列候選要你指定）');
  console.log('  pnpm solve 0001.ts        改跑 .ts 解（SQL 題＝Kysely 解）');
  console.log('  pnpm solve 0001.sql       改跑 .sql 解（原生 SQL）');
  console.log('  pnpm solve sql/0001       限定 SQL；ts/0001 限定 TS');
  console.log('  pnpm solve 0001-lc        同號跨來源時消歧（0001-lc / 0001-custom）');
  console.log('  pnpm index                重建各主題 PROBLEMS.md');
}

async function main(): Promise<void> {
  const [cmd, arg] = process.argv.slice(2);
  switch (cmd) {
    case 'list':
      cmdList();
      break;
    case 'solve':
    case undefined:
      if (!arg) {
        console.log('solve 需指定題目，例如：pnpm solve 0001\n');
        printUsage();
        process.exitCode = 1;
        break;
      }
      await cmdSolve(arg);
      break;
    default:
      printUsage();
      process.exitCode = 1;
  }
}

await main();
