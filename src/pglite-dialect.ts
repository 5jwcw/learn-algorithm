import {
  PostgresAdapter,
  PostgresIntrospector,
  PostgresQueryCompiler,
  type DatabaseConnection,
  type Dialect,
  type Driver,
  type Kysely,
  type QueryCompiler,
  type DatabaseIntrospector,
  type DialectAdapter,
  type QueryResult,
  CompiledQuery,
} from 'kysely';
import type { PGlite } from '@electric-sql/pglite';

/**
 * 極簡 Kysely × PGlite dialect：
 * 直接複用 Kysely 內建的 Postgres 方言構件（adapter / compiler / introspector），
 * 只自寫一層把 PGlite 包成 Kysely 的 Driver / Connection。
 * 不依賴第三方 kysely-pglite（其在 Node ESM 下匯入即壞）。
 */
export class PGliteDialect implements Dialect {
  readonly #pg: PGlite;
  constructor(pg: PGlite) {
    this.#pg = pg;
  }
  createAdapter(): DialectAdapter {
    return new PostgresAdapter();
  }
  createQueryCompiler(): QueryCompiler {
    return new PostgresQueryCompiler();
  }
  createIntrospector(db: Kysely<unknown>): DatabaseIntrospector {
    return new PostgresIntrospector(db);
  }
  createDriver(): Driver {
    return new PGliteDriver(this.#pg);
  }
}

class PGliteDriver implements Driver {
  readonly #pg: PGlite;
  constructor(pg: PGlite) {
    this.#pg = pg;
  }
  async init(): Promise<void> {}
  async acquireConnection(): Promise<DatabaseConnection> {
    return new PGliteConnection(this.#pg);
  }
  async beginTransaction(conn: DatabaseConnection): Promise<void> {
    await conn.executeQuery(CompiledQuery.raw('BEGIN'));
  }
  async commitTransaction(conn: DatabaseConnection): Promise<void> {
    await conn.executeQuery(CompiledQuery.raw('COMMIT'));
  }
  async rollbackTransaction(conn: DatabaseConnection): Promise<void> {
    await conn.executeQuery(CompiledQuery.raw('ROLLBACK'));
  }
  async releaseConnection(): Promise<void> {}
  async destroy(): Promise<void> {
    await this.#pg.close();
  }
}

class PGliteConnection implements DatabaseConnection {
  readonly #pg: PGlite;
  constructor(pg: PGlite) {
    this.#pg = pg;
  }
  async executeQuery<R>(compiled: CompiledQuery): Promise<QueryResult<R>> {
    const res = await this.#pg.query<R>(compiled.sql, [...compiled.parameters]);
    return {
      rows: res.rows,
      numAffectedRows: BigInt(res.affectedRows ?? 0),
    };
  }
  async *streamQuery<R>(): AsyncIterableIterator<QueryResult<R>> {
    throw new Error('PGlite dialect 不支援 streaming。');
  }
}
