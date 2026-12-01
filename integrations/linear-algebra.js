(() => {
  const lessonPath = /^#\/lesson\/([^/]+)(?:\/example\/[^/]+)?\/?$/;
  const headingIds = new Map([
    ['为什么需要它', 'motivation'],
    ['几何直观', 'geometry'],
    ['图形实验', 'interactive-lab'],
    ['知识联系', 'connections'],
    ['证明思路', 'proof'],
    ['适用条件与常见错误', 'cautions'],
    ['随堂练习', 'check'],
  ]);

  function currentLesson() {
    const hash = window.location.hash;
    const match = lessonPath.exec(hash);
    const body = document.querySelector('main .lesson-body');
    if (!match || !body) return null;

    let id;
    try {
      id = decodeURIComponent(match[1]);
    } catch {
      return null;
    }
    if (document.querySelector('main [data-act="complete"]')?.dataset.id !== id) return null;
    return { id, hash, body };
  }

  function sections(body) {
    return Array.from(body.children).flatMap(element => {
      const title = element.querySelector(':scope > h2, :scope > header > h2')?.textContent.trim();
      const id = element.id || headingIds.get(title);
      return id && title ? [{ id, title, element }] : [];
    });
  }

  function readingLine() {
    return Math.min(200, window.innerHeight * 0.3);
  }

  function atReadingLine(elements, elementFor) {
    let current = elements[0];
    for (const item of elements) {
      if (elementFor(item).getBoundingClientRect().top > readingLine()) break;
      current = item;
    }
    return current;
  }

  function pageAt(reader, subsection) {
    if (!reader) return undefined;
    const continuous = reader.querySelector('[data-reader-continuous]:not([hidden])');
    if (continuous && subsection?.element === reader) {
      const pages = continuous.querySelectorAll('[data-reader-page]');
      const page = atReadingLine(pages, element => element);
      if (page) return Number(page.dataset.readerPage);
    }
    return Number(reader.dataset.current);
  }

  function capture() {
    const lesson = currentLesson();
    if (!lesson) return null;

    const chapter = document.querySelector('main .breadcrumb a[href^="#/chapter/"]');
    const title = document.querySelector('main h1')?.textContent.trim();
    if (!chapter || !title) return null;

    const subsection = atReadingLine(sections(lesson.body), entry => entry.element);
    const bookSection = document.querySelector('main .lesson-reference .pill')?.textContent.trim();
    const reader = lesson.body.querySelector('[data-textbook-reader]');
    const page = pageAt(reader, subsection);
    return {
      hash: lesson.hash,
      lessonId: lesson.id,
      lessonTitle: title,
      chapterTitle: chapter.textContent.trim(),
      sectionId: subsection?.id || bookSection || '',
      sectionTitle: [bookSection, subsection?.title].filter(Boolean).join(' · '),
      scrollY: Math.max(0, window.scrollY),
      ...(Number.isInteger(page) && page > 0 ? { page } : {}),
    };
  }

  function restore(record) {
    const lesson = currentLesson();
    if (!lesson || lesson.id !== record.lessonId) return false;

    const selector = lesson.body.querySelector('[data-reader-select]');
    if (selector && Number.isInteger(record.page) && selector.value !== String(record.page) &&
        Array.from(selector.options).some(option => option.value === String(record.page))) {
      selector.value = String(record.page);
      selector.dispatchEvent(new Event('change', { bubbles: true }));
    }

    const target = sections(lesson.body).find(section => section.id === record.sectionId)?.element;
    if (!target) return false;

    const offset = record.scrollY;
    if (Number.isFinite(offset) && offset >= 0) {
      const rectangle = target.getBoundingClientRect();
      const lineAtOffset = offset + readingLine() - window.scrollY;
      if (offset === 0 || (lineAtOffset >= rectangle.top && lineAtOffset <= rectangle.bottom)) {
        window.scrollTo(0, offset);
        return true;
      }
    }
    target.scrollIntoView({ block: 'start' });
    return true;
  }

  window.UniversityStudy.registerAdapter('linear-algebra', { capture, restore });
})();
