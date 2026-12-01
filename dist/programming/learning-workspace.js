(() => {
  "use strict";

  function continueCard({ course, lesson, unit, sectionLabel, openingQuestion, hasRecent, done, destination }, { esc, jumpLink }) {
    const total = course.lessons.length;
    const position = course.lessons.indexOf(lesson) + 1;
    const action = hasRecent ? "继续学习" : position === 1 ? "开始第一课" : "开始学习";
    return `<section class="resume-card" aria-labelledby="resume-title">
      <div class="resume-main">
        <p class="resume-label">${hasRecent ? "继续学习" : "开始学习"}</p>
        <h2 id="resume-title">${esc(lesson.title)}</h2>
        <p class="resume-context">${esc(course.title)} <span aria-hidden="true">·</span> 第 ${position} 课 <span aria-hidden="true">·</span> ${esc(unit.title)} <span aria-hidden="true">·</span> ${esc(sectionLabel)}</p>
        ${openingQuestion ? `<p class="resume-context resume-question">${esc(openingQuestion)}</p>` : ""}
        ${jumpLink(action, destination, "primary")}
      </div>
      <div class="resume-progress">
        <p>课程进度</p>
        <strong>已完成 ${done} / ${total} 课</strong>
        <div class="track" role="progressbar" aria-label="课程完成进度" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}"><span style="width:${done / total * 100}%"></span></div>
      </div>
    </section>`;
  }

  function directory(course, { esc, completed, activeId, label, lessonHref }) {
    const lessons = new Map(course.lessons.map((lesson) => [lesson.id, lesson]));
    const currentUnit = course.units.find((unit) => unit.ids.includes(activeId)) ?? course.units[0];
    return `<nav class="lesson-directory" aria-label="${esc(label)}">
      ${course.units.map((unit) => {
        const done = unit.ids.filter((id) => completed[id]).length;
        return `<details class="directory-group" data-directory-unit="${esc(unit.id)}" ${unit === currentUnit ? "open" : ""}>
          <summary class="directory-unit"><span>${esc(unit.title)}</span><span class="directory-count" aria-label="已完成 ${done} / ${unit.ids.length} 课">${done} / ${unit.ids.length}</span></summary>
          <ul>${unit.ids.map((id) => {
            const lesson = lessons.get(id);
            const current = id === activeId;
            return `<li><a class="directory-lesson" href="${esc(lessonHref(id))}" data-lesson-link="${esc(id)}" ${current ? 'aria-current="page"' : ""}>
              <span>${esc(lesson.title)}</span><span class="directory-status" ${!current && !completed[id] ? "hidden" : ""}>${completed[id] ? "已完成" : current ? "当前课时" : ""}</span>
            </a></li>`;
          }).join("")}</ul>
        </details>`;
      }).join("")}
    </nav>`;
  }

  window.CLAB_WORKSPACE = { continueCard, directory };
})();
