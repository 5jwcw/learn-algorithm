import type { Kysely } from 'kysely';

interface StudentsTable {
  id: number;
  name: string;
  score: number;
}

interface DB {
  students: StudentsTable;
}

export async function solution(db: Kysely<DB>) {
  return db
    .selectFrom('students')
    .select(['name', 'score'])
    .where('score', '>=', 90)
    .orderBy('score', 'desc')
    .orderBy('name', 'asc')
    .execute();
}
