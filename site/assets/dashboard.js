(() => {
  'use strict';
  const { courses, courseHref, escape } = window.UniversityStudy;
  const store = window.UniversityProgress;
  const resumeBox = document.querySelector('#uni-resume');
  const grid = document.querySelector('#uni-course-grid');
  const upload = document.querySelector('#uni-import-file');
  const status = document.querySelector('#uni-transfer-status');
  const pageArt = { programming: 'for (...)', analysis: 'Δy / Δx', 'linear-algebra': 'A x = b' };

  function continueLink(course, record, label) {
    return '<a class="uni-btn uni-primary" href="' + escape(courseHref(course, record.hash, true)) + '">' + label + '</a>';
  }
  function readableLocation(record) {
    return [record.chapterTitle, record.sectionTitle].filter(Boolean).join(' / ');
  }
  function render() {
    const results = courses.map(course => ({ course, ...store.stats(course), visit: store.last(course) }));
    const record = store.latest();
    const latestCourse = record && courses.find(course => course.id === record.courseId);
    const total = results.reduce((sum, result) => sum + result.total, 0);
    const done = results.reduce((sum, result) => sum + result.done, 0);
    let resume;
    if (latestCourse) {
      const track = readableLocation(record);
      resume = '<p class="uni-kicker">' + escape(latestCourse.title) + '</p><h3 class="uni-resume-lesson">' +
        escape(record.lessonTitle) + '</h3>' + (track ? '<p class="uni-resume-detail">' + escape(track) + '</p>' : '') +
        '<div class="uni-actions">' + continueLink(latestCourse, record, '回到上次位置') + '</div>';
    } else {
      const choices = results.map(({course,visit}) => visit ? continueLink(course, visit, escape(course.shortTitle)) :
        '<a class="uni-btn uni-on-dark" href="' + escape(courseHref(course)) + '">' + escape(course.shortTitle) + '</a>').join('');
      resume = '<p class="uni-resume-empty">' + (results.some(result => result.visit) ?
        '选择一门课程，回到已保存的课时。' : '选一门课开始学习。下次打开这里，可以回到上次读到的小节。') +
        '</p><div class="uni-actions">' + choices + '</div>';
    }
    resumeBox.innerHTML = '<div class="uni-resume-main"><h2 id="resume-title">继续学习</h2>' + resume +
      '</div><div class="uni-summary"><span>已完成课时</span><p><strong>' + done + '</strong><span> / ' + total + '</span></p>' +
      '<div class="uni-total-line" aria-hidden="true">' + results.map(({course,percent,total}) =>
        '<i class="uni-theme-' + course.theme + '" style="flex:' + total + ';--value:' + percent + '%"></i>').join('') + '</div></div>';
    document.querySelector('#uni-course-count').textContent = courses.length + ' 门课程';
    grid.innerHTML = results.map(({course,done,total,percent,visit}) =>
      '<article class="uni-card uni-theme-' + course.theme + '"><div class="uni-card-art" aria-hidden="true"><span>' +
      escape(pageArt[course.id] || course.shortTitle) + '</span><i></i></div><div class="uni-card-body"><h3>' +
      escape(course.title) + '</h3><p class="uni-card-copy">' + escape(course.description) + '</p><p class="uni-feature">' +
      escape(course.feature) + '</p><div class="uni-card-progress"><span>已完成 ' + done + ' / ' + total +
      ' 课时</span><strong>' + percent + '%</strong></div><progress aria-label="' + escape(course.title) + '进度" value="' + done + '" max="' + total + '"></progress>' +
      (visit ? '<div class="uni-card-visit" title="' + escape(visit.lessonTitle) + '">上次学习 · ' + escape(visit.lessonTitle) + '</div>' :
        '<div class="uni-card-visit">尚未开始</div>') +
      '<div class="uni-actions"><a class="uni-btn" href="' + escape(courseHref(course)) + '">进入课程</a></div></div></article>').join('');
  }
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
    a.download = '知行-学习进度-' + payload.exportedAt.slice(0, 10) + '.json';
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
