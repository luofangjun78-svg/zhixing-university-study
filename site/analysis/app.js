(() => {
  "use strict";

  const icons = {
    home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-7h6v7"/>',
    book: '<path d="M3 18V5c3.5-1.8 6.5-1.2 9 1 2.5-2.2 5.5-2.8 9-1v13c-3.5-1.8-6.5-1.2-9 1-2.5-2.2-5.5-2.8-9-1Z"/><path d="M12 6v13"/>',
    graph: '<path d="M3 3v17h18m-14-5 4-5 4 2 5-6"/><circle cx="20" cy="6" r="1"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
    pencil: '<path d="m14.5 6.5 3 3M5 19l1-4L16.2 4.8a2.1 2.1 0 0 1 3 3L9 18zM3 21h18"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 1M9 2h6m3 4 1.5-1.5"/>',
    history: '<path d="M3.3 12a8.7 8.7 0 1 1 2.2 5.8M3 7v5h5m4-5v5l3 2"/>',
    bookmark: '<path d="M6 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4z"/>',
    search: '<circle cx="10.7" cy="10.7" r="6.7"/><path d="m16 16 4.1 4.1"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    play: '<path d="M8 5v14l11-7z"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/>',
    progress: '<path d="M4 19h16M7 15v-3m5 3V8m5 7V4"/>',
    flask: '<path d="M10 3h4m-3 0v6l-5 8a2 2 0 0 0 1.7 3h8.6a2 2 0 0 0 1.7-3l-5-8V3m-4.8 11h7.6"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5zm-8 9 8 4.5 8-4.5m-16 4 8 4.5 8-4.5"/>',
    file: '<path d="M6 3h8l4 4v14H6zm8 0v5h4M9 12h6m-6 4h6"/>',
    download: '<path d="M12 3v12m-4-4 4 4 4-4M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>',
  };

  const { defaultId, courses } = window.COURSE_CATALOG;
  const requestedCourse = new URLSearchParams(location.search).get("course");
  const course = courses.find(item => item.id === requestedCourse) || courses.find(item => item.id === defaultId);
  const { chapters: baseChapters, questions, legacyQuestions, studyPlan } = course;
  const reviewChapters = course.handoutRoute?.chapters || [];
  const handouts = course.handoutRoute?.handouts || [];
  const chapters = [...reviewChapters, ...baseChapters];
  const demos = course.demos || window.MATH_DEMOS || [];
  const lessons = chapters.flatMap(chapter => chapter.lessons.map((lesson, index) => ({ ...lesson, chapter, index })));
  const reviewLessons = lessons.filter(lesson => lesson.handout);
  const baseLessons = lessons.filter(lesson => !lesson.handout);
  const primaryChapters = studyPlan ? chapters.filter(chapter => !chapter.advanced) : reviewLessons.length ? reviewChapters : baseChapters;
  const primaryLessonIds = new Set(primaryChapters.flatMap(chapter => chapter.lessons.map(lesson => lesson.id)));
  const primaryLessons = lessons.filter(lesson => primaryLessonIds.has(lesson.id));
  const recentLessonId = () => studyPlan ? state.lastLesson : reviewLessons.length ? state.lastHandoutLesson : state.lastLesson;
  const chapterById = new Map(chapters.map(chapter => [chapter.id, chapter]));
  const lessonById = new Map(lessons.map(lesson => [lesson.id, lesson]));
  const questionById = new Map([...legacyQuestions, ...questions].map(question => [question.id, question]));
  const demoById = new Map(demos.map(demo => [demo.id, demo]));
  const main = document.querySelector("#main-content");
  const searchDialog = document.querySelector("#search-dialog");
  const searchInput = document.querySelector("#search-input");
  const submitDialog = document.querySelector("#submit-dialog");
  const progress = window.CourseProgress;
  const studyTools = window.CourseStudyTools;
  const practiceProfile = window.UNIVERSITY_PRACTICE_PROFILE;
  const motion = window.StudyMotion;
  const components = window.CourseComponents.create({ route, icon, html: escapeHtml, link, button });
  const handoutUI = window.HandoutComponents.create({ route, icon, html: escapeHtml, heading, tileIcon });
  const legacyKey = studyPlan?.legacyKey || (course.id === "engineering-math" ? "engineering-math-studio-v1" : undefined);
  const mobileLayout = window.matchMedia("(max-width: 745px)");
  const categories = studyPlan?.categories || ["基础题", "计算题", "概念辨析题", "证明题", "综合应用题"];
  const coreChapters = baseChapters.filter(chapter => !chapter.advanced && chapter.id !== "advanced");
  const routeTitles = { home: "学习总览", catalog: studyPlan?.catalogTitle || (reviewLessons.length ? "课件学习路线" : "课程目录"), handouts: "课件原件", supplement: studyPlan?.supplementTitle || "拓展与原有课程", labs: "交互实验", practice: "章节练习", exams: "模拟考试", history: "练习记录", mistakes: "错题本" };
  const navGroups = [
    ["课程学习", [["home", "home"], ["catalog", "book"], ...(handouts.length ? [["handouts", "file"]] : []), ["labs", "graph"]]],
    ["练习与考试", [["practice", "pencil"], ["exams", "timer"]]],
    ["我的学习", [["history", "history"], ["mistakes", "bookmark"]]],
  ];
  let storageWorks = true;
  let state = loadState();
  let currentRoute;
  let toastTimer;
  let readingTimer;
  let restoring = false;
  let restoreFrame;

  function blankState() {
    return {
      complete: {}, lastLesson: null, lastHandoutLesson: null, attempts: [], draft: null, review: {},
      reading: {}, quickAnswers: {}, outlineCollapsed: false,
    };
  }

  function loadState() {
    try {
      const stored = progress.load(course.id, { legacyKey });
      const saved = studyPlan?.migrateState ? studyPlan.migrateState(stored) : stored;
      if (saved && Array.isArray(saved.attempts) && saved.complete && saved.review) return { ...blankState(), ...saved };
    } catch {
      storageWorks = false;
    }
    return blankState();
  }

  function save() {
    try {
      progress.save(course.id, state);
      storageWorks = true;
    } catch {
      storageWorks = false;
    }
  }

  function icon(name, className = "") {
    return `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || ""}</svg>`;
  }

  function escapeHtml(value) {
    const chars = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return String(value ?? "").replace(/[&<>"']/g, char => chars[char]);
  }

  function math(content, tag = "div", extra = "") {
    return `<${tag} class="math ${extra}">${escapeHtml(content)}</${tag}>`;
  }

  function paragraphs(content) {
    return (Array.isArray(content) ? content : [content]).map(line => math(line, "p")).join("");
  }

  function steps(items, ordered = true) {
    const list = ordered ? "ol" : "ul";
    return `<${list}>${items.map(item => math(item, "li")).join("")}</${list}>`;
  }

  function disclosure(label, html, open = false) {
    return `<details class="disclosure"${open ? " open" : ""}><summary>${label}</summary><div class="detail-content">${html}</div></details>`;
  }

  function typeset(root) {
    if (!window.renderMathInElement) return;
    for (const item of root.querySelectorAll(".math")) {
      if (item.dataset.formatted) continue;
      window.renderMathInElement(item, {
        delimiters: [
          { left: "\\[", right: "\\]", display: true },
          { left: "\\(", right: "\\)", display: false },
          { left: "$$", right: "$$", display: true },
        ],
        throwOnError: false,
        strict: "ignore",
      });
      item.dataset.formatted = "1";
    }
  }

  function route(name, id = "") {
    return `#${name}${id ? "/" + encodeURIComponent(id) : ""}`;
  }

  function getRoute() {
    const raw = location.hash.slice(1);
    const [name, slug, page] = (studyPlan ? raw.replace(/^\//, "") : raw).split("/");
    try {
      const parsed = { name: name || "home", id: decodeURIComponent(slug || ""), page: Number(page || 1) };
      if (!studyPlan || !raw.startsWith("/")) return parsed;
      const mapped = studyPlan.legacyRoute(parsed);
      const next = route(mapped.name, mapped.id);
      if (next !== location.hash) history.replaceState(history.state, "", next);
      return mapped;
    } catch {
      return { name: "missing", id: "" };
    }
  }

  function go(name, id) {
    const next = route(name, id);
    if (next === location.hash) render(true);
    else location.hash = next;
  }

  function link(label, name, id = "", theme = "secondary", glyph = "") {
    return `<a class="button ${theme}" href="${route(name, id)}">${glyph ? icon(glyph) : ""}${escapeHtml(label)}</a>`;
  }

  function button(label, action, id = "", theme = "secondary", glyph = "") {
    return `<button type="button" class="button ${theme}" data-action="${action}" data-id="${escapeHtml(id)}">${glyph ? icon(glyph) : ""}<span>${escapeHtml(label)}</span></button>`;
  }

  function badge(label, color = "") {
    return `<span class="badge ${color}">${escapeHtml(label)}</span>`;
  }

  function tileIcon(glyph, color = "") {
    return `<span class="tile-icon ${color}">${icon(glyph)}</span>`;
  }

  function heading(title, desc = "", kicker = "", actions = "") {
    return `<div class="page-head">${kicker ? `<span class="meta-label">${escapeHtml(kicker)}</span>` : ""}<h1>${escapeHtml(title)}</h1>${desc ? `<p>${escapeHtml(desc)}</p>` : ""}${actions ? `<div class="actions">${actions}</div>` : ""}</div>`;
  }

  function sectionHeading(title, desc = "", aside = "") {
    return `<div class="section-head"><div><h2>${escapeHtml(title)}</h2>${desc ? `<p>${escapeHtml(desc)}</p>` : ""}</div>${aside}</div>`;
  }

  function empty(title, desc, action = "") {
    return `<div class="empty"><h2>${escapeHtml(title)}</h2><p>${escapeHtml(desc)}</p>${action}</div>`;
  }

  function countComplete(selected = primaryLessons) {
    return selected.filter(lesson => state.complete[lesson.id]).length;
  }

  function reviewList() {
    return Object.entries(state.review)
      .filter(([id, entry]) => questionById.has(id) && (entry.missed || entry.favorite))
      .sort((a, b) => (b[1].updated ?? 0) - (a[1].updated ?? 0));
  }

  function groupForPage(name) {
    return { chapter: "catalog", lesson: "catalog", handout: "handouts", lab: "labs", session: state.draft?.kind === "exam" ? "exams" : "practice", result: "history", question: "practice" }[name] || name;
  }

  function renderSidebar() {
    const nav = document.querySelector("#sidebar-nav");
    const selected = currentRoute.name === "lesson" ? lessonById.get(currentRoute.id) : null;
    const section = groupForPage(currentRoute.name);
    const missed = reviewList().filter(([, entry]) => entry.missed && !entry.resolved).length;
    if (selected) {
      nav.setAttribute("aria-label", "章节目录");
      nav.innerHTML = `<a class="outline-home" href="${route("home")}">${icon("home")}学习总览</a>
        <h2 class="outline-sidebar-heading">章节目录</h2>
        ${components.chapterOutline(selected.handout ? reviewChapters : baseChapters, { current: selected.id, completed: state.complete, sidebar: true })}
        ${handouts.length ? `<a class="outline-home" href="#handouts">${icon("file")}课件原件</a>` : ""}`;
    } else {
      nav.setAttribute("aria-label", "学习导航");
      nav.innerHTML = navGroups.map(([label, links]) => `<div class="nav-group"><span class="nav-caption">${label}</span>
        ${links.map(([key, glyph]) => `<a class="nav-link${section === key ? " active" : ""}" href="${route(key)}"${section === key ? ' aria-current="page"' : ""}>${icon(glyph)}<span>${routeTitles[key]}</span>${key === "mistakes" && missed ? `<span class="nav-count">${missed}</span>` : ""}</a>`).join("")}</div>`).join("");
    }
    const visibleLessons = studyPlan ? selected?.chapter.advanced ? baseLessons.filter(lesson => lesson.chapter.advanced) : primaryLessons : selected && !selected.handout ? baseLessons : primaryLessons;
    const complete = countComplete(visibleLessons);
    const percent = visibleLessons.length ? Math.round(100 * complete / visibleLessons.length) : 0;
    document.querySelector("#sidebar-progress").innerHTML = `
      <div class="progress-heading"><span>${visibleLessons === reviewLessons ? "课件复习进度" : "课程进度"}</span>${icon("progress")}</div>
      <div class="progress-track" role="progressbar" aria-label="课程完成度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><span style="width:${percent}%"></span></div>
      <div class="progress-tally"><span>已完成 ${complete} / ${visibleLessons.length} 课</span><b>${percent}%</b></div>
      ${storageWorks ? "" : '<p class="storage-note">浏览器存储不可用，刷新后可能丢失进度。</p>'}`;
  }

  function breadcrumbs(page) {
    const labels = [["学习空间", "home", ""], ...page.crumbs];
    document.querySelector("#breadcrumbs").innerHTML = labels.map(([label, name, id], index) => {
      const current = index === labels.length - 1;
      return current ? `<span aria-current="page">${escapeHtml(label)}</span>` : `<a href="${route(name, id)}">${escapeHtml(label)}</a>`;
    }).join(icon("chevron"));
    document.title = `${labels.at(-1)[0]} · ${course.title}`;
  }

  function catalogBlocks(current, supplementary = false) {
    const chosen = supplementary ? studyPlan ? chapters.filter(chapter => chapter.advanced) : baseChapters : primaryChapters;
    const hasRoute = chosen === reviewChapters;
    const title = supplementary ? routeTitles.supplement : routeTitles.catalog;
    const first = reviewLessons[0]?.handout.number;
    const last = reviewLessons.at(-1)?.handout.number;
    const caption = studyPlan ? (supplementary ? studyPlan.supplementCaption : studyPlan.catalogCaption) : supplementary ? "打开原有课时，深入学习积分方法、多元微积分和进阶专题。"
      : hasRoute ? `按课件 ${String(first).padStart(2, "0")}—${String(last).padStart(2, "0")} 的授课顺序复习。每课可先读原件重点页，再用随堂题自测。`
      : "按顺序学习，或直接选择要复习的课时。";
    const outlineOptions = { current, completed: state.complete };
    const outline = studyPlan?.phases && !supplementary
      ? studyPlan.phases.map(phase => {
          const list = chosen.filter(chapter => chapter.phase === phase.id);
          return `<div class="study-phase"><h3>${escapeHtml(phase.title)}</h3>${components.chapterOutline(list, outlineOptions)}</div>`;
        }).join("")
      : studyPlan && !supplementary ? [
      ["已学内容复习", chosen.filter(chapter => chapter.handoutRoute)],
      ["后续课程", chosen.filter(chapter => !chapter.handoutRoute)],
    ].map(([label, group]) => `<div class="study-phase"><h3>${label}</h3>${components.chapterOutline(group, outlineOptions)}</div>`).join("") : components.chapterOutline(chosen, outlineOptions);
    const aside = `<span class="outline-summary">${chosen.length} ${hasRoute ? "个阶段" : "个章节"} · ${chosen.reduce((total, chapter) => total + chapter.lessons.length, 0)} 课</span>`;
    return `<section class="dashboard-outline" aria-labelledby="course-outline-heading">
      <div class="section-head"><div><h2 id="course-outline-heading">${title}</h2><p>${caption}</p></div>${aside}</div>
      ${outline}
      ${(hasRoute || studyPlan && !studyPlan.phases && !supplementary) ? `<p class="route-support"><a class="inline-link" href="#supplement">${escapeHtml(routeTitles.supplement)}</a><a class="inline-link" href="#handouts">课件原件</a></p>` : ""}
    </section>`;
  }

  function home() {
    const recent = lessonById.get(recentLessonId());
    const lesson = recent || primaryLessons[0];
    return { crumbs: [[routeTitles.home]], html: `
      ${components.continueCard({ course, lesson, resumed: Boolean(recent), reading: state.reading[lesson?.id], complete: countComplete(), total: primaryLessons.length })}
      ${state.draft ? `<div class="home-draft">${draftNotice()}</div>` : ""}
      ${handouts.length ? `<section class="handout-guide" aria-label="课件原件">${tileIcon("file")}
        <div class="guide-copy"><h2>课件原件</h2><p>${handouts.length} 份授课 PDF${studyPlan?.phases ? `，共 ${handouts.reduce((sum, h) => sum + h.pages, 0)} 页。支持逐页预览和下载。` : "。可逐页对照，也可打开或下载原文件。"}</p></div>
        ${link("打开课件库", "handouts", "", "secondary compact")}</section>` : ""}
      ${studyPlan?.highlights || ""}${catalogBlocks(recent?.id || "")}` };
  }

  function chapterPage(chapter) {
    const next = chapter.lessons.find(lesson => !state.complete[lesson.id]) || chapter.lessons[0];
    const actions = (next ? link(chapter.handoutRoute && !studyPlan?.phases ? "开始复习" : "进入课程", "lesson", next.id, "primary", "play") : "")
      + link("本章练习", "practice", chapter.id, "secondary", "pencil")
      + (chapter.handoutRoute ? link("课件原件", "handouts", "", "secondary", "file") : "");
    const chapterType = studyPlan?.phases ? studyPlan.phases.find(item => item.id === chapter.phase)?.title : studyPlan ? (chapter.advanced ? "应用与进阶 · 选学" : chapter.handoutRoute ? "已学内容复习" : "后续课程") : chapter.handoutRoute ? `第 ${reviewChapters.indexOf(chapter) + 1} 阶段`
      : chapter.advanced || chapter.id === "advanced" ? "进阶选学" : `第 ${coreChapters.indexOf(chapter) + 1} 章`;
    const directory = studyPlan ? chapter.advanced ? "supplement" : "catalog" : chapter.handoutRoute ? "catalog" : "supplement";
    return { crumbs: [[routeTitles[directory], directory], [chapter.title]], html: `
      ${heading(chapter.title, chapter.summary, chapterType, actions)}
      <section class="chapter-list"><div class="section-head"><h2>章节小课</h2><span class="meta-label">${countComplete(chapter.lessons)} / ${chapter.lessons.length} 已完成</span></div>
      <div class="stack">${chapter.lessons.map((lesson, index) => `<a class="list-row" href="${route("lesson", lesson.id)}">
        <span class="item-no">${String(index + 1).padStart(2, "0")}</span><span class="row-content"><strong>${escapeHtml(lesson.title)}</strong>${math(lesson.intro, "small")}</span>${state.complete[lesson.id] ? badge("已完成", "good") : ""}</a>`).join("")}</div></section>` };
  }

  function domainFigure() {
    const caption = String.raw`圆弧的横向投影是 \([-\sqrt2,\sqrt2]\)，纵向投影是 \([0,\sqrt2]\)。虚线与圆弧交于两点，同一个输出可能来自两个输入。限制在右半支后，每个输出只有一个来源。`;
    return `<figure class="lesson-figure">
      <svg viewBox="0 0 450 210" role="img" aria-labelledby="domain-figure-title" fill="none">
        <title id="domain-figure-title">上半圆与两条投影。中间的虚线穿过圆弧两次。</title>
        <path d="M82 145h285m-143-111v128m137-21 6 4-6 4m-141-109 4-6 4 6" stroke="#728099" stroke-width="1.5"/>
        <path d="M126 145a98 98 0 0 1 196 0Z" fill="#e8eaff"/>
        <path d="M126 145a98 98 0 0 1 196 0" stroke="#4c50db" stroke-width="3"/>
        <path d="M108 92h232" stroke="#777dc4" stroke-width="1.5" stroke-dasharray="6 6"/>
        <g fill="#4c50db" stroke="#fff" stroke-width="1.5"><circle cx="141.56" cy="92" r="4.5"/><circle cx="306.44" cy="92" r="4.5"/></g>
        <path d="M126 148v27m196-27v27m-196-2h196m-196-4v8m196-8v8m-98-32h126m-126-98h126m-4 0v98m-4-98h8m-8 98h8" stroke="#646bcc" stroke-width="1.35" stroke-opacity=".8"/>
        <g fill="#3c4870" font-size="16" font-family="system-ui, sans-serif">
          <text x="373" y="151">x</text><text x="225" y="26">y</text><text x="218" y="164">0</text>
          <text x="111" y="200">−√2</text><text x="310" y="200">√2</text><text x="355" y="52">√2</text>
          <text x="209" y="197">定义域</text><text x="354" y="83">值域</text>
        </g>
      </svg>
      ${math(caption, "figcaption")}
    </figure>`;
  }

  function lessonPage(lesson) {
    const chapter = lesson.chapter;
    const sequence = studyPlan ? chapter.advanced ? baseLessons.filter(item => item.chapter.advanced) : primaryLessons : lesson.handout ? reviewLessons : baseLessons;
    const next = sequence[sequence.indexOf(lesson) + 1];
    const demo = demoById.get(lesson.demo);
    const related = questions.filter(question => question.lesson === lesson.id);
    const revised = related.find(question => question.type === "choice") || related[0];
    const quickQuestion = revised || lesson.quickExercise
      || legacyQuestions.find(question => question.lesson === lesson.id && question.type === "choice");
    const quickKey = revised?.id || lesson.id;
    const lessonTip = lesson.exercise.mistake || lesson.pitfalls;
    const completed = Boolean(state.complete[lesson.id]);
    const openPages = state.reading[lesson.id]?.openPages;
    const workshop = lesson.handout && lesson.workshop?.length
      ? '<div class="lesson-workshop"><h3>按课件复习</h3>' + lesson.workshop.map(({ page, title, steps: solution }) =>
        disclosure(escapeHtml(`第 ${page} 页起 · ${title}`), steps(solution) +
          `<a class="inline-link" href="#handout/${String(lesson.handout.number).padStart(2, "0")}/${page}">查看第 ${page} 页${escapeHtml(studyPlan?.workshopPageLabel || "原题")}</a>`,
          Array.isArray(openPages) && openPages.includes(page))
      ).join("") + "</div>" + (lesson.homework ? "<h3>课件作业</h3>" + paragraphs(lesson.homework) : "")
      : "";
    const explanation = `<div id="lesson-audio"></div>
      <div class="lesson-article">
        <h3>${escapeHtml(studyPlan?.definitionTitle || "严格定义与符号")}</h3>${paragraphs(lesson.definition)}
        <h3>直观理解</h3>${paragraphs(lesson.intuition)}
        ${lesson.id === "function-domain" ? domainFigure() : ""}
        ${demo ? '<div id="lesson-demo"></div>' : ""}
        <h3>${escapeHtml(studyPlan?.conditionTitle || "适用条件")}</h3>${paragraphs(lesson.conditions)}
        ${workshop}
      </div>`;
    const additionalExercise = lesson.handout && lesson.exercise.prompt !== quickQuestion?.prompt
      ? disclosure("课件配套例解", paragraphs(lesson.exercise.prompt) + disclosure("查看提示", paragraphs(lesson.exercise.hint)) + disclosure("查看分步解析", steps(lesson.exercise.steps)))
      : "";
    const blocks = [
      ["question", `<p class="opening-question">${escapeHtml(lesson.opening || lesson.title)}</p>${paragraphs(lesson.intro)}`],
      ["explanation", explanation],
      ["example", paragraphs(lesson.example.prompt) + disclosure("分步推导", steps(lesson.example.steps), true) + disclosure("易错点", steps(lesson.pitfalls, false))],
      ["practice", '<div id="lesson-quick-exercise"></div>' + additionalExercise],
    ];
    const relatedAction = link("章节练习", "practice", chapter.id, "tertiary", "pencil");
    const directory = studyPlan ? chapter.advanced ? "supplement" : "catalog" : lesson.handout ? "catalog" : "supplement";
    const sourceAction = lesson.handout ? handoutUI.lessonSources(lesson) : "";
    return { crumbs: [[routeTitles[directory], directory], [chapter.title, "chapter", chapter.id], [lesson.title]],
      html: components.lessonReader({ lesson, blocks, next, completed, relatedAction, sourceAction }),
      mount: () => {
        studyTools.mountAudio(document.querySelector("#lesson-audio"), lesson.transcript);
        if (demo) demo.render(document.querySelector("#lesson-demo"));
        studyTools.mountExercise(document.querySelector("#lesson-quick-exercise"), {
          exercise: revised?.type === "written" ? revised : { ...lesson.exercise, mistake: lessonTip },
          question: quickQuestion,
          record: state.quickAnswers[quickKey],
          onSave: record => {
            state.quickAnswers[quickKey] = record;
            save();
          },
          typeset,
        });
      },
    };
  }

  const demoIcons = { sequence: "progress", "one-sided": "graph", epsilon: "grid", secant: "pencil", derivative: "graph", riemann: "grid", gradient: "layers", "double-integral": "layers" };

  function labIndex() {
    return { crumbs: [[routeTitles.labs]], html: `${heading("交互实验", studyPlan?.labCaption || "拖动图上的点或使用滑块，观察定义和计算结果如何随参数变化。")}
      <div class="lab-grid">${demos.map(demo => `<article class="panel lab-card">${tileIcon(demoIcons[demo.id] || "flask")}<h2>${escapeHtml(demo.title)}</h2>${math(demo.description, "p")}${link("打开实验", "lab", demo.id, "tertiary compact")}</article>`).join("")}</div>` };
  }

  function labPage(demo) {
    const related = lessons.filter(lesson => lesson.demo === demo.id);
    return { crumbs: [[routeTitles.labs, "labs"], [demo.title]], html: `${heading(demo.title)}
      <section class="lab-host">${math(demo.description, "p", "notice")}<div id="lab-host"></div>
      ${related.length ? `<div class="reader-end">${related.map(lesson => link(`课程 · ${lesson.title}`, "lesson", lesson.id, "secondary", "book")).join("")}</div>` : ""}</section>`,
      mount: () => demo.render(document.querySelector("#lab-host")) };
  }
  const examModes = studyPlan?.exams || [
    { id: "midterm", title: "期中模拟", minutes: 45, chapters: ["limits", "continuity", "derivatives"], selection: [[0, 2], [1, 4], [2, 3, 5]], detail: "函数与极限、连续性、一元函数微分学。" },
    { id: "final", title: "期末综合模拟", minutes: 90, chapters: ["limits", "continuity", "derivatives", "integrals", "multivariable"], selection: [[1, 5], [0, 2], [1, 5], [2, 3, 5], [0, 3, 4]], detail: "覆盖五个核心章节，包含一元和多元积分。" },
    { id: "extended", title: "进阶选学模拟", minutes: 35, chapters: ["advanced"], detail: "复习曲线积分与曲面积分、级数和常微分方程。" },
  ];

  function getExamQuestions(mode) {
    return mode.chapters.flatMap((chapterId, index) => {
      const pool = questions.filter(question => question.chapter === chapterId);
      return mode.selection ? mode.selection[index].map(position => pool[position]).filter(Boolean) : pool;
    });
  }

  function draftNotice() {
    return !state.draft ? "" : `<p class="notice">你的「${escapeHtml(state.draft.title)}」还在进行中。 <a class="inline-link" href="#session">继续作答</a></p>`;
  }

  function questionType(question) {
    return question.type === "choice" ? "单选 · 自动评分" : "主观题 · 对照评分";
  }

  function questionRow(question, right) {
    return `<article class="list-row question-line" data-study-result="${escapeHtml(question.id)}">
      ${tileIcon(question.type === "choice" ? "grid" : "pencil")}
      <div class="row-content"><div class="question-tag-line">${badge(question.category)}<span>${escapeHtml(chapterById.get(question.chapter)?.title)}</span><span>·</span><span>${questionType(question)}</span></div>
      ${math(question.prompt)}</div>
      <div class="row-action">${right}</div></article>`;
  }

  function practicePage(chapterId) {
    const selectedChapter = chapterById.get(chapterId);
    return { crumbs: [[routeTitles.practice]], html: `
      ${heading("章节练习", "按章节或题型挑选题目，提交后查看答案、步骤和关联知识点。")}
      ${draftNotice()}
      <div class="filter-bar"><label class="field">章节<select id="chapter-filter"><option value="">全部章节</option>${chapters.map(chapter => `<option value="${chapter.id}"${selectedChapter === chapter ? " selected" : ""}>${escapeHtml(chapter.title)}</option>`).join("")}</select></label>
      <label class="field">题型<select id="category-filter"><option value="">全部题型</option>${categories.map(category => `<option>${category}</option>`).join("")}</select></label>
      ${button("练习当前题组", "start-filter", "", "primary", "pencil")}</div>
      ${sectionHeading("原创题库", practiceProfile.explanation, '<span id="question-count" class="meta-label" aria-live="polite"></span>')}
      <p id="chapter-practice-profile" class="muted" aria-live="polite"></p>
      <div class="stack" id="practice-list"></div>`, mount: updatePractice };
  }

  function filteredQuestions() {
    const chapter = document.querySelector("#chapter-filter")?.value;
    const category = document.querySelector("#category-filter")?.value;
    return questions.filter(question => (!chapter || question.chapter === chapter) && (!category || question.category === category));
  }

  function updatePractice() {
    const list = document.querySelector("#practice-list");
    const pool = filteredQuestions();
    const chapter = document.querySelector("#chapter-filter").value;
    const profile = practiceProfile.summarize(questions.filter(question => !chapter || question.chapter === chapter));
    document.querySelector("#chapter-practice-profile").textContent = profile?.label || "";
    const markup = pool.length ? pool.map(question => questionRow(question, link("做题", "question", question.id, "tertiary compact"))).join("") : empty("没有匹配的题目", "可切换章节或题型后继续筛选。");
    if (motion) motion.replaceResults(list, markup);
    else list.innerHTML = markup;
    document.querySelector("#question-count").textContent = `${pool.length} 道题`;
    document.querySelector('[data-action="start-filter"]').disabled = !pool.length;
    typeset(list);
  }

  function questionPage(question) {
    const lesson = lessonById.get(question.lesson);
    const actions = button("开始作答", "start-single", question.id, "primary", "pencil")
      + (lesson ? link("查看知识点", "lesson", lesson.id, "secondary", "book") : "");
    return { crumbs: [[routeTitles.practice, "practice"], ["原创练习"]], html: `
      ${heading(question.category, "", questionType(question), actions)}${draftNotice()}<article class="panel question"><div class="question-tag-line">${badge("原创练习")}<span>${escapeHtml(chapterById.get(question.chapter)?.title)} · ${question.points} 分</span></div>
      ${math(question.prompt, "p", "question-prompt")}</article>` };
  }

  function examsPage() {
    return { crumbs: [[routeTitles.exams]], html: `${heading("模拟考试", "试卷由原创题组成。开始后持续计时，到时自动交卷。")}
      ${draftNotice()}<div class="exam-grid">${examModes.map(mode => {
        const pool = getExamQuestions(mode);
        const total = pool.reduce((sum, question) => sum + question.points, 0);
        return `<article class="panel exam-card">${tileIcon("timer", mode.id === "final" ? "green" : "")}<h2>${mode.title}</h2><p>${mode.detail}</p>
          <div class="question-tag-line">${badge(`${mode.minutes} 分钟`)}${badge(`${pool.length} 题 · ${total} 分`)}</div>
          ${pool.length ? button("开始考试", "start-exam", mode.id, "primary compact") : ""}</article>`;
      }).join("")}</div><div class="notice" style="margin-top:14px">交卷后查看客观题得分和逐题解析。主观题按评分要点自评。</div>` };
  }

  function startDraft(kind, title, pool, minutes) {
    if (state.draft) {
      go("session");
      showToast("已回到进行中的答卷。交卷后可以开始新的练习。");
      return;
    }
    if (!pool.length) return;
    const now = Date.now();
    state.draft = {
      id: `${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      kind, title, questionIds: pool.map(question => question.id),
      answers: {}, started: now, deadline: minutes ? now + minutes * 60000 : null,
    };
    save();
    go("session");
  }

  function sessionQuestions(run) {
    return run.questionIds.map(id => questionById.get(id)).filter(Boolean);
  }

  function hasAnswer(run, question) {
    const answer = run.answers[question.id];
    return question.type === "choice" ? Number.isInteger(answer) : Boolean(answer?.trim());
  }

  function expired(run) {
    return Boolean(run?.deadline && run.deadline <= Date.now());
  }

  function runningPage(run) {
    const pool = sessionQuestions(run);
    const exam = run.kind === "exam";
    return { crumbs: [[exam ? routeTitles.exams : routeTitles.practice, exam ? "exams" : "practice"], [run.title]], html: `
      <div class="session">${heading(run.title, exam ? "作答会自动保存，刷新后可以继续，倒计时持续进行。" : "不限时，可随时查看提示。交卷后查看完整解答。", "原创题")}
      <div class="session-progress"><span id="answer-count"></span><span class="timer" id="exam-timer"></span>${button("提交答卷", "submit-run", "", "primary compact", "check")}</div>
      <ol class="question-index" aria-label="跳转题目">${pool.map((question, index) => `<li><button type="button" data-scroll="question-${question.id}" data-qindex="${question.id}" aria-label="第 ${index + 1} 题">${index + 1}</button></li>`).join("")}</ol>
      ${pool.map((question, index) => {
        const entry = run.answers[question.id];
        const form = question.type === "choice"
          ? `<div class="options" role="radiogroup" aria-labelledby="prompt-${question.id}">${question.options.map((option, answerIndex) => `<label class="option"><input type="radio" name="answer-${question.id}" data-answer="${question.id}" value="${answerIndex}"${entry === answerIndex ? " checked" : ""}><span aria-hidden="true">${String.fromCharCode(65 + answerIndex)}.</span>${math(option, "span")}</label>`).join("")}</div>`
          : `<label class="field" for="answer-${question.id}">输入计算步骤或证明<textarea class="written" id="answer-${question.id}" data-answer="${question.id}" placeholder="可用普通文字或数学表达式作答" maxlength="8000">${escapeHtml(entry)}</textarea></label>`;
        return `<article id="question-${question.id}" class="panel question">
        <h2>第 ${index + 1} 题 · ${question.points} 分</h2><div class="question-tag-line">${badge(question.category)}<span>${questionType(question)}</span></div>
        <div id="prompt-${question.id}">${math(question.prompt, "p", "question-prompt")}</div>${form}${exam ? "" : disclosure("显示提示", paragraphs(question.hint))}</article>`;
      }).join("")}</div>`, mount: () => { refreshAnswerCount(); updateTimer(); } };
  }

  function refreshAnswerCount() {
    const counter = document.querySelector("#answer-count");
    if (!counter || !state.draft) return;
    const pool = sessionQuestions(state.draft);
    const answered = pool.filter(question => hasAnswer(state.draft, question)).length;
    counter.textContent = `已答 ${answered} / ${pool.length} 题`;
    for (const index of document.querySelectorAll("[data-qindex]")) {
      const question = questionById.get(index.dataset.qindex);
      const isAnswered = hasAnswer(state.draft, question);
      index.dataset.answered = isAnswered;
      index.setAttribute("aria-label", `第 ${index.textContent} 题，${isAnswered ? "已答" : "未答"}`);
    }
  }

  function updateTimer() {
    const run = state.draft;
    if (!run?.deadline) return;
    const left = Math.ceil((run.deadline - Date.now()) / 1000);
    if (left <= 0) {
      submitDraft(true);
      return;
    }
    const timer = document.querySelector("#exam-timer");
    if (timer) {
      const minutes = Math.floor(left / 60);
      const seconds = String(left % 60).padStart(2, "0");
      timer.textContent = `剩余 ${String(minutes).padStart(2, "0")}:${seconds}`;
      timer.classList.toggle("urgent", left < 120);
    }
  }

  function scoreOf(attempt, question) {
    if (question.type === "choice") return attempt.answers[question.id] === question.correct ? question.points : 0;
    const selections = attempt.scores[question.id];
    if (!Array.isArray(selections) || question.rubric.some((_, index) => !Number.isInteger(selections[index]))) return null;
    return selections.reduce((sum, score) => sum + score, 0);
  }

  function scoresFor(attempt) {
    return sessionQuestions(attempt).reduce((total, question) => {
      const score = scoreOf(attempt, question);
      total.points += question.points;
      if (score === null) total.pending += question.points;
      else total[question.type === "choice" ? "automatic" : "reviewed"] += score;
      return total;
    }, { points: 0, automatic: 0, reviewed: 0, pending: 0 });
  }

  function updateReview(questionId, wrong, time) {
    const review = state.review[questionId] || {};
    if ((review.lastScored ?? 0) > time) return;
    if (!wrong && !review.missed && !review.favorite) return;
    state.review[questionId] = { ...review, missed: wrong || Boolean(review.missed), resolved: !wrong, updated: Date.now(), lastScored: time };
  }

  function submitDraft(expired) {
    if (!state.draft) return;
    if (submitDialog.open) submitDialog.close("expired");
    const attempt = { ...state.draft, submitted: Date.now(), expired, scores: {} };
    for (const question of sessionQuestions(attempt)) {
      const score = scoreOf(attempt, question);
      if (score !== null) updateReview(question.id, score < question.points, attempt.submitted);
    }
    state.attempts.unshift(attempt);
    state.draft = null;
    save();
    go("result", attempt.id);
    if (expired) showToast("时间到，答卷已自动提交。");
  }

  function reviewBadge(question, attempt) {
    const score = scoreOf(attempt, question);
    if (score === null) return badge("待自评", "warn");
    if (score === question.points) return badge(`${score} / ${question.points} 分`, "good");
    return badge(`${score} / ${question.points} 分`, "error");
  }

  function resultSummary(attempt) {
    const { points, automatic, reviewed, pending } = scoresFor(attempt);
    const automaticTotal = sessionQuestions(attempt).filter(q => q.type === "choice").reduce((sum, q) => sum + q.points, 0);
    const selfTotal = points - automaticTotal - pending;
    return `<h2>${pending ? "目前得分" : "本次得分"} ${automatic + reviewed} / ${points}</h2>
      <p>客观题 ${automatic} / ${automaticTotal} 分${selfTotal ? ` · 主观题已自评 ${reviewed} / ${selfTotal} 分` : ""}${pending ? ` · 还有 ${pending} 分待自评` : ""}</p>`;
  }

  function renderRubric(question, attempt) {
    return `<div class="rubric"><strong>按评分要点自评</strong>${question.rubric.map((part, index) => {
      const selection = attempt.scores[question.id]?.[index];
      const options = Array.from({ length: part.points + 1 }, (_, score) => `<option value="${score}"${score === selection ? " selected" : ""}>${score} 分</option>`).join("");
      return `<label>${math(part.text, "span")}<select data-score="${question.id}" data-criterion="${index}" aria-label="第 ${index + 1} 项评分，满分 ${part.points} 分"><option value="">待评分</option>${options}</select></label>`;
    }).join("")}</div>`;
  }

  function resultPage(attempt) {
    return { crumbs: [[routeTitles.history, "history"], ["答卷结果"]], html: `
      <div class="session">${heading(attempt.title, attempt.expired ? "本次答卷因计时结束自动提交。" : "答卷已保存，主观题可根据评分要点填写分数。", "答卷结果")}
      <section class="panel result-summary" id="result-summary" aria-live="polite">${resultSummary(attempt)}</section>
      ${sessionQuestions(attempt).map((question, index) => {
        const lesson = lessonById.get(question.lesson);
        const favorite = Boolean(state.review[question.id]?.favorite);
        const answer = attempt.answers[question.id];
        const userAnswer = question.type === "choice"
          ? hasAnswer(attempt, question) ? math(question.options[answer], "span") : "未作答"
          : hasAnswer(attempt, question) ? `<div class="written-answer">${escapeHtml(answer)}</div>` : "未作答";
        const reference = question.type === "choice" ? `<p><strong>正确选项</strong> ${String.fromCharCode(65 + question.correct)}. ${math(question.options[question.correct], "span")}</p>` : "";
        return `<article class="panel question" id="result-${question.id}">
          <div class="result-head"><h2>第 ${index + 1} 题 · ${question.category}</h2><span data-score-label="${question.id}">${reviewBadge(question, attempt)}</span></div>
          ${math(question.prompt, "p", "question-prompt")}
          <div class="submitted-answer"><strong>你的作答</strong> ${userAnswer}</div>
          ${disclosure("参考答案与分步解析", reference + steps(question.steps), true)}
          <div class="notice warning result-cause" data-cause="${question.id}"${scoreOf(attempt, question) === question.points ? " hidden" : ""}>
            <strong>${question.type === "choice" && !hasAnswer(attempt, question) ? "未作答 · 可先复习" : "可核对的常见错因"}</strong>
            ${math(question.mistake, "p")}</div>
          ${question.type === "written" ? `<p class="muted">${studyPlan?.phases ? "如果你的表述或解法不同，请结合题设、推理过程和评分要点" : "如果你的表达式或解法不同，请结合定义域、等价变形和评分要点"}人工核对。</p>${renderRubric(question, attempt)}` : ""}
          <div class="result-tools">${button(favorite ? "已收藏" : "收藏此题", "favorite", question.id, `secondary compact${favorite ? " is-selected" : ""}`, "bookmark")}
          ${lesson ? `<a class="inline-link" href="${route("lesson", lesson.id)}">知识点 · ${escapeHtml(lesson.title)}</a>` : ""}</div>
        </article>`;
      }).join("")}<div class="actions">${link("返回练习记录", "history", "", "secondary", "history")}${link("打开错题本", "mistakes", "", "tertiary", "bookmark")}</div></div>` };
  }

  function historyPage() {
    const formatter = new Intl.DateTimeFormat("zh-CN", { dateStyle: "medium", timeStyle: "short" });
    const archive = studyPlan && Array.isArray(state.results) ? state.results.filter(item => Number.isFinite(item?.when)) : [];
    const archiveList = archive.length ? disclosure("旧版答卷记录 · " + archive.length + " 份",
      "<ul>" + archive.map(item => "<li>" + escapeHtml(item.title || "旧版练习") + " · " +
        escapeHtml(formatter.format(item.when)) + "</li>").join("") + "</ul>") : "";
    const rows = state.attempts.map(attempt => {
      const { points, reviewed, automatic, pending } = scoresFor(attempt);
      return `<a class="list-row" href="${route("result", attempt.id)}">${tileIcon(attempt.kind === "exam" ? "timer" : "pencil")}<div class="row-content">
        <strong>${escapeHtml(attempt.title)}</strong><small class="history-date">${formatter.format(attempt.submitted)} · ${sessionQuestions(attempt).length} 题${attempt.expired ? " · 到时交卷" : ""}</small></div>
        ${badge(`${automatic + reviewed} / ${points} 分${pending ? " · 待自评" : ""}`, pending ? "warn" : "good")}</a>`;
    }).join("");
    return { crumbs: [[routeTitles.history]], html: `${heading("练习记录", "查看提交过的答卷和自评结果。记录保存在当前浏览器。")}
      ${draftNotice()}${archiveList}${rows ? `<div class="stack">${rows}</div>` : empty("还没有答卷", "完成并提交一次练习或考试后，记录会显示在这里。", link("开始章节练习", "practice", "", "primary"))}` };
  }

  function mistakesPage(filter) {
    const entries = reviewList().filter(([, entry]) => {
      if (filter === "saved") return Boolean(entry.favorite);
      if (filter === "open") return entry.missed && !entry.resolved;
      return true;
    });
    const filters = [["", "全部"], ["open", "待复习"], ["saved", "已收藏"]];
    return { crumbs: [[routeTitles.mistakes]], html: `${heading("错题本", "客观题失分或主观题自评失分后会记录在这里。你也可以主动收藏。")}
      ${draftNotice()}<nav class="actions filter-bar" aria-label="错题筛选">${filters.map(([value, label]) => `<a class="button compact secondary${filter === value ? " is-selected" : ""}" href="${route("mistakes", value)}"${filter === value ? ' aria-current="page"' : ""}>${label}</a>`).join("")}</nav>
      ${entries.length ? `<div class="stack">${entries.map(([id, entry]) => questionRow(questionById.get(id), `<div class="review-actions">${entry.missed ? badge(entry.resolved ? "已重做通过" : "待复习", entry.resolved ? "good" : "warn") : badge("已收藏")}
          ${button("重做", "redo", id, "tertiary compact")}${button(entry.favorite ? "取消收藏" : "收藏", "favorite", id, "secondary compact")}
          ${entry.missed ? button("移出错题", "remove-missed", id, "secondary compact") : ""}</div>`)).join("")}</div>`
        : empty("这里还没有题目", "练习交卷后，可以在逐题解析里收藏题目。", link("进入章节练习", "practice", "", "primary"))}` };
  }

  function missingPage() {
    return { crumbs: [["页面未找到"]], html: `${heading("页面未找到")} ${empty("请选择一个学习入口", "可以从目录找到要继续学习的课程。", link("打开课程目录", "catalog", "", "primary"))}` };
  }

  function pageFor({ name, id, page }) {
    switch (name) {
      case "home": return home();
      case "catalog": return { crumbs: [[routeTitles.catalog]], html: catalogBlocks(recentLessonId()) };
      case "supplement": return studyPlan?.phases ? home() : { crumbs: [[routeTitles.supplement]], html: catalogBlocks(state.lastLesson, true) };
      case "handouts": return handouts.length ? handoutUI.list({ handouts, hint: studyPlan?.materialHint, chapters: studyPlan?.materialChapters || reviewChapters, completed: state.complete }) : missingPage();
      case "handout": {
        const file = handouts.find(item => item.number === Number(id));
        return file ? handoutUI.preview(file, page) : missingPage();
      }
      case "chapter": return chapterById.has(id) ? chapterPage(chapterById.get(id)) : missingPage();
      case "lesson": {
        const lesson = lessonById.get(id);
        if (!lesson) return missingPage();
        const recentKey = lesson.handout && !studyPlan ? "lastHandoutLesson" : "lastLesson";
        if (state[recentKey] !== id) {
          state[recentKey] = id;
          save();
        }
        return lessonPage(lesson);
      }
      case "labs": return labIndex();
      case "lab": return demoById.has(id) ? labPage(demoById.get(id)) : missingPage();
      case "practice": return practicePage(id);
      case "question": return questionById.has(id) ? questionPage(questionById.get(id)) : missingPage();
      case "exams": return examsPage();
      case "session": return state.draft ? runningPage(state.draft) : { crumbs: [[routeTitles.practice, "practice"], ["作答"]], html: empty("当前没有进行中的答卷", "可以开始一组不限时练习。", link("进入章节练习", "practice", "", "primary")) };
      case "result": {
        const attempt = state.attempts.find(item => item.id === id);
        return attempt ? resultPage(attempt) : missingPage();
      }
      case "history": return historyPage();
      case "mistakes": return mistakesPage(id);
      default: return missingPage();
    }
  }

  function render(navigation = false) {
    clearTimeout(readingTimer);
    readingTimer = undefined;
    captureReading();
    cancelAnimationFrame(restoreFrame);
    restoring = false;
    studyTools.stopAudio();
    currentRoute = getRoute();
    if (expired(state.draft)) {
      submitDraft(true);
      return;
    }
    const page = pageFor(currentRoute);
    main.innerHTML = page.html;
    if (!main.querySelector("h1")) {
      const title = page.crumbs.at(-1)[0];
      main.insertAdjacentHTML("afterbegin", `<h1 class="sr-only">${escapeHtml(title)}</h1>`);
    }
    renderSidebar();
    const isLesson = currentRoute.name === "lesson" && lessonById.has(currentRoute.id);
    document.querySelector(".layout").classList.toggle("is-lesson", isLesson);
    toggleMenu(false);
    breadcrumbs(page);
    typeset(main);
    page.mount?.();
    if (navigation) {
      window.scrollTo(0, 0);
      main.focus({ preventScroll: true });
    }
    if (isLesson) restoreReading(state.reading[currentRoute.id]);
  }

  function captureReading() {
    if (currentRoute?.name !== "lesson" || restoring) return;
    const position = progress.locationFor(main);
    if (!position) return;
    const id = currentRoute.id;
    const previous = state.reading[id];
    const workshop = lessonById.get(id)?.workshop;
    if (workshop) {
      const groups = main.querySelectorAll(".lesson-workshop > details");
      position.openPages = workshop.filter((_, i) => groups[i]?.open).map(item => item.page);
    }
    if (previous?.section === position.section && previous.offset === position.offset
      && String(previous.openPages) === String(position.openPages)) return;
    state.reading[id] = position;
    save();
  }

  function restoreReading(position) {
    if (!position) return;
    cancelAnimationFrame(restoreFrame);
    restoring = true;
    restoreFrame = requestAnimationFrame(() => {
      progress.restore(main, position);
      restoreFrame = requestAnimationFrame(() => { restoring = false; });
    });
  }

  function showToast(text) {
    const element = document.querySelector("#toast");
    clearTimeout(toastTimer);
    element.textContent = text;
    element.hidden = false;
    toastTimer = setTimeout(() => { element.hidden = true; }, 2800);
  }

  function toggleMenu(open, returnFocus = false) {
    const sidebar = document.querySelector("#sidebar");
    const menuButton = document.querySelector("#menu-button");
    const layout = document.querySelector(".layout");
    const isLesson = layout.classList.contains("is-lesson");
    const mobile = mobileLayout.matches;
    const wasOpen = sidebar.classList.contains("is-open");
    const collapsed = !mobile && isLesson && state.outlineCollapsed;
    layout.classList.toggle("outline-collapsed", collapsed);
    open = mobile && open;
    sidebar.classList.toggle("is-open", open);
    main.inert = open;
    document.querySelector(".topbar").inert = open;
    document.querySelector("#drawer-close").setAttribute("aria-label", isLesson ? "关闭目录" : "关闭导航");
    const name = mobile
      ? isLesson ? "目录" : "打开导航"
      : collapsed ? "展开目录" : "收起目录";
    menuButton.setAttribute("aria-expanded", String(mobile ? open : !collapsed));
    menuButton.setAttribute("aria-label", name);
    menuButton.innerHTML = icon(open ? "close" : "menu") + (isLesson ? `<span>${name}</span>` : "");
    document.querySelector("#mobile-overlay").hidden = !open;
    if (open) (sidebar.querySelector(".outline-lesson[aria-current]") || sidebar.querySelector(".brand")).focus();
    if (!open && wasOpen && returnFocus) menuButton.focus();
  }

  function toggleNavigation() {
    if (mobileLayout.matches) {
      const sidebar = document.querySelector("#sidebar");
      toggleMenu(!sidebar.classList.contains("is-open"), true);
      return;
    }
    const position = progress.locationFor(main);
    state.outlineCollapsed = !state.outlineCollapsed;
    save();
    toggleMenu(false);
    restoreReading(position);
  }

  function updateSearch() {
    const query = searchInput.value.trim().toLowerCase();
    const matches = query ? searchIndex.map(item => {
      const title = item.title.toLowerCase();
      const all = `${title} ${item.text.toLowerCase()}`;
      const terms = query.split(/\s+/);
      if (!terms.every(term => all.includes(term))) return null;
      return { ...item, rank: title === query ? 3 : title.includes(query) ? 2 : item.priority };
    }).filter(Boolean).sort((a, b) => b.rank - a.rank) : lessons.slice(0, 5).map(lesson => ({ name: "lesson", id: lesson.id, title: lesson.title, context: lesson.chapter.title }));
    const area = document.querySelector("#search-results");
    const markup = `<h2>${query ? `${matches.length} 个搜索结果${matches.length > 24 ? " · 显示前 24 项" : ""}` : "开始学习"}</h2>
    ${matches.length ? matches.slice(0, 24).map(item => `<a class="list-row" href="${route(item.name, item.id)}" data-study-result="${escapeHtml(item.name + "/" + item.id)}">
      ${icon(iconForSearch[item.name])}<div class="row-content">${math(item.title, "strong")}<small>${escapeHtml(item.context)}</small></div></a>`).join("") : '<p class="empty">试试知识点名称，例如「极限」「梯度」「换元」。</p>'}`;
    if (motion) motion.replaceResults(area, markup);
    else area.innerHTML = markup;
    typeset(area);
  }

  const iconForSearch = { chapter: "book", lesson: "book", lab: "graph", question: "pencil", handout: "file" };
  const searchIndex = [
    ...chapters.map(chapter => ({ name: "chapter", id: chapter.id, title: chapter.title, text: chapter.summary, context: "章节", priority: 1 })),
    ...lessons.map(lesson => ({ name: "lesson", id: lesson.id, title: lesson.title, text: [lesson.intro, lesson.definition, lesson.intuition, lesson.conditions, lesson.pitfalls, lesson.keyTopics, lesson.workshop?.flatMap(item => [item.title, ...item.steps]), lesson.homework].flat().join(" "), context: lesson.chapter.title, priority: 1 })),
    ...demos.map(demo => ({ name: "lab", id: demo.id, title: demo.title, text: demo.description, context: "交互实验", priority: 1 })),
    ...handouts.map(handout => ({ name: "handout", id: String(handout.number).padStart(2, "0"), title: handout.title, text: `${handout.filename} ${handout.keyTopics.join(" ")}`, context: "课件原件", priority: 1 })),
    ...questions.map(question => ({ name: "question", id: question.id, title: question.prompt, text: `${question.category} ${lessonById.get(question.lesson)?.title ?? ""}`, context: `原创练习 · ${chapterById.get(question.chapter)?.title ?? ""}`, priority: 0 })),
  ];

  function openSearch() {
    if (searchDialog.open || submitDialog.open) return;
    toggleMenu(false);
    searchDialog.showModal();
    searchInput.value = "";
    updateSearch();
    searchInput.focus();
  }

  function handleAction(event) {
    const scroll = event.target.closest("[data-scroll]");
    if (scroll) {
      event.preventDefault();
      document.getElementById(scroll.dataset.scroll)?.scrollIntoView();
      return;
    }
    const target = event.target.closest("button[data-action]");
    if (!target) return;
    const { action, id } = target.dataset;
    switch (action) {
      case "complete": {
        const completed = !state.complete[id];
        if (completed) state.complete[id] = true;
        else delete state.complete[id];
        save();
        const nextButton = main.querySelector('[data-action="next-lesson"]');
        target.setAttribute("aria-pressed", completed);
        target.classList.toggle("is-selected", completed);
        target.classList.toggle("secondary", completed || Boolean(nextButton));
        target.classList.toggle("primary", !completed && !nextButton);
        target.querySelector("span").textContent = completed ? "已完成" : "标记为已完成";
        document.querySelector("#lesson-completion").textContent = completed ? "本课已完成。" : "完成练习后，可以标记本课并继续下一课。";
        if (nextButton) nextButton.querySelector("span").textContent = completed ? "进入下一课" : "完成并进入下一课";
        renderSidebar();
        showToast(completed ? "已记录课程进度。" : "已取消完成标记。");
        break;
      }
      case "next-lesson": {
        if (currentRoute.name !== "lesson" || !lessonById.has(id)) break;
        state.complete[currentRoute.id] = true;
        save();
        go("lesson", id);
        break;
      }
      case "start-filter": {
        const title = document.querySelector("#chapter-filter").selectedOptions[0].textContent;
        const category = document.querySelector("#category-filter").value;
        startDraft("practice", `${title === "全部章节" ? "章节" : title} · ${category || "练习组合"}`, filteredQuestions());
        break;
      }
      case "start-single":
      case "redo": {
        const question = questionById.get(id);
        if (question) startDraft("practice", `${chapterById.get(question.chapter)?.title || ""} · ${action === "redo" ? "错题重做" : question.category}`, [question]);
        break;
      }
      case "start-exam": {
        const mode = examModes.find(item => item.id === id);
        if (mode) startDraft("exam", mode.title, getExamQuestions(mode), mode.minutes);
        break;
      }
      case "submit-run": {
        if (!state.draft) break;
        const remaining = sessionQuestions(state.draft).filter(question => !hasAnswer(state.draft, question)).length;
        document.querySelector("#submit-message").textContent = remaining ? `还有 ${remaining} 题未答。交卷后即可查看得分和解析。` : "交卷后即可查看得分和解析。";
        submitDialog.returnValue = "";
        submitDialog.showModal();
        break;
      }
      case "favorite": {
        const review = state.review[id] || {};
        const favorite = !review.favorite;
        state.review[id] = { ...review, favorite, updated: Date.now() };
        if (!favorite && !review.missed && !review.lastScored) delete state.review[id];
        save();
        if (currentRoute.name === "mistakes") render();
        else {
          target.classList.toggle("is-selected", favorite);
          target.querySelector("span").textContent = favorite ? "已收藏" : "收藏此题";
        }
        showToast(favorite ? "已收藏到错题本。" : "已取消收藏。");
        break;
      }
      case "remove-missed": {
        const review = state.review[id];
        if (review) state.review[id] = { ...review, missed: false, resolved: false };
        save();
        render();
        showToast("已移出错题。");
        break;
      }
    }
  }

  function handleAnswer(event) {
    const input = event.target.closest("[data-answer]");
    if (!input || !state.draft) return;
    if (expired(state.draft)) {
      updateTimer();
      return;
    }
    state.draft.answers[input.dataset.answer] = input.type === "radio" ? Number(input.value) : input.value;
    save();
    refreshAnswerCount();
  }

  function handleChange(event) {
    const input = event.target;
    if (input.matches("#chapter-filter, #category-filter")) {
      updatePractice();
      return;
    }
    if (!input.matches("[data-score]")) return;
    const question = questionById.get(input.dataset.score);
    const attempt = state.attempts.find(item => item.id === currentRoute.id);
    if (!question || !attempt) return;
    const prior = attempt.scores[question.id] || question.rubric.map(() => null);
    prior[Number(input.dataset.criterion)] = input.value === "" ? null : Number(input.value);
    attempt.scores[question.id] = prior;
    const score = scoreOf(attempt, question);
    if (score !== null) updateReview(question.id, score < question.points, attempt.submitted);
    save();
    document.querySelector("#result-summary").innerHTML = resultSummary(attempt);
    input.closest("article").querySelector("[data-score-label]").innerHTML = reviewBadge(question, attempt);
    input.closest("article").querySelector("[data-cause]").hidden = score === question.points;
    renderSidebar();
  }

  const isApple = /Mac|iPhone|iPad/.test(navigator.platform);
  history.scrollRestoration = "manual";
  document.querySelector("#brand-title").textContent = course.title;
  document.querySelector("#drawer-close").innerHTML = icon("close");
  document.querySelector("#top-search-icon").innerHTML = icon("search");
  document.querySelector("#dialog-search-icon").innerHTML = icon("search");
  document.querySelector("#close-search").innerHTML = icon("close");
  document.querySelector("#search-shortcut").textContent = isApple ? "⌘ K" : "Ctrl K";
  document.querySelector(".skip-link").addEventListener("click", event => {
    event.preventDefault();
    main.focus();
  });
  document.querySelector("#menu-button").addEventListener("click", toggleNavigation);
  document.querySelector("#drawer-close").addEventListener("click", () => toggleMenu(false, true));
  document.querySelector("#mobile-overlay").addEventListener("click", () => toggleMenu(false, true));
  document.querySelector("#sidebar").addEventListener("click", event => {
    const link = event.target.closest("a");
    if (link) toggleMenu(false, link.hash === location.hash);
  });
  mobileLayout.addEventListener("change", () => toggleMenu(false));
  document.querySelector("#open-search").addEventListener("click", openSearch);
  document.querySelector("#close-search").addEventListener("click", () => searchDialog.close());
  searchDialog.addEventListener("click", event => {
    if (event.target === searchDialog || event.target.closest("a")) searchDialog.close();
  });
  searchInput.addEventListener("input", updateSearch);
  searchInput.addEventListener("keydown", event => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      document.querySelector("#search-results a")?.focus();
    }
    if (event.key === "Enter") document.querySelector("#search-results a")?.click();
  });
  document.addEventListener("keydown", event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openSearch();
    }
    if (event.key === "Escape") toggleMenu(false, true);
  });
  submitDialog.addEventListener("close", () => {
    if (submitDialog.returnValue === "submit") submitDraft(expired(state.draft));
  });
  main.addEventListener("click", handleAction);
  main.addEventListener("input", handleAnswer);
  main.addEventListener("change", handleChange);
  window.addEventListener("hashchange", event => {
    if (motion) motion.navigate(main, event, () => render(true));
    else render(true);
  });
  window.addEventListener("scroll", () => {
    if (restoring || currentRoute?.name !== "lesson" || readingTimer) return;
    readingTimer = setTimeout(() => {
      readingTimer = undefined;
      captureReading();
    }, 125);
  }, { passive: true });
  window.addEventListener("pagehide", captureReading);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) captureReading();
    else updateTimer();
  });
  window.setInterval(updateTimer, 250);
  render();
})();
