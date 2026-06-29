# learn-algorithm

「生成類 LeetCode 的本地練習環境」：在本地提供題目、書寫答案、真實運行求值的閉環。

## 主語言

- **PostgreSQL（透過 PGlite）** — SQL 題。PGlite 是 WASM 版 Postgres，在 Node 程序內 `:memory:` 運行，零外部 server、零原生編譯依賴。
- **TypeScript** — 算法 / 資料結構題。
- **Kysely** — SQL 題的第二層書寫方式（type-safe builder），與原生 SQL 解並存對照。

## 執行環境

- Node v24+（內建 TS type-stripping，可直接 `node xxx.ts`）、pnpm。
- 執行時以 `--disable-warning=ExperimentalWarning` 抑制 PGlite 警告。

## 重要決策

- **不用 `kysely-pglite`**（Node ESM 下匯入即壞）。改用自寫 `src/pglite-dialect.ts`（複用 kysely 內建 Postgres 構件 + 薄層包 PGlite）。
- **沒有 loader.ts**：`src/cli.ts` 自含目錄掃描，不另立 loader 模組。

## 目錄結構

```
src/
  cli.ts            入口：自含掃描 + list / solve
  sql-runner.ts     對每題跑「SQL 解」與「Kysely 解」並逐 case 比對
  pglite-dialect.ts 自寫 Kysely × PGlite dialect
  ts-runner.ts      TS 題執行器：自 dir 載入 cases / solution 並逐 case 比對
  equal.ts          判題深度比較
  types.ts          型別
  frontmatter.ts    極簡 YAML frontmatter 解析（零依賴）
  indexer.ts        `pnpm index`：掃 sql 與 ts 兩個 root，生成各主題 PROBLEMS.md
problems/sql/<主題>/                SQL 題（PostgreSQL / PGlite + Kysely）
  _topic.ts                    主題 meta：考點全集（受控詞彙）＝真相
  PROBLEMS.md                  【自動生成，請勿手改】題目表 + 考點覆蓋矩陣
  <難度>/<來源>/<編號-題名>/      來源 = lc / custom（各自獨立目錄、各自編號）
      TOPIC.md       frontmatter(summary, tags) + 題目敘述（H1 = 標題）
      cases.ts       測例：seed + expected，可多筆
      solution.sql   書寫區：原生 SQL 解（僅註解＝尚未作答）
      solution.ts    書寫區：Kysely 解（含 DB interface；僅註解＝尚未作答）
problems/ts/<主題>/                 TS 題（算法 / 資料結構）— 與 SQL 同一套結構
  _topic.ts                    主題 meta：考點全集（受控詞彙）＝真相
  PROBLEMS.md                  【自動生成，請勿手改】題目表 + 考點覆蓋矩陣
  <難度>/<來源>/<編號-題名>/
      TOPIC.md       frontmatter(summary, tags) + 題目敘述（H1 = 標題）
      cases.ts       測例：input（引數陣列）+ expected，可多筆
      solution.ts    書寫區：匯出 solution 函式（僅註解＝尚未作答）
docs/webstorm.md     WebStorm SQL 高亮設定
```

> 來源（lc / custom）是「難度」之下的獨立目錄，葉資料夾名只剩 `<編號>-<題名>`；lc 與 custom 各自編號，可同號（如 lc/`0001-...` 與 custom/`0001-...` 並存）。

## 單一真相來源（不要重複維護）

| 資訊 | 真相在哪 |
| --- | --- |
| id / source / topic / difficulty / slug | **目錄結構**（`<主題>/<難度>/<來源>/<編號-題名>`，來源 lc/custom） |
| 標題 title | TOPIC.md 的 **H1** |
| 一句話摘要 summary、考點 tags | TOPIC.md 的 **frontmatter** |
| 主題考點全集 | `_topic.ts` 的 `tags` |
| PROBLEMS.md | **`pnpm index` 生成的產物**，永不手改 |

`tags` 必須取自該主題 `_topic.ts` 的 key，否則 `pnpm index` 會警告「未登錄考點」。

## 常用指令

```bash
pnpm list:problems        # 列出所有題目（依主題分組）
pnpm solve sql/0001-lc    # 跑某題（精準到一題）；預設 SQL→solution.sql、TS→solution.ts
pnpm solve sql/0001-lc.ts # 同題改跑 .ts 解（SQL 題＝Kysely 解 solution.ts）
pnpm solve two-sum        # 也可用唯一 slug 指定
pnpm solve 0001           # 題號常對到多題 → CLI 列候選要你改用更精準的 token
pnpm index                # 重建各主題 PROBLEMS.md
pnpm typecheck            # 型別檢查
```

- **每次只跑「一題＋一個解」**：`solve` 必須指定題目；token 須收斂到單一題，符合多題會列出候選要你改用更精準的 token（如 `sql/0001-lc`）。不再支援跑全部 / 跑整個主題 / 跑某來源整組。
- 用「副檔名」選解：不帶 = 該題 kind 的預設檔；`.ts` / `.sql` 改選另一個。SQL 題的 `.ts` 即 Kysely 解。
- 指定的解**未作答 / 未匯出 / 報錯一律當失敗直接顯示錯誤**（不再「略過」）。

## 出新題流程（重要，省 token）

1. **先讀對應主題的 `PROBLEMS.md`**：看「考點覆蓋矩陣」找出尚未出題（標 `—`）的考點，避免重複。**不需逐一讀 TOPIC.md。**
2. 建資料夾 `problems/<sql|ts>/<主題>/<難度>/<來源>/<編號-題名>/`：SQL 題寫四個檔，TS 題寫三個檔（TOPIC.md / cases.ts / solution.ts）。編號在該「來源」目錄內自起（lc 與 custom 各自從 0001 起）。
3. TOPIC.md 開頭補 frontmatter：`summary`（一句話）、`tags`（取自 `_topic.ts`）。
4. **solution 留空（書寫區僅註解）—— 答案由解題者自己寫。** 出題時只負責題目敘述與測例。
5. `pnpm solve <編號>` 驗證：未作答時會報錯「solution.xxx 尚未作答 / 未匯出」（屬正常；只要不是「載入失敗」即代表 cases 正確載入）。
6. `pnpm index` 重建 PROBLEMS.md。
7. 新主題：先建 `<主題>/_topic.ts` 定義該主題考點全集。
