const { chapters: baseChapters } = courseModule;
const { labs: planarLabs, mountLab } = labModule;
const { questions: baseQuestions, exams: legacyExams, gradeAnswer } = practiceModule;
const { book, readingSections } = bookMapModule;
const { bookExamples } = bookExampleModule;
const { spacePlaneLab, mountSpacePlane } = geometryModule;
const { createTextbook } = textbookModule;
const { geometryLessons, surfaceLessons } = textbookGeometryModule;
const { foundationLessons } = textbookFoundationModule;
const { textbookQuestions } = textbookPracticeModule;
const { surfaceLab, mountSurfaceLab } = surfaceModule;
const { renderReader, mountReaders } = readerModule;
const { chapters, elective, exampleTargets } = createTextbook(baseChapters, foundationLessons, geometryLessons, surfaceLessons);
const labs = [...planarLabs.map(lab => lab.id === 'leastsquares' ? { ...lab, chapter: elective.id } : lab),
  { ...spacePlaneLab, chapter: 'geometry' }, surfaceLab];

const main = document.querySelector('#main');
const header = document.querySelector('#site-header');
const footer = document.querySelector('#site-footer');
const searchDialog = document.querySelector('#search-dialog');
const confirmDialog = document.querySelector('#confirm-dialog');
const notice = document.querySelector('#notice');
const studyMotion = window.StudyMotion;

const storageKey = 'xianxing-course-v1';
const types = { concept: '概念辨析', calculation: '计算题', proof: '证明题', synthesis: '综合题' };
const statusLabels = { correct: '正确', incorrect: '错误', empty: '未作答', review: '待自评' };
let storageAvailable = true;
let noticeTimer;
let state = { completed: {}, bookmarks: {}, wrong: {}, sessions: {}, results: [], recent: '' };
try {
  const previous = JSON.parse(localStorage.getItem(storageKey) || 'null');
  if (previous && typeof previous === 'object') Object.assign(state, previous);
} catch {
  storageAvailable = false;
}
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    storageAvailable = true;
  } catch {
    storageAvailable = false;
    toast('浏览器无法保存，记录仅在当前页面有效。');
  }
}

const byChapter = new Map([...chapters, elective].map(chapter => [chapter.id, chapter]));
const requiredLessons = chapters.flatMap(chapter => chapter.lessons.map(lesson => ({ chapter, lesson })));
const allLessons = [...requiredLessons, ...elective.lessons.map(lesson => ({ chapter: elective, lesson }))];
const lessonMap = new Map(allLessons.map(entry => [entry.lesson.id, entry]));
const lessonReassignments = {
  'v-coordinates': 'vector-coordinates',
  'v-change': 'space-coordinate-change',
  'a-linear': 'space-transform',
};
const currentChapters = [...chapters, elective];
const revisedChapterQuestions = window.LINEAR_ALGEBRA_CHAPTER_PRACTICE;
const practiceProfile = window.UNIVERSITY_PRACTICE_PROFILE;
const originalQuestions = [...baseQuestions, ...textbookQuestions].map(question => {
  const lesson = lessonReassignments[question.id] || question.lesson;
  return { ...question, lesson, chapter: lessonMap.get(lesson)?.chapter.id || question.chapter };
});
const questions = [...originalQuestions, ...currentChapters.flatMap(chapter =>
  revisedChapterQuestions[chapter.id].map(question => ({ ...question, chapter: chapter.id }))
)];
const questionMap = new Map(questions.map(question => [question.id, question]));
const labMap = new Map(labs.map(lab => [lab.id, lab]));
const readingMap = new Map(readingSections.map(section => [section.id, section]));
const bookExampleMap = new Map(bookExamples.map(example => [example.id, example]));
const practiceSets = currentChapters.map(chapter => ({
  id: 'chapter-v2-' + chapter.id,
  route: 'chapter-' + chapter.id,
  title: chapter.title + ' · 章节练习',
  chapter: chapter.id,
  profile: practiceProfile.summarize(revisedChapterQuestions[chapter.id]),
  questionIds: revisedChapterQuestions[chapter.id].map(question => question.id),
}));
// Old textbook sets keep their own saved drafts, scores and exact question order.
const textbookChapterSets = currentChapters.map(chapter => ({
  id: 'chapter-' + chapter.id,
  route: 'archive-chapter-' + chapter.id,
  title: chapter.title + ' · 原章节练习',
  chapter: chapter.id,
  questionIds: originalQuestions.filter(question => question.chapter === chapter.id).map(question => question.id),
}));
const exams = [
  {
    id: 'midterm-textbook', title: '教材期中模拟', minutes: 75,
    description: '教材第 1–5 章，共 14 道原创题。涵盖行列式、矩阵、空间向量与平面、线性相关及方程组。',
    questionIds: ['d-sign','m-shape','v-space','s-rank','d-cofactor','m-inverse','geo-cross','geo-plane-distance','s-gauss','s-kernel','d-proof','m-elementary','v-family','geo-line-plane'],
  },
  {
    id: 'final-textbook', title: '教材期末综合模拟', minutes: 105,
    description: '教材第 1–9 章，共 18 道原创题，包括空间曲面、曲线和线性变换。',
    questionIds: ['d-shape','m-transpose','v-coordinates','s-contradiction','e-repeat','i-sign','surface-axis','m-rank','geo-cross','v-span','s-family','e-values','i-schmidt','surface-level','space-gram-matrix','e-proof','i-proof','surface-helix'],
  },
];
// Existing drafts and submitted answers retain the original question order and IDs.
const legacyChapterSets = baseChapters.map(chapter => ({
  id: 'previous-chapter-' + chapter.id, title: chapter.title + ' · 原有章节练习',
  questionIds: baseQuestions.filter(question => question.chapter === chapter.id).map(question => question.id),
}));
const sets = new Map([...practiceSets, ...textbookChapterSets, ...exams, ...legacyChapterSets, ...legacyExams].map(set => [set.id, set]));
const practiceRoutes = new Map([...practiceSets, ...textbookChapterSets].map(set => [set.route, set]));
function practiceAt(routeId) {
  return practiceRoutes.get(routeId) || sets.get(routeId);
}
function practiceHref(set) {
  return href('practice', set.route || set.id);
}
if (!state.textbookVersion) {
  for (const set of legacyChapterSets) {
    const former = set.id.replace('previous-', '');
    if (state.sessions[former]) {
      state.sessions[set.id] = state.sessions[former];
      delete state.sessions[former];
    }
    for (const result of state.results) if (result.setId === former) result.setId = set.id;
  }
  state.textbookVersion = 1;
  save();
}

