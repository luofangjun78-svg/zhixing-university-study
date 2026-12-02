import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

// These declarations share the browser's classic script scope. Keep the upstream
// declaration order so app.js can start after its data and lesson tools load.
const modules = [
  ['courseModule', 'lessons/base-course.js'],
  ['labModule', 'labs/planar.js'],
  ['practiceModule', 'exercises/practice.js'],
  ['bookMapModule', 'lessons/book-outline.js'],
  ['bookExampleModule', 'lessons/book-examples.js'],
  ['geometryModule', 'labs/space-plane.js'],
  ['textbookModule', 'lessons/textbook-course.js'],
  ['textbookGeometryModule', 'lessons/geometry.js'],
  ['textbookFoundationModule', 'lessons/foundations.js'],
  ['textbookPracticeModule', 'exercises/textbook-practice.js'],
  ['surfaceModule', 'labs/surfaces.js'],
  ['readerModule', 'reader.js'],
];

const styleBlock = /^[ \t]*<style>\r?\n([\s\S]*?)^[ \t]*<\/style>/m;
const scriptBlock = /^[ \t]*<script>\r?\n([\s\S]*?)^[ \t]*<\/script>/m;

// The linear-algebra upstream build bundles a single style and a single script
// into index.html. Extract those blocks without modifying their implementation.
export async function splitLinearPage(html, target) {
  const style = styleBlock.exec(html);
  const bundle = scriptBlock.exec(html);
  if (!style || !bundle) {
    throw new Error('Expected the upstream linear algebra page with inline style and script blocks.');
  }

  const script = bundle[1];
  const declarations = [...script.matchAll(/^const (\w+Module) = \(\(\) => \{/gm)];
  const appStart = script.search(/^const \{ chapters: baseChapters \} = courseModule;/m);
  if (declarations.length !== modules.length || appStart <= declarations.at(-1)?.index ||
      script.slice(0, declarations[0]?.index).trim() ||
      declarations.some((declaration, index) => declaration[1] !== modules[index][0])) {
    throw new Error('The upstream linear algebra script order changed. Check the extraction before syncing.');
  }

  const files = modules.map(([, name], index) => {
    const start = declarations[index].index;
    const end = declarations[index + 1]?.index ?? appStart;
    const contents = script.slice(start, end).trimEnd();
    if (!contents.endsWith('})();')) {
      throw new Error(`Expected a complete classic script declaration for ${name}.`);
    }
    return [name, `${contents}\n`];
  });
  files.push(['app.js', `${script.slice(appStart).trimEnd()}\n`]);

  const updated = html
    .replace(styleBlock, '  <link rel="stylesheet" href="./style.css">')
    .replace(scriptBlock, files.map(([name]) => `  <script defer src="./${name}"></script>`).join('\n'))
    .replace(/((?:href|src)=["'])\.\.\/shared\//g, '$1../assets/');

  for (const [name, contents] of [['style.css', `${style[1].trimEnd()}\n`], ...files]) {
    const path = join(target, name);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, contents);
  }
  return updated;
}
