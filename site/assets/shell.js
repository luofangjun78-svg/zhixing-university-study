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
  function mountNavigation(nav) {
    const selected = nav.querySelector('[aria-current="page"]');
    const indicator = nav.querySelector('.uni-nav-indicator');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const smallScreen = matchMedia('(max-width: 680px)');
    const transferKey = 'university-study:navigation-motion';
    const pagePath = url => url.pathname.replace(/\/index\.html$/, '/');
    const here = pagePath(new URL(location.href));
    const destinations = new Set([home(), ...courses.map(course => courseHref(course))].map(href => pagePath(new URL(href))));
    let target;
    let animation;

    function move(link, animate = true, previous = target && indicator.getBoundingClientRect()) {
      if (target === link && animate) return;
      const origin = nav.getBoundingClientRect();
      const next = link.getBoundingClientRect();
      animation?.cancel();
      target = link;
      Object.assign(indicator.style, {
        left: `${next.left - origin.left + nav.scrollLeft}px`,
        top: `${next.top - origin.top}px`,
        width: `${next.width}px`,
        height: `${next.height}px`,
      });
      nav.classList.add('uni-nav-ready');

      if (!previous || !next.width || !animate || reducedMotion.matches || !indicator.animate) return;
      const dx = previous.left - next.left;
      const dy = previous.top + previous.height / 2 - next.top - next.height / 2;
      const stretch = Math.min(.12, Math.abs(dx) / 850);
      animation = indicator.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(${previous.width / next.width}, ${previous.height / next.height})` },
        { transform: `translateX(${dx * .27}px) scale(${1 + stretch}, .89)`, offset: .56 },
        { transform: 'translateX(0) scale(1)' },
      ], { duration: smallScreen.matches ? 270 : 180, easing: 'cubic-bezier(.25,.72,.25,1)' });
    }

    function focusOrSelected() {
      const focused = document.activeElement;
      return focused?.matches('.uni-nav a:focus-visible') ? focused : selected;
    }

    let arrival;
    try {
      const transfer = JSON.parse(sessionStorage.getItem(transferKey) || 'null');
      sessionStorage.removeItem(transferKey);
      if (transfer?.path === here && Date.now() - transfer.time < 4000) arrival = transfer;
    } catch {
      // Storage is optional for movement between documents.
    }
    const origin = arrival?.rect;
    move(selected, !!origin, origin);
    if (arrival) {
      const main = document.querySelector('main:not([hidden])');
      main?.animate?.(
        reducedMotion.matches ? [{ opacity: .84 }, { opacity: 1 }] :
          [{ opacity: .62, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }],
        { duration: reducedMotion.matches ? 150 : smallScreen.matches ? 270 : 180, easing: 'ease-out' }
      );
    }

    document.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const link = event.target.closest?.('a[href]');
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
      const address = new URL(link.href);
      const path = pagePath(address);
      if (address.origin !== location.origin || here === path || !destinations.has(path)) return;
      const { left, top, width, height } = indicator.getBoundingClientRect();
      const rect = !reducedMotion.matches && top >= 0 && top + height < innerHeight ? { left, top, width, height } : null;
      try {
        sessionStorage.setItem(transferKey, JSON.stringify({ path, time: Date.now(), rect }));
      } catch {
        // Navigation still follows the normal link.
      }
    });

    nav.addEventListener('pointerover', event => {
      const link = event.target.closest('a');
      if (link && event.pointerType === 'mouse') move(link);
    });
    nav.addEventListener('pointerleave', () => move(focusOrSelected()));
    nav.addEventListener('focusin', () => move(focusOrSelected()));
    nav.addEventListener('focusout', event => {
      if (!nav.contains(event.relatedTarget)) move(selected);
    });
    const realign = () => move(target, false);
    if (typeof ResizeObserver === 'function') {
      let width = nav.clientWidth;
      let height = nav.clientHeight;
      new ResizeObserver(() => {
        if (width === nav.clientWidth && height === nav.clientHeight) return;
        width = nav.clientWidth;
        height = nav.clientHeight;
        realign();
      }).observe(nav);
    }
    window.addEventListener('resize', realign);
    reducedMotion.addEventListener?.('change', realign);
  }

  function mountHeader() {
    const header = document.createElement('header');
    header.className = 'uni-header';
    const links = courses.map(course => '<a href="' + escape(courseHref(course)) + '"' +
      (course === current ? ' aria-current="page"' : '') + '>' + escape(course.shortTitle) + '</a>').join('');
    header.innerHTML = '<div class="uni-header-inner"><a class="uni-brand" href="' + escape(home()) +
      '"><span class="uni-brand-icon" aria-hidden="true"><i></i><i></i><i></i></span><strong>知行</strong><span>大学自学</span></a>' +
      '<nav class="uni-nav" aria-label="全站课程"><a href="' + escape(home()) + '"' + (!current ? ' aria-current="page"' : '') +
      '>我的课程</a>' + links + '<span class="uni-nav-indicator" aria-hidden="true"></span></nav><a class="uni-transfer-link" href="' + escape(home('#transfer')) + '">学习记录</a></div>';
    document.body.prepend(header);
    mountNavigation(header.querySelector('.uni-nav'));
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