function e(value = '') {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
function mathCopy(value = '') {
  const text = String(value ?? '');
  const matrices = /\[\[[^[\]\n]+\](?:\s*,\s*\[[^[\]\n]+\])*\]/g;
  let html = '';
  let start = 0;
  for (const match of text.matchAll(matrices)) {
    html += e(text.slice(start, match.index));
    const rows = [...match[0].matchAll(/\[([^[\]]+)\]/g)].map(row => row[1].split(','));
    const cols = rows[0]?.length;
    if (cols && rows.every(row => row.length === cols) && cols < 7) {
      html += '<span class="inline-matrix math" role="img" aria-label="' + e('矩阵，各行为 ' + rows.map(row => row.join('，')).join('；')) +
        '" style="--cols:' + cols + '"><span class="matrix-cells" aria-hidden="true">' + rows.flat().map(cell => '<span>' + e(cell.trim()) + '</span>').join('') + '</span></span>';
    } else {
      html += e(match[0]);
    }
    start = match.index + match[0].length;
  }
  return html + e(text.slice(start));
}
function href(...parts) {
  return '#/' + parts.map(encodeURIComponent).join('/');
}
function toast(message) {
  notice.textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.textContent = ''; }, 2300);
}
function pageHead(title, description, prefix = '', actions = '') {
  return '<div class="page-head">' + prefix + '<h1>' + e(title) + '</h1><p>' + e(description) + '</p>' + (actions ? '<div class="actions">' + actions + '</div>' : '') + '</div>';
}
function buttonLink(label, target, style = '') {
  return '<a class="btn ' + style + '" href="' + target + '">' + e(label) + '</a>';
}
function breadcrumb(...items) {
  return '<nav aria-label="当前位置" class="breadcrumb">' + items.map(([label, target]) => target
    ? '<a class="text-link" href="' + target + '">' + e(label) + '</a>'
    : '<span>' + e(label) + '</span>').join('<span aria-hidden="true">/</span>') + '</nav>';
}
function mark(chapter) {
  return chapter.id === 'elective' ? '<span class="pill opt">选学</span>' : '';
}
function chapterIndex(chapter) {
  return chapters.indexOf(chapter) + 1;
}
function chapterLabel(chapter) {
  return chapter.id === 'elective' ? '选学专题' : '第 ' + chapterIndex(chapter) + ' 章';
}
function dateLabel(time) {
  return new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(time));
}
function svgIcon(name) {
  const paths = {
    search: '<circle cx="10.6" cy="10.6" r="5.7"/><path d="m15 15 4.1 4.1"/>',
    bookmark: '<path d="M6 4h12v16l-6-4-6 4Z"/>',
    book: '<path d="M12 6v14M12 7c-3-3-6-3-9-2v13c3-1 6-1 9 2 3-3 6-3 9-2V5c-3-1-6-1-9 2Z"/>',
    history: '<path d="M4 11A8 8 0 1 1 6 18m-2-7V5m0 6h6m2-4v5l3 2"/>',
    cross: '<path d="m6 6 12 12M6 18 18 6"/>',
    grid: '<path d="M4 5h15M4 11h15M4 17h15M6 3v17m6-17v17m6-17v17"/><path d="m6 17 10-10" stroke-width="2.6"/>',
  };
  return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || '') + '</svg>';
}
function shell(active) {
  const sections = [['课程目录', 'home'], ['图形实验', 'labs'], ['练习与考试', 'practice'], ['学习记录', 'records']];
  header.innerHTML = '<div class="header-inner frame"><a class="brand" aria-label="线性 · 课程首页" href="#/"><span class="brand-icon">' + svgIcon('grid') +
    '</span><strong>线性</strong><small>线性代数与几何</small></a><nav class="nav" aria-label="主导航">' +
    sections.map(([label, key]) => '<a ' + (key === active ? 'class="active" aria-current="page" ' : '') + 'href="' + (key === 'home' ? '#/' : href(key)) + '">' + label + '</a>').join('') +
    '</nav><button type="button" class="search-toggle" data-act="search">' + svgIcon('search') + '<span>搜索知识点</span><kbd aria-hidden="true">/</kbd></button></div>';
  footer.innerHTML = '<div class="frame footer-inner"><strong>线性代数与几何 · 教材课程</strong><span>' + (storageAvailable ? '学习记录保存在当前浏览器' : '当前浏览器无法保存学习记录') + ' · 站内练习与试卷为原创</span></div>';
}
function progress() {
  const count = requiredLessons.filter(({ lesson }) => state.completed[lesson.id]).length;
  return { count, total: requiredLessons.length, percent: Math.round(100 * count / requiredLessons.length) };
}

