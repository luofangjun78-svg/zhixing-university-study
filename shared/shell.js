(() => {
  'use strict';
  const courses = window.UNIVERSITY_COURSES;
  const current = courses.find(course => course.id === document.body.dataset.universityCourse);
  const root = new URL(current ? '../' : './', location.href);
  const adapters = new Map();
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

  function home(fragment = '') {
    return new URL((root.protocol === 'file:' ? 'index.html' : './') + fragment, root).href;
  }
  function courseHref(course, hash = course.homeHash, resume = false) {
    const url = new URL(course.path + '/' + (root.protocol === 'file:' ? 'index.html' : ''), root);
    if (resume) url.searchParams.set('resume', '1');
    url.hash = hash;
    return url.href;
  }
  function mountHeader() {
    const header = document.createElement('header');
    header.className = 'uni-header';
    const links = courses.map(course => '<a href="' + escape(courseHref(course)) + '"' +
      (course === current ? ' aria-current="page"' : '') + '>' + escape(course.shortTitle) + '</a>').join('');
    header.innerHTML = '<div class="uni-header-inner"><a class="uni-brand" href="' + escape(home()) +
      '"><span class="uni-brand-icon" aria-hidden="true"><i></i><i></i><i></i></span><strong>知行</strong><span>大学自学</span></a>' +
      '<nav class="uni-nav" aria-label="全站课程"><a href="' + escape(home()) + '"' + (!current ? ' aria-current="page"' : '') +
      '>我的课程</a>' + links + '</nav><a class="uni-transfer-link" href="' + escape(home('#transfer')) + '">学习记录</a></div>';
    document.body.prepend(header);
    return header;
  }

  window.UniversityStudy = Object.freeze({
    courses, current, root, home, courseHref, escape,
    registerAdapter(id, adapter) { adapters.set(id, adapter); },
  });
  const header = mountHeader();

  if (!current) return;
  const jumpHome = document.createElement('a');
  jumpHome.className = 'uni-course-return';
  jumpHome.href = home();
  jumpHome.textContent = '我的课程';
  jumpHome.hidden = true;
  document.body.append(jumpHome);
  let headerFrame;
  function updateHeaderPosition() {
    const bottom = Math.max(0, header.getBoundingClientRect().bottom);
    document.body.style.setProperty('--uni-masthead-offset', bottom + 'px');
    jumpHome.hidden = bottom > 0;
  }
  updateHeaderPosition();
  const progress = window.UniversityProgress;
  const resume = new URL(location.href).searchParams.get('resume') === '1';
  const savedVisit = resume ? progress.last(current) : null;
  const initialHash = location.hash;
  let lastSignature = '';
  let waitingForInitial = true;
  let timer;
  let retry;

  function record(force = false, allowHidden = false) {
    if (waitingForInitial || (!allowHidden && document.visibilityState === 'hidden')) return;
    const record = adapters.get(current.id)?.capture();
    if (!record) return;
    const signature = JSON.stringify(record);
    if (force || signature !== lastSignature) {
      progress.visit(current, record);
      lastSignature = signature;
    }
  }
  function schedule(force = false) {
    clearTimeout(timer);
    timer = setTimeout(() => record(force), force ? 30 : 130);
  }
  function initial(tries = 0) {
    const adapter = adapters.get(current.id);
    const visible = adapter?.capture();
    if (!visible && /#\/?lesson\/|#learn\//.test(initialHash) && location.hash === initialHash && tries < 12) {
      retry = setTimeout(() => initial(tries + 1), 85);
      return;
    }
    if (visible && savedVisit?.lessonId === visible.lessonId && location.hash === initialHash) {
      if (!adapter.restore?.(savedVisit) && Number.isFinite(savedVisit.scrollY)) window.scrollTo(0, savedVisit.scrollY);
    }
    if (resume) {
      const address = new URL(location.href);
      address.searchParams.delete('resume');
      history.replaceState(history.state, '', address);
    }
    waitingForInitial = false;
    record(true);
  }
  document.addEventListener('DOMContentLoaded', () => {
    requestAnimationFrame(() => requestAnimationFrame(() => initial()));
  }, { once: true });
  window.addEventListener('hashchange', () => {
    if (waitingForInitial) {
      clearTimeout(retry);
      waitingForInitial = false;
    }
    schedule(true);
  });
  window.addEventListener('scroll', () => {
    cancelAnimationFrame(headerFrame);
    headerFrame = requestAnimationFrame(updateHeaderPosition);
    schedule();
  }, { passive: true });
  window.addEventListener('resize', updateHeaderPosition);
  jumpHome.addEventListener('click', () => record());
  window.addEventListener('focus', () => schedule(true));
  window.addEventListener('pagehide', () => record(false, true));
  document.addEventListener('change', () => schedule());
  document.addEventListener('click', () => schedule());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') schedule(true);
  });
})();
