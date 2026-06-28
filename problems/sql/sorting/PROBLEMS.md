<!-- 本檔由 `pnpm index` 自動生成，請勿手改；資料來自各題 TOPIC.md frontmatter 與 _topic.ts。 -->

# 排序（sorting）主題題庫索引

練習 ORDER BY、去重、Top-N/分頁、NULL 排序、視窗排名等與「排序」相關的查詢技巧。

> 出新題前先看「考點覆蓋矩陣」找出尚未出題的考點；新增或修改題目後執行 `pnpm index` 重建本檔。

## 考點覆蓋矩陣

| 考點 | 說明 | 已出題 |
| --- | --- | --- |
| `distinct` | DISTINCT 去重 | 0001 |
| `order-by` | 基本排序 ORDER BY | 0001, 0002 |
| `multi-column` | 多欄排序（a DESC, b ASC） | 0002 |
| `limit-offset` | Top-N / 分頁（LIMIT / OFFSET） | — |
| `nulls-order` | NULLS FIRST / LAST | — |
| `expr-order` | 依運算式 / CASE 排序 | — |
| `window-rank` | 視窗函式排名（ROW_NUMBER / RANK / DENSE_RANK） | — |
| `self-compare` | 同列欄位比較（a = b） | 0001 |

## 力扣（lc）

| 編號 | 難度 | 標題 | 摘要 | 考點 |
| --- | --- | --- | --- | --- |
| 0001 | easy | 查出看過自己文章的作者 | 用 DISTINCT 找出 author=viewer 的作者並依 id 升序 | `distinct`, `order-by`, `self-compare` |

## 自行發想（custom）

| 編號 | 難度 | 標題 | 摘要 | 考點 |
| --- | --- | --- | --- | --- |
| 0002 | easy | 高分學生排行 | 過濾分數達標者後依分數降序、姓名升序排序 | `order-by`, `multi-column` |
