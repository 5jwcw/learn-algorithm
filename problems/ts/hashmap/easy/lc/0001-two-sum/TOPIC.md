---
summary: 用雜湊表一次遍歷找出相加等於 target 的兩個索引
tags: [hash-lookup, one-pass, complement]
---

# Two Sum 兩數之和

> 來源：LeetCode 1. Two Sum（改寫）｜主題：hashmap｜難度：easy

## 題目

給定一個整數陣列 `nums` 與一個目標值 `target`，
請回傳兩個數字的「索引」，使其相加等於 `target`。

- 可假設每組輸入**恰有一組解**，且同一元素不可重複使用。
- 回傳的索引請**由小到大**排列，例如 `[0, 1]`。

## 函式簽名

```ts
function solution(nums: number[], target: number): number[]
```

## 範例

| nums | target | 回傳 | 說明 |
| --- | --- | --- | --- |
| `[2, 7, 11, 15]` | `9` | `[0, 1]` | `nums[0] + nums[1] = 2 + 7 = 9` |
| `[3, 2, 4]` | `6` | `[1, 2]` | `nums[1] + nums[2] = 2 + 4 = 6` |
| `[3, 3]` | `6` | `[0, 1]` | 兩個相同數字 |