const thumbArt = {
  det: '<path d="M19 75h67M24 79V17" opacity=".45"/><path d="m29 68 33-5 14-33-33 5Z" fill="#a9c5f3" fill-opacity=".6"/><path d="m29 68 14-33m-14 33 33-5"/>',
  matrix: '<path d="M25 22h-7v54h7m54-54h7v54h-7"/><g fill="currentColor" stroke="none"><circle cx="36" cy="33" r="3"/><circle cx="52" cy="33" r="3"/><circle cx="68" cy="33" r="3"/><circle cx="36" cy="49" r="3"/><circle cx="52" cy="49" r="3"/><circle cx="68" cy="49" r="3"/><circle cx="36" cy="65" r="3"/><circle cx="52" cy="65" r="3"/><circle cx="68" cy="65" r="3"/></g>',
  vector: '<path d="M18 75h67M25 79V17" opacity=".45"/><path d="m29 68 36-2m-36 2 14-35m-14 35 50-37m-19 31 5 4-5 5M39 38l4-5 3 7m26-10 7 1-2 6"/><path d="m43 33 36-2-14 35" stroke-dasharray="3 4" opacity=".55"/>',
  system: '<path d="M17 63h72M53 81V16" opacity=".45"/><path d="m21 73 58-49M21 28l61 44"/><circle cx="50" cy="49" r="4" fill="currentColor"/>',
  eigen: '<path d="M16 72h72M25 79V17" opacity=".45"/><path d="m33 68 46-41m-9 2 9-2-2 9"/><path d="m33 68 28-25m-8 2 8-2-2 8" stroke-width="3"/>',
  inner: '<ellipse cx="52" cy="50" rx="31" ry="17" transform="rotate(-28 52 50)" fill="#a9c5f3" fill-opacity=".45"/><path d="M20 50h64M52 80V20" opacity=".45"/><path d="m26 64 52-28m-39-7 25 42" stroke-dasharray="4 3"/>',
  geometry: '<path d="m15 61 37 17 37-33-39-16Z" fill="#a9c5f3" fill-opacity=".6"/><path d="m37 82 30-56m-18 21-5 10" stroke-width="1.7"/><circle cx="52" cy="54" r="3.2" fill="currentColor"/>',
  surfaces: '<path d="M28 25c6 14 15 21 24 24 9-3 18-10 24-24M28 25c0-6 11-10 24-10s24 4 24 10-11 10-24 10-24-4-24-10ZM52 41v35m-18-12c10-8 15-14 18-22 3 8 8 14 18 22" /><ellipse cx="52" cy="64" rx="18" ry="7" opacity=".55"/>',
  space: '<path d="M17 72h67m-62 5V23m0 48 46-15m-46 15 13-41m19 32 14-6-6 11M30 39l5-9 2 9" /><path d="m35 30 46-15-13 41" stroke-dasharray="4 4" opacity=".5"/>',
};
function thumb(id) {
  return '<div class="thumb" aria-hidden="true"><svg viewBox="0 0 104 96" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">' + (thumbArt[id] || thumbArt.matrix) + '</svg></div>';
}
const briefs = {
  det: '面积缩放、按行展开与克拉默法则',
  matrix: '运算、逆矩阵、初等变换与秩',
  vector: '线性组合、相关性、基与维数',
  system: '高斯消元、解的判定与通解',
  eigen: '特征方向、相似与对角化',
  inner: '内积、正交化、二次型与正定性',
  geometry: '空间向量、叉积、直线与平面',
  surfaces: '旋转曲面、二次曲面与曲线投影',
  space: '抽象空间、基变换、欧氏空间与同构',
};
let heroMode = 'transformed';
function heroPlot() {
  const tx = ([x, y]) => heroMode === 'transformed' ? [1.35 * x + .53 * y, .35 * x + 1.1 * y] : [x, y];
  const xy = ([x, y]) => [274 + 41 * x, 137 - 41 * y];
  const point = p => xy(p).map(n => n.toFixed(2)).join(',');
  const line = (a, b) => '<line x1="' + xy(a)[0] + '" y1="' + xy(a)[1] + '" x2="' + xy(b)[0] + '" y2="' + xy(b)[1] + '"/>';
  const range = Array.from({ length: 17 }, (_, i) => i - 8);
  const lattice = (map, values) => values.map(k => line(map([k, -15]), map([k, 15])) + line(map([-15, k]), map([15, k]))).join('');
  const polygon = [[0,0],[1,0],[1,1],[0,1]].map(tx).map(point).join(' ');
  const arrow = (p, text, color, dx, dy) => {
    const [x, y] = xy(tx(p));
    return '<line x1="274" y1="137" x2="' + x + '" y2="' + y + '" stroke="' + color + '" stroke-width="2.8" marker-end="url(#hero-' + text + ')"/><text x="' + (x + dx) + '" y="' + (y + dy) + '" fill="' + color + '" font-size="17" font-family="Cambria Math, Georgia, serif">' + text + '</text>';
  };
  return '<svg class="plot" viewBox="0 0 548 272" role="img" aria-label="' + (heroMode === 'transformed' ? '剪切和拉伸后的网格，单位正方形变成平行四边形' : '变换前的坐标网格与单位正方形') + '"><defs><clipPath id="hero-clip"><rect x="8" y="3" width="532" height="266" rx="7"/></clipPath>' +
    '<marker id="hero-e₁" orient="auto" markerWidth="7" markerHeight="7" refX="6" refY="3.5"><path d="M0 0 7 3.5 0 7z" fill="#164cb6"/></marker><marker id="hero-e₂" orient="auto" markerWidth="7" markerHeight="7" refX="6" refY="3.5"><path d="M0 0 7 3.5 0 7z" fill="#08776b"/></marker><marker id="hero-Ae₁" orient="auto" markerWidth="7" markerHeight="7" refX="6" refY="3.5"><path d="M0 0 7 3.5 0 7z" fill="#164cb6"/></marker><marker id="hero-Ae₂" orient="auto" markerWidth="7" markerHeight="7" refX="6" refY="3.5"><path d="M0 0 7 3.5 0 7z" fill="#08776b"/></marker></defs>' +
    '<g clip-path="url(#hero-clip)"><g stroke="#c7d9f4" stroke-width="1">' + lattice(p => p, range) + '</g>' +
    (heroMode === 'transformed' ? '<g stroke="#88aceb" stroke-width=".95" opacity=".52">' + lattice(tx, range) + '</g>' : '') +
    '<g stroke="#829dc4" stroke-width="1.15">' + line([-8,0],[8,0]) + line([0,-8],[0,8]) + '</g>' +
    '<polygon points="' + polygon + '" fill="#8cb6ff" fill-opacity=".47" stroke="#326acc" stroke-width="1.4"/>' +
    arrow([1,0], heroMode === 'transformed' ? 'Ae₁' : 'e₁', '#164cb6', 9, 11) + arrow([0,1], heroMode === 'transformed' ? 'Ae₂' : 'e₂', '#08776b', -6, -11) +
    '<circle cx="274" cy="137" r="3.5" fill="#274b82"/><g font-family="Cambria Math, Georgia, serif" font-size="14" fill="#4b658b"><text x="519" y="128">x</text><text x="282" y="17">y</text><text x="259" y="154">0</text></g></g></svg>';
}
function renderHeroFigure() {
  const target = document.querySelector('#hero-plot');
  if (!target) return;
  target.innerHTML = heroPlot();
  for (const control of document.querySelectorAll('[data-act="hero-mode"]')) {
    control.setAttribute('aria-pressed', String(control.dataset.id === heroMode));
  }
  document.querySelector('#hero-formula').textContent = heroMode === 'transformed' ? 'A = [1.35, 0.53; 0.35, 1.10]　|det A| ≈ 1.30' : '单位正方形面积 = 1';
}
function home() {
  const recent = lessonMap.get(state.recent);
  const next = recent && recent.chapter.id !== elective.id ? recent :
    requiredLessons.find(({ lesson }) => !state.completed[lesson.id]) || requiredLessons[0];
  const { count, total, percent } = progress();
  const cards = chapters.map(chapter => '<a class="course-card" href="' + href('chapter', chapter.id) + '"><div><div class="chapter-no">' +
    chapterLabel(chapter) + ' · ' + chapter.sections.length + ' 节' + '</div><h3>' + e(chapter.title) + '</h3><p>' +
    e(briefs[chapter.id] || chapter.subtitle) + '</p></div>' + thumb(chapter.id) + '</a>').join('');
  main.innerHTML = '<section class="hero textbook-hero" aria-labelledby="hero-title"><div class="hero-copy"><p class="eyebrow">刘吉佑、莫骄 编 · 第2版</p><h1 id="hero-title">线性代数与几何</h1><p class="hero-tagline">从行列式到空间几何</p><p class="hero-description">沿教材九章学习。从矩阵计算出发，进入空间直线、平面和曲面，最后理解线性空间与变换。</p><div class="actions">' +
    buttonLink(recent === next ? '继续学习' : '开始学习', href('lesson', next.lesson.id), 'primary') + buttonLink('打开图形实验', href('labs')) +
    '</div></div><figure class="hero-figure"><div class="figure-top"><span class="figure-label">矩阵作用下的平面</span><div class="segment" aria-label="切换网格"><button type="button" data-act="hero-mode" data-id="original">原网格</button><button type="button" data-act="hero-mode" data-id="transformed">变换后</button></div></div><div id="hero-plot"></div><figcaption class="figure-footer"><span class="math" id="hero-formula"></span><a class="text-link" href="#/lab/transform">调整矩阵</a></figcaption></figure></section>' +
    '<section class="section" aria-labelledby="course-title"><div class="section-head"><div><h2 id="course-title">课程目录</h2><p>按《' + e(book.title) + '》原书顺序编排</p></div><span class="meta">' + chapters.length + ' 章 · ' +
    chapters.reduce((sum, chapter) => sum + chapter.sections.length, 0) + ' 节</span></div><div class="course-layout"><div class="course-grid">' +
    cards + '</div><aside class="stack" aria-label="学习入口"><section class="panel"><h3>学习进度</h3><div class="progress" role="progressbar" aria-label="课程进度" aria-valuenow="' + percent + '"><span style="width:' + percent + '%"></span></div><div class="progress-meta"><span>已完成 ' + count + ' / ' + total + ' 课</span><strong>' + percent + '%</strong></div></section><section class="panel side-links"><h3>我的学习</h3>' +
    '<a href="#/records/wrong">' + svgIcon('book') + '错题本</a><a href="#/records/bookmarks">' + svgIcon('bookmark') + '收藏</a><a href="#/records/history">' + svgIcon('history') + '练习与考试记录</a></section>' +
    '<section class="panel"><h3>选学专题</h3><p class="meta">' + e(elective.subtitle) + '</p><div class="book-more">' + buttonLink('查看选学课程', href('chapter', elective.id)) + '</div></section>' +
    '<section class="panel"><h3>课程教材</h3><p class="meta">' + e(book.title) + '</p><div class="book-more">' +
    buttonLink('浏览原书', href('textbook', '1')) + '</div></section></aside></div></section>';
  renderHeroFigure();
}
function topicList(chapter) {
  return chapter.lessons.map(lesson => '<a class="topic-link" href="' + href('lesson', lesson.id) + '"><strong>' + e(lesson.title) + '</strong><p>' + e(lesson.summary) + '</p><small>' + (state.completed[lesson.id] ? '已完成' : '') + '</small></a>').join('');
}
function textbookSection(section) {
  const heading = '<h2><span class="section-ref">' + e(section.reference) + '</span> ' + e(section.title) +
    (section.starred ? ' <span class="pill opt">教材星号节</span>' : '') + '</h2>';
  const label = e(textPages(section));
  const opening = '<section class="textbook-section" id="section-' + e(section.reference) + '">';
  if (section.lessons.length > 1) {
    return opening + '<div class="textbook-section-head">' + heading + '<p class="meta">' + label + '</p></div><div class="link-list">' +
      topicList(section) + '</div></section>';
  }
  const [lesson] = section.lessons;
  return opening + '<a class="topic-link textbook-section-link" href="' + href('lesson', lesson.id) + '">' + heading +
    '<p>' + e(lesson.summary) + '</p><small>' + label + (state.completed[lesson.id] ? ' · 已完成' : '') + '</small></a></section>';
}
function chapterPage(chapter, where) {
  if (!chapter) return missing();
  const actions = buttonLink(chapter.id === elective.id ? '开始专题练习' : '开始章节练习', href('practice', 'chapter-' + chapter.id), 'primary');
  const originalLinks = chapter.sections ? buttonLink('阅读本章原页', href('chapter', chapter.id, 'pages', 'start')) +
    buttonLink('原书习题', href('chapter', chapter.id, 'pages', 'exercise')) : '';
  const prefix = mark(chapter) || '<span class="pill">' + e(chapterLabel(chapter)) + '</span>';
  const sections = chapter.sections?.map(textbookSection).join('');
  const pages = sections ? originalPages(chapter, 'chapter-pages', where === 'exercise' ? '原书习题' : '本章教材原页',
    where === 'exercise' ? chapter.exerciseStart : chapter.start) : '';
  main.innerHTML = breadcrumb(['课程目录', '#/'], [chapterLabel(chapter)]) + pageHead(chapter.title, chapter.subtitle, prefix, actions + originalLinks) +
    (sections ? '<div class="stack textbook-chapter">' + sections + '<div id="chapter-pages" class="reading-anchor">' + pages + '</div></div>' :
      '<div class="link-list">' + topicList(chapter) + '</div>');
}
function lessonSection(title, copy, anchor) {
  return '<section class="panel"' + (anchor ? ' id="' + e(anchor) + '" tabindex="-1"' : '') + '><h2>' + e(title) + '</h2><p>' + mathCopy(copy) + '</p></section>';
}
function details(label, content, classes = '') {
  return '<details class="' + classes + '"><summary>' + e(label) + '</summary>' + content + '</details>';
}
function boolButton(yes, no, action, id, value, style = '') {
  return '<button type="button" class="btn ' + style + (value ? ' active' : '') + '" data-act="' + action + '" data-id="' + e(id) + '" aria-pressed="' + Boolean(value) + '">' + e(value ? yes : no) + '</button>';
}
function lessonPage(entry) {
  if (!entry) return missing();
  const { chapter, lesson } = entry;
  if (state.recent !== lesson.id) { state.recent = lesson.id; save(); }
  const index = allLessons.findIndex(item => item.lesson.id === lesson.id);
  const previous = allLessons[index - 1];
  const next = allLessons[index + 1];
  const lab = labMap.get(lesson.lab);
  const section = lesson.bookSection;
  const reference = section ? { ...section, ...lesson.reference } : null;
  const chapterTarget = href('chapter', chapter.id);
  const stepContent = '<section class="panel" id="worked-example"><h2>分步例题</h2>' + lesson.steps.map((step, i) => details('第 ' + (i + 1) + ' 步', '<p>' + mathCopy(step) + '</p>')).join('') + '</section>';
  const check = lesson.check ? '<section class="panel"><h2>随堂练习</h2><p>' + mathCopy(lesson.check.question) + '</p>' +
    details('查看答案与解析', '<p><strong>参考答案</strong>　' + mathCopy(lesson.check.answer) + '</p><p>' + mathCopy(lesson.check.explanation) + '</p>') + '</section>' : '';
  const buttons = boolButton('已标记完成', '标记完成', 'complete', lesson.id, state.completed[lesson.id], 'primary') + boolButton('已收藏', '收藏本节', 'bookmark', lesson.id, state.bookmarks[lesson.id]);
  const jump = reference ? '<button type="button" class="btn quiet" data-act="lesson-explanation">跳到讲解</button>' : '';
  const trail = [['课程目录', '#/'], [chapter.title, chapterTarget]];
  if (section) trail.push([section.reference, href('chapter', chapter.id, 'section', section.reference)]);
  const prefix = section ? '<p class="lesson-reference"><span class="pill">' + e(section.reference) + '</span> ' + e(section.title) +
    (section.starred ? ' <span class="pill opt">教材星号节</span>' : '') + '</p>' : mark(chapter);
  const menu = chapter.sections ? chapter.sections.map(group => {
    if (group.lessons.length === 1) {
      return lessonMenu(group.lessons, lesson.id, group.reference + ' ' + group.title);
    }
    return '<div class="lesson-menu-group"><p>' + e(group.reference) + ' ' + e(group.title) + '</p>' +
      lessonMenu(group.lessons, lesson.id) + '</div>';
  }).join('') : lessonMenu(chapter.lessons, lesson.id);
  const openMenu = matchMedia('(min-width: 761px)').matches ? ' open' : '';
  main.innerHTML = breadcrumb(...trail, [lesson.title]) +
    pageHead(lesson.title, lesson.summary, prefix, buttons + jump) +
    '<div class="lesson-layout"><aside class="panel lesson-nav"><details' + openMenu + '><summary>本章目录</summary><nav class="lesson-menu" aria-label="本章小节">' +
    menu + '</nav></details></aside><article class="lesson-body">' + (reference ? originalPages(reference, 'lesson-pages', '教材原页') : '') +
    lessonSection('定义与符号', lesson.definition, 'lesson-explanation') + lessonSection('为什么需要它', lesson.why) + lessonSection('几何直观', lesson.geometry) +
    (lab ? '<section class="callout"><h2>图形实验</h2><p>' + e(lab.description) + '</p><div class="actions">' +
      buttonLink(lab.title, lesson.labMode ? href('lab', lab.id, lesson.labMode) : href('lab', lab.id)) + '</div></section>' : '') +
    lessonSection('知识联系', lesson.connection) + stepContent + (lesson.exampleIds || []).map(id => textbookExample(bookExampleMap.get(id))).join('') +
    (lesson.proof ? lessonSection('证明思路', lesson.proof) : '') + lessonSection('适用条件与常见错误', lesson.pitfalls) + check +
    '<div class="actions">' + (previous ? buttonLink('上一节', href('lesson', previous.lesson.id)) : '') + (next ? buttonLink('下一节', href('lesson', next.lesson.id), 'primary') : '') +
    buttonLink('本章练习', href('practice', 'chapter-' + chapter.id)) + '</div></article></div>';
}
function lessonMenu(lessons, currentId, title = '') {
  return lessons.map(item => '<a ' + (item.id === currentId ? 'aria-current="page" ' : '') + 'href="' +
    href('lesson', item.id) + '">' + e(title || item.title) + '</a>').join('');
}
function catalogLabs() {
  main.innerHTML = pageHead('图形实验', '改变输入，观察几何图形与计算过程如何一起变化。', '', buttonLink('矩阵计算工具', href('lab', 'elimination'), 'primary')) +
    '<div class="card-grid">' + labs.map(lab => {
      const chapter = byChapter.get(lab.chapter);
      return '<a class="link-card" href="' + href('lab', lab.id) + '">' + thumb(lab.chapter) + '<h2>' + e(lab.title) + '</h2><p>' + e(lab.description) + '</p>' +
        (chapter ? '<span class="pill' + (chapter.id === elective.id ? ' opt' : '') + '">' + e(chapterLabel(chapter)) + '</span>' : '') + '</a>';
    }).join('') + '</div>';
}
function labPage(lab, exampleId) {
  if (!lab) return missing();
  const related = allLessons.filter(({ lesson }) => lesson.lab === lab.id);
  const possibleExample = bookExampleMap.get(exampleId);
  const example = possibleExample?.lab?.id === lab.id ? possibleExample : null;
  const supplements = example ? [example] : bookExamples.filter(item => item.lab?.id === lab.id);
  const source = supplements.length ? '<section class="catalog-section"><h2>对应课节例题</h2><div class="book-card-list">' +
    supplements.map(exampleLink).join('') + '</div></section>' : '';
  const labTrail = example ? [['课程目录', '#/'], [example.title, exampleHref(example.id)]] : [['图形实验', href('labs')]];
  main.innerHTML = breadcrumb(...labTrail, [lab.title]) + '<div id="lab-stage"></div>' + source +
    (related.length ? '<div class="catalog-section"><h2>相关课程</h2><div class="actions">' + related.map(({ lesson }) => buttonLink(lesson.title, href('lesson', lesson.id))).join('') + '</div></div>' : '');
  const preset = example ? { label: example.title, values: example.lab.values } : undefined;
  const root = document.querySelector('#lab-stage');
  if (lab.id === spacePlaneLab.id) mountSpacePlane(root, preset);
  else if (lab.id === surfaceLab.id) mountSurfaceLab(root, example?.lab.mode ||
    (['paraboloid','helix'].includes(exampleId) ? exampleId : undefined));
  else mountLab(root, lab.id, preset);
}

