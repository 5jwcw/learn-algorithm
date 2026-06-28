// 極簡 YAML frontmatter 解析：只支援本專案用到的子集
//   ---
//   summary: 一句話
//   tags: [a, b, c]
//   ---
// 不引入 yaml 套件，維持零依賴。

export interface Frontmatter {
  summary?: string;
  tags: string[];
}

function stripQuotes(s: string): string {
  return s.replace(/^['"]|['"]$/g, '').trim();
}

function parseInlineList(raw: string): string[] {
  const inner = raw.trim().replace(/^\[/, '').replace(/\]$/, '');
  if (!inner.trim()) return [];
  return inner
    .split(',')
    .map((x) => stripQuotes(x))
    .filter(Boolean);
}

/** 解析 frontmatter，回傳 metadata 與去掉 frontmatter 後的正文 */
export function parseFrontmatter(content: string): {
  fm: Frontmatter;
  body: string;
} {
  const fm: Frontmatter = { tags: [] };
  if (!content.startsWith('---')) return { fm, body: content };

  const end = content.indexOf('\n---', 3);
  if (end === -1) return { fm, body: content };

  const block = content.slice(3, end);
  const body = content.slice(end + 4).replace(/^\r?\n/, '');

  for (const line of block.split('\n')) {
    const m = line.match(/^(\w+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1];
    const raw = m[2]!.trim();
    if (key === 'summary') fm.summary = stripQuotes(raw);
    else if (key === 'tags') fm.tags = parseInlineList(raw);
  }
  return { fm, body };
}

/** 取正文第一個 H1 當標題 */
export function firstH1(body: string): string | null {
  for (const line of body.split('\n')) {
    const m = line.match(/^#\s+(.+?)\s*$/);
    if (m) return m[1]!;
  }
  return null;
}
