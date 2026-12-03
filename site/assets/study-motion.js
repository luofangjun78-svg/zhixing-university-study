(() => {
  'use strict';

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 745px)');
  const easing = 'cubic-bezier(0.2, 0.65, 0.25, 1)';
  const animations = new WeakMap();
  const resultMarkup = new WeakMap();
  const resultSelector = '[data-study-result]';
  let routeIntent;

  document.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const destination = new URL(link.href);
    if (destination.origin !== location.origin || destination.pathname !== location.pathname ||
        destination.search !== location.search || !destination.hash || destination.hash === location.hash) return;
    routeIntent = { href: destination.href, time: performance.now() };
  }, true);

  function play(element, keyframes, duration) {
    if (!element?.animate) return;
    animations.get(element)?.cancel();
    animations.set(element, element.animate(keyframes, { duration, easing }));
  }

  function enter(element, direction = 0) {
    if (reduced.matches) return;
    const offset = direction ? `${6 * direction}px, 0` : '0, 4px';
    play(element, [
      { opacity: .66, transform: `translate(${offset})` },
      { opacity: 1, transform: 'none' }
    ], compact.matches ? 225 : 150);
  }

  function readingPositionOnly(event) {
    if (!event.oldURL || !event.newURL) return false;
    const parts = address => new URL(address).hash.slice(1).split('/').filter(Boolean);
    const [from, fromId] = parts(event.oldURL);
    const [to, toId] = parts(event.newURL);
    return from === to && fromId === toId && ['learn', 'lesson', 'chapter', 'lab'].includes(to);
  }

  function navigate(main, event, update) {
    animations.get(main)?.cancel();
    const activated = routeIntent?.href === event.newURL && performance.now() - routeIntent.time < 450;
    routeIntent = null;
    const scrollOnly = readingPositionOnly(event);
    update();
    if (!activated || scrollOnly || document.hidden || document.querySelector('dialog[open]')) return;
    if (reduced.matches) {
      play(main, [{ opacity: .84 }, { opacity: 1 }], 150);
      return;
    }
    // Render first so a quick back action, saved scroll position or focused control
    // never depends on the completion of an animation.
    play(main, [
      { opacity: .56, transform: 'translateY(5px)' },
      { opacity: .74, transform: 'translateY(2px)', offset: .48 },
      { opacity: 1, transform: 'none' },
    ], compact.matches ? 270 : 180);
  }

  function visible(rect) {
    return rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight;
  }

  function replaceResults(container, markup) {
    const template = document.createElement('template');
    template.innerHTML = markup;
    const previous = new Map(Array.from(container.querySelectorAll(resultSelector), node => [node.dataset.studyResult, node]));
    const animate = previous.size > 0 && !reduced.matches;
    const focus = container.contains(document.activeElement) ? document.activeElement : null;
    const results = [...template.content.querySelectorAll(resultSelector)].map(candidate => {
      let node = candidate;
      const old = previous.get(candidate.dataset.studyResult);
      const signature = candidate.outerHTML;
      const first = animate && old ? old.getBoundingClientRect() : null;
      if (old && (resultMarkup.get(old) ?? old.outerHTML) === signature) {
        animations.get(old)?.cancel();
        node = old;
      }
      resultMarkup.set(node, signature);
      return { candidate, node, first };
    });

    for (const { candidate, node } of results) {
      if (node !== candidate) candidate.replaceWith(node);
    }
    container.replaceChildren(template.content);
    if (focus?.isConnected && focus !== document.activeElement) focus.focus({ preventScroll: true });
    if (!animate) return;

    const duration = compact.matches ? 210 : 140;
    let added = 0;
    for (const { node, first } of results) {
      if (added >= 6 && !first) continue;
      const last = node.getBoundingClientRect();
      if (!visible(last)) continue;
      if (!first || !visible(first)) {
        added++;
        play(node, [{ opacity: .35 }, { opacity: 1 }], duration);
      } else {
        const delta = first.top - last.top;
        if (Math.abs(delta) > 1 && Math.abs(delta) < innerHeight) {
          play(node, [{ transform: `translateY(${delta}px)` }, { transform: 'none' }], duration);
        }
      }
    }
  }

  window.StudyMotion = Object.freeze({ navigate, replaceResults, enter });
})();
