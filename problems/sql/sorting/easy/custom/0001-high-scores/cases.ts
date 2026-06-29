import type { SqlCase } from '../../../../../../src/types.ts';

export const cases: SqlCase[] = [
  {
    name: '一般情況（含同分並列）',
    // language=PostgreSQL
    seed: `
      CREATE TABLE students (
        id    INT PRIMARY KEY,
        name  TEXT NOT NULL,
        score INT  NOT NULL
      );
      INSERT INTO students (id, name, score) VALUES
        (1, 'Alice', 95),
        (2, 'Bob',   82),
        (3, 'Cara',  90),
        (4, 'Dan',   90),
        (5, 'Eve',   77);
    `,
    expected: [
      { name: 'Alice', score: 95 },
      { name: 'Cara', score: 90 },
      { name: 'Dan', score: 90 },
    ],
  },
  {
    name: '邊界：無人達標 → 空結果',
    // language=PostgreSQL
    seed: `
      CREATE TABLE students (
        id    INT PRIMARY KEY,
        name  TEXT NOT NULL,
        score INT  NOT NULL
      );
      INSERT INTO students (id, name, score) VALUES
        (1, 'Bob', 82),
        (2, 'Eve', 77);
    `,
    expected: [],
  },
];