const printToPdf = page => page + 10;
const pageRange = (start, end) => start === end ? String(start) : start + '–' + end;
const textPages = entry => '书页 ' + pageRange(entry.start, entry.end) + ' · PDF ' + pageRange(printToPdf(entry.start), printToPdf(entry.end));

function exampleHref(id) {
  return href('lesson', exampleTargets[id], 'example', id);
}
function exampleLink(example) {
  const section = lessonMap.get(exampleTargets[example.id])?.lesson.bookSection;
  return '<a class="topic-link" href="' + exampleHref(example.id) + '" data-study-result="example/' + e(example.id) + '"><strong>' + e(example.title) + '</strong><p>' + e(example.summary) +
    '</p><small>' + e(section?.reference) + ' 课节例题<br>' + e(textPages(example)) + '</small></a>';
}
function originalPages(entry, id, label, current = entry.start) {
  return renderReader({ start: printToPdf(entry.start), end: printToPdf(entry.end), current: printToPdf(current), id, label });
}
function textbookPage(rawPage) {
  const number = Number(rawPage);
  const current = Number.isInteger(number) && number >= 1 && number <= book.pdfPages ? number : 1;
  const description = book.author + ' · ' + book.publisher + ' · ' + book.year + ' 年 · ISBN ' + book.isbn;
  main.innerHTML = breadcrumb(['课程目录', '#/'], ['教材原书']) +
    pageHead(book.title, description, '', buttonLink('封面', href('textbook', '1')) +
      buttonLink('原书目录', href('textbook', '7')) + buttonLink('习题答案', href('textbook', '219'))) +
    renderReader({ start: 1, end: book.pdfPages, current, label: '教材原书', id: 'complete-book' });
}
function textbookExample(example) {
  const lab = labMap.get(example.lab?.id);
  const check = example.check;
  return '<section class="panel book-example-steps" id="example-' + e(example.id) + '"><p class="meta">' +
    e(textPages(example)) + ' · 按教材方法改编</p><h2>' + e(example.title) + '</h2><p>' + mathCopy(example.geometry) + '</p>' +
    (lab ? '<div class="actions">' + buttonLink('载入例题实验', href('lab', lab.id, example.id)) + '</div>' : '') +
    example.steps.map((step, i) => details('第 ' + (i + 1) + ' 步', '<p>' + mathCopy(step) + '</p>')).join('') +
    '<p class="meta">易错点</p><p>' + mathCopy(example.pitfalls) + '</p><h3>自测</h3><p>' + mathCopy(check.question) + '</p>' +
    details('查看本题解析', '<p><strong>参考答案</strong>　' + mathCopy(check.answer) + '</p><p>' + mathCopy(check.explanation) + '</p>') + '</section>';
}
function legacyBookDestination(view, id) {
  if (view === 'example' && bookExampleMap.has(id)) return exampleHref(id);
  const source = view === 'reading' ? readingMap.get(id) : null;
  if (!source) return '#/';
  const matches = requiredLessons.filter(({ lesson }) => lesson.bookSection.start <= source.start && lesson.bookSection.end >= source.start);
  const match = matches.find(({ lesson }) => lesson.bookSection.start === source.start) || matches[0];
  return match ? href('lesson', match.lesson.id) : '#/';
}

