# learn-algorithm

生成類 LeetCode 的本地練習環境：在本地提供題目、書寫答案、真實運行求值的閉環。目前支援兩種主語言：

- **PostgreSQL（透過 PGlite）** — SQL 題。PGlite 是 WASM 版 Postgres，在 Node 程序內 `:memory:` 運行，零外部 server、零原生編譯依賴。另以 **Kysely**（type-safe builder）作第二種書寫方式對照。
- **TypeScript** — 算法與資料結構題，逐用例執行 `solution` 並判題。

執行環境：**Node v24+ + pnpm**，使用 Node 內建 TypeScript type-stripping，無需 tsx/ts-node。

## 安裝

```bash
pnpm install
```

## 使用

```bash
pnpm list:problems     # 列出所有題目（SQL + TS，依主題分組）
pnpm solve 0001        # 真實運行某題（題號 / slug / 主題名，跨 SQL/TS）
pnpm solve sql/0001    # 限定 SQL 題
pnpm solve ts/0001     # 限定 TS 題
pnpm solve             # 運行全部題目
pnpm index             # 重建各主題 PROBLEMS.md（題目表 + 考點覆蓋矩陣）
pnpm typecheck         # 型別檢查
```

## 題目結構

SQL 與 TS 題共用同一套目錄結構，語意散在各檔案中：

```
problems/<kind>/<主題>/<難度>/<編號-來源-題名>/
  TOPIC.md       題目敘述（H1 = 標題）+ frontmatter(summary, tags)
  cases.ts       測例：可多筆
  solution.ts    書寫區（你的答案）
  solution.sql   書寫區（僅 SQL 題：原生 SQL 解）
```

| 區塊 | SQL 題 | TS 題 |
| --- | --- | --- |
| 題目區 | `TOPIC.md` | `TOPIC.md` |
| 測例生成 | `cases.ts`：`{ seed, expected }` | `cases.ts`：`{ input, expected }` |
| 書寫區 | `solution.sql`（原生 SQL）＋ `solution.ts`（Kysely 解） | `solution.ts`（匯出 `solution` 函式，可選 `compare`） |

**書寫區預設只有註解（尚未作答）—— 答案由你自己填。** 未作答時 `pnpm solve` 會顯示「尚未作答，略過」。

範例：

- SQL：[`problems/sql/sorting/easy/0001-lc-article-views/`](problems/sql/sorting/easy/0001-lc-article-views/)
- TS：[`problems/ts/hashmap/easy/0001-lc-two-sum/`](problems/ts/hashmap/easy/0001-lc-two-sum/)

## 新增一題

1. 先看對應主題的 `PROBLEMS.md`「考點覆蓋矩陣」，找出尚未出題的考點。
2. 在 `problems/<sql|ts>/<主題>/<難度>/<編號-來源-題名>/` 下建檔（SQL 四檔 / TS 三檔）。
3. TOPIC.md 補 frontmatter（`summary`、`tags`，tags 取自該主題 `_topic.ts`）；solution 留空只寫題目與測例。
4. `pnpm solve <編號>` 驗證、`pnpm index` 重建 PROBLEMS.md。
