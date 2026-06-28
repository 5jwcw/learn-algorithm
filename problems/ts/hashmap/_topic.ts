// 主題 meta：定義「雜湊表」主題的標準考點全集（受控詞彙）。
// 各題 TOPIC.md frontmatter 的 tags 必須來自這裡的 key，否則 `pnpm index` 會警告孤兒 tag。
// 覆蓋矩陣用這份全集顯示「哪些考點已出題 / 尚未出題」。

export const topic = {
  key: 'hashmap',
  title: '雜湊表',
  description:
    '練習用 Map / Set 把 O(n²) 暴力查找降到 O(n)：補數查找、頻率統計、分組、去重等以鍵值表為核心的技巧。',
  tags: {
    'hash-lookup': '雜湊查找（O(1) 命中）',
    'one-pass': '一次遍歷邊建表邊查',
    'two-pass': '兩次遍歷：先建表再查',
    'complement': '補數 / 目標差查找（target - x）',
    'freq-count': '頻率統計（計數雜湊）',
    'group-by-key': '依鍵分組（桶）',
    'dedup': 'Set 去重',
  },
} as const;
