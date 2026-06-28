<!-- 本檔由 `pnpm index` 自動生成，請勿手改；資料來自各題 TOPIC.md frontmatter 與 _topic.ts。 -->

# 雜湊表（hashmap）主題題庫索引

練習用 Map / Set 把 O(n²) 暴力查找降到 O(n)：補數查找、頻率統計、分組、去重等以鍵值表為核心的技巧。

> 出新題前先看「考點覆蓋矩陣」找出尚未出題的考點；新增或修改題目後執行 `pnpm index` 重建本檔。

## 考點覆蓋矩陣

| 考點 | 說明 | 已出題 |
| --- | --- | --- |
| `hash-lookup` | 雜湊查找（O(1) 命中） | 0001 |
| `one-pass` | 一次遍歷邊建表邊查 | 0001 |
| `two-pass` | 兩次遍歷：先建表再查 | — |
| `complement` | 補數 / 目標差查找（target - x） | 0001 |
| `freq-count` | 頻率統計（計數雜湊） | — |
| `group-by-key` | 依鍵分組（桶） | — |
| `dedup` | Set 去重 | — |

## 力扣（lc）

| 編號 | 難度 | 標題 | 摘要 | 考點 |
| --- | --- | --- | --- | --- |
| 0001 | easy | Two Sum 兩數之和 | 用雜湊表一次遍歷找出相加等於 target 的兩個索引 | `hash-lookup`, `one-pass`, `complement` |

## 自行發想（custom）

_（尚無題目）_
