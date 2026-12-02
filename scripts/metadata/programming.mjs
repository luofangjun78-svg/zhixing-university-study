import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createContext, runInContext } from "node:vm";

export async function readMetadata(distPath) {
  const inputs = ["lessons.js", "courseware.js", "course-reader.js"];
  const sources = await Promise.all(inputs.map((name) => readFile(join(distPath, name), "utf8")));
  const context = createContext({ window: {} });

  sources.forEach((source, index) => runInContext(source, context, { filename: inputs[index] }));

  const { course, sections } = context.window.CLAB_READER;
  const units = new Map(course.units.map(({ id, title }) => [id, title]));
  return {
    lessons: Array.from(course.lessons, ({ id, title, unitId }) => ({
      id,
      title,
      chapter: units.get(unitId),
      hash: "#learn/" + id,
      required: true,
    })),
    sections: Object.fromEntries(sections.map(({ id, title }) => [id, title])),
  };
}
