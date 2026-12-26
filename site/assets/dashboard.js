(() => {
  'use strict';
  const { courses, courseHref, escape } = window.UniversityStudy;
  const store = window.UniversityProgress;
  const resumeBox = document.querySelector('#uni-resume-state');
  const grid = document.querySelector('#uni-course-grid');
  const upload = document.querySelector('#uni-import-file');
  const status = document.querySelector('#uni-transfer-status');
  const totalLine = document.querySelector('#uni-total-line');
  const pageArt = { programming: 'for (...)', analysis: 'Δy / Δx', 'linear-algebra': 'A x = b', ai: 'σ(z)' };
  const networkArt = '<svg class="uni-network" viewBox="0 0 132 92" fill="currentColor" aria-hidden="true">' +
    '<path fill="none" stroke="currentColor" opacity=".66" d="M8 20 66 7 8 46 66 33 8 72 66 59 8 20 66 33 M66 7 8 72 66 85 8 46 66 59 M8 20 66 85 M66 7 124 27 66 33 124 65 66 59 124 27 66 85 124 65 66 7"/>' +
    '<circle cx="8" cy="20" r="4"/><circle cx="8" cy="46" r="4"/><circle cx="8" cy="72" r="4"/>' +
    '<circle cx="66" cy="7" r="4"/><circle cx="66" cy="33" r="4"/><circle cx="66" cy="59" r="4"/><circle cx="66" cy="85" r="4"/>' +
    '<circle cx="124" cy="27" r="5" fill="var(--cover-text)"/><circle cx="124" cy="65" r="5"/></svg>';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const narrowLayout = matchMedia('(max-width: 700px)');
  let previousResume = '';
  let resumeMotion;

  function continueLink(course, record, label) {
    return '<a class="uni-btn uni-primary" href="' + escape(courseHref(course, record.hash, true)) + '">' + label + '</a>';
  }
  function readableLocation(record) {
    return [record.chapterTitle, record.sectionTitle].filter(Boolean).join(' / ');
  }

  function showResume(markup) {
    if (markup === previousResume) return;
    resumeMotion?.cancel();
    resumeBox.innerHTML = markup;
    if (previousResume && resumeBox.animate) {
      const duration = reduceMotion.matches ? 150 : narrowLayout.matches ? 255 : 170;
      const movement = reduceMotion.matches ? 'none' : 'translateY(5px)';
      resumeMotion = resumeBox.animate([
        { opacity: .65, transform: movement },
        { opacity: 1, transform: 'none' }
      ], { duration, easing: 'cubic-bezier(.2,.75,.3,1)' });
    }
    previousResume = markup;
  }

  function courseCard(course) {
    return '<article class="uni-card uni-theme-' + escape(course.theme) + '" data-course="' + escape(course.id) + '">' +
      '<div class="uni-card-art" aria-hidden="true"><span>' + escape(pageArt[course.id] || course.shortTitle) + '</span>' +
      (course.id === 'ai' ? networkArt : '<i></i>') + '</div>' +
      '<div class="uni-card-body"><h3>' + escape(course.title) + '</h3>' +
      '<p class="uni-card-copy">' + escape(course.description) + '</p><p class="uni-feature">' + escape(course.feature) + '</p>' +
      '<div class="uni-card-progress"><span></span><strong></strong></div>' +
      '<div class="uni-course-meter"><span aria-hidden="true"></span><progress aria-label="' + escape(course.title) + '进度"></progress></div>' +
      '<div class="uni-card-visit"></div><div class="uni-actions"><a class="uni-btn" href="' + escape(courseHref(course)) + '">进入课程</a></div></div></article>';
  }

  grid.innerHTML = courses.map(courseCard).join('');
  totalLine.innerHTML = courses.map(course => '<i class="uni-theme-' + escape(course.theme) + '"></i>').join('');
  document.querySelector('#uni-course-count').textContent = courses.length + ' 门课程';

  function render() {
    const results = courses.map(course => ({ course, ...store.stats(course), visit: store.last(course) }));
    const record = store.latest();
    const latestCourse = record && courses.find(course => course.id === record.courseId);
    const total = results.reduce((sum, result) => sum + result.total, 0);
    const done = results.reduce((sum, result) => sum + result.done, 0);
    let resume;
    if (latestCourse) {
      const track = readableLocation(record);
      resume = '<h2 id="resume-title">继续学习</h2><p class="uni-kicker">' + escape(latestCourse.title) + '</p><h3 class="uni-resume-lesson">' +
        escape(record.lessonTitle) + '</h3>' + (track ? '<p class="uni-resume-detail">' + escape(track) + '</p>' : '') +
        '<div class="uni-actions">' + continueLink(latestCourse, record, '回到上次位置') + '</div>';
    } else {
      const choices = results.map(({course,visit}) => visit ? continueLink(course, visit, escape(course.shortTitle)) :
        '<a class="uni-btn uni-on-dark" href="' + escape(courseHref(course)) + '">' + escape(course.shortTitle) + '</a>').join('');
      resume = '<h2 id="resume-title">开始学习</h2><p class="uni-resume-empty">' + (results.some(result => result.visit) ?
        '选择课程，回到已保存的学习位置。' : '选择一门课开始。学习进度会保存在当前浏览器。') +
        '</p><div class="uni-actions">' + choices + '</div>';
    }
    showResume(resume);
    document.querySelector('#uni-done').textContent = done;
    document.querySelector('#uni-total').textContent = ' / ' + total;
    results.forEach(({ done, total, percent, visit }, index) => {
      const card = grid.children[index];
      const fill = String(percent / 100);
      const segment = totalLine.children[index];
      segment.style.flexGrow = total;
      segment.style.setProperty('--fill', fill);
      card.querySelector('.uni-card-progress span').textContent = `已完成 ${done} / ${total} 课时`;
      card.querySelector('.uni-card-progress strong').textContent = `${percent}%`;
      card.querySelector('.uni-course-meter').style.setProperty('--fill', fill);
      const meter = card.querySelector('progress');
      meter.max = Math.max(1, total);
      meter.value = done;
      const location = card.querySelector('.uni-card-visit');
      location.textContent = visit ? '上次学习 · ' + visit.lessonTitle : '尚未开始';
      location.title = visit?.lessonTitle || '';
    });
  }

  const plot = document.querySelector('.uni-hero-plot');
  const drawing = plot.getContext('2d');
  function drawStudyPlot() {
    if (!drawing) return;
    const width = plot.clientWidth;
    const height = plot.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    plot.width = Math.round(width * ratio);
    plot.height = Math.round(height * ratio);
    drawing.setTransform(ratio, 0, 0, ratio, 0, 0);

    const scale = Math.min(width / 395, height / 267);
    const point = (u, v) => {
      const elevation = .59 * Math.sin(u * 1.1) * Math.cos(v * .75) + .09 * (u * u - v * v);
      return [width * .59 + (u * 43 - v * 41) * scale,
        height * .44 + (u * 13 + v * 17 - elevation * 45) * scale];
    };
    function trace(coordinates, color, weight) {
      drawing.beginPath();
      coordinates.forEach(([x, y], index) => index ? drawing.lineTo(x, y) : drawing.moveTo(x, y));
      drawing.strokeStyle = color;
      drawing.lineWidth = weight;
      drawing.stroke();
    }
    const steps = Array.from({ length: 49 }, (_, i) => (i - 24) / 10);
    for (let i = -6; i <= 6; i += 1) {
      const fixed = i * .4;
      trace(steps.map(u => point(u, fixed)), 'rgba(166,207,184,.24)', 1);
      trace(steps.map(v => point(fixed, v)), 'rgba(97,175,153,.48)', 1);
    }
    trace(steps.map(u => point(u, .4)), '#d8b67e', 1.65);
    const [x, y] = point(.8, .4);
    drawing.beginPath();
    drawing.arc(x, y, 3.5, 0, Math.PI * 2);
    drawing.fillStyle = '#e9c990';
    drawing.fill();
  }
  if (window.ResizeObserver) new ResizeObserver(drawStudyPlot).observe(plot);
  else window.addEventListener('resize', drawStudyPlot);
  drawStudyPlot();
  document.querySelector('#uni-old-sites').innerHTML = courses.filter(course => course.oldOrigin).map(course =>
    '<li><span>' + escape(course.title) + '</span><a class="uni-link" target="_blank" rel="noopener" href="' +
    escape(new URL('/export-progress/', course.oldOrigin).href) + '">在旧站导出</a></li>').join('');
  document.querySelector('#uni-export').addEventListener('click', () => {
    const payload = store.exportData();
    if (!Object.keys(payload.courses).length) {
      status.textContent = '当前浏览器还没有学习记录。';
      return;
    }
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = '工科数学分析学习网站-学习进度-' + payload.exportedAt.slice(0, 10) + '.json';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = '已生成学习进度备份。';
  });
  document.querySelector('#uni-import').addEventListener('click', () => upload.click());
  upload.addEventListener('change', async () => {
    const [file] = upload.files;
    if (!file) return;
    try {
      const imported = store.importData(await file.text());
      if (!imported.length) throw new Error('文件里没有可识别的课程记录。');
      status.textContent = '已导入 ' + imported.map(id => courses.find(course => course.id === id).shortTitle).join('、') + ' 的学习记录。';
      render();
    } catch (error) {
      status.textContent = error.message || '读取备份失败。';
    } finally {
      upload.value = '';
    }
  });
  window.addEventListener('storage', render);
  window.addEventListener('pageshow', render);
  window.addEventListener('focus', render);
  render();
  if (location.hash === '#transfer') requestAnimationFrame(() => document.querySelector('#transfer').scrollIntoView());
})();
