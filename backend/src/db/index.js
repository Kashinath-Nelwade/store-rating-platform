import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Pool } from 'pg';
import { env } from '../config/env.js';

let pgPool = null;
let pgliteInstance = null;

async function getPgPool() {
  if (!pgPool) {
    pgPool = new Pool({
      connectionString: env.databaseUrl,
      ssl: env.pgSsl ? { rejectUnauthorized: false } : false,
    });
  }
  return pgPool;
}

async function getPglite() {
  if (!pgliteInstance) {
    const { PGlite } = await import('@electric-sql/pglite');
    pgliteInstance = new PGlite(env.pgliteDir);
  }
  return pgliteInstance;
}

export async function query(text, params = []) {
  if (env.dbDriver === 'pglite') {
    const db = await getPglite();
    const res = await db.query(text, params);
    return {
      rows: res.rows,
      rowCount: res.affectedRows ?? res.rows.length,
    };
  }
  const pool = await getPgPool();
  const res = await pool.query(text, params);
  return { rows: res.rows, rowCount: res.rowCount };
}

export async function withTransaction(fn) {
  if (env.dbDriver === 'pglite') {
    const db = await getPglite();
    return db.transaction(async (tx) => fn(tx));
  }

  const pool = await getPgPool();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function testConnection() {
  await query('SELECT 1 AS ok');
}

export async function initSchema() {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = await fs.readFile(schemaPath, 'utf-8');

  if (env.dbDriver === 'pglite') {
    const db = await getPglite();
    await db.exec(sql);
    return;
  }

  const pool = await getPgPool();
  await pool.query(sql);
}

export async function resetPgliteForTests() {
  if (pgliteInstance) {
    await pgliteInstance.close();
    pgliteInstance = null;
  }
}

export async function closeDb() {
  if (pgPool) {
    await pgPool.end();
    pgPool = null;
  }
  if (pgliteInstance) {
    await pgliteInstance.close();
    pgliteInstance = null;
  }
}
