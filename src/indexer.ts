// `pnpm index`：掃描每個主題（SQL 與 TS 共用同一套結構），從各題 TOPIC.md 的 frontmatter
// + _topic.ts 的考點全集，自動生成該主題的 PROBLEMS.md（題目表 + 考點覆蓋矩陣）。
// 單一真相：題目語意在 TOPIC.md frontmatter，考點全集在 _topic.ts；PROBLEMS.md 是產物，請勿手改。
// 本檔刻意不依賴 loader.ts，自帶目錄掃描，保持完全獨立。

import {
  readdirSync,
  existsSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseFrontmatter, firstH1 } from './frontmatter.ts';

const PROJECT_ROOT = dirname(import.meta.dirname);
const KIND_ROOTS = [
  { kind: 'sql', root: join(PROJECT_ROOT, 'problems', 'sql') },
  { kind: 'ts', root: join(PROJECT_ROOT, 'problems', 'ts') },
] as const;
const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
const SOURCES = ['lc', 'custom'] as const;
const DIR_RE = /^(\d+)-(.+)$/; // 葉資料夾 <編號>-<題名>（來源已上移為父目錄）

interface TopicMeta {
  key: string;
  title: string;
  description: string;
  tags: Record<string, string>;
}

interface ProblemRow {
  id: string;
  source: 'lc' | 'custom';
  slug: string;
  difficulty: string;
  title: string;
  summary: string;
  tags: string[];
}

function listDirs(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
}

async function loadTopicMeta(topicDir: string): Promise<TopicMeta | null> {
  const file = join(topicDir, '_topic.ts');
  if (!existsSync(file)) return null;
  const mod = await import(pathToFileURL(file).href);
  return (mod.topic ?? null) as TopicMeta | null;
}

function collectProblems(topicDir: string): ProblemRow[] {
  const rows: ProblemRow[] = [];
  for (const difficulty of DIFFICULTIES) {
    const diffDir = join(topicDir, difficulty);
    for (const source of SOURCES) {
      const srcDir = join(diffDir, source);
      for (const name of listDirs(srcDir)) {
        const m = name.match(DIR_RE);
        if (!m) continue;
        const [, id, slug] = m;
        const topicFile = join(srcDir, name, 'TOPIC.md');
        const content = existsSync(topicFile)
          ? readFileSync(topicFile, 'utf8')
          : '';
        const { fm, body } = parseFrontmatter(content);
        rows.push({
          id: id!,
          source,
          slug: slug!,
          difficulty,
          title: firstH1(body) ?? slug!,
          summary: fm.summary ?? '',
          tags: fm.tags,
        });
      }
    }
  }
  return rows.sort((a, b) => a.id.localeCompare(b.id));
}

function cell(s: string): string {
  return s.replace(/\|/g, '\\|');
}

function renderMatrix(meta: TopicMeta, problems: ProblemRow[]): string {
  const lines = ['## 考點覆蓋矩陣', '', '| 考點 | 說明 | 已出題 |', '| --- | --- | --- |'];
  for (const [tag, desc] of Object.entries(meta.tags)) {
    // 以 id-來源 標示：lc 與 custom 可同號，單寫 id 會在矩陣裡混淆
    const ids = problems
      .filter((p) => p.tags.includes(tag))
      .map((p) => `${p.id}-${p.source}`);
    lines.push(`| \`${tag}\` | ${cell(desc)} | ${ids.length ? ids.join(', ') : '—'} |`);
  }
  return lines.join('\n');
}

function renderTable(title: string, rows: ProblemRow[]): string {
  const lines = [`## ${title}`, ''];
  if (!rows.length) {
    lines.push('_（尚無題目）_');
    return lines.join('\n');
  }
  lines.push('| 編號 | 難度 | 標題 | 摘要 | 考點 |', '| --- | --- | --- | --- | --- |');
  for (const p of rows) {
    lines.push(
      `| ${p.id} | ${p.difficulty} | ${cell(p.title)} | ${cell(p.summary)} | ${p.tags.map((t) => `\`${t}\``).join(', ')} |`,
    );
  }
  return lines.join('\n');
}

function render(
  meta: TopicMeta,
  problems: ProblemRow[],
  orphans: string[],
): string {
  const parts = [
    '<!-- 本檔由 `pnpm index` 自動生成，請勿手改；資料來自各題 TOPIC.md frontmatter 與 _topic.ts。 -->',
    '',
    `# ${meta.title}（${meta.key}）主題題庫索引`,
    '',
    meta.description,
    '',
    '> 出新題前先看「考點覆蓋矩陣」找出尚未出題的考點；新增或修改題目後執行 `pnpm index` 重建本檔。',
    '',
    renderMatrix(meta, problems),
  ];
  if (orphans.length) {
    parts.push(
      '',
      '## ⚠️ 未登錄考點',
      '',
      `下列 tag 出現在題目中但不在 \`_topic.ts\` 全集裡，請補進去或修正拼字：${orphans
        .map((t) => `\`${t}\``)
        .join(', ')}`,
    );
  }
  parts.push(
    '',
    renderTable('力扣（lc）', problems.filter((p) => p.source === 'lc')),
    '',
    renderTable('自行發想（custom）', problems.filter((p) => p.source === 'custom')),
    '',
  );
  return parts.join('\n');
}

async function indexRoot(kind: string, root: string): Promise<number> {
  const topics = listDirs(root);
  if (!topics.length) {
    console.log(`problems/${kind} 下沒有任何主題。`);
    return 0;
  }

  let problemCount = 0;
  for (const topic of topics) {
    const topicDir = join(root, topic);
    const meta = await loadTopicMeta(topicDir);
    if (!meta) {
      console.log(`⚠️ [${kind}] 主題 ${topic} 缺少 _topic.ts，略過。`);
      continue;
    }
    const problems = collectProblems(topicDir);
    problemCount += problems.length;

    const known = new Set(Object.keys(meta.tags));
    const orphans = [
      ...new Set(problems.flatMap((p) => p.tags).filter((t) => !known.has(t))),
    ].sort();
    if (orphans.length) {
      console.log(`⚠️ [${kind}] 主題 ${topic} 有未登錄考點：${orphans.join(', ')}`);
    }

    const out = join(topicDir, 'PROBLEMS.md');
    writeFileSync(out, render(meta, problems, orphans));
    console.log(`✓ [${kind}] ${topic}：${problems.length} 題 → ${out}`);
  }
  return problemCount;
}

async function main(): Promise<void> {
  let problemCount = 0;
  for (const { kind, root } of KIND_ROOTS) {
    problemCount += await indexRoot(kind, root);
  }
  console.log(`完成：共 ${problemCount} 題`);
}

await main();
