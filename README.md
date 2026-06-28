# learn-algorithm

生成類 LeetCode 的本地練習環境。目前支援兩種主語言：

- **SQLite** — SQL 題，透過 Node 內建 `node:sqlite` 真實建庫、灌測資、跑查詢、比對結果。
- **TypeScript** — 算法與資料結構題（後續擴充）。

執行環境：**Node v24+ + pnpm**，使用 Node 內建 TypeScript type-stripping，無需 tsx/ts-node，亦無原生編譯依賴。

## 安裝

```bash
pnpm install
```

## 使用

```bash
pnpm list:problems     # 列出所有題目（SQL + TS）
pnpm solve sql/0001    # 真實運行某題（建庫 → 灌測資 → 跑解答 → 比對 expected）
pnpm solve ts/0001     # 運行 TS 題（逐用例執行 solution 並判題）
pnpm solve             # 運行全部題目
pnpm typecheck         # 型別檢查
```

選題參數接受 `kind/id`（如 `ts/0001`）或純 id（如 `0001`，跨類型匹配）。

## 題目結構

兩種題型皆位於 `problems/<kind>/<NNNN-題名>/problem.ts`，導出一個 `problem`，拆成相同的三個區塊：

| 區塊 | SQL 題（`SqlProblem`） | TS 題（`TsProblem`） |
| --- | --- | --- |
| 題目區 | `description` | `description` |
| 測例生成區塊 | `seed`（建表 + 灌測資 SQL） | `cases`（`{ input, expected }` 用例） |
| 書寫區 | `solution`（SQL，附 `expected` 判題） | `solution`（函式，可選 `compare` 自訂比對） |

範例：

- SQL：[`problems/sql/0001-high-scores/problem.ts`](problems/sql/0001-high-scores/problem.ts)
- TS：[`problems/ts/0001-two-sum/problem.ts`](problems/ts/0001-two-sum/problem.ts)

## 新增一題

1. 在 `problems/sql/` 或 `problems/ts/` 下新增資料夾 `NNNN-題名/`。
2. 複製既有 `problem.ts`，改寫三個區塊。
3. `pnpm solve <kind>/NNNN` 驗證。
