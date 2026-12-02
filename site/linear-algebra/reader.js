const readerModule = (() => {
const lastPage = 239;
const initializedReaders = new WeakSet();

function readerEscape(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function pageNumber(value, fallback) {
  const number = Number(value);
  return Number.isInteger(number) ? Math.max(1, Math.min(lastPage, number)) : fallback;
}

function pageImage(page) {
  return './textbook-pages/' + String(page).padStart(3, '0') + '.webp';
}

function pageLabel(page) {
  return '教材原页，PDF 第 ' + page + ' 页';
}

function readerButton(action, label, extra = '') {
  return '<button type="button" class="reader-button" data-reader-action="' + action + '"' + extra + '>' + label + '</button>';
}

function pageButtons(start, end, current) {
  return readerButton('prev', '上一页', current === start ? ' disabled' : '') +
    readerButton('next', '下一页', current === end ? ' disabled' : '');
}

function pageFigure(page, lazy) {
  return '<figure class="reader-page" data-reader-page="' + page + '">' +
    '<button type="button" class="reader-page-open" data-reader-action="open-page" aria-label="放大 PDF 第 ' + page +
    ' 页"><img src="' + pageImage(page) + '" alt="' + pageLabel(page) + '" width="1221" height="1710" decoding="async"' +
    (lazy ? ' loading="lazy"' : ' fetchpriority="high"') + '></button>' +
    '<div class="reader-page-error" hidden><p>PDF 第 ' + page + ' 页暂时无法载入。</p>' +
    readerButton('retry', '重试') + '</div></figure>';
}

function pageOptions(start, end, current) {
  const options = [];
  for (let page = start; page <= end; page += 1) {
    options.push('<option value="' + page + '"' + (page === current ? ' selected' : '') + '>' + page + '</option>');
  }
  return options.join('');
}

function renderReader({ start, end, current, label = '教材原页', id }) {
  const first = pageNumber(start, 1);
  const last = Math.max(first, pageNumber(end, first));
  const page = Math.max(first, Math.min(last, pageNumber(current, first)));
  const key = 'reader-' + String(id || first + '-' + last).replace(/[^a-z\d_-]/gi, '-');
  const pages = pageButtons(first, last, page);
  const view = last > first ? readerButton('continuous', '连续阅读', ' aria-pressed="false"') : '';
  return '<section class="textbook-reader" id="' + key + '" data-textbook-reader data-first="' + first +
    '" data-last="' + last + '" data-current="' + page + '" aria-labelledby="' + key + '-title">' +
    '<header class="reader-header"><h2 id="' + key + '-title">' + readerEscape(label) + '</h2>' +
    '<div class="reader-toolbar"><div class="reader-controls">' + pages +
    '<label class="reader-jump"><span>PDF 页</span><select aria-label="跳到 PDF 页" data-reader-select>' +
    pageOptions(first, last, page) + '</select></label></div>' +
    '<div class="reader-controls">' + view + readerButton('open-page', '放大原页') + '</div></div>' +
    '<span class="reader-sr-only" data-reader-status aria-live="polite"></span></header>' +
    '<div class="reader-single" data-reader-single>' + pageFigure(page, false) + '</div>' +
    '<div class="reader-continuous" data-reader-continuous hidden></div>' +
    (last > first ? '<footer class="reader-bottom" data-reader-bottom>' + pages + '</footer>' : '') +
    '<dialog class="reader-dialog" aria-labelledby="' + key + '-dialog-title"><div class="reader-dialog-body">' +
    '<header class="reader-dialog-toolbar"><h3 id="' + key + '-dialog-title" data-reader-dialog-title>' + pageLabel(page) + '</h3>' +
    '<div class="reader-controls">' + pages + readerButton('zoom-out', '缩小', ' disabled') +
    '<span class="reader-zoom-value" aria-live="polite" data-reader-zoom-value>100%</span>' + readerButton('zoom-in', '放大') +
    readerButton('close', '关闭', ' autofocus') + '</div></header>' +
    '<div class="reader-zoom-surface" data-reader-zoom tabindex="0" role="region" aria-label="放大的教材原页"><img alt="" width="1221" height="1710" decoding="async">' +
    '<div class="reader-page-error" hidden><p>这张原页暂时无法载入。</p>' +
    readerButton('retry', '重试') + '</div></div></div></dialog></section>';
}

function mountReader(reader) {
  if (initializedReaders.has(reader)) return;
  initializedReaders.add(reader);

  const first = Number(reader.dataset.first);
  const last = Number(reader.dataset.last);
  let current = Number(reader.dataset.current);
  let continuous = false;
  let zoom = 100;
  let focusOrigin;
  const selector = reader.querySelector('[data-reader-select]');
  const single = reader.querySelector('[data-reader-single]');
  const scrollPages = reader.querySelector('[data-reader-continuous]');
  const bottom = reader.querySelector('[data-reader-bottom]');
  const status = reader.querySelector('[data-reader-status]');
  const dialog = reader.querySelector('dialog');
  const dialogTitle = reader.querySelector('[data-reader-dialog-title]');
  const zoomSurface = reader.querySelector('[data-reader-zoom]');
  const zoomImage = zoomSurface.querySelector('img');
  const zoomValue = reader.querySelector('[data-reader-zoom-value]');
  const toggle = reader.querySelector('[data-reader-action="continuous"]');

  function setImageError(image, invalid) {
    const slot = image.closest('[data-reader-page], [data-reader-zoom]');
    if (!slot) return;
    const error = slot.querySelector('.reader-page-error');
    error.hidden = !invalid;
    const element = image.closest('.reader-page-open') || image;
    element.hidden = invalid;
  }

  function watchReady(container) {
    for (const image of container.querySelectorAll('img[src]')) {
      if (image.complete && image.naturalWidth === 0) setImageError(image, true);
    }
  }

  function refreshDisabled() {
    for (const button of reader.querySelectorAll('[data-reader-action="prev"]')) button.disabled = current === first;
    for (const button of reader.querySelectorAll('[data-reader-action="next"]')) button.disabled = current === last;
  }

  function refreshZoomImage() {
    const label = pageLabel(current);
    zoomImage.alt = label;
    dialogTitle.textContent = label;
    zoomImage.hidden = false;
    zoomSurface.querySelector('.reader-page-error').hidden = true;
    zoomImage.src = pageImage(current);
    zoomSurface.scrollTo(0, 0);
  }

  function jumpToContinuousPage() {
    if (continuous) scrollPages.querySelector('[data-reader-page="' + current + '"]')?.scrollIntoView({ block: 'start' });
  }

  function go(page, options = {}) {
    if (!Number.isInteger(page)) return;
    const nextPage = Math.max(first, Math.min(last, page));
    if (current !== nextPage) {
      current = nextPage;
      reader.dataset.current = String(current);
      selector.value = String(current);
      single.innerHTML = pageFigure(current, false);
      watchReady(single);
      status.textContent = pageLabel(current);
      refreshDisabled();
      if (dialog.open) refreshZoomImage();
    }
    if (options.reposition) jumpToContinuousPage();
  }

  function adjustZoom(value) {
    zoom = Math.max(100, Math.min(250, value));
    zoomSurface.style.setProperty('--reader-zoom', zoom + '%');
    zoomValue.textContent = zoom + '%';
    reader.querySelector('[data-reader-action="zoom-out"]').disabled = zoom === 100;
    reader.querySelector('[data-reader-action="zoom-in"]').disabled = zoom === 250;
  }

  function openPage(page, trigger) {
    go(page);
    if (typeof dialog.showModal !== 'function') {
      window.open(pageImage(current), '_blank', 'noopener');
      return;
    }
    adjustZoom(100);
    refreshZoomImage();
    if (!dialog.open) {
      focusOrigin = trigger;
      dialog.showModal();
    }
  }

  function toggleContinuous() {
    continuous = !continuous;
    if (continuous && !scrollPages.firstElementChild) {
      const figures = [];
      for (let page = first; page <= last; page += 1) figures.push(pageFigure(page, true));
      scrollPages.innerHTML = figures.join('');
    }
    if (!continuous) watchReady(single);
    single.hidden = continuous;
    scrollPages.hidden = !continuous;
    if (bottom) bottom.hidden = continuous;
    toggle.setAttribute('aria-pressed', String(continuous));
    toggle.textContent = continuous ? '单页阅读' : '连续阅读';
    if (continuous && current !== first) jumpToContinuousPage();
  }

  reader.addEventListener('error', event => {
    if (event.target instanceof HTMLImageElement) setImageError(event.target, true);
  }, true);
  reader.addEventListener('load', event => {
    if (event.target instanceof HTMLImageElement) setImageError(event.target, false);
  }, true);
  watchReady(single);

  selector.addEventListener('change', () => go(Number(selector.value), { reposition: true }));
  reader.addEventListener('click', event => {
    const control = event.target.closest('[data-reader-action]');
    if (!control || control.disabled) return;
    const action = control.dataset.readerAction;
    if (action === 'prev' || action === 'next') {
      go(current + (action === 'prev' ? -1 : 1), { reposition: !dialog.open });
      if (control.closest('[data-reader-bottom]')) reader.scrollIntoView({ block: 'start' });
    } else if (action === 'continuous') {
      toggleContinuous();
    } else if (action === 'open-page') {
      openPage(Number(control.closest('[data-reader-page]')?.dataset.readerPage || current), control);
    } else if (action === 'close') {
      dialog.close();
    } else if (action === 'zoom-in' || action === 'zoom-out') {
      adjustZoom(zoom + (action === 'zoom-in' ? 25 : -25));
    } else if (action === 'retry') {
      const slot = control.closest('[data-reader-page], [data-reader-zoom]');
      const image = slot.querySelector('img');
      const page = Number(slot.dataset.readerPage || current);
      setImageError(image, false);
      image.src = pageImage(page) + '?retry=' + Date.now();
    }
  });

  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    const target = focusOrigin?.isConnected ? focusOrigin : reader.querySelector('.reader-header [data-reader-action="open-page"]');
    target?.focus({ preventScroll: true });
    focusOrigin = null;
  });
  dialog.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      if (zoom > 100 && event.target === zoomSurface) return;
      event.preventDefault();
      go(current + (event.key === 'ArrowLeft' ? -1 : 1));
    } else if (event.key === '+' || event.key === '−' || event.key === '-') {
      event.preventDefault();
      adjustZoom(zoom + (event.key === '+' ? 25 : -25));
    }
  });
}

function mountReaders(root) {
  if (root.matches?.('[data-textbook-reader]')) mountReader(root);
  for (const reader of root.querySelectorAll('[data-textbook-reader]')) mountReader(reader);
}

return { renderReader, mountReaders };
})();
