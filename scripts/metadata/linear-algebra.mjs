import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createContext, runInContext } from 'node:vm';

export async function readMetadata(distPath) {
  const files = [
    '../assets/linear-study-progress.js', 'handout-data.js', 'lessons/new-foundations.js',
    'lessons/new-core-and-continuation.js', 'exercises/new-practice.js', 'study-catalog.js',
    '../analysis/course-components.js',
  ];
  const contents = await Promise.all(files.map(file => readFile(resolve(distPath, file), 'utf8')));
  const context = createContext({ window: {} });
  files.forEach((file, index) => runInContext(contents[index], context, { filename: join(distPath, file) }));
  const { window } = context;
  const course = window.COURSE_CATALOG.courses[0];
  const chapters = [...course.handoutRoute.chapters, ...course.chapters];
  const lessons = chapters.flatMap(chapter => chapter.lessons.map(lesson => ({
    id: lesson.id,
    title: lesson.title,
    chapter: chapter.title,
    hash: '#lesson/' + encodeURIComponent(lesson.id),
    required: !chapter.advanced,
  })));
  return {
    lessons,
    sections: { ...window.CourseComponents.create({}).readingSections },
    lessonAliases: { ...window.LinearStudyProgress.aliases },
  };
}
