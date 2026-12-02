import { access, cp, mkdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { replaceDirectory } from './scripts/replace-directory.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const [option, ...rest] = process.argv.slice(2);

if (option === '--old-export') {
  await import('./scripts/sync-courses.mjs');
} else {
  if (rest.length || (option !== undefined && option !== '--preview')) {
    throw new Error('Usage: node build.mjs [--preview]');
  }
  const site = join(root, 'site');
  const output = option === '--preview' ? resolve(root, '../tmp/university-study-preview') : join(root, 'dist');
  await Promise.all(['index.html', 'assets/catalog.js', 'programming/index.html', 'analysis/index.html', 'linear-algebra/index.html']
    .map(path => access(join(site, path))));
  await mkdir(dirname(output), { recursive: true });
  await replaceDirectory(output, target => cp(site, target, { recursive: true }));
  console.log('Built ' + output);
}
