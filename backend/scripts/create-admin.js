import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import bcrypt from 'bcrypt';
import pg from 'pg';
import { required } from '../config/env.js';

const { Client } = pg;
const connectionString = process.env.DIRECT_URL || required('DATABASE_URL');

function readHidden(prompt) {
  return new Promise((resolve, reject) => {
    output.write(prompt);
    let value = '';
    const wasRaw = input.isRaw;

    const onData = (char) => {
      const text = String(char);
      if (text === '\n' || text === '\r') {
        cleanup();
        output.write('\n');
        resolve(value);
        return;
      }
      if (text === '\u0003') {
        cleanup();
        output.write('\n');
        reject(new Error('Aborted'));
        return;
      }
      if (text === '\u007f' || text === '\b') {
        value = value.slice(0, -1);
        output.write('\b \b');
        return;
      }
      if (text >= ' ' && text !== '\u001b') {
        value += text;
        output.write('*');
      }
    };

    const cleanup = () => {
      input.off('data', onData);
      if (input.isTTY && typeof wasRaw === 'boolean') {
        input.setRawMode(wasRaw);
      }
      input.pause();
    };

    if (input.isTTY && typeof input.setRawMode === 'function') {
      input.setRawMode(true);
    }
    input.resume();
    input.on('data', onData);
  });
}

const rl = createInterface({ input, output });
const client = new Client({
  connectionString,
  ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
});

try {
  const email = (await rl.question('Admin email: ')).trim().toLowerCase();
  const name = (await rl.question('Admin name [Admin]: ')).trim() || 'Admin';
  const password = await readHidden('Password (min 8 characters): ');

  if (!email || !email.includes('@')) throw new Error('A valid email is required.');
  if (password.length < 8) throw new Error('Password must be at least 8 characters.');

  const hash = await bcrypt.hash(password, 12);
  await client.connect();
  const { rows } = await client.query(
    `INSERT INTO users (email, password_hash, name, role, email_confirmed_at)
     VALUES ($1, $2, $3, 'admin', now())
     ON CONFLICT (email) DO NOTHING
     RETURNING id, email, name, role`,
    [email, hash, name],
  );

  if (rows.length === 0) {
    console.log('An account with that email already exists. No changes made.');
  } else {
    console.log(`Admin created: ${rows[0].email} (${rows[0].role})`);
  }
} catch (error) {
  console.error('Failed to create admin:', error.message);
  process.exitCode = 1;
} finally {
  rl.close();
  await client.end();
}
