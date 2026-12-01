import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = dirname(fileURLToPath(import.meta.url));
const registry = JSON.parse(await readFile(join(project, 'courses.json'), 'utf8'));
const args = process.argv.slice(2);

if (args[0] === '--old-export') {
  const [, id, targetPath, hubOrigin] = args;
  const course = registry.find(item => item.id === id);
  if (!course || !targetPath || !hubOrigin) throw new Error('Usage: node build.mjs --old-export COURSE_ID WORKTREE HUB_URL');
  const { makeExporter } = await import('./migration-export.mjs');
  const target = resolve(targetPath, 'dist/export-progress');
  await mkdir(target, { recursive: true });
  await writeFile(join(target, 'index.html'), makeExporter(course, hubOrigin));
} else {
  const output = args.includes('--preview') ? resolve(project, '../tmp/university-study-preview') : join(project, 'dist');
  const selected = args.filter(arg => arg !== '--preview');
  if (selected.some(id => !registry.some(course => course.id === id))) throw new Error('Invalid course registration');
  await build(output, selected);
}

async function build(output, selected) {
  const entries = await Promise.all(registry.map(async ({ source, ...course }) => {
    const dir = resolve(project, source);
    const { readMetadata } = await import('./integrations/' + course.id + '-metadata.mjs');
    const metadata = await readMetadata(dir);
    if (!metadata.lessons.length || new Set(metadata.lessons.map(item => item.id)).size !== metadata.lessons.length) {
      throw new Error('Invalid lesson catalogue for ' + course.title);
    }
    return { course:{ ...course, ...metadata }, dir };
  }));
  const shared = join(output, 'shared');
  await mkdir(shared, { recursive: true });
  await Promise.all([
    cp(join(project, 'site/index.html'), join(output, 'index.html')),
    cp(join(project, 'shared'), shared, { recursive: true }),
    writeFile(join(shared, 'catalog.js'), 'window.UNIVERSITY_COURSES = ' +
      JSON.stringify(entries.map(({ course }) => course), null, 2)
        .replaceAll('<', '\\u003c') + ';\n'),
  ]);
  for (const { course, dir } of entries) {
    if (selected.length && !selected.includes(course.id)) continue;
    const target = join(output, course.path);
    await mkdir(target, { recursive: true });
    await cp(dir, target, {
      recursive: true,
      filter: name => relative(dir, name).split(sep).every(segment => !['.git', '.openai', 'export-progress'].includes(segment)),
    });
    const original = await readFile(join(dir, 'index.html'), 'utf8');
    const dependencies = ['catalog.js','progress.js','shell.js'].map(name =>
      '  <script defer src="../shared/' + name + '"></script>').join('\n');
    if (!/<body\b/i.test(original) || !/<\/body>/i.test(original) || !/<\/head>/i.test(original)) throw new Error('Unsupported course HTML');
    const entry = original
      .replace(/<\/head>/i, '  <link rel="stylesheet" href="../shared/site.css">\n</head>')
      .replace(/<body\b/i, '<body data-university-course="' + course.id + '"')
      .replace(/<\/body>/i, dependencies + '\n  <script defer src="../shared/' + course.id + '-course.js"></script>\n</body>');
    await Promise.all([
      writeFile(join(target, 'index.html'), entry),
      cp(join(project, 'integrations', course.id + '.js'), join(shared, course.id + '-course.js')),
    ]);
  }
  console.log('Built ' + output + ' (' + (selected.length ? selected.join(', ') : 'all courses') + ')');
}
