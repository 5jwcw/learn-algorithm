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
pnpm solve sql/0001-lc # 真實運行某題（精準到一題；預設 SQL→.sql、TS→.ts）
pnpm solve sql/0001-lc.ts  # 改跑 .ts 解（SQL 題＝Kysely 解）
pnpm solve two-sum     # 用唯一 slug 指定
pnpm solve 0001        # 題號常對到多題 → CLI 列候選要你改用更精準的 token
pnpm index             # 重建各主題 PROBLEMS.md（題目表 + 考點覆蓋矩陣）
pnpm typecheck         # 型別檢查
```

`solve` **每次只跑「一題＋一個解」**，必須指定題目（不再有「跑全部 / 跑整個主題 / 跑某來源整組」）。跑哪個解由副檔名決定：

- 不帶副檔名 → 跑該題 kind 的預設檔（SQL→`solution.sql`、TS→`solution.ts`）。
- `.ts` → `solution.ts`（SQL 題即 **Kysely 解**）；`.sql` → `solution.sql`（原生 SQL）。
- 指定的解若**未作答 / 未匯出 / 執行報錯**，一律當失敗直接顯示錯誤（不再略過）。

選題 token（須收斂到單一題；符合多題時 CLI 會列出候選要你改用更精準的）：

| token | 例 | 說明 |
| --- | --- | --- |
| 題號 | `0001` | 同號可能跨來源 / kind，須再消歧 |
| slug | `article-views` | 題名 |
| 題號-來源 | `0001-lc` / `0001-custom` | **同號跨來源時消歧** |
| 完整名 | `0001-lc-article-views` | 最精準 |

題號以「來源」分命名空間：`lc` 與 `custom` 各自獨立目錄、各自從 `0001` 起，可重複同號。`pnpm solve 0001` 因此可能對到多題而列出候選，指定其一用 `0001-lc` / `0001-custom`；前綴 `sql/` `ts/` 再縮限 kind（如 `pnpm solve sql/0001-lc`）。

## 題目結構

SQL 與 TS 題共用同一套目錄結構，語意散在各檔案中：

```
problems/<kind>/<主題>/<難度>/<來源>/<編號-題名>/   來源 = lc / custom（各自獨立目錄、各自編號）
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

**書寫區預設只有註解（尚未作答）—— 答案由你自己填。** `pnpm solve` 跑到未作答的解時會直接報錯（不再略過）。

範例：

- SQL：[`problems/sql/sorting/easy/lc/0001-article-views/`](problems/sql/sorting/easy/lc/0001-article-views/)
- TS：[`problems/ts/hashmap/easy/lc/0001-two-sum/`](problems/ts/hashmap/easy/lc/0001-two-sum/)

## 新增一題

1. 先看對應主題的 `PROBLEMS.md`「考點覆蓋矩陣」，找出尚未出題的考點。
2. 在 `problems/<sql|ts>/<主題>/<難度>/<來源>/<編號-題名>/` 下建檔（SQL 四檔 / TS 三檔）；編號在該來源目錄內自起。
3. TOPIC.md 補 frontmatter（`summary`、`tags`，tags 取自該主題 `_topic.ts`）；solution 留空只寫題目與測例。
4. `pnpm solve <編號>` 驗證、`pnpm index` 重建 PROBLEMS.md。