function catalogPractice() {
  const card = set => {
    const active = state.sessions[set.id];
    const summary = set.profile?.label || (set.questionIds.length + ' 题' + (set.minutes ? ' · ' + set.minutes + ' 分钟' : ' · 可查看分步提示'));
    return '<article class="link-card"><h3>' + e(set.title) + '</h3><p>' + e(summary) +
      '</p>' + (set.description ? '<p>' + e(set.description) + '</p>' : '') + buttonLink(active ? '继续作答' : set.minutes ? '查看试卷' : '进入练习', practiceHref(set)) + '</article>';
  };
  const paused = [...textbookChapterSets, ...legacyChapterSets, ...legacyExams].filter(set => state.sessions[set.id]);
  main.innerHTML = pageHead('练习与考试', '按教材九章编写原创题。选择题与可判定的数学答案自动评分，证明题与开放写法可按评分要点自评。' + practiceProfile.explanation) +
    (paused.length ? '<section class="catalog-section"><h2>继续已有作答</h2><div class="card-grid">' + paused.map(card).join('') + '</div></section>' : '') +
    '<section class="catalog-section"><h2>限时模拟</h2><div class="card-grid">' + exams.map(card).join('') + '</div></section>' +
    '<section class="catalog-section"><h2>教材章节练习</h2><div class="card-grid">' + practiceSets.slice(0, chapters.length).map(card).join('') + '</div></section>' +
    '<section class="catalog-section"><h2>选学专题</h2><div class="card-grid">' + card(practiceSets.at(-1)) + '</div></section>';
}
function createSession(set) {
  const session = { answers: {}, index: 0, deadline: set.minutes ? Date.now() + set.minutes * 60000 : null };
  state.sessions[set.id] = session;
  save();
  return session;
}
function prepareTest(set) {
  main.innerHTML = breadcrumb(['练习与考试', href('practice')], [set.title]) +
    pageHead(set.title, set.description || '本卷为原创模拟试卷。') +
    '<article class="panel stack"><h2>考试说明</h2><p>全卷 ' + set.questionIds.length + ' 题，限时 ' + set.minutes + ' 分钟。点击开始后计时，刷新或离开页面后计时继续。到时自动交卷。</p>' +
    '<p>每题等权。交卷后可看参考答案，并为待自评题补录成绩。</p><div class="actions"><button type="button" class="btn primary" data-act="start-test" data-id="' + e(set.id) + '">开始计时</button></div></article>';
}
const inputHints = {
  scalar: '例如 3/2 或 1.5',
  matrix: '例如 [1, 2; 0, 1]，分号或换行分隔各行',
  vector: '例如 (1, -2, 0)',
  family: '例如 x=(1,0,2)+t(-1,1,0)',
  span: '例如 span{(1,0,0),(0,1,0)}',
};
function answerControl(question, raw) {
  if (question.choices?.length) {
    return '<div class="choice-list" role="group" aria-label="选项">' + question.choices.map((choice, i) =>
      '<label class="choice"><input type="radio" name="choice" data-answer value="' + i + '"' + (String(raw) === String(i) ? ' checked' : '') +
      '><span><strong>' + String.fromCharCode(65 + i) + '.</strong> ' + mathCopy(choice) + '</span></label>').join('') + '</div>';
  }
  const hint = inputHints[question.input] || '写下结论、推导或证明过程';
  return '<label><textarea class="response math" data-answer aria-label="填写答案" placeholder="' + e(hint) + '">' + e(raw) +
    '</textarea><span class="meta">' + e(hint) + '</span></label>';
}
function hintDetails(question) {
  return (question.hints || []).map((hint, index) => details('提示 ' + (index + 1), '<p>' + mathCopy(hint) + '</p>')).join('');
}
function questionExplanation(question) {
  return '<p><strong>参考答案</strong>　' + mathCopy(question.answer) + '</p>' +
    (question.explanation?.length ? '<ol>' + question.explanation.map(item => '<li>' + mathCopy(item) + '</li>').join('') + '</ol>' : '') +
    (question.mistakes ? '<p><strong>常见错误</strong>　' + mathCopy(question.mistakes) + '</p>' : '') +
    (question.rubric?.length ? '<p><strong>评分要点</strong></p><ul>' + question.rubric.map(item => '<li>' + mathCopy(item) + '</li>').join('') + '</ul>' : '');
}
function labelForAnswer(question, raw) {
  if (raw === '' || raw == null) return '（空白）';
  if (!question.choices?.length) return raw;
  const i = Number(raw);
  return String.fromCharCode(65 + i) + '. ' + (question.choices[i] || '');
}
function filled(session, id) {
  return String(session.answers[id] ?? '').trim().length > 0;
}
function testPage(set) {
  if (!set) return missing();
  const session = state.sessions[set.id] || (set.minutes ? null : createSession(set));
  if (!session) return prepareTest(set);
  if (session.deadline !== null && session.deadline <= Date.now()) return finishTest(set, true);
  session.index = Math.min(set.questionIds.length - 1, Math.max(0, session.index));
  const question = questionMap.get(set.questionIds[session.index]);
  if (!question) return missing();
  const raw = session.answers[question.id] ?? '';
  const sheet = set.questionIds.map((id, index) => '<button type="button" data-act="question" data-id="' + e(set.id) + '" data-index="' + index + '" class="' +
    (session.index === index ? 'current ' : '') + (filled(session, id) ? 'filled' : '') + '" aria-label="第 ' + (index + 1) + ' 题' + (filled(session, id) ? '，已作答' : '，未作答') +
    '"' + (session.index === index ? ' aria-current="step"' : '') + '>' + (index + 1) + '</button>').join('');
  const timer = session.deadline ? '<div class="timer" data-timer aria-label="剩余时间"></div>' : '';
  const chapter = byChapter.get(set.chapter);
  const original = chapter?.exerciseStart ? buttonLink('打开原书习题', href('chapter', chapter.id, 'pages', 'exercise')) : '';
  const description = set.profile ? '原创练习 · ' + set.profile.label :
    set.minutes ? '原创模拟 · 答案随输入保存' : '原创练习 · 交卷后保存成绩与错题';
  main.innerHTML = breadcrumb(['练习与考试', href('practice')], [set.title]) +
    pageHead(set.title, description, '', original) +
    (timer ? '<div class="mobile-remaining"><span class="meta">剩余时间</span>' + timer + '</div>' : '') +
    '<div class="test-layout"><div class="stack"><section class="panel question-card"><div class="progress-meta"><span class="pill">' + e(question.foundational ? '基础 · ' + types[question.type] : types[question.type] || '练习题') + '</span><span>第 ' +
    (session.index + 1) + ' / ' + set.questionIds.length + ' 题</span></div><h2>' + e(question.title) + '</h2>' +
    (set.minutes ? '' : questionSource(question)) + '<p class="question-prompt">' + mathCopy(question.prompt) + '</p>' +
    answerControl(question, raw) + '<div class="question-controls">' +
    '<button class="btn" type="button" data-act="question" data-id="' + e(set.id) + '" data-index="' + (session.index - 1) + '"' + (session.index <= 0 ? ' disabled' : '') + '>上一题</button>' +
    (set.minutes ? '' : '<button class="btn quiet" type="button" data-act="check-one" data-id="' + e(set.id) + '">核对本题</button>') +
    '<button class="btn" type="button" data-act="question" data-id="' + e(set.id) + '" data-index="' + (session.index + 1) + '"' + (session.index >= set.questionIds.length - 1 ? ' disabled' : '') +
    '>下一题</button></div></section>' + (set.minutes ? '' : '<section class="panel review-card" id="inline-check" hidden></section>' +
      (question.hints?.length ? '<section class="panel review-card"><h2>分步提示</h2>' + hintDetails(question) + '</section>' : '')) +
    '</div><aside class="panel test-aside">' + (timer ? '<div class="desktop-remaining"><span class="meta">剩余时间</span>' + timer + '</div>' : '') +
    '<h3>答题卡</h3><p class="meta" data-filled-count></p><div class="answer-sheet">' + sheet + '</div><button type="button" class="btn primary" data-act="submit-test" data-id="' + e(set.id) + '">交卷</button>' +
    '</aside></div>';
  updateSheet(set, session);
  updateTimerLabels(session);
}
function updateSheet(set, session) {
  const count = set.questionIds.filter(id => filled(session, id)).length;
  const countDisplay = main.querySelector('[data-filled-count]');
  if (countDisplay) countDisplay.textContent = '已答 ' + count + ' / ' + set.questionIds.length;
  for (const button of main.querySelectorAll('.answer-sheet button')) {
    const index = Number(button.dataset.index);
    const hasAnswer = filled(session, set.questionIds[index]);
    button.classList.toggle('filled', hasAnswer);
    button.setAttribute('aria-label', '第 ' + (index + 1) + ' 题，' + (hasAnswer ? '已作答' : '未作答'));
  }
}
function updateTimerLabels(session) {
  if (!session.deadline) return;
  const seconds = Math.max(0, Math.ceil((session.deadline - Date.now()) / 1000));
  const time = [Math.floor(seconds / 60), seconds % 60].map(value => String(value).padStart(2, '0')).join(':');
  for (const element of main.querySelectorAll('[data-timer]')) {
    element.textContent = time;
    element.classList.toggle('urgent', seconds < 120);
  }
}
function recordGrade(item, when) {
  if (item.status === 'review' && item.self == null) return;
  if (item.status === 'correct' || item.self === 1) {
    delete state.wrong[item.questionId];
  } else {
    state.wrong[item.questionId] = when;
  }
}
function finishTest(set, expired = false, navigate = true) {
  const session = state.sessions[set.id];
  if (!session) return;
  const when = Date.now();
  const items = set.questionIds.map(id => {
    const raw = session.answers[id] ?? '';
    const graded = gradeAnswer(questionMap.get(id), raw);
    return { questionId: id, raw, status: graded.status, message: graded.message || '', self: null };
  });
  const id = when.toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  state.results.unshift({ id, title: set.title, setId: set.id, when, expired, items });
  delete state.sessions[set.id];
  items.forEach(item => recordGrade(item, when));
  save();
  if (confirmDialog.open) confirmDialog.close();
  if (navigate) location.hash = href('result', id);
  else toast('计时结束，试卷已自动交卷。');
}
function confirmSubmit(set) {
  const session = state.sessions[set.id];
  if (!session) return;
  const unanswered = set.questionIds.filter(id => !filled(session, id)).length;
  confirmDialog.innerHTML = '<div class="dialog-head"><h2 id="confirm-title">确认交卷</h2></div><p>' +
    (unanswered ? '还有 ' + unanswered + ' 题未作答。' : '全部题目已作答。') + '交卷后可以查看成绩和解析。</p><form method="dialog"><div class="actions">' +
    '<button type="submit" class="btn" autofocus>返回作答</button><button type="button" class="btn primary" data-act="finish-test" data-id="' + e(set.id) + '">确认交卷</button></div></form>';
  confirmDialog.showModal();
}
function score(result) {
  const points = result.items.reduce((sum, item) => sum + (item.status === 'correct' ? 1 : item.self || 0), 0);
  const pending = result.items.filter(item => item.status === 'review' && item.self == null).length;
  return { grade: Math.round(1000 * points / result.items.length) / 10, pending, correct: result.items.filter(item => item.status === 'correct' || item.self === 1).length };
}
function conceptLinks(question) {
  const chapter = byChapter.get(question.chapter);
  const related = lessonMap.get(question.lesson)?.lesson ||
    chapter?.lessons.find(lesson => question.topic && lesson.title.includes(question.topic)) || chapter?.lessons[0];
  return related ? buttonLink('复习相关概念与例题', href('lesson', related.id)) : '';
}
function questionSource(question) {
  const section = lessonMap.get(question.lesson)?.lesson.bookSection;
  const label = question.reference || (section ? section.reference + ' ' + section.title : '');
  return label ? '<p class="meta question-source">' + e(label) + '</p>' : '';
}
function quizReview(question, item, resultId = '') {
  const isSelf = item?.status === 'review' && item.self != null;
  const badge = !item ? '' : '<span class="pill status-' + (isSelf ? item.self === 1 ? 'correct' : 'incorrect' : item.status) + '">' +
    e(isSelf ? '已自评 ' + (item.self * 100) + '%' : statusLabels[item.status]) + '</span>';
  const self = item?.status === 'review' && resultId ? '<div class="actions" aria-label="自评得分"><span class="meta">本题自评</span>' +
    [[0,'0%'],[.5,'50%'],[1,'100%']].map(([value,label]) => '<button class="btn ' + (item.self === value ? 'active' : '') + '" type="button" data-act="self" data-id="' +
      e(resultId) + '" data-question="' + e(question.id) + '" data-value="' + value + '" aria-pressed="' + (item.self === value) + '">' + label + '</button>').join('') + '</div>' : '';
  const topic = question.topic || question.coverage?.join('、');
  return '<div class="review-title"><span class="meta">' + e(types[question.type] || '练习题') + (topic ? ' · ' + e(topic) : '') + '</span>' + badge +
    '</div><h2>' + e(question.title) + '</h2>' + questionSource(question) + '<p>' + mathCopy(question.prompt) + '</p>' + (item ? '<p class="muted"><strong>你的答案</strong>　' +
      e(labelForAnswer(question, item.raw)) + '</p>' + (item.message ? '<p class="meta">' + e(item.message) + '</p>' : '') : '') +
    details('展开参考答案与逐步解析', questionExplanation(question) + self, 'review-details') + '<div class="actions">' + conceptLinks(question) + '</div>';
}
function resultPage(result, preserve = false) {
  if (!result) return missing();
  const currentScroll = scrollY;
  const open = preserve ? [...main.querySelectorAll('.review-card:has(details[open])')].map(card => card.id) : [];
  const summary = score(result);
  main.innerHTML = breadcrumb(['练习与考试', href('practice')], ['交卷结果']) +
    pageHead(result.title, (result.expired ? '时间到，已自动交卷 · ' : '已交卷 · ') + dateLabel(result.when),
      '', buttonLink('查看错题本', href('records', 'wrong')) + buttonLink('再练一次', practiceHref(sets.get(result.setId) || { id: result.setId }))) +
    '<div class="stats"><div class="stat"><strong>' + summary.grade + ' / 100</strong><span>' + (summary.pending ? '当前得分' : '成绩') +
    '</span></div><div class="stat"><strong>' + summary.correct + ' / ' + result.items.length + '</strong><span>满分题数</span></div><div class="stat"><strong>' + summary.pending +
    '</strong><span>待自评题数</span></div></div>' +
    (summary.pending ? '<p class="meta" style="margin-bottom:12px">待自评题暂计 0 分。展开解析并按评分要点自评，成绩会即时更新。</p>' : '') +
    '<div class="stack">' + result.items.map(item => '<section class="panel review-card" id="review-' + e(item.questionId) + '">' +
      quizReview(questionMap.get(item.questionId), item, result.id) + '</section>').join('') + '</div>';
  if (preserve) {
    for (const id of open) document.getElementById(id)?.querySelector('details')?.setAttribute('open', '');
    scrollTo(0, currentScroll);
  }
}
function recordsPage(tab = 'progress') {
  const sections = [['progress','学习进度'],['wrong','错题本'],['bookmarks','收藏'],['history','练习记录']];
  const tabs = '<nav aria-label="记录分类" class="tabs">' + sections.map(([id,label]) => buttonLink(label, href('records', id), id === tab ? 'active' : '')).join('') + '</nav>';
  let content;
  if (tab === 'wrong') {
    const wrong = Object.entries(state.wrong).sort((a,b) => b[1] - a[1]).map(([id]) => questionMap.get(id)).filter(Boolean);
    content = wrong.length ? '<div class="stack">' + wrong.map(question => {
      const latest = state.results.find(result => result.items.some(item => item.questionId === question.id && item.status !== 'correct' && item.self !== 1));
      const item = latest?.items.find(row => row.questionId === question.id);
      return '<article class="panel review-card">' + quizReview(question, item) + '<div class="actions"><button class="btn" type="button" data-act="remove-wrong" data-id="' +
        e(question.id) + '">标记已订正</button></div></article>';
    }).join('') + '</div>' : '<div class="panel"><p>暂无错题。交卷后，错答、空白和自评未满分的题目会在这里汇总。</p></div>';
  } else if (tab === 'bookmarks') {
    const saved = allLessons.filter(({ lesson }) => state.bookmarks[lesson.id]);
    content = saved.length ? '<div class="link-list">' + saved.map(({ chapter, lesson }) => '<a class="topic-link" href="' + href('lesson', lesson.id) +
      '"><strong>' + e(lesson.title) + '</strong><p>' + e(chapter.title) + '</p></a>').join('') + '</div>' : '<div class="panel"><p>还没有收藏。可以在任意小节点击「收藏本节」。</p></div>';
  } else if (tab === 'history') {
    content = state.results.length ? '<div class="link-list">' + state.results.map(result => {
      const { grade, pending } = score(result);
      return '<a class="topic-link" href="' + href('result', result.id) + '"><strong>' + e(result.title) + '</strong><p>' + e(dateLabel(result.when)) + '</p><small>' +
        grade + ' 分' + (pending ? ' · ' + pending + ' 题待自评' : '') + '</small></a>';
    }).join('') + '</div>' : '<div class="panel"><p>暂无交卷记录。</p></div>';
  } else {
    const { count, total, percent } = progress();
    content = '<div class="panel"><h3>已完成 ' + count + ' / ' + total + ' 课</h3><div class="progress" role="progressbar" aria-label="课程进度" aria-valuenow="' + percent +
      '"><span style="width:' + percent + '%"></span></div><p class="meta">点击小节的「标记完成」更新进度。</p></div><div class="catalog-section link-list">' +
      chapters.map(chapter => '<a class="topic-link" href="' + href('chapter', chapter.id) + '"><strong>' + e(chapter.title) + '</strong><small>' +
      chapter.lessons.filter(lesson => state.completed[lesson.id]).length + ' / ' + chapter.lessons.length + ' 课</small></a>').join('') + '</div>';
  }
  main.innerHTML = pageHead('学习记录', '进度、收藏、答题草稿和成绩保存在当前浏览器。') + tabs + content;
}

