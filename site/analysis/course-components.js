(() => {
  "use strict";

  const sections = {
    question: "本课问题",
    explanation: "图文讲解",
    example: "例题",
    practice: "随堂练习",
  };

  function create({ route, icon, html, link, button }) {
    function lessonStatus(lesson, current, completed) {
      if (current === lesson.id) return completed
        ? '<span class="outline-state"><span>当前</span><span class="outline-done">已完成</span></span>'
        : '<span class="outline-state">当前</span>';
      return completed ? `<span class="outline-state outline-done">${icon("check")}<span>已完成</span></span>` : "";
    }

    function chapterOutline(chapters, { current, completed, sidebar = false }) {
      const active = chapters.find(chapter => chapter.lessons.some(lesson => lesson.id === current));
      return `<div class="course-outline${sidebar ? " outline-sidebar" : ""}">${chapters.map((chapter, chapterIndex) => {
        const done = chapter.lessons.filter(lesson => completed[lesson.id]).length;
        const label = chapter.label || (chapter.advanced ? "选学" : String(chapterIndex + 1).padStart(2, "0"));
        const isOpen = chapter === (active || chapters[0]);
        return `<details class="outline-chapter" data-outline-chapter="${html(chapter.id)}"${isOpen ? " open" : ""}>
          <summary>
            <span class="outline-chapter-mark${chapter.advanced ? " optional" : ""}">${label}</span>
            <span class="outline-chapter-name">${html(chapter.title)}</span>
            <span class="outline-chapter-progress" aria-label="已完成 ${done} / ${chapter.lessons.length} 课">${done} / ${chapter.lessons.length} 课</span>
            ${icon("chevron", "outline-chevron")}
          </summary>
          ${chapter.handoutRoute && !sidebar ? `<p class="outline-chapter-description">${html(chapter.summary)}</p>` : ""}
          <ul class="outline-lessons">${chapter.lessons.map((lesson, index) => {
            const now = current === lesson.id;
            const done = Boolean(completed[lesson.id]);
            return `<li><a class="outline-lesson${now ? " is-current" : ""}" href="${route("lesson", lesson.id)}"${now ? ' aria-current="page"' : ""}>
              <span class="outline-number">${lesson.outlineNumber || (lesson.handout ? String(lesson.handout.number).padStart(2, "0") : chapter.advanced ? index + 1 : `${chapterIndex + 1}.${index + 1}`)}</span>
              <span class="outline-lesson-title">${html(lesson.title)}</span>${lessonStatus(lesson, current, done)}
            </a></li>`;
          }).join("")}</ul>
        </details>`;
      }).join("")}</div>`;
    }

    function completeMeter(complete, total, review) {
      const percent = total ? Math.round(100 * complete / total) : 0;
      return `<div class="continue-meter">
        <div class="continue-meter-mark" aria-hidden="true">
          <svg viewBox="0 0 116 116" fill="none"><circle cx="58" cy="58" r="49" stroke="currentColor" stroke-opacity=".13" stroke-width="2" stroke-dasharray="2 5"/><circle cx="58" cy="58" r="40" stroke="#dde1fc" stroke-width="7"/><circle cx="58" cy="58" r="40" pathLength="100" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-dasharray="${percent} 100" transform="rotate(-90 58 58)"${percent ? "" : ' visibility="hidden"'}/></svg>
          <strong>${percent}%</strong>
        </div>
        <div class="continue-meter-copy"><span>${review ? "课件复习进度" : "课程进度"}</span><strong>已完成 ${complete} / ${total} 课</strong></div>
        <progress value="${complete}" max="${Math.max(1, total)}" aria-label="课程进度"></progress>
      </div>`;
    }

    function continueCard({ course, lesson, resumed, reading, complete, total }) {
      const place = sections[reading?.section] || sections.question;
      const heading = resumed ? "继续学习" : "开始学习";
      return `<section class="continue-card" aria-labelledby="continue-heading">
        <div class="continue-copy">
          <p class="continue-kicker">${icon(resumed ? "history" : "book")}${heading}</p>
          <h1 id="continue-heading">${html(course.title)}</h1>
          ${lesson ? `<div class="continue-location">
            <div class="continue-unit">${html(lesson.chapter.title)} <span>·</span> ${lesson.handout ? html(lesson.handout.lessonLabel || `课件 ${String(lesson.handout.number).padStart(2, "0")}`) : resumed ? `第 ${lesson.index + 1} 课` : "第一课"}</div>
            <h2>${html(lesson.title)}</h2>
            <p>${resumed ? `<span>上次阅读</span> ${place}` : html(lesson.opening || lesson.intro)}</p>
          </div>
          ${link(resumed ? "继续学习" : "开始第一课", "lesson", lesson.id, "primary continue-button", "play")}` : `<p>${html(course.description)}</p>`}
        </div>
        ${completeMeter(complete, total, lesson?.handout && !course.studyPlan)}
      </section>`;
    }

    function lessonReader({ lesson, blocks, next, completed, relatedAction, sourceAction = "" }) {
      return `<article class="lesson-reader" aria-labelledby="lesson-title">
        <header class="lesson-header">
          <p class="lesson-meta">${html(lesson.chapter.title)} <span>·</span> ${lesson.handout ? html(lesson.handout.lessonLabel || `课件 ${String(lesson.handout.number).padStart(2, "0")}`) : `第 ${lesson.index + 1} 课`}</p>
          <h1 id="lesson-title">${html(lesson.title)}</h1>
        </header>
        ${sourceAction}
        ${blocks.map(([id, body]) => `<section class="panel lesson-panel reader-block" id="lesson-${id}" data-reading-id="${id}" aria-labelledby="heading-${id}">
          <h2 id="heading-${id}">${sections[id]}</h2>${body}
        </section>`).join("")}
        <footer class="lesson-footer panel">
          <div>
            <h2>课时进度</h2>
            <p id="lesson-completion">${completed ? "本课已完成。" : "完成练习后，可以标记本课并继续下一课。"}</p>
          </div>
          <div class="actions">
            <button type="button" class="button ${completed ? "secondary is-selected" : next ? "secondary" : "primary"}" aria-pressed="${completed}" data-action="complete" data-id="${html(lesson.id)}">${icon("checkCircle")}<span>${completed ? "已完成" : "标记为已完成"}</span></button>
            ${next ? button(completed ? "进入下一课" : "完成并进入下一课", "next-lesson", next.id, "primary", "play") : ""}
            ${relatedAction}
          </div>
        </footer>
      </article>`;
    }

    return { continueCard, chapterOutline, lessonReader, readingSections: sections };
  }

  window.CourseComponents = { create };
})();
