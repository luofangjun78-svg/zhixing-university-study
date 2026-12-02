import { lstat, mkdir, mkdtemp, realpath, rename, rm } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';

export async function replaceDirectory(destination, write) {
  const path = resolve(destination);
  const parent = await realpath(dirname(path));
  if (parent !== dirname(path)) throw new Error('Output parent must be a real directory.');
  const stage = await mkdtemp(join(parent, '.site-build-'));
  const next = join(stage, 'next');
  const previous = join(stage, 'previous');
  let moved = false;
  let needsRecovery = false;
  try {
    await mkdir(next);
    await write(next);
    const current = await lstat(path).catch(error => {
      if (error.code !== 'ENOENT') throw error;
      return null;
    });
    if (current && !current.isDirectory()) throw new Error('Output is not a directory: ' + basename(path));
    if (current) {
      await rename(path, previous);
      moved = true;
    }
    try {
      await rename(next, path);
    } catch (error) {
      if (moved) {
        try {
          await rename(previous, path);
        } catch {
          needsRecovery = true;
          throw new Error('Could not restore the previous output from ' + previous, { cause: error });
        }
      }
      throw error;
    }
  } finally {
    if (!needsRecovery) {
      await rm(stage, { recursive: true, force: true });
    }
  }
}
