(() => {
  "use strict";

  const { courses, defaultId } = window.COURSE_CATALOG;
  const course = courses.find(item => item.id === defaultId);
  const chapters = [...(course.handoutRoute?.chapters || []), ...course.chapters];
  const locations = new Map(chapters.flatMap(chapter => chapter.lessons.map(lesson => [
    lesson.id, { title: lesson.title, chapterTitle: chapter.title },
  ])));
  const main = document.querySelector("#main-content");
  const progress = window.CourseProgress;

  function currentLesson() {
    const match = /^#lesson\/([^/]+)$/.exec(location.hash);
    if (!match) return null;
    let id;
    try {
      id = decodeURIComponent(match[1]);
    } catch {
      return null;
    }
    const item = locations.get(id);
    const title = main.querySelector(".lesson-reader #lesson-title");
    return item && title?.textContent.trim() === item.title.trim() ? { id, ...item } : null;
  }

  function capture() {
    const lesson = currentLesson();
    if (!lesson) return null;
    const position = progress.locationFor(main);
    if (!position) return null;
    const heading = progress.anchorFor(main, position)?.querySelector("h2");
    return {
      hash: "#lesson/" + encodeURIComponent(lesson.id),
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      chapterTitle: lesson.chapterTitle,
      sectionId: position.section,
      sectionTitle: heading?.textContent.trim() || "",
      sectionOffset: position.offset,
      scrollY: window.scrollY,
    };
  }

  function restore(record) {
    const lesson = currentLesson();
    if (!lesson || lesson.id !== record?.lessonId || typeof record.sectionId !== "string") return false;
    return progress.restore(main, {
      section: record.sectionId,
      offset: Number.isFinite(record.sectionOffset) ? record.sectionOffset : 0,
    });
  }

  window.UniversityStudy.registerAdapter(document.body.dataset.universityCourse, { capture, restore });
})();
