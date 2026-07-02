---
description: 本專案的 git commit 規範 — Conventional Commits 格式、原子化小提交、預設分支先開分支。當要建立 git commit、拆分變更、或撰寫提交訊息時使用。
argument-hint: "<branch> <split>"
---

# Git Commit 規範

建立提交時一律遵循以下規則。

本次呼叫參數（位置 1＝branch、位置 2＝split）：`$1` `$2`（完整輸入：`$ARGUMENTS`）。

## 參數

呼叫此指令時用**位置參數**（以空白分隔，皆選填）：

```
/git-commit <branch> <split>
```

- **第 1 個值＝branch（開分支）**，**第 2 個值＝split（拆分）**；值接受 `auto`／`yes`／`no`，**可簡寫為 `a`／`y`／`n`**（大小寫不拘）。
- 省略的位置一律當作 `auto`（預設）。要只指定第 2 個（拆分）時，第 1 個請明寫 `auto`（或 `a`）。
- 仍可用自然語言補述（如「不開分支」），但位置參數優先。

| 位置 | 參數 | 值 | 行為 |
| --- | --- | --- | --- |
| 1 | branch（開分支） | `auto`／`a`（預設）｜`yes`／`y`｜`no`／`n` | `auto`：僅當目前在預設分支（`main`）時才先開新分支，否則就地提交。`yes`：一律先開新分支再提交（依變更主題命名，如 `feat/<topic>`）。`no`：一律就地在目前分支提交，**即使在 `main` 也不另開分支**。 |
| 2 | split（拆分） | `auto`／`a`（預設）｜`yes`／`y`｜`no`／`n` | `auto`：依「提交粒度」原則，邏輯上可分離或變更較大時才拆成多個小提交。`yes`：盡量拆成多個原子化小提交，依相依順序排列。`no`：所有變更合併為單一提交。 |

範例（長短寫等價）：

- `/git-commit n` ＝ `/git-commit no` —— 不開分支；拆分用預設（`auto`）。
- `/git-commit n n` ＝ `/git-commit no no` —— 不開分支、不拆分（單一提交）。
- `/git-commit y y` ＝ `/git-commit yes yes` —— 一律開新分支、盡量拆分。
- `/git-commit a n` ＝ `/git-commit auto no` —— 開分支用預設；不拆分。
- `/git-commit` —— 兩者都用預設。

- 參數僅覆寫對應的「流程規則／提交粒度」預設行為，其餘規範（訊息格式、不略過 hook 等）一律照常遵循。

## 提交訊息格式

採 Conventional Commits：

```
<type>[(scope)]: <subject>

[body]

[footer/trailer]
```

- **type**（必填）：`feat`｜`fix`｜`chore`｜`docs`｜`refactor`｜`test`｜`style`｜`perf`｜`build`｜`ci`
- **scope**（選填）：變更範圍，用小括號，例如 `feat(server)`、`chore(deps)`、`docs(claude)`。
  - 常見 scope：`config`（前端介面）、`server`、`runtime`、`i18n`、`deps`、`build`、`claude`。
- **subject**（必填）：祈使句、精簡（約 50 字內）、句末不加句號。
- **body**（選填）：說明「為什麼」而非「改了什麼」；每行約 72 字內。
- 與本專案既有歷史一致，subject 可用繁體中文。

### type 選用

| type | 用途 |
| --- | --- |
| feat | 新功能 |
| fix | 修 bug |
| chore | 雜項（相依、腳本、設定，非 src 邏輯） |
| docs | 文件（含 CLAUDE.md） |
| refactor | 重構（不改行為） |
| test | 測試 |
| build | 建置工具／設定（vite、tsconfig） |
| style | 格式（不影響邏輯） |
| perf | 效能 |
| ci | CI 設定 |

## 提交粒度

- **一個提交只做一件邏輯上的事**，可獨立理解與回溯。
- 大變更要**拆成多個小提交**，依相依順序排列（被依賴者先提交）：
  例如 `deps → runtime → i18n → server → config → build 設定 → 範例 → docs`。
- 不把無關變更混在同一個提交。

## 流程規則

- **預設分支保護**：若目前在 `main`（預設分支），**先開新分支**再提交，例如 `git switch -c feat/<topic>`。
- 只有在使用者明確要求時才 commit／push。
- **不附協作者／生成標記**：commit message 結尾不加 `Co-Authored-By`、`Generated with` 等任何 Claude／工具署名。
- 不使用 `--no-verify` 略過 hook；hook 失敗要查根因。
- 偏好新增提交而非 `--amend` 既有提交。

## 多行訊息的傳入方式 — 避免污染

多行 commit message 不要硬塞進 `-m` 的 here-string，容易混到錯誤的 shell 語法。**請依實際執行的工具選對語法**：

- **Bash 工具**：用 bash here-doc，或把訊息寫進暫存檔再 `git commit -F <file>`。
  - ⚠️ 切勿在 Bash 工具裡用 PowerShell 的 `@'...'@` here-string —— bash 不認得，`@` 會被當字面值混進 subject（曾因此污染訊息開頭出現多餘 `@`）。
- **PowerShell 工具**：用單引號 here-string `@'` … `'@`（`'@` 必須在行首、頂格），或同樣改用 `git commit -F <file>`。
- **最穩妥**：不分 shell，一律把訊息寫成暫存檔後 `git commit -F <file>`，提交完再刪檔。
