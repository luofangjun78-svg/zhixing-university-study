import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export async function readMetadata(distPath) {
  const source = resolve(distPath, '..');
  const load = file => import(pathToFileURL(resolve(source, file)).href);
  const [base, foundations, geometry, textbook] = await Promise.all([
    load('course.js'),
    load('textbook-foundations.js'),
    load('textbook-geometry.js'),
    load('textbook-course.js'),
  ]);
  const { chapters, elective } = textbook.createTextbook(
    base.chapters,
    foundations.foundationLessons,
    geometry.geometryLessons,
    geometry.surfaceLessons,
  );

  const lessons = [];
  const sections = {};
  for (const chapter of [...chapters, elective]) {
    for (const lesson of chapter.lessons) {
      lessons.push({
        id: lesson.id,
        title: lesson.title,
        chapter: chapter.title,
        hash: '#/lesson/' + encodeURIComponent(lesson.id),
        required: chapter.id !== elective.id,
      });
      if (lesson.bookSection) {
        sections[lesson.id] = { id: lesson.bookSection.reference, title: lesson.bookSection.title };
      }
    }
  }
  return { lessons, sections };
}
