(() => {
  "use strict";

  const adapter = window.UniversityStudy;
  if (!adapter) return;

  function currentLesson() {
    const [, id] = location.hash.match(/^#learn\/([a-z0-9-]+)(?:\/[a-z0-9-]+)?$/) ?? [];
    const reader = window.CLAB_READER;
    const lesson = reader?.course.lessons.find((item) => item.id === id);
    const article = document.querySelector(".reader-article");
    if (!lesson || !article || article.querySelector("[data-action='complete-lesson']")?.dataset.id !== id) return null;

    const unit = reader.course.units.find((item) => item.id === lesson.unitId);
    return { article, lesson, unit, sections: Array.from(article.querySelectorAll("[data-reading-section]")) };
  }

  function readingLine() {
    return (document.querySelector(".reader-toolbar")?.offsetHeight ?? 52) + 22;
  }

  function capture() {
    const context = currentLesson();
    if (!context || document.querySelector("#reader-directory[open]")) return null;

    const { article, lesson, unit, sections } = context;
    const line = readingLine();
    let section = sections[0];
    for (const candidate of sections) {
      if (candidate.getBoundingClientRect().top <= line + 1) section = candidate;
    }
    if (!section) return null;

    const { readingSection: sectionId, readingLabel: sectionTitle } = section.dataset;
    return {
      hash: "#learn/" + lesson.id + "/" + sectionId,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      chapterTitle: unit?.title || "",
      sectionId,
      sectionTitle,
      scrollY: window.scrollY,
      offset: Math.round(line - section.getBoundingClientRect().top),
      width: article.clientWidth,
    };
  }

  function restore(record) {
    const context = currentLesson();
    if (!context || context.lesson.id !== record.lessonId) return false;
    const section = context.sections.find((item) => item.dataset.readingSection === record.sectionId);
    if (!section) return false;

    // The native reader has already restored its own record. Reposition only when the
    // hub supplied a measured offset for this viewport, or when the viewport changed.
    if (Number.isFinite(record.offset) && Number.isFinite(record.width)) {
      const sameLayout = Math.abs(context.article.clientWidth - record.width) <= 24;
      const offset = sameLayout ? Math.min(record.offset, Math.max(0, section.offsetHeight - 1)) : 0;
      window.scrollTo(0, window.scrollY + section.getBoundingClientRect().top + offset - readingLine());
    }
    return true;
  }

  adapter.registerAdapter("programming", { capture, restore });
})();
