import type { SqlCase } from '../../../../../../src/types.ts';

// 測例生成區塊：一題可配置多筆測例，每筆自帶 seed 與 expected。
// seed 字串前的 `// language=PostgreSQL` 讓 WebStorm 對字串內 SQL 做語法高亮。
export const cases: SqlCase[] = [
  {
    name: '力扣原範例：作者 3、7 看過自己',
    // language=PostgreSQL
    seed: `
      CREATE TABLE views (
        article_id INT,
        author_id  INT,
        viewer_id  INT,
        view_date  DATE
      );
      INSERT INTO views (article_id, author_id, viewer_id, view_date) VALUES
        (1, 3, 5, '2019-08-01'),
        (1, 3, 6, '2019-08-02'),
        (2, 7, 7, '2019-08-01'),
        (3, 7, 5, '2019-08-01'),
        (1, 3, 3, '2019-08-01'),
        (2, 7, 6, '2019-08-02'),
        (4, 7, 1, '2019-07-22');
    `,
    expected: [{ id: 3 }, { id: 7 }],
  },
  {
    name: '邊界：無人看過自己 → 空結果',
    // language=PostgreSQL
    seed: `
      CREATE TABLE views (
        article_id INT,
        author_id  INT,
        viewer_id  INT,
        view_date  DATE
      );
      INSERT INTO views (article_id, author_id, viewer_id, view_date) VALUES
        (1, 3, 5, '2019-08-01'),
        (2, 7, 6, '2019-08-02');
    `,
    expected: [],
  },
];
