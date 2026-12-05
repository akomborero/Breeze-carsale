import pg from 'pg';
import { required } from './env.js';

const { Pool } = pg;

const connectionString = required('DATABASE_URL');

export const pool = new Pool({
  connectionString,
  ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

let queryImplementation = (text, params) => pool.query(text, params);

export async function query(text, params) {
  return queryImplementation(text, params);
}

// Used by the endpoint contract tests to run without a live database.
export function setQueryImplementation(implementation) {
  queryImplementation = implementation;
}

export async function closePool() {
  await pool.end();
}
