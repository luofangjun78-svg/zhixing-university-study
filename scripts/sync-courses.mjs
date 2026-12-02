import { access, cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { replaceDirectory } from './replace-directory.mjs';
import { makeExporter } from './migration-export.mjs';
import { splitLinearPage } from './split-linear-page.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const site = join(root, 'site');
const registry = JSON.parse(await readFile(join(root, 'courses.json'), 'utf8'));
const args = process.argv.slice(2);

if (args[0] === '--old-export') {
  const [, id, worktree, hubURL] = args;
  const course = registry.find(item => item.id === id);
  if (!course || !worktree || !hubURL || args.length !== 4) {
    throw new Error('Usage: node build.mjs --old-export COURSE_ID WORKTREE HUB_URL');
  }
  const destination = resolve(worktree, 'dist/export-progress/index.html');
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, makeExporter(course, hubURL));
  console.log('Wrote ' + destination);
} else {
  if (args.some(id => !registry.some(course => course.id === id))) throw new Error('Unknown course ID.');
  await syncCourses(args);
}

async function syncCourses(selectedIds) {
  const entries = await Promise.all(registry.map(async ({ source, ...course }) => {
    if (![course.id, course.path].every(value => /^[a-z0-9][a-z0-9-]*$/.test(value))) {
      throw new Error('Invalid course ID or path: ' + course.title);
    }
    const input = resolve(root, source);
    const { readMetadata } = await import('./metadata/' + course.id + '.mjs');
    const metadata = await readMetadata(input);
    if (!metadata.lessons.length || new Set(metadata.lessons.map(lesson => lesson.id)).size !== metadata.lessons.length) {
      throw new Error('Invalid lesson catalogue: ' + course.title);
    }
    await access(join(site, 'assets', course.id + '-course.js'));
    return { course: { ...course, ...metadata }, input };
  }));

  for (const { course, input } of entries) {
    if (selectedIds.length && !selectedIds.includes(course.id)) continue;
    const original = await readFile(join(input, 'index.html'), 'utf8');
    const page = connectNavigation(original, course.id);
    await replaceDirectory(join(site, course.path), async target => {
      await cp(input, target, {
        recursive: true,
        filter: path => relative(input, path).split(sep).every(segment =>
          !['.git', '.openai', 'export-progress'].includes(segment)),
      });
      const output = course.id === 'linear-algebra' ? await splitLinearPage(page, target) : page;
      await writeFile(join(target, 'index.html'), output);
    });
  }
  const catalog = entries.map(entry => entry.course);
  await writeFile(join(site, 'assets/catalog.js'), 'window.UNIVERSITY_COURSES = ' +
    JSON.stringify(catalog, null, 2).replaceAll('<', '\\u003c') + ';\n');
  console.log('Updated the selected course files and course catalogue.');
}

function connectNavigation(html, courseId) {
  if (!/<body\b/i.test(html) || !/<\/body>/i.test(html) || !/<\/head>/i.test(html)) {
    throw new Error('Expected a complete course page: ' + courseId);
  }
  const dependencies = ['catalog.js', 'progress.js', 'shell.js', courseId + '-course.js']
    .map(name => '  <script defer src="../assets/' + name + '"></script>').join('\n');
  return html
    .replace(/<\/head>/i, '  <link rel="stylesheet" href="../assets/site.css">\n</head>')
    .replace(/<body\b/i, '<body data-university-course="' + courseId + '"')
    .replace(/<\/body>/i, dependencies + '\n</body>');
}
