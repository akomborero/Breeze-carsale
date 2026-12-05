import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const skipDirs = new Set(['node_modules', '.git', 'coverage']);
const skipFiles = new Set(['.env', '.env.local', 'package-lock.json', 'verify-no-supabase.mjs']);
const extensions = new Set(['.js', '.mjs', '.json', '.sql', '.md', '.example']);

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!skipDirs.has(entry.name)) files.push(...await walk(join(dir, entry.name)));
    } else if (entry.isFile() && !skipFiles.has(entry.name)) {
      const ext = entry.name.slice(entry.name.lastIndexOf('.'));
      if (extensions.has(ext) || entry.name.startsWith('.env')) files.push(join(dir, entry.name));
    }
  }
  return files;
}

const matches = [];
for (const file of await walk(root)) {
  const content = await readFile(file, 'utf8');
  content.split(/\r?\n/).forEach((line, index) => {
    const checkable = line.replace(/verify[: -]no-supabase/g, '');
    if (/supabase/i.test(checkable)) matches.push(`${relative(root, file)}:${index + 1}`);
  });
}

if (matches.length > 0) {
  console.error('Supabase references found:');
  matches.forEach((match) => console.error(`  ${match}`));
  process.exitCode = 1;
} else {
  console.log('No Supabase references found in source files.');
}
