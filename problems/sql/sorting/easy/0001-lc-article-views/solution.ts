import type { Kysely } from 'kysely';

// ───────────────────────── 書寫區（Kysely 解） ─────────────────────────
// 用 type-safe query builder 寫出與 solution.sql 等價的查詢。
// 下面的 DB interface 描述本題資料表結構，讓 Kysely 提供型別推導與自動補全。
// 解開 solution 的註解、完成查詢後執行：pnpm solve 0001

interface ViewsTable {
  article_id: number;
  author_id: number;
  viewer_id: number;
  view_date: string;
}

interface DB {
  views: ViewsTable;
}

// export async function solution(db: Kysely<DB>) {
//   return db
//     .selectFrom('views')
//     // ... 你的查詢
//     .execute();
// }
