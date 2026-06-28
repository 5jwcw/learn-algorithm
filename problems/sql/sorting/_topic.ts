// 主題 meta：定義「排序」主題的標準考點全集（受控詞彙）。
// 各題 TOPIC.md frontmatter 的 tags 必須來自這裡的 key，否則 `pnpm index` 會警告孤兒 tag。
// 覆蓋矩陣用這份全集顯示「哪些考點已出題 / 尚未出題」。

export const topic = {
  key: 'sorting',
  title: '排序',
  description:
    '練習 ORDER BY、去重、Top-N/分頁、NULL 排序、視窗排名等與「排序」相關的查詢技巧。',
  tags: {
    'distinct': 'DISTINCT 去重',
    'order-by': '基本排序 ORDER BY',
    'multi-column': '多欄排序（a DESC, b ASC）',
    'limit-offset': 'Top-N / 分頁（LIMIT / OFFSET）',
    'nulls-order': 'NULLS FIRST / LAST',
    'expr-order': '依運算式 / CASE 排序',
    'window-rank': '視窗函式排名（ROW_NUMBER / RANK / DENSE_RANK）',
    'self-compare': '同列欄位比較（a = b）',
  },
} as const;