function normalizeSearch(value) {
  return String(value || '').normalize('NFKC').toLocaleLowerCase().replace(/[·，。、；：]/g, ' ');
}
function searchResults(query) {
  const terms = normalizeSearch(query).trim().split(/\s+/).filter(Boolean);
  const results = allLessons.map(({ chapter, lesson }) => {
    const title = normalizeSearch(lesson.title);
    const summary = normalizeSearch(lesson.summary);
    const section = normalizeSearch([chapter.title, lesson.bookSection?.reference, lesson.bookSection?.title].join(' '));
    const text = normalizeSearch([lesson.definition, lesson.connection, lesson.why, lesson.geometry, lesson.pitfalls].join(' '));
    const hits = terms.map(term => title.includes(term) ? 10 : summary.includes(term) ? 6 : section.includes(term) ? 3 : text.includes(term) ? 1 : 0);
    return { chapter, lesson, rank: hits.every(Boolean) ? hits.reduce((sum, hit) => sum + hit, 0) : 0 };
  });
  const choices = terms.length ? results.filter(item => item.rank > 0).sort((a, b) => b.rank - a.rank).slice(0, 28) :
    ['det-small', 'matrix-rank', 'geometry-line', 'system-gauss', 'surface-quadrics', 'space-gram'].map(id => lessonMap.get(id)).filter(Boolean);
  const hasTerms = entry => terms.every(term => normalizeSearch([entry.title, entry.summary, entry.reference].join(' ')).includes(term));
  const examples = terms.length ? bookExamples.filter(hasTerms).map(exampleLink).join('') : '';
  const resultsHtml = choices.map(({ chapter, lesson }) => '<a class="topic-link" href="' + href('lesson', lesson.id) +
    '" data-study-result="lesson/' + e(lesson.id) + '"><strong>' + e(lesson.title) + '</strong><p>' + e(lesson.summary) + '</p><small>' + e(chapterLabel(chapter)) +
    (lesson.bookSection ? ' · ' + e(lesson.bookSection.reference) : '') + '</small></a>').join('') + examples;
  const area = searchDialog.querySelector('.search-results');
  const markup = resultsHtml || '<p class="muted">未找到匹配的知识点。可以试试「秩」或「消元」等更短的词。</p>';
  if (studyMotion) studyMotion.replaceResults(area, markup);
  else area.innerHTML = markup;
}
function openSearch() {
  if (searchDialog.open || confirmDialog.open) return;
  searchDialog.innerHTML = '<div class="dialog-head"><h2 id="search-title">搜索知识点</h2><button type="button" class="btn" data-act="close-search" aria-label="关闭搜索">' +
    svgIcon('cross') + '</button></div><input type="search" aria-label="知识点关键词" placeholder="例如 秩、基变换、特征向量" autocomplete="off" autofocus><div class="search-results"></div>';
  searchResults('');
  searchDialog.showModal();
}
function route() {
  return (location.hash || '#/').slice(1).split('/').filter(Boolean).map(part => {
    try { return decodeURIComponent(part); } catch { return part; }
  });
}
function missing() {
  main.innerHTML = pageHead('找不到这个页面', '可以从课程目录或知识点搜索继续学习。', '', buttonLink('返回课程目录', '#/', 'primary'));
}
function render(scrollToTop = true) {
  const [section, id, detail, targetId] = route();
  if (section === 'main') return;
  if (section === 'book') return location.replace(legacyBookDestination(id, detail));
  if (section === 'chapter' && id === 'advanced') return location.replace(href('chapter', 'space'));
  if (section === 'practice' && id === 'chapter-advanced') return location.replace(href('practice', 'previous-chapter-advanced'));
  if (searchDialog.open) searchDialog.close();
  if (confirmDialog.open) confirmDialog.close();
  const active = ['lab','labs'].includes(section) ? 'labs' : ['practice','result'].includes(section) ? 'practice' : section === 'records' ? 'records' : 'home';
  shell(active);
  switch (section) {
    case undefined: home(); break;
    case 'chapter': chapterPage(byChapter.get(id), detail === 'pages' ? targetId : undefined); break;
    case 'lesson': lessonPage(lessonMap.get(id)); break;
    case 'textbook': textbookPage(id); break;
    case 'labs': catalogLabs(); break;
    case 'lab': labPage(labMap.get(id), detail); break;
    case 'practice': id ? testPage(practiceAt(id)) : catalogPractice(); break;
    case 'records': recordsPage(id); break;
    case 'result': resultPage(state.results.find(result => result.id === id)); break;
    default: missing(); break;
  }
  mountReaders(main);
  const title = main.querySelector('h1')?.textContent;
  document.title = title && title !== '线性代数与几何' ? title + ' · 线性代数与几何' : '线性代数与几何 · 教材课程';
  const anchor = section === 'chapter' && detail === 'pages' ? document.getElementById('chapter-pages') :
    section === 'chapter' && detail === 'section' ? document.getElementById('section-' + targetId) :
    section === 'lesson' && detail === 'example' ? document.getElementById('example-' + targetId) : null;
  if (scrollToTop || anchor) {
    main.focus({ preventScroll: true });
    if (anchor) anchor.scrollIntoView({ block: 'start' });
    else scrollTo(0, 0);
  }
}
function setSelfGrade(button) {
  const result = state.results.find(item => item.id === button.dataset.id);
  const item = result?.items.find(row => row.questionId === button.dataset.question);
  if (!item || item.status !== 'review') return;
  item.self = Number(button.dataset.value);
  const newerGrade = state.results.some(entry => entry.when > result.when && entry.items.some(row =>
    row.questionId === item.questionId && (row.status !== 'review' || row.self != null)));
  if (!newerGrade) recordGrade(item, result.when);
  save();
  resultPage(result, true);
  const newButton = document.getElementById('review-' + item.questionId)?.querySelector('[data-value="' + item.self + '"]');
  newButton?.focus({ preventScroll: true });
}
document.addEventListener('click', event => {
  if (event.target.closest('.skip')) {
    event.preventDefault();
    main.focus();
    return;
  }
  if (event.target.closest('.search-results a')) searchDialog.close();
  const button = event.target.closest('button[data-act]');
  if (!button) return;
  const { act, id } = button.dataset;
  if (act === 'search') return openSearch();
  if (act === 'close-search') return searchDialog.close();
  if (act === 'lesson-explanation') {
    const explanation = document.querySelector('#lesson-explanation');
    explanation?.focus({ preventScroll: true });
    return explanation?.scrollIntoView({ block: 'start' });
  }
  if (act === 'hero-mode') {
    heroMode = id;
    return renderHeroFigure();
  }
  if (act === 'complete' || act === 'bookmark') {
    const collection = act === 'complete' ? state.completed : state.bookmarks;
    const value = !collection[id];
    if (value) collection[id] = true;
    else delete collection[id];
    save();
    button.classList.toggle('active', value);
    button.setAttribute('aria-pressed', String(value));
    button.textContent = act === 'complete' ? value ? '已标记完成' : '标记完成' : value ? '已收藏' : '收藏本节';
    return;
  }
  if (act === 'remove-wrong') {
    delete state.wrong[id];
    save();
    recordsPage('wrong');
    return toast('已标记订正。');
  }
  if (act === 'self') return setSelfGrade(button);
  const set = sets.get(id);
  const session = state.sessions[id];
  if (!set) return;
  if (act === 'start-test' && !session) {
    createSession(set);
    render(false);
    main.querySelector('h1')?.scrollIntoView({ block: 'nearest' });
    return;
  }
  if (!session) return;
  if (act === 'question') {
    const index = Number(button.dataset.index);
    if (index < 0 || index >= set.questionIds.length) return;
    const direction = Math.sign(index - session.index);
    session.index = index;
    save();
    testPage(set);
    const card = main.querySelector('.question-card');
    card?.setAttribute('tabindex', '-1');
    card?.focus({ preventScroll: true });
    if (card && (card.getBoundingClientRect().top < 0 || card.getBoundingClientRect().top > innerHeight * .8)) card.scrollIntoView({ block: 'start' });
    if (direction) studyMotion?.enter(card, direction);
  }
  if (act === 'check-one') {
    const question = questionMap.get(set.questionIds[session.index]);
    const raw = session.answers[question.id] ?? '';
    const target = main.querySelector('#inline-check');
    if (!target) return;
    const grading = gradeAnswer(question, raw);
    target.innerHTML = quizReview(question, { ...grading, raw });
    target.querySelector('details').open = true;
    target.hidden = false;
    target.scrollIntoView({ block: 'nearest' });
    studyMotion?.enter(target);
  }
  if (act === 'submit-test') confirmSubmit(set);
  if (act === 'finish-test') finishTest(set, session.deadline !== null && session.deadline <= Date.now());
});
document.addEventListener('input', event => {
  if (event.target.matches('#search-dialog input')) return searchResults(event.target.value);
  if (!event.target.matches('[data-answer]')) return;
  const [section, id] = route();
  const set = practiceAt(id);
  const session = state.sessions[set?.id];
  if (section !== 'practice' || !session || !set) return;
  if (session.deadline !== null && session.deadline <= Date.now()) return finishTest(set, true);
  session.answers[set.questionIds[session.index]] = event.target.value;
  save();
  updateSheet(set, session);
  const review = main.querySelector('#inline-check');
  if (review) review.hidden = true;
});
document.addEventListener('keydown', event => {
  if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey ||
    event.target.closest('input, textarea, select, [contenteditable]') || searchDialog.open || confirmDialog.open) return;
  event.preventDefault();
  openSearch();
});
addEventListener('hashchange', event => {
  if (studyMotion) studyMotion.navigate(main, event, () => render());
  else render();
});
function tick() {
  const [section, activeId] = route();
  const activeSetId = section === 'practice' ? practiceAt(activeId)?.id : null;
  for (const [id, session] of Object.entries(state.sessions)) {
    if (!session.deadline) continue;
    const active = activeSetId === id;
    if (session.deadline <= Date.now()) {
      const set = sets.get(id);
      if (set) finishTest(set, true, active);
    } else if (active) {
      updateTimerLabels(session);
    }
  }
}
setInterval(tick, 400);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
tick();
render(false);
