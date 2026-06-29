---
summary: 用 DISTINCT 找出 author=viewer 的作者並依 id 升序
tags: [distinct, order-by, self-compare]
---

# 查出看過自己文章的作者

> 來源：LeetCode 1148. Article Views I（改寫）｜主題：sorting｜難度：easy

## 題目

有一張 `views` 表，記錄每一次文章被瀏覽的事件：

| 欄位 | 型別 | 說明 |
| --- | --- | --- |
| article_id | int | 文章 id |
| author_id | int | 作者 id |
| viewer_id | int | 瀏覽者 id |
| view_date | date | 瀏覽日期 |

（表可能有重複列。）

請找出**曾經瀏覽過自己文章**的作者（即 `author_id = viewer_id`），
輸出欄位命名為 `id`，**去除重複**，並依 `id` **升序**排列。

## 範例

對範例資料，作者 3 與作者 7 都看過自己的文章，結果為：

| id |
| --- |
| 3 |
| 7 |
