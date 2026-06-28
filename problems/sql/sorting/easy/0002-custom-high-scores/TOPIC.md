---
summary: 過濾分數達標者後依分數降序、姓名升序排序
tags: [order-by, multi-column]
---

# 高分學生排行

> 來源：自行發想（custom）｜主題：sorting｜難度：easy

## 題目

有一張學生成績表 `students`：

| 欄位 | 型別 | 說明 |
| --- | --- | --- |
| id | int | 學生 id |
| name | text | 姓名 |
| score | int | 分數 |

請找出所有「分數 >= 90」的學生，輸出 `name` 與 `score`。
排序規則：分數由高到低；分數相同時，依名字字母升序。
