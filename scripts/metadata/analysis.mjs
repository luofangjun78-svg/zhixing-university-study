import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createContext, runInContext } from "node:vm";

const scripts = [
  "foundations.js",
  "advanced.js",
  "handout-files.js",
  "handout-lessons-a.js",
  "handout-lessons-b.js",
  "handout-lessons-c.js",
  "handout-lessons-d.js",
  "handout-lessons-e.js",
  "handout-lessons-f.js",
  "handout-lessons-g.js",
  "handout-lessons-h.js",
  "handout-course.js",
  "course.js",
  "course-components.js",
];

export async function readMetadata(distPath) {
  const content = await Promise.all(scripts.map(async filename => {
    try {
      return await readFile(join(distPath, filename), "utf8");
    } catch (error) {
      if (["handout-lessons-d.js", "handout-lessons-e.js", "handout-lessons-f.js", "handout-lessons-g.js", "handout-lessons-h.js"].includes(filename) && error.code === "ENOENT") return "";
      throw error;
    }
  }));
  const context = createContext({ window: {} });
  for (const [index, filename] of scripts.entries()) {
    runInContext(content[index], context, { filename });
  }

  const { defaultId, courses } = context.window.COURSE_CATALOG;
  const course = courses.find(item => item.id === defaultId);
  const handouts = course.handoutRoute?.chapters || [];
  const primary = handouts.some(chapter => chapter.lessons.length) ? handouts : course.chapters;
  const requiredLessons = new Set(primary.flatMap(chapter => chapter.lessons.map(lesson => lesson.id)));
  const lessons = Array.from([...handouts, ...course.chapters].flatMap(chapter => chapter.lessons.map(lesson => ({
    id: lesson.id,
    title: lesson.title,
    chapter: chapter.title,
    hash: "#lesson/" + encodeURIComponent(lesson.id),
    required: requiredLessons.has(lesson.id),
  }))));
  const { readingSections } = context.window.CourseComponents.create({});
  return { lessons, sections: { ...readingSections } };
}
