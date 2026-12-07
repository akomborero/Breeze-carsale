import { readFile, readdir } from 'node:fs/promises';
import pg from 'pg';
import { required } from '../config/env.js';

const { Client } = pg;
const connectionString = process.env.DIRECT_URL || required('DATABASE_URL');
const migrationsDir = new URL('../db/migrations/', import.meta.url);

const files = (await readdir(migrationsDir))
  .filter((name) => name.endsWith('.sql'))
  .sort();

const client = new Client({
  connectionString,
  ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
});

try {
  await client.connect();
  for (const file of files) {
    const sql = await readFile(new URL(file, migrationsDir), 'utf8');
    await client.query(sql);
    console.log(`Migration ${file} applied successfully.`);
  }
} catch (error) {
  console.error('Migration failed:', error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
