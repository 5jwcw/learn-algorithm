import type { Kysely } from 'kysely';

// 書寫區（Kysely 解）：用 type-safe query builder 寫出與 solution.sql 等價的查詢。
// DB interface 描述本題的資料表結構，讓 Kysely 提供型別推導與自動補全。

interface ViewsTable {
  article_id: number;
  author_id: number;
  viewer_id: number;
  view_date: string;
}

interface DB {
  views: ViewsTable;
}

export async function solution(db: Kysely<DB>) {
  return db
    .selectFrom('views')
    .select('author_id as id')
    .distinct()
    .whereRef('author_id', '=', 'viewer_id')
    .orderBy('id')
    .execute();
}
