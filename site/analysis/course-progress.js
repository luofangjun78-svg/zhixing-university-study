(() => {
  "use strict";

  const sectionSelector = ".lesson-panel[data-reading-id]";
  const readingGap = 14;

  function key(courseId) {
    return `course-progress:v1:${encodeURIComponent(courseId)}`;
  }

  function load(courseId, { legacyKey } = {}) {
    const storage = window.localStorage;
    const scoped = storage.getItem(key(courseId));
    const stored = scoped ?? (legacyKey ? storage.getItem(legacyKey) : null);
    return stored === null ? null : JSON.parse(stored);
  }

  function save(courseId, value) {
    window.localStorage.setItem(key(courseId), JSON.stringify(value));
  }

  function viewportLine(root, restoring = false) {
    const document = root.ownerDocument;
    const header = document.querySelector("header.topbar");
    const computedHeight = document.defaultView.getComputedStyle(root).getPropertyValue("--header-height");
    // The portal masthead above the sticky course bar scrolls out of view.
    // At the destination only the course bar covers the reading area.
    const rect = header?.getBoundingClientRect();
    const bottom = rect ? (restoring ? rect.height : rect.bottom) : (parseFloat(computedHeight) || 0);
    return Math.max(0, bottom) + readingGap;
  }

  function scrollerFor(root) {
    return root.ownerDocument.scrollingElement ?? root.ownerDocument.documentElement;
  }

  function offsetWithinSection(offset, height) {
    return Math.max(0, Math.min(offset, height - 1));
  }

  function locationFor(root) {
    const panels = root.querySelectorAll(sectionSelector);
    if (!panels.length) return null;
    const top = { section: "question", offset: 0 };
    const scroller = scrollerFor(root);
    if (scroller.scrollTop <= 1) return top;

    const line = viewportLine(root);
    const finalPanel = panels[panels.length - 1];
    const finalTop = finalPanel.getBoundingClientRect().top;
    if (scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= 2
      && finalTop > line && finalTop <= root.ownerDocument.defaultView.innerHeight * .8) {
      return { section: finalPanel.dataset.readingId, offset: 0 };
    }
    let location = top;
    for (const panel of panels) {
      const { top: panelTop, height } = panel.getBoundingClientRect();
      if (height === 0) continue;
      if (panelTop > line + 0.5) break;
      const section = panel.dataset.readingId;
      const offset = offsetWithinSection(line - panelTop, height);
      // Zero in the opening section marks the top of the lesson page.
      location = { section, offset: section === "question" ? Math.max(1, offset) : offset };
    }
    return location;
  }

  function anchorFor(root, stored) {
    const section = stored?.section;
    if (typeof section !== "string") return null;
    return Array.from(root.querySelectorAll(sectionSelector))
      .find(panel => panel.dataset.readingId === section) ?? null;
  }

  let pendingAlignment;
  function restore(root, stored) {
    pendingAlignment?.abort();
    const view = root.ownerDocument.defaultView;
    if (stored?.section === "question" && stored.offset === 0) {
      view.scrollTo({ top: 0, behavior: "instant" });
      return true;
    }
    const panel = anchorFor(root, stored);
    if (!panel) return false;

    const align = () => {
      const { top, height } = panel.getBoundingClientRect();
      const offset = offsetWithinSection(Number.isFinite(stored.offset) ? stored.offset : 0, height);
      const scroller = scrollerFor(root);
      const desired = scroller.scrollTop + top - viewportLine(root, true) + offset;
      const maximum = scroller.scrollHeight - scroller.clientHeight;
      view.scrollTo({ top: Math.max(0, Math.min(desired, maximum)), behavior: "instant" });
    };
    align();
    // KaTeX fonts can reflow earlier paragraphs. Never interrupt a reader who has moved on.
    const fonts = root.ownerDocument.fonts;
    if (fonts?.status === "loading") {
      const job = new AbortController();
      pendingAlignment = job;
      for (const event of ["wheel", "pointerdown", "touchstart", "keydown"]) {
        view.addEventListener(event, () => job.abort(), { passive: true, signal: job.signal });
      }
      fonts.ready.then(() => {
        if (!job.signal.aborted && panel.isConnected) align();
        job.abort();
      });
    }
    return true;
  }

  window.CourseProgress = { key, load, save, locationFor, restore, anchorFor };
})();
