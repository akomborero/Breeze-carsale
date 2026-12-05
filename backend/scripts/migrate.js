import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { required } from '../config/env.js';

const { Client } = pg;
const connectionString = process.env.DIRECT_URL || required('DATABASE_URL');
const migrationPath = new URL('../db/migrations/001_init.sql', import.meta.url);

const sql = await readFile(migrationPath, 'utf8');
const client = new Client({
  connectionString,
  ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
});

try {
  await client.connect();
  await client.query(sql);
  console.log('Migration 001_init applied successfully.');
} catch (error) {
  console.error('Migration failed:', error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
