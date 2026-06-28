/** 一筆查詢結果列：欄位名 -> 值 */
export type Row = Record<string, unknown>;

export type Difficulty = 'easy' | 'medium' | 'hard';
/** 題目來源：lc = LeetCode 改寫；custom = 自行發想 */
export type Source = 'lc' | 'custom';
/** 題型：sql = SQL 題；ts = 算法 / 資料結構題 */
export type Kind = 'sql' | 'ts';

/**
 * 一道題（由檔案系統載入後的 metadata）。SQL 與 TS 題共用同一套結構：
 *   problems/<kind>/<主題>/<難度>/<編號-來源-題名>/
 * 其餘檔案（TOPIC.md / cases.ts / solution.*）由 dir 取得。
 */
export interface ProblemMeta {
  kind: Kind;
  /** 全域題號，例如 "0001" */
  id: string;
  source: Source;
  /** 主題（如 sorting / hashmap），來自目錄 */
  topic: string;
  difficulty: Difficulty;
  /** 題名 slug（如 two-sum） */
  slug: string;
  /** 顯示標題（取自 TOPIC.md 的 H1，缺則用 slug） */
  title: string;
  /** 題目資料夾的絕對路徑 */
  dir: string;
}

export type SqlProblem = ProblemMeta;
export type TsProblem = ProblemMeta;

// ─────────────────────────── SQL 測例 ───────────────────────────

/** 一筆 SQL 測例：自帶資料集（seed）與預期結果（expected），一題可多筆 */
export interface SqlCase {
  name: string;
  /** 測例生成：建表 + 灌入測試資料的 SQL（PostgreSQL 方言） */
  seed: string;
  /** 預期結果（順序敏感） */
  expected: Row[];
}

// ─────────────────────────── TS 測例 ───────────────────────────

/** 一筆 TS 測例：input 為傳給 solution 的引數陣列，expected 為預期回傳值 */
export interface TsCase<In extends unknown[] = unknown[], Out = unknown> {
  name: string;
  /** 傳給 solution 的引數（依序展開為參數） */
  input: In;
  /** 預期回傳值（順序敏感，由 deepEqual 比對） */
  expected: Out;
}

/** TS 題解法函式：引數對應 cases 的 input，回傳值對應 expected */
export type TsSolution<In extends unknown[] = unknown[], Out = unknown> = (
  ...args: In
) => Out;

/** 自訂比較器：取代預設的 deepEqual（例如忽略順序、容許浮點誤差） */
export type TsComparator = (actual: unknown, expected: unknown) => boolean;
