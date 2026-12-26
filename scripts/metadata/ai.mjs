import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';

export async function readMetadata(distPath) {
  const filename = join(distPath, 'meta.js');
  const window = {};
  runInNewContext(await readFile(filename, 'utf8'), { window }, { filename });
  const { lessons, sections } = window.AI_COURSE_META;
  if (!Array.isArray(lessons) || lessons.some(lesson =>
    !lesson.id || !lesson.title || !lesson.chapter || lesson.hash !== '#lesson/' + encodeURIComponent(lesson.id)
  )) throw new Error('Invalid AI lesson catalogue in ' + filename);
  return { lessons, sections };
}
