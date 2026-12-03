(() => {
  "use strict";

  const data = window.CLAB_PAST;
  const reader = window.CLAB_READER;
  const voice = window.CLAB_VOICE;
  const learningWorkspace = window.CLAB_WORKSPACE;
  const { course } = reader;
  const { units, lessons } = course;
  const { papers: coursePapers } = window.CLAB_COURSE;
  const papers = [...data.papers, ...coursePapers, window.CLAB_TOPIC_PAPER, ...window.CLAB_MOCKS];
  const topics = window.CLAB_TOPICS;
  const guides = window.CLAB_CONCEPT_GUIDES;
  const slideDecks = window.CLAB_SLIDE_DECKS;
  const topicExamples = window.CLAB_TOPIC_EXAMPLES;
  const engine = window.CLAB_ENGINE;
  const motion = window.StudyMotion;
  const main = document.querySelector("#main-content");
  const dialog = document.querySelector("#site-dialog");
  const storageKey = course.id + ":v1";
  const readingLabels = new Map(reader.sections.map(({ id, title }) => [id, title]));
  const lessonsById = new Map(lessons.map((lesson) => [lesson.id, lesson]));
  const unitsById = new Map(units.map((unit) => [unit.id, unit]));
  const decks = units.flatMap((unit) => unit.slides);
  const topicsById = new Map(topics.map((topic) => [topic.id, topic]));
  const topicsByLesson = new Map(lessons.map((lesson) => [
    lesson.id, topics.filter((topic) => topic.lessonId === lesson.id),
  ]));
  const topicsByUnit = new Map(units.map((unit) => [
    unit.id, unit.ids.flatMap((id) => topicsByLesson.get(id)),
  ]));
  const slideKey = (deck, page) => deck + "/" + page;
  const slideRoute = (deck, page, topic = "") => "slides/" + slideKey(deck, page) + (topic ? "/" + topic : "");
  const slidePaths = (topic) => topic.pages.split("、").flatMap((interval) => {
    const [start, end = start] = interval.split("–").map(Number);
    return slideDecks[topic.deck].pages.filter((page) => page >= start && page <= end);
  });
  const topicsBySlide = new Map();
  for (const topic of topics) {
    for (const page of slidePaths(topic)) {
      const key = slideKey(topic.deck, page);
      if (!topicsBySlide.has(key)) topicsBySlide.set(key, []);
      topicsBySlide.get(key).push(topic);
    }
  }
  const firstTeachingPage = (number) => slideDecks[number].pages.find((page) => topicsBySlide.has(slideKey(number, page)))
    ?? slideDecks[number].pages[0];
  const searchForm = { query: "", unit: "" };
  const normalizeSearch = (value) => value.normalize("NFKC").toLowerCase();
  const topicSearch = new Map(topics.map((topic) => [topic.id, normalizeSearch([
    topic.title, topic.explain, topic.worked, topic.prompt, topic.answer,
    guides[topic.id].definition, ...guides[topic.id].steps, guides[topic.id].pitfall,
    lessonsById.get(topic.lessonId).title, decks[topic.deck], topicExamples[topic.id]?.code,
  ].join(" "))]));
  const papersById = new Map(papers.map((paper) => [paper.id, paper]));
  const alphabet = "ABCD";
  const kindNames = {
    choice: "单选题", fill: "填空题", written: "简答题",
    algorithm: "算法设计", function: "函数题", program: "编程题",
  };
  const typeNames = { past: "真题选练", mock: "原创模拟", course: "课件测验" };
  const vocabulary = {
    correct: ["正确", "good"], wrong: ["答错", "bad"], blank: ["未作答", "warn"],
    partial: ["自评未满分", "warn"], pending: ["待自评", ""],
  };
  const iconPaths = {
    home: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    book: '<path d="M12 7c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V6c-3-1-6-1-9 1Zm0 0v13"/>',
    file: '<path d="M7 3h7l4 4v14H6a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2Zm7 0v5h4M9 12h6m-6 4h6"/>',
    review: '<path d="M5 19h14M6 4h12v13H6zM9 8h6m-6 4h4"/><path d="M3 6v12"/>',
    terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3m5 0h5"/>',
    code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18"/>',
    calculator: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8m-8 5h2m4 0h2m-8 4h2m4 0h2"/>',
    branch: '<circle cx="7" cy="5" r="2"/><circle cx="7" cy="19" r="2"/><circle cx="17" cy="5" r="2"/><path d="M7 7v10m10-10v3a5 5 0 0 1-5 5H7"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
    hash: '<path d="m10 3-3 18m10-18-3 18M4 9h17M3 15h17"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18m-18 6h18M9 3v18m6-18v18"/>',
    link: '<path d="m10 14 4-4m-7 3-2 2a3 3 0 0 0 4 4l3-3m5-5 2-2a3 3 0 0 0-4-4l-3 3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    flag: '<path d="M5 21V4m0 1c4-5 9 5 14 0v9c-5 5-10-5-14 0"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    play: '<path d="M8 5v14l11-7-11-7Z"/>',
  };

  function icon(name) {
    return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] ?? iconPaths.file}</svg>`;
  }

  function esc(value = "") {
    return String(value).replace(/[&<>"']/g, (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }

  function noteMarkup(value) {
    return value.split("`").map((part, index) => index % 2 ? `<code>${esc(part)}</code>` : esc(part)).join("");
  }

  function emptyState() {
    return {
      completed: {}, quiz: {}, quizDrafts: {}, recentLesson: null, reading: {},
      masteredTopics: {}, sessions: {}, attempts: [], rehearsed: {}, lab: null,
    };
  }

  function readState() {
    try {
      const record = JSON.parse(localStorage.getItem(storageKey) ?? "null");
      if (record && Array.isArray(record.attempts)) return { ...emptyState(), ...record };
    } catch {
      // An unavailable or cleared store starts an empty practice session.
    }
    return emptyState();
  }

  let state = readState();
  const tracePositions = new Map();
  let persistenceErrorShown = false;
  let toastTimer;
  let dialogAction;
  let activeLessonId = null;
  let directoryCollapsed = false;
  let readingTimer;
  let restoreFrame;
  let restoringReading = false;
  let observedScroll = 0;
  let renderedHash = "";

  function notice(message) {
    const toast = document.querySelector("#toast");
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 3200);
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      if (!persistenceErrorShown) notice("浏览器当前无法保存进度。本页仍可继续作答。");
      persistenceErrorShown = true;
    }
  }

  function route() {
    return (location.hash.slice(1) || "home").split("/");
  }

  const lessonDestination = (id, section) => "learn/" + id + (section ? "/" + section : "");

  function lessonDirectory(activeId, label) {
    return learningWorkspace.directory(course, {
      completed: state.completed, activeId, label, esc,
      lessonHref: (id) => "#" + lessonDestination(id),
    });
  }

  function readingLine() {
    const toolbar = main.querySelector(".reader-toolbar");
    return (toolbar?.offsetHeight ?? 52) + 22;
  }

  function rememberReading(focusedSection) {
    clearTimeout(readingTimer);
    if (!activeLessonId || (restoringReading && !focusedSection) ||
        main.querySelector("#reader-directory")?.open ||
        (!focusedSection && Math.abs(window.scrollY - observedScroll) < 1)) return;
    observedScroll = window.scrollY;
    const line = readingLine();
    const sections = [...main.querySelectorAll("[data-reading-section]")];
    const section = focusedSection ??
      sections.findLast((part) => part.getBoundingClientRect().top <= line) ?? sections[0];
    if (!section) return;
    const sectionId = section.dataset.readingSection;
    state.recentLesson = activeLessonId;
    state.reading[activeLessonId] = {
      sectionId,
      offset: Math.round(line - section.getBoundingClientRect().top),
      width: main.querySelector(".reader-article").clientWidth,
      transcriptOpen: main.querySelector(".reader-transcript")?.open ?? false,
    };
    save();
    if (location.hash === renderedHash && route()[2] && route()[2] !== sectionId) {
      renderedHash = "#" + lessonDestination(activeLessonId, sectionId);
      history.replaceState(history.state, "", renderedHash);
    }
  }

  function restoreReading(lessonId, requestedSection) {
    const previous = state.reading[lessonId];
    const explicit = readingLabels.has(requestedSection) ? requestedSection : null;
    const sectionId = explicit ?? previous?.sectionId ?? "problem";
    const section = [...main.querySelectorAll("[data-reading-section]")]
      .find((part) => part.dataset.readingSection === sectionId);
    const article = main.querySelector(".reader-article");
    const transcript = main.querySelector(".reader-transcript");
    if (transcript) transcript.open = Boolean(previous?.transcriptOpen);
    const width = article.clientWidth;
    const sameLayout = previous?.sectionId === sectionId && Math.abs(width - previous.width) <= 24;
    let offset = sameLayout && Number.isFinite(previous.offset) ?
      Math.min(previous.offset, Math.max(0, section.offsetHeight - 1)) : 0;
    restoringReading = true;
    if (!explicit && !previous) {
      window.scrollTo(0, 0);
      offset = Math.round(readingLine() - section.getBoundingClientRect().top);
    } else {
      window.scrollTo(0, window.scrollY + section.getBoundingClientRect().top + offset - readingLine());
    }
    observedScroll = window.scrollY;
    if (state.recentLesson !== lessonId || previous?.sectionId !== sectionId ||
        previous?.offset !== offset || previous?.width !== width) {
      state.recentLesson = lessonId;
      state.reading[lessonId] = { sectionId, offset, width, transcriptOpen: transcript?.open ?? false };
      save();
    }
    restoreFrame = requestAnimationFrame(() => {
      observedScroll = window.scrollY;
      restoringReading = false;
    });
  }

  function go(destination) {
    if (location.hash === "#" + destination) render();
    else location.hash = destination;
  }

  const primaryNav = [
    ["home", "home", "学习总览"], ["learn", "book", "学习路径"], ["papers", "file", "真题与模拟"],
    ["lab", "terminal", "代码练习"], ["review", "review", "错题本"],
  ];
  const failures = () => engine.wrongEntries(papers, state.attempts, state.rehearsed);
  const totalPoints = (paper) => paper.questions.reduce((sum, question) => sum + question.points, 0);
  const completedCount = () => lessons.filter((lesson) => state.completed[lesson.id]).length;
  const stamp = (value) => new Intl.DateTimeFormat("zh-CN", { dateStyle: "medium", timeStyle: "short" }).format(value);
  const button = (label, action, id = "", style = "") =>
    `<button type="button" class="button ${style}" data-action="${action}" data-id="${esc(id)}">${label}</button>`;
  const jumpLink = (label, target, style = "") =>
    `<a class="button ${style}" href="#${esc(target)}">${label}</a>`;
  const sourceLink = (url, label = "查看原卷") =>
    `<a class="text-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  const pill = (text, style = "") => `<span class="tag ${style}">${esc(text)}</span>`;
  const meta = (name, text) => `<span class="meta-item">${icon(name)}${esc(text)}</span>`;

  function drawChrome(page) {
    const current = page === "exam" || page === "result" ? "papers"
      : ["topics", "topic", "slides"].includes(page) ? "learn" : page;
    const wrong = failures().length;
    document.querySelector("#navigation").innerHTML = primaryNav.map(([id, glyph, label]) =>
      `<a class="nav-item" href="#${id}" ${current === id ? 'aria-current="page"' : ""}>${icon(glyph)}<span>${label}</span>${id === "review" && wrong ? `<span class="nav-count">${wrong}</span>` : ""}</a>`,
    ).join("");
    let label = primaryNav.find(([id]) => id === current)?.[2] ?? "学习总览";
    if (page === "exam") label = "在线答卷";
    if (page === "result") label = "成绩与解析";
    if (page === "topics") label = "知识点索引";
    if (page === "topic") label = "知识点";
    if (page === "slides") label = "课件伴读";
    document.querySelector("#page-name").textContent = label;
    document.title = label + " · C 语言练习室";
    const done = completedCount();
    const percentage = (done / lessons.length) * 100;
    document.querySelector("#side-progress").innerHTML =
      `<div class="between"><span>学习进度</span><span>${done} / ${lessons.length}</span></div>
       <div class="track" role="progressbar" aria-label="已学完章节" aria-valuemin="0" aria-valuemax="${lessons.length}" aria-valuenow="${done}"><span style="width:${percentage}%"></span></div>
       <p>进度保存在当前浏览器。</p>`;
  }

  function sectionHeader(title, link) {
    return `<div class="section-head"><h2>${title}</h2>${link ?? ""}</div>`;
  }

  function pageHeader(title, description) {
    return `<div class="page-head"><h1>${title}</h1>${description ? `<p>${description}</p>` : ""}</div>`;
  }

  function lessonCard(lesson) {
    const complete = state.completed[lesson.id];
    const topicCount = topicsByLesson.get(lesson.id).length;
    return `<a class="lesson-card" href="#learn/${lesson.id}">
      <span class="tile-icon ${lesson.tone}">${icon(lesson.icon)}</span>
      <h3>${esc(lesson.title)}</h3><p class="card-description">${esc(lesson.summary)}</p>
      <div class="card-foot"><span class="micro">${topicCount} 个知识点</span>${complete ? pill("已学完", "good") : ""}</div>
    </a>`;
  }

  function paperCard(paper) {
    const resume = Boolean(state.sessions[paper.id]);
    return `<article class="paper-card">
      <div class="between">
        <div><h3>${esc(paper.title)}</h3><p class="card-description">${esc(paper.subtitle)}</p></div>
        ${pill(typeNames[paper.type], paper.type)}
      </div>
      <div class="muted-row">${meta("file", paper.questions.length + " 道题")}${meta("clock", "建议 " + paper.minutes + " 分钟")}</div>
      <div class="card-foot">${button(resume ? "继续答卷" : "开始答卷", "open-paper", paper.id, "small secondary")}
        ${paper.type === "past" ? sourceLink(paper.sourceUrl) : ""}</div>
    </article>`;
  }

  function colorCode(code) {
    const keywords = /(#\s*include)|("(?:\\.|[^"\\])*")|(\b(?:int|for|while|if|return|void)\b)|(\b\d+\b)/g;
    let result = "", position = 0;
    for (const match of code.matchAll(keywords)) {
      const color = match[2] ? "value" : match[4] ? "number" : "key";
      result += esc(code.slice(position, match.index)) + `<span class="syntax-${color}">${esc(match[0])}</span>`;
      position = match.index + match[0].length;
    }
    return result + esc(code.slice(position));
  }

  function home() {
    const recent = lessonsById.get(state.recentLesson);
    const lesson = recent ?? lessons.find((item) => !state.completed[item.id]) ?? lessons[0];
    const section = state.reading[lesson.id]?.sectionId;
    const card = learningWorkspace.continueCard({
      course, lesson, unit: unitsById.get(lesson.unitId), hasRecent: Boolean(recent), done: completedCount(),
      sectionLabel: readingLabels.get(section) ?? readingLabels.get("problem"),
      openingQuestion: recent ? "" : reader.problemFor(lesson),
      destination: lessonDestination(lesson.id, section),
    }, { esc, jumpLink });
    return `<div class="learning-home">
      <header class="learning-home-header">
        <div><h1>学习工作台</h1><p>${esc(course.title)}</p></div>
        <nav class="learning-tools" aria-label="辅助学习资源">
          <a class="text-link" href="#slides">课件伴读</a>
          <a class="text-link" href="#topics">知识点索引</a>
        </nav>
      </header>
      ${card}
      <section class="learning-directory-section" aria-labelledby="home-directory-title">
        <div class="section-head"><h2 id="home-directory-title">章节目录</h2><span class="micro">${units.length} 章 · ${lessons.length} 课</span></div>
        ${lessonDirectory(lesson.id, "课程章节目录")}
      </section>
    </div>`;
  }

  function learn() {
    const deckCount = units.reduce((sum, unit) => sum + unit.slides.length, 0);
    return pageHeader("课件学习路径", "按 " + deckCount + " 份课件的顺序学习，从课程绪论到 Unit 10。") +
      `<div class="topic-shortcut">${jumpLink("课件伴读", "slides", "primary")}
        ${jumpLink(icon("list") + "查找知识点", "topics", "secondary")}
        <span class="subtle">${topics.length} 个知识点配推演和自测</span></div>` +
      `<nav class="course-jump" aria-label="定位课件单元">
        ${units.map((unit) => `<a href="#learn/${unit.id}" aria-label="${esc(unit.number + ' ' + unit.title)}">${esc(unit.number)}</a>`).join("")}
      </nav>` +
      units.map((unit) => {
        const done = unit.ids.filter((id) => state.completed[id]).length;
        return `<section class="section course-unit" id="${unit.id}" tabindex="-1">
          <div class="section-head">
            <div class="unit-heading"><span class="unit-number">${esc(unit.number)}</span><h2>${esc(unit.title)}</h2></div>
            <span class="micro">已学 ${done} / ${unit.ids.length}</span>
          </div>
          <p class="unit-source">${esc(unit.slides.join("　·　"))}</p>
          <div class="grid three lessons">${unit.ids.map((id) => lessonCard(lessonsById.get(id))).join("")}</div>
        </section>`;
      }).join("");
  }

  function topicReference(topic) {
    return decks[topic.deck] + " · 第 " + topic.pages + " 页";
  }

  function conceptGuide(topic) {
    const guide = guides[topic.id];
    return `<div class="concept-guide">
      <div><h3>定义</h3><p>${noteMarkup(guide.definition)}</p></div>
      <div><h3>逐步推演</h3><ol>${guide.steps.map((step) => `<li>${noteMarkup(step)}</li>`).join("")}</ol></div>
      <div><h3>例题</h3><p>${noteMarkup(topic.worked)}</p></div>
      <div class="concept-boundary"><h3>易错点</h3><p>${noteMarkup(guide.pitfall)}</p></div>
      <details class="compact-details"><summary>补充说明</summary><p>${noteMarkup(topic.explain)}</p></details>
    </div>`;
  }

  function conceptQuestion(topic) {
    return `<div><h3>随堂自测</h3><p>${noteMarkup(topic.prompt)}</p></div>
      <details class="topic-answer"><summary>查看答案与解析</summary><p>${noteMarkup(topic.answer)}</p></details>`;
  }

  function sourcePages(topic) {
    const pages = slidePaths(topic);
    return `<section class="panel topic-sources">
      <div class="between wrap-row"><div><h2>课件原页</h2><p class="subtle">${esc(decks[topic.deck])}</p></div>
        ${jumpLink("打开第 " + pages[0] + " 页", slideRoute(topic.deck, pages[0], topic.id), "small secondary")}</div>
      ${pages.length > 1 ? `<details class="compact-details"><summary>其他对应页码</summary>
        <div class="source-page-links">${pages.slice(1).map((page) =>
          `<a href="#${slideRoute(topic.deck, page, topic.id)}">第 ${page} 页</a>`).join("")}</div></details>` : ""}
    </section>`;
  }

  function slideCatalog() {
    return pageHeader("课件伴读", "按原课件页码查阅，打开对应的定义、推演、例题与自测。") +
      `<div class="topic-shortcut">${jumpLink("查找知识点", "topics", "secondary")}</div>
      <div class="grid three lessons">${slideDecks.map(({ pages, count }, number) => {
        const first = firstTeachingPage(number);
        const topicCount = topics.filter((topic) => topic.deck === number).length;
        return `<a class="lesson-card slide-deck-card" href="#${slideRoute(number, first)}">
          <span class="tile-icon blue">${icon("file")}</span>
          <h3>${esc(decks[number])}</h3>
          <div class="card-foot"><span class="micro">${pages.length === count ? count + " 页" : pages.length + " 页可读"} · ${topicCount} 个知识点</span></div>
        </a>`;
      }).join("")}</div>`;
  }

  function slideControls(number, page) {
    const { pages, count } = slideDecks[number];
    const position = pages.indexOf(page);
    return `<div class="panel slide-controls">
      <div class="slide-fields">
        <div><label class="field-label" for="slide-deck">课件</label>
          <select id="slide-deck" class="text-field">${decks.map((name, index) =>
            `<option value="${index}" ${index === number ? "selected" : ""}>${esc(name)}</option>`).join("")}</select></div>
        <div><label class="field-label" for="slide-page">原课件页码</label>
          <select id="slide-page" class="text-field" data-deck="${number}">${pages.map((n) =>
            `<option value="${n}" ${n === page ? "selected" : ""}>第 ${n} 页${topicsBySlide.has(slideKey(number, n)) ? " · 有讲解" : ""}</option>`).join("")}</select></div>
      </div>
      <nav class="slide-pagination" aria-label="课件翻页">
        ${position > 0 ? jumpLink("上一页", slideRoute(number, pages[position - 1]), "small") : '<button class="button small" type="button" disabled>上一页</button>'}
        <span class="subtle">第 ${page} / ${count} 页</span>
        ${position + 1 < pages.length ? jumpLink("下一页", slideRoute(number, pages[position + 1]), "small secondary") : '<button class="button small" type="button" disabled>下一页</button>'}
      </nav>
    </div>`;
  }

  function slideNotes(number, page, focusedId) {
    const related = [...(topicsBySlide.get(slideKey(number, page)) ?? [])]
      .sort((a, b) => slidePaths(a).length - slidePaths(b).length);
    if (!related.length) {
      const next = slideDecks[number].pages.find((n) => n > page && topicsBySlide.has(slideKey(number, n)))
        ?? firstTeachingPage(number);
      return `<section class="panel stack">
        <h2>本页导览</h2><p class="subtle">先浏览课件结构，再打开与知识点相连的教学页。</p>
        <div>${jumpLink("前往第 " + next + " 页讲解", slideRoute(number, next), "secondary")}</div>
      </section>`;
    }
    const active = related.some((topic) => topic.id === focusedId) ? focusedId : related[0].id;
    return `<section class="panel slide-notes">
      <h2>本页概念讲解</h2>
      ${related.map((topic) => `<details class="slide-concept" ${topic.id === active ? "open" : ""}>
        <summary>${esc(topic.title)}</summary>
        <div class="slide-concept-body">
          ${conceptGuide(topic)}
          <div class="topic-prose slide-self-check">${conceptQuestion(topic)}</div>
          <a href="#topic/${topic.id}" class="text-link">学习这个知识点${topicExamples[topic.id] ? "与例程" : ""}</a>
        </div>
      </details>`).join("")}
    </section>`;
  }

  function slidePage(number, requestedPage, topic) {
    const deck = slideDecks[number];
    const page = deck.pages.includes(requestedPage) ? requestedPage : firstTeachingPage(number);
    const image = "./slides/" + String(number).padStart(2, "0") + "/" + page + ".webp";
    return `<div class="page-head">
      <div class="wrap-row"><a href="#slides" class="text-link">全部课件</a><a href="#topics" class="text-link">查找知识点</a></div>
      <h1>${esc(decks[number])}</h1>
    </div>
    ${slideControls(number, page)}
    <div class="slide-spread">
      <figure class="panel slide-figure">
        <img src="${image}" width="1400" height="788" alt="${esc(decks[number] + " 第 " + page + " 页原图")}">
        <figcaption class="between"><span>原课件第 ${page} 页</span>
          <a href="${image}" class="text-link" target="_blank" rel="noopener">打开清晰原图</a></figcaption>
      </figure>
      ${slideNotes(number, page, topic)}
    </div>`;
  }

  function topicLink(topic) {
    return `<a class="topic-link" href="#topic/${topic.id}" data-study-result="${esc(topic.id)}">
      <span><strong>${esc(topic.title)}</strong><small>计导-${topic.deck} · 第 ${esc(topic.pages)} 页</small></span>
      ${state.masteredTopics[topic.id] ? icon("check") + '<span class="sr-only">已掌握</span>' : ""}
    </a>`;
  }

  function searchTopics() {
    const words = normalizeSearch(searchForm.query).trim().split(/\s+/).filter(Boolean);
    const groups = [];
    for (const unit of units) {
      if (searchForm.unit && unit.id !== searchForm.unit) continue;
      const items = topicsByUnit.get(unit.id).filter((topic) =>
        words.every((word) => topicSearch.get(topic.id).includes(word)));
      if (items.length) groups.push({ unit, items });
    }
    return groups;
  }

  function topicResults(groups) {
    return groups.length ? groups.map(({ unit, items }) => `<section class="panel topic-result-group">
      <div class="unit-heading"><span class="unit-number">${esc(unit.number)}</span><h2>${esc(unit.title)}</h2></div>
      <div class="topic-links">${items.map(topicLink).join("")}</div>
    </section>`).join("") : '<div class="panel empty"><p>没有找到相符的知识点。试试短一些的关键词，或切换课件单元。</p></div>';
  }

  function topicResultCount(groups) {
    const total = groups.reduce((sum, { items }) => sum + items.length, 0);
    const mastered = groups.reduce((sum, { items }) =>
      sum + items.filter((topic) => state.masteredTopics[topic.id]).length, 0);
    return "共 " + total + " 个知识点 · 已掌握 " + mastered + " 个";
  }

  function topicIndex() {
    const groups = searchTopics();
    return pageHeader("知识点索引", "按课件单元查找，或搜索主题、代码和函数名。") +
      `<div class="panel topic-filters">
        <div><label class="field-label" for="topic-search">搜索知识点</label>
          <input class="text-field" id="topic-search" type="search" autocomplete="off" spellcheck="false"
            maxlength="80" placeholder="例如 进制、scanf、realloc、时间片" value="${esc(searchForm.query)}"></div>
        <div><label class="field-label" for="topic-unit">课件单元</label>
          <select class="text-field" id="topic-unit"><option value="">全部单元</option>
            ${units.map((unit) => `<option value="${unit.id}" ${unit.id === searchForm.unit ? "selected" : ""}>${esc(unit.number + " " + unit.title)}</option>`).join("")}
          </select></div>
      </div>
      <div class="between wrap-row topic-result-status"><p class="subtle" id="topic-count" role="status">${topicResultCount(groups)}</p>
        <div class="wrap-row learning-links"><a class="text-link" href="#slides">课件伴读</a>
          ${button("做查漏测验", "open-paper", "course-detail-review", "small secondary")}</div></div>
      <div class="stack" id="topic-results">${topicResults(groups)}</div>`;
  }

  function updateTopicIndex() {
    const groups = searchTopics();
    document.querySelector("#topic-count").textContent = topicResultCount(groups);
    const results = document.querySelector("#topic-results");
    const markup = topicResults(groups);
    if (motion) motion.replaceResults(results, markup);
    else results.innerHTML = markup;
  }

  function chapterTopics(lesson) {
    const items = topicsByLesson.get(lesson.id);
    const done = items.filter((topic) => state.masteredTopics[topic.id]).length;
    return `<section class="panel topic-result-group">
      <div class="between wrap-row"><h2>本章知识点</h2><span class="subtle">已掌握 ${done} / ${items.length}</span></div>
      <div class="topic-links">${items.map(topicLink).join("")}</div>
    </section>`;
  }

  function topicPage(topic) {
    const lesson = lessonsById.get(topic.lessonId);
    const items = topicsByLesson.get(topic.lessonId);
    const index = items.indexOf(topic);
    const mastered = Boolean(state.masteredTopics[topic.id]);
    return `<div class="detail-layout topic-layout">
      <div class="stack">
        <div>
          <div class="wrap-row learning-links">
            <a href="#topics" class="text-link">知识点索引</a>
            <a href="#learn/${lesson.id}" class="text-link">返回${esc(lesson.title)}</a>
          </div>
          <h1 class="detail-title">${esc(topic.title)}</h1>
          <p class="lesson-reference">${esc(topicReference(topic))}</p>
        </div>
        ${sourcePages(topic)}
        <section class="panel topic-prose"><h2>概念讲解</h2>${conceptGuide(topic)}</section>
        ${examplePanel(topicExamples[topic.id], topic.id)}
        <section class="panel topic-prose">
          ${conceptQuestion(topic)}
        </section>
        <div class="between wrap-row">
          <button class="button secondary" type="button" data-action="master-topic" data-id="${topic.id}" aria-pressed="${mastered}">${mastered ? "已掌握" : "标为掌握"}</button>
          <div class="wrap-row">
            ${index > 0 ? jumpLink("上一知识点", "topic/" + items[index - 1].id) : ""}
            ${index < items.length - 1 ? jumpLink("下一知识点", "topic/" + items[index + 1].id, "primary")
              : jumpLink("返回章节", "learn/" + lesson.id, "primary")}
          </div>
        </div>
      </div>
      <aside class="panel side-panel">
        <h2>本章知识点</h2>
        <nav class="lesson-toc" aria-label="本章知识点">
          ${items.map((item) => `<a href="#topic/${item.id}" ${item === topic ? 'aria-current="page"' : ""}>${esc(item.title)}${state.masteredTopics[item.id] ? icon("check") : ""}</a>`).join("")}
        </nav>
      </aside>
    </div>`;
  }

  function optionsMarkup(options, value, action, id) {
    return `<div class="choice-list">${options.map((option, i) =>
      `<button type="button" class="choice" data-action="${action}" data-id="${esc(id)}" data-value="${i}" aria-pressed="${value === i}">
        <span class="choice-letter">${alphabet[i]}</span><span class="choice-text">${option}</span>
      </button>`,
    ).join("")}</div>`;
  }

  function checkKey(lesson, question, index) {
    if (Number.isFinite(question.difficultyCoefficient)) return lesson.id + ":chapter-v2:" + index;
    return index ? lesson.id + ":" + index : lesson.id;
  }

  function lessonCheckMarkup(lesson, q, index) {
    const key = checkKey(lesson, q, index);
    const answer = state.quiz[key];
    const known = Number.isInteger(answer) && answer >= 0 && answer < q.options.length;
    const good = answer === q.correct;
    const selected = known ? answer : state.quizDrafts[key];
    return `<form class="reader-practice-form" data-form="lesson-check" data-id="${esc(key)}">
      <fieldset class="reader-question" ${known ? "disabled" : ""}>
        <legend class="prompt"><span class="check-number">${index + 1}.</span> ${q.prompt}</legend>
        ${q.snippet ? `<pre class="code-light"><code>${esc(q.snippet)}</code></pre>` : ""}
        <div class="choice-list">${q.options.map((option, i) => {
          const result = !known ? "" : i === q.correct ? "correct" : i === answer ? "wrong" : "";
          return `<label class="choice lesson-option" ${result ? 'data-result="' + result + '"' : ""}>
            <input class="reader-radio" type="radio" name="answer" value="${i}" ${selected === i ? "checked" : ""} required>
            <span class="choice-letter">${alphabet[i]}</span><span class="choice-text">${option}</span>
          </label>`;
        }).join("")}</div>
      </fieldset>
      ${known ? `<div class="quiz-message reader-feedback ${good ? "good" : "bad"}" tabindex="-1">
        <strong>${good ? "答对了" : "这道题答错了"}</strong>
        <p>正确选项为 ${alphabet[q.correct]}。 ${q.options[q.correct]}</p>
        ${!good && q.mistakes?.[answer] ? `<p><strong>容易出错的一步</strong> ${q.mistakes[answer]}</p>` : ""}
        ${q.steps?.length ? `<ol>${q.steps.map((step) => `<li>${step}</li>`).join("")}</ol>` : ""}
        <p>${q.explanation}</p>
        ${q.coverage?.length ? `<p class="micro">涉及${q.coverage.map(esc).join("、")}</p>` : ""}
      </div>
      ${button("重新作答", "lesson-retry", key, "small")}` : '<button type="submit" class="button primary">提交答案</button>'}
    </form>`;
  }

  function workedPanel(lesson) {
    const item = lesson.worked;
    if (!item) return "";
    const active = tracePositions.get(lesson.id) ?? 0;
    const traceable = item.notes.length > 0;
    return `<section class="panel worked-panel" id="lesson-worked">
      <h2>${esc(item.title)}</h2><p>${esc(item.prompt)}</p>
      <div class="worked-scroll"><table>
        <thead><tr>${item.columns.map((field) => `<th scope="col">${esc(field)}</th>`).join("")}</tr></thead>
        <tbody>${item.rows.map((row, index) => `<tr ${traceable && index === active ? 'aria-current="step"' : ""}>
          <th scope="row">${esc(row[0])}</th>${row.slice(1).map((value) => `<td>${esc(value)}</td>`).join("")}
        </tr>`).join("")}</tbody>
      </table></div>
      ${traceable ? `<p class="trace-state" id="trace-note" role="status">${esc(item.notes[active])}</p>
        <div class="trace-actions">
          <button type="button" class="button small" data-action="trace" data-id="${lesson.id}" data-value="-1" ${active === 0 ? "disabled" : ""}>上一步</button>
          <span class="micro" id="trace-step">${active + 1} / ${item.rows.length} 步</span>
          <button type="button" class="button small secondary" data-action="trace" data-id="${lesson.id}" data-value="1" ${active === item.rows.length - 1 ? "disabled" : ""}>下一步</button>
        </div>` : ""}
    </section>`;
  }

  const exampleById = (id) => lessonsById.get(id)?.example ?? topicExamples[id];
  const canRunExample = (example) => Boolean(example) && example.browserRun !== false;

  function examplePanel(example, id) {
    if (!example) return "";
    return `<section class="panel example-block">
      <div class="between"><h2>示例程序</h2>
        ${canRunExample(example) ? `<div class="wrap-row">
          ${button("载入代码练习", "open-example", id, "small")}
          ${button(icon("play") + "运行示例", "run-example", id, "small secondary")}
        </div>` : '<span class="micro">在本机 C99 编译器运行</span>'}
      </div>
      <pre class="code-dark"><code>${colorCode(example.code)}</code></pre>
      <div class="example-footer">
        <div class="samples grid two">
          <div><h3>示例输入</h3><pre class="sample-box">${esc(example.stdin || "无")}</pre></div>
          <div><h3>预期输出</h3><pre class="sample-box">${esc(example.stdout)}</pre></div>
        </div>
        <pre class="output-box" id="example-output" aria-live="polite" hidden></pre>
      </div>
    </section>`;
  }

  function lessonPage(lesson) {
    const unit = unitsById.get(lesson.unitId);
    const index = lessons.indexOf(lesson);
    const next = lessons[index + 1];
    const body = reader.renderLesson(lesson, {
      esc, renderWorked: () => workedPanel(lesson),
      renderExample: () => examplePanel(lesson.example, lesson.id),
      renderTopics: () => chapterTopics(lesson),
      renderCheck: (question, i) => lessonCheckMarkup(lesson, question, i),
      renderFinish: () => `<div class="reader-finish-actions">
        <button type="button" class="button primary" data-action="complete-lesson" data-id="${esc(lesson.id)}"
          aria-pressed="${Boolean(state.completed[lesson.id])}" ${state.completed[lesson.id] ? "disabled" : ""}>${state.completed[lesson.id] ? "已完成" : "标记完成"}</button>
        ${next ? jumpLink("下一课", lessonDestination(next.id)) : jumpLink("返回工作台", "home")}
      </div>`,
    });
    return `<div class="learning-reader">
      <div class="reader-toolbar">
        <div class="reader-breadcrumb"><a href="#home" class="text-link">学习工作台</a><span aria-hidden="true">/</span><span>${esc(unit.title)}</span></div>
        <button class="button small" type="button" data-action="directory-toggle" aria-controls="reader-sidebar" aria-expanded="${!directoryCollapsed}">${directoryCollapsed ? "展开目录" : "收起目录"}</button>
        <button class="button small" type="button" data-action="directory-open" aria-haspopup="dialog" aria-controls="reader-directory">${icon("list")}目录</button>
      </div>
      <div class="reader-layout ${directoryCollapsed ? "reader-layout-wide" : ""}">
        <aside id="reader-sidebar" class="reader-sidebar" ${directoryCollapsed ? "hidden" : ""}>
          <h2>章节目录</h2>
          ${lessonDirectory(lesson.id, "课时章节目录")}
        </aside>
        <article class="reader-article" aria-labelledby="reader-title">
          <header class="reader-header">
            <p class="reader-kicker">第 ${index + 1} 课 <span aria-hidden="true">·</span> ${lesson.minutes} 分钟</p>
            <h1 id="reader-title">${esc(lesson.title)}</h1>
            <nav class="reader-section-links" aria-label="课时小节">
              ${reader.sections.map(({ id, title }) => `<a href="#${lessonDestination(lesson.id, id)}">${esc(title)}</a>`).join("")}
            </nav>
          </header>
          ${body}
        </article>
      </div>
      <dialog class="reader-drawer" id="reader-directory" aria-labelledby="drawer-title">
        <div class="drawer-heading"><h2 id="drawer-title">章节目录</h2>${button("关闭目录", "directory-close", "", "small")}</div>
        ${lessonDirectory(lesson.id, "移动端章节目录")}
      </dialog>
    </div>`;
  }

  function historyList() {
    if (!state.attempts.length) {
      return '<div class="panel empty"><p>交卷后，这里会显示成绩和解析。</p></div>';
    }
    const items = state.attempts.slice().sort((a, b) => b.submittedAt - a.submittedAt);
    return `<div class="history-list">${items.map((attempt) => {
      const paper = papersById.get(attempt.paperId);
      if (!paper) return "";
      const score = engine.scorePaper(paper, attempt);
      return `<div class="panel history-row"><div><p>${esc(paper.title)}</p>
        <p class="micro">${esc(stamp(attempt.submittedAt))}　${score.earned} / ${score.total} 分${score.pending ? " · 有待自评题" : ""}</p></div>
        ${jumpLink("查看成绩", "result/" + attempt.id, "small")}</div>`;
    }).join("")}</div>`;
  }

  function archivesPage() {
    return `<div class="grid two">${data.archives.map((item) => `<article class="archive-card">
      <div class="between"><h3>${esc(item.year)} 学年 ${esc(item.stage)}</h3>${pill(item.pdf ? "PDF" : "维基真题")}</div>
      <p class="card-description">第一学期 · ${esc(item.college)}</p>
      <div class="card-foot">${sourceLink(item.url, item.pdf ? "查看 PDF 原卷入口" : "打开原卷")}
        ${papersById.has(item.id) ? button("在线选练", "open-paper", item.id, "small secondary") : ""}</div>
    </article>`).join("")}</div>
    <div class="source-note">
      <p>原卷来源为 BYR Docs 及其维基真题。在线题面采用重新表述，部分题型与输入输出样例经过编排，沿用原题编号。改写题面按 ${sourceLink(data.license, "CC BY-NC-SA 4.0")} 授权。</p>
      <p>2023–2024 学年期中 PDF 在 BYR Docs 登录后可读。${sourceLink(data.directory, "打开 BYR Docs 课程目录")}</p>
    </div>`;
  }

  function paperList(filter = "all") {
    const tabs = [["all", "全部在线"], ["course", "课件测验"], ["past", "真题选练"], ["mock", "模拟卷"], ["archive", "原卷档案"]];
    const selected = tabs.some(([id]) => id === filter) ? filter : "all";
    const list = selected === "all" ? papers : papers.filter((paper) => paper.type === selected);
    return pageHeader("真题与模拟", "课件测验、历年真题选练和原创模拟卷均可限时答卷或不限时练习。") +
      `<nav class="filter-bar" aria-label="试卷分类">${tabs.map(([id, label]) =>
        `<a href="#papers/${id}" ${selected === id ? 'aria-current="page"' : ""}>${label}</a>`).join("")}</nav>` +
      (selected === "archive" ? archivesPage() : `<div class="grid three papers">${list.map(paperCard).join("")}</div>
        <section class="section">${sectionHeader("答卷记录")}${historyList()}</section>`);
  }

  function sampleMarkup(samples) {
    return samples.map((sample, index) => `<div class="samples grid two">
      <div><h3>${index ? "样例输入 " + (index + 1) : "样例输入"}</h3><pre class="sample-box">${esc(sample.input)}</pre></div>
      <div><h3>${index ? "样例输出 " + (index + 1) : "样例输出"}</h3><pre class="sample-box">${esc(sample.output)}</pre></div>
    </div>`).join("");
  }

  function questionBody(question) {
    return `<div class="prompt"><p>${question.prompt}</p></div>
      ${question.snippet ? `<pre class="code-light"><code>${esc(question.snippet)}</code></pre>` : ""}
      ${question.parts?.length ? `<ol class="prompt-list">${question.parts.map((part) => `<li>${part}</li>`).join("")}</ol>` : ""}
      ${question.inputFormat ? `<div class="io-text"><p><strong>输入</strong>　${question.inputFormat}</p>
        <p><strong>输出</strong>　${question.outputFormat}</p></div>` : ""}
      ${sampleMarkup(question.samples ?? [])}
      ${question.driver ? `<details class="compact-details"><summary>裁判程序与函数接口</summary>
        <pre class="code-light"><code>${esc(question.driver)}</code></pre></details>` : ""}`;
  }

  function answerEditor(question, value) {
    if (question.kind === "choice") return optionsMarkup(question.options, value, "exam-choice", question.id);
    if (question.kind === "fill") {
      return `<div class="answer-editor">
        <label for="exam-answer">你的答案</label>
        <input id="exam-answer" class="text-field" maxlength="100" autocomplete="off" spellcheck="false" value="${esc(value)}">
      </div>`;
    }
    const coded = Boolean(question.solutionCode);
    const hint = question.kind === "function" ? "填写题目要求的函数，可定义辅助函数。"
      : question.kind === "program" ? "从头文件开始写完整的 C 程序。"
      : question.kind === "algorithm" ? "可按小问写思路、伪代码或 C 代码。"
      : "按小问写出结果和理由。";
    return `<div class="answer-editor">
      <label for="exam-answer">你的答案</label>
      <textarea id="exam-answer" class="${coded ? "code-input" : ""}" maxlength="16000" spellcheck="false" placeholder="${hint}">${esc(value)}</textarea>
    </div>`;
  }

  function boardMarkup(paper, session) {
    const done = paper.questions.filter((question) => engine.answered(question, session.answers[question.id])).length;
    return `<div class="between"><h2>答题卡</h2><span class="micro">已答 ${done} / ${paper.questions.length}</span></div>
      <div class="question-grid">${paper.questions.map((q, index) => {
        const filled = engine.answered(q, session.answers[q.id]);
        const flag = Boolean(session.marked[q.id]);
        return `<button type="button" class="q-cell${filled ? " done" : ""}${flag ? " marked" : ""}" data-action="question" data-value="${index}"
          ${index === session.index ? 'aria-current="step"' : ""} aria-label="第 ${index + 1} 题，${filled ? "已答" : "未答"}${flag ? "，已标记" : ""}">${index + 1}</button>`;
      }).join("")}</div>
      <div class="legend"><span class="answered">已答</span><span class="flagged">已标记</span><span>未答</span></div>
      <p class="exam-save-note">作答自动保存。${session.deadline === null ? "" : "离开页面时计时仍继续。"}</p>`;
  }

  function examPage(paper, session) {
    const question = paper.questions[session.index];
    const flagged = Boolean(session.marked[question.id]);
    const countdown = engine.remaining(session.deadline);
    return `<div class="exam-top">
      <div class="between">
        <div><a href="#papers" class="text-link">全部试卷</a><h1>${esc(paper.title)}</h1></div>
        <div class="wrap-row">
          ${countdown === null ? pill("不限时练习")
            : `<span class="timer" id="exam-timer" aria-label="剩余时间">${icon("clock")}<time id="exam-clock">${engine.clockText(countdown)}</time></span>`}
          ${button("交卷", "request-submit", paper.id, "primary")}
        </div>
      </div>
    </div>
    <div class="exam-layout">
      <div class="stack">
        <section class="panel question">
          <div class="between"><div class="muted-row">
            ${pill(kindNames[question.kind])}<span>第 ${session.index + 1} 题 · ${question.points} 分</span>
            ${paper.type === "past" ? `<span>原题 ${esc(question.number)}</span>` : `<span>题号 ${esc(question.number)}</span>`}
          </div>
          <button type="button" class="button small ${flagged ? "secondary" : ""}" data-action="flag" aria-pressed="${flagged}">
            ${icon("flag")}<span>${flagged ? "已标记" : "标记"}</span>
          </button></div>
          <h2 class="question-heading" tabindex="-1">${esc(question.title)}</h2>
          ${questionBody(question)}
          ${answerEditor(question, session.answers[question.id])}
        </section>
        <div class="exam-actions">
          <button type="button" class="button" data-action="previous" ${session.index === 0 ? "disabled" : ""}>上一题</button>
          ${session.index === paper.questions.length - 1
            ? button("检查并交卷", "request-submit", paper.id, "secondary")
            : button("下一题", "next", "", "primary")}
        </div>
      </div>
      <aside class="panel side-panel" id="answer-board">${boardMarkup(paper, session)}</aside>
    </div>`;
  }

  function displayAnswer(question, result) {
    if (result.status === "blank") return '<p class="subtle">本题未作答。</p>';
    if (question.kind === "choice") return `<p>${alphabet[result.value]}. ${question.options[result.value]}</p>`;
    return `<pre class="answer-text">${esc(result.value)}</pre>`;
  }

  function explanationMarkup(question) {
    const key = question.kind === "choice"
      ? `<p><strong>正确答案</strong>　${alphabet[question.correct]}. ${question.options[question.correct]}</p>`
      : question.kind === "fill" ? `<p><strong>参考答案</strong>　${esc(question.accepted[0])}</p>` : "";
    const rubric = question.rubric?.length ? `<ol class="rubric">${question.rubric.map((part) =>
      `<li>${part.body} <span class="micro">（${part.points} 分）</span>
        ${part.code ? `<pre class="code-light"><code>${esc(part.code)}</code></pre>` : ""}</li>`).join("")}</ol>` : "";
    return key + (question.explanation ? `<p>${question.explanation}</p>` : "") + rubric +
      (question.solutionCode ? `<details class="compact-details"><summary>C99 参考代码</summary>
        <pre class="code-light"><code>${esc(question.solutionCode)}</code></pre></details>` : "");
  }

  function answerDetail(paper, question, attempt, review = false) {
    const result = engine.questionResult(question, attempt);
    const objective = engine.isObjective(question);
    const [label, style] = vocabulary[result.status];
    const written = !objective && result.status !== "blank";
    const uid = question.id;
    const badge = pill(label, style);
    const studyLink = question.topicId ? `<a href="#topic/${question.topicId}" class="text-link">复习对应知识点</a>`
      : question.lessonId ? `<a href="#learn/${question.lessonId}" class="text-link">复习相关章节</a>` : "";
    const runSamples = !review && written && question.kind !== "algorithm" && question.samples?.length && question.browserRun !== false
      ? `<div>${button(icon("play") + (question.samples.length > 1 ? "运行我的代码（样例 1）" : "运行我的代码样例"), "run-answer", uid, "small secondary")}
          <pre class="output-box" data-run-output="${uid}" aria-live="polite" hidden></pre></div>`
      : question.browserRun === false && question.solutionCode
        ? '<p class="micro">本题样例使用本机 C99 编译器运行。函数题请把答案接在裁判程序后。</p>' : "";
    return `<details class="panel review-item" data-detail="${uid}">
      <summary>
        <div>${review ? `<span class="micro">${esc(paper.title)}</span><br>` : ""}
          <span class="micro">${esc(question.number)} ·</span> ${esc(question.title)}</div>
        <span class="wrap-row">${badge}${icon("down")}</span>
      </summary>
      <div class="review-body">
        <div class="question">${questionBody(question)}</div>
        <div><h4>你的答案</h4>${displayAnswer(question, result)}</div>
        ${runSamples}
        <div><h4>题目解析</h4>${explanationMarkup(question)}</div>
        ${studyLink}
        ${written && !review ? `<form class="self-score" data-form="self-score" data-id="${uid}">
          <label for="score-${uid}">自评分</label>
          <input id="score-${uid}" name="score" type="number" min="0" max="${question.points}" step="1" value="${result.score ?? ""}" required>
          <span class="micro">满分 ${question.points}</span><button type="submit" class="button small">保存自评</button>
        </form>` : ""}
        ${review ? jumpLink(objective ? "重练本题" : "标为已复习", "review/" + uid, "small secondary") : ""}
      </div>
    </details>`;
  }

  function resultPage(paper, attempt) {
    const score = engine.scorePaper(paper, attempt);
    const reviewText = score.pending ? "有 " + score.pending + " 道已作答的题待自评。" : "本卷已完成评分。";
    return `<div class="panel">
      <div class="between wrap-row">
        <div><div class="muted-row">${pill(attempt.timedOut ? "到时交卷" : "已交卷", "good")}<span>${esc(stamp(attempt.submittedAt))}</span></div>
        <h1 class="detail-title">成绩与解析</h1><p class="subtle">${esc(paper.title)} · ${reviewText}</p></div>
        <div class="wrap-row">${jumpLink("错题本", "review")}${jumpLink("返回试卷", "papers", "secondary")}</div>
      </div>
      <div class="score-strip">
        <div class="score-box"><strong id="overall-score">${score.earned} / ${score.total}</strong><p>当前得分</p></div>
        <div class="score-box"><strong>${score.objective} / ${score.objectiveTotal}</strong><p>单选及填空得分</p></div>
        <div class="score-box"><strong>${score.answered} / ${paper.questions.length}</strong><p>已答题数</p></div>
      </div>
    </div>
    <section class="section">
      ${sectionHeader("逐题查看", paper.type === "course" ? '<a href="#learn" class="text-link">课件学习路径</a>'
        : sourceLink(paper.sourceUrl, paper.type === "past" ? "查看原卷" : "题型参考"))}
      <div class="result-list">${paper.questions.map((question) => answerDetail(paper, question, attempt)).join("")}</div>
    </section>`;
  }

  function reviewPage() {
    const entries = failures();
    const description = "最近作答中答错、空答和自评未满分的题会归入这里。";
    if (!entries.length) {
      return pageHeader("错题本", description) + `<div class="panel empty">
        <span class="tile-icon mint">${icon("check")}</span><h2>目前没有待复习的题</h2>
        <p>做完一套试卷，回到这里查看需要再练的题。</p>${jumpLink("选择试卷", "papers", "secondary")}
      </div>`;
    }
    return pageHeader("错题本", "待复习 " + entries.length + " 道。答对重练题后会从这里移出。") +
       `<div class="result-list">${entries.map(({ paper, question, attempt }) => answerDetail(paper, question, attempt, true)).join("")}</div>`;
  }

  function retryPage(entry) {
    const { question } = entry;
    const retry = question.kind === "choice" ? optionsMarkup(question.options, undefined, "retry-choice", question.id)
      : question.kind === "fill" ? `<form class="answer-editor" data-form="retry-fill" data-id="${question.id}">
        <label for="retry-value">重新作答</label><input class="text-field" id="retry-value" name="answer" maxlength="100" required>
        <div><button class="button primary" type="submit">检查答案</button></div></form>`
      : `<div class="stack"><h3>参考要点</h3>${explanationMarkup(question)}
        <div>${button("完成复习", "mark-rehearsed", question.id, "primary")}</div></div>`;
    return `<a class="text-link" href="#review">错题本</a>
      ${pageHeader(esc(question.title), esc(entry.paper.title))}
      <section class="panel question">
        ${questionBody(question)}<div class="section">${retry}</div>
        <p class="quiz-message" id="retry-feedback" role="status" hidden></p>
      </section>`;
  }

  function labPage() {
    const draft = state.lab ?? lessonsById.get("control").example;
    return pageHeader("代码练习", "在浏览器中运行课程常用的 C 语言写法，可以修改代码与标准输入。") +
      `<div class="lab-layout">
        <section class="panel workspace-editor">
          <div class="between"><label class="field-label" for="lab-code">main.c</label>
            ${button(icon("play") + "运行代码", "run-lab", "", "primary")}</div>
          <textarea id="lab-code" spellcheck="false" maxlength="16000">${esc(draft.code)}</textarea>
          <label class="field-label" for="lab-example">载入例程</label>
          <select id="lab-example" class="text-field"><option value="">选择例程</option>
            <optgroup label="章节例程">${lessons.filter((lesson) => canRunExample(lesson.example))
              .map((lesson) => `<option value="${lesson.id}">${esc(lesson.title)}</option>`).join("")}</optgroup>
            <optgroup label="知识点例程">${topics.filter((topic) => canRunExample(topicExamples[topic.id]))
              .map((topic) => `<option value="${topic.id}">${esc(topic.title)}</option>`).join("")}</optgroup>
          </select>
        </section>
        <section class="panel workspace-editor">
          <label class="field-label" for="lab-stdin">标准输入</label>
          <textarea id="lab-stdin" class="short" maxlength="12000" spellcheck="false" placeholder="把所有输入写在这里">${esc(draft.stdin)}</textarea>
          <h2 class="field-label">运行输出</h2>
          <pre class="output-box" id="lab-output" aria-live="polite">点击“运行代码”查看结果。</pre>
          <p class="micro">这里使用教学解释器，适合运行课程例程和小规模样例。代码与输入保存在当前浏览器。</p>
        </section>
      </div>`;
  }

  function showDialog(title, message, actions, handler) {
    dialogAction = handler;
    dialog.innerHTML = `<h2 id="dialog-title">${esc(title)}</h2><p>${esc(message)}</p>
      <form class="dialog-actions" method="dialog">
        <button type="submit" class="button" value="cancel" autofocus>取消</button>
        ${actions.map(({ label, value, style }) =>
          `<button type="submit" class="button ${style}" value="${value}">${label}</button>`).join("")}
      </form>`;
    dialog.showModal();
  }

  function currentExam() {
    const [view, id] = route();
    const paper = view === "exam" ? papersById.get(id) : null;
    const session = paper && state.sessions[paper.id];
    return session ? { paper, session, question: paper.questions[session.index] } : null;
  }

  function rememberSubmission(session, timedOut) {
    const existing = state.attempts.find((attempt) => attempt.id === session.id);
    if (!existing) state.attempts.push(engine.sealSession(session, timedOut));
    delete state.sessions[session.paperId];
    return session.id;
  }

  function expireSessions() {
    const [view, id] = route();
    let changed = false;
    let here = null;
    const now = Date.now();
    for (const session of Object.values(state.sessions)) {
      if (session.deadline !== null && session.deadline <= now) {
        const attemptId = rememberSubmission(session, true);
        if (view === "exam" && session.paperId === id) here = attemptId;
        changed = true;
      }
    }
    if (changed) save();
    if (here) {
      if (dialog.open) dialog.close();
      notice("时间到，答卷已自动提交。");
      go("result/" + here);
    }
    return Boolean(here);
  }

  function updateClock() {
    const field = document.querySelector("#exam-clock");
    if (!field) return;
    const context = currentExam();
    if (!context) return;
    const remaining = engine.remaining(context.session.deadline);
    if (remaining === null) return;
    field.textContent = engine.clockText(remaining);
    document.querySelector("#exam-timer").classList.toggle("alert", remaining <= 300);
  }

  function render(focus = false) {
    if (expireSessions()) return;
    const [view, id, slide, topic] = route();
    const lesson = view === "learn" ? lessonsById.get(id) : null;
    let markup;
    switch (view) {
      case "learn":
        markup = lesson ? lessonPage(lesson) : learn();
        break;
      case "topics":
      case "topic":
        markup = view === "topic" && topicsById.has(id) ? topicPage(topicsById.get(id)) : topicIndex();
        break;
      case "slides":
        markup = /^\d{1,2}$/.test(id ?? "") && slideDecks[Number(id)]
          ? slidePage(Number(id), Number(slide), topic) : slideCatalog();
        break;
      case "papers":
        markup = paperList(id);
        break;
      case "exam": {
        const active = currentExam();
        markup = active ? examPage(active.paper, active.session) :
          pageHeader("开始答卷", "请先从试卷目录中选择考试或练习。") + jumpLink("选择试卷", "papers", "primary");
        break;
      }
      case "result": {
        const attempt = state.attempts.find((item) => item.id === id);
        const paper = attempt && papersById.get(attempt.paperId);
        markup = paper ? resultPage(paper, attempt) :
          pageHeader("答卷记录", "此答卷不在当前浏览器中。") + jumpLink("选择试卷", "papers", "primary");
        break;
      }
      case "review": {
        const entry = id && failures().find((item) => item.question.id === id);
        markup = entry ? retryPage(entry) : reviewPage();
        break;
      }
      case "lab":
        markup = labPage();
        break;
      default:
        markup = home();
    }
    clearTimeout(readingTimer);
    cancelAnimationFrame(restoreFrame);
    restoringReading = false;
    activeLessonId = lesson?.id ?? null;
    renderedHash = location.hash;
    document.body.classList.toggle("learning-mode", Boolean(lesson) || view === "home");
    main.innerHTML = markup;
    voice.mount(main);
    drawChrome(view);
    updateClock();
    const targetUnit = view === "learn" && unitsById.has(id) ? document.getElementById(id) : null;
    if (lesson) {
      if (focus) main.focus({ preventScroll: true });
      restoreReading(lesson.id, slide);
    } else if (targetUnit) {
      targetUnit.focus({ preventScroll: true });
      targetUnit.scrollIntoView({ block: "start" });
    } else if (focus) {
      main.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }

  function openPaper(id) {
    expireSessions();
    const paper = papersById.get(id);
    if (!paper) return;
    if (state.sessions[id]) {
      go("exam/" + id);
      return;
    }
    showDialog(paper.title, paper.questions.length + " 道题，满分 " + totalPoints(paper) +
      " 分。限时模式为 " + paper.minutes + " 分钟，交卷后可查看答案与解析。", [
      { label: "不限时练习", value: "practice", style: "secondary" },
      { label: "开始计时", value: "timed", style: "primary" },
    ], (mode) => {
      if (!state.sessions[id]) {
        const key = crypto.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2);
        state.sessions[id] = engine.newSession(paper, key, mode === "timed");
        save();
      }
      go("exam/" + id);
    });
  }

  function requestSubmission() {
    if (expireSessions()) return;
    const context = currentExam();
    if (!context) return;
    const { paper, session } = context;
    const blank = paper.questions.filter((q) => !engine.answered(q, session.answers[q.id])).length;
    showDialog("确认交卷", blank ? "还有 " + blank + " 道题未答。提交后会生成成绩和逐题解析。"
      : "所有题均已作答。提交后会生成成绩和逐题解析。", [
      { label: "确认交卷", value: "submit", style: "primary" },
    ], () => {
      if (expireSessions()) return;
      const latest = state.sessions[paper.id];
      if (!latest || latest.id !== session.id) return;
      const id = rememberSubmission(latest, false);
      save();
      go("result/" + id);
    });
  }

  function refreshBoard({ paper, session }) {
    const board = document.querySelector("#answer-board");
    if (board) board.innerHTML = boardMarkup(paper, session);
  }

  function rememberAnswer(value) {
    if (expireSessions()) return;
    const context = currentExam();
    if (!context) return;
    context.session.answers[context.question.id] = value;
    save();
    refreshBoard(context);
  }

  function navigateQuestion(action, position) {
    if (expireSessions()) return;
    const context = currentExam();
    if (!context) return;
    const { session, paper } = context;
    const next = action === "question" ? position : session.index + (action === "next" ? 1 : -1);
    if (!Number.isInteger(next) || next < 0 || next >= paper.questions.length) return;
    session.index = next;
    save();
    render();
    main.querySelector(".question-heading")?.focus();
  }

  function flagQuestion(trigger) {
    if (expireSessions()) return;
    const context = currentExam();
    if (!context) return;
    const { session, question } = context;
    const value = !session.marked[question.id];
    session.marked[question.id] = value;
    save();
    trigger.setAttribute("aria-pressed", String(value));
    trigger.classList.toggle("secondary", value);
    trigger.querySelector("span").textContent = value ? "已标记" : "标记";
    refreshBoard(context);
  }

  function rehearse(id, input) {
    const entry = failures().find(({ question }) => question.id === id);
    if (!entry) return;
    if (engine.isObjective(entry.question) && !engine.correct(entry.question, input)) {
      const feedback = document.querySelector("#retry-feedback");
      feedback.hidden = false;
      feedback.className = "quiz-message bad";
      feedback.textContent = "这次还没有答对，再检查一下。";
      return;
    }
    state.rehearsed[id] = Math.max(Date.now(), entry.attempt.submittedAt);
    save();
    go("review");
    notice(engine.isObjective(entry.question) ? "重练答对，已从待复习题中移出。" : "已完成本题复习。");
  }

  function storeSelfScore(id, value) {
    const [, attemptId] = route();
    const attempt = state.attempts.find((item) => item.id === attemptId);
    const q = attempt && papersById.get(attempt.paperId)?.questions.find((item) => item.id === id);
    const score = Number(value);
    if (!q || engine.isObjective(q) || !engine.answered(q, attempt.answers[q.id]) ||
        value === "" || !Number.isInteger(score) || score < 0 || score > q.points) return;
    attempt.manual = { ...attempt.manual, [id]: score };
    save();
    const expanded = [...main.querySelectorAll("details[data-detail][open]")].map((detail) => detail.dataset.detail);
    render();
    for (const detail of main.querySelectorAll("details[data-detail]")) {
      detail.open = expanded.includes(detail.dataset.detail);
    }
    notice("自评分已保存。");
  }

  function loadExample(id) {
    const example = exampleById(id);
    if (!canRunExample(example)) return;
    state.lab = { code: example.code, stdin: example.stdin };
    save();
    go("lab");
  }

  function executeCode(code, input) {
    return new Promise((resolve) => {
      if (!code.trim()) {
        resolve({ ok: false, error: "请先填写代码。" });
        return;
      }
      let worker;
      try {
        worker = new Worker("./runner.js");
      } catch {
        resolve({ ok: false, error: "当前页面无法启动本地解释器。请通过网站地址打开代码练习。" });
        return;
      }
      const finish = (value) => {
        clearTimeout(timeout);
        worker.terminate();
        resolve(value);
      };
      const timeout = setTimeout(() => finish({ ok: false, error: "运行超过 6 秒，已停止。请检查循环终止条件。" }), 6000);
      worker.onmessage = ({ data }) => finish(data);
      worker.onerror = (event) => {
        event.preventDefault();
        finish({ ok: false, error: "浏览器无法加载解释器。请刷新后再试。" });
      };
      worker.postMessage({ code, input });
    });
  }

  function normalizedOutput(value) {
    return value.replace(/\r/g, "").trim().split("\n").map((line) =>
      line.trim().replace(/[ \t]+/g, " ")).join("\n");
  }

  async function playback(trigger, box, code, input, expected) {
    if (!box) return;
    trigger.disabled = true;
    box.hidden = false;
    box.className = "output-box";
    box.textContent = "正在运行…";
    const result = await executeCode(code, input);
    if (!box.isConnected) return;
    trigger.disabled = false;
    if (!result.ok) {
      box.classList.add("error");
      box.textContent = "浏览器运行未完成\n" + result.error + (result.output ? "\n\n" + result.output : "");
      return;
    }
    const output = result.output || "（无标准输出）";
    if (expected === undefined) {
      box.textContent = output + (result.exit ? "\n退出状态 " + result.exit : "");
    } else {
      const match = result.exit === 0 && normalizedOutput(result.output) === normalizedOutput(expected);
      box.classList.add(match ? "success" : "error");
      box.textContent = (match ? "样例输出匹配" : "样例输出有差异") + "\n" + output +
        (match ? "" : "\n预期输出\n" + expected);
    }
  }

  function playAnswer(trigger, uid) {
    const attempt = state.attempts.find((item) => item.id === route()[1]);
    const question = attempt && papersById.get(attempt.paperId)?.questions.find((item) => item.id === uid);
    const sample = question?.samples?.[0];
    if (!sample) return;
    const code = (question.driver ? question.driver + "\n\n" : "") + (attempt.answers[uid] ?? "");
    void playback(trigger, trigger.parentElement.querySelector(".output-box"), code, sample.input, sample.output);
  }

  function advanceTrace(trigger, id, delta) {
    const worked = lessonsById.get(id)?.worked;
    const panel = trigger.closest(".worked-panel");
    if (!panel || !worked || !Number.isInteger(delta)) return;
    const index = (tracePositions.get(id) ?? 0) + delta;
    if (index < 0 || index >= worked.notes.length) return;
    tracePositions.set(id, index);
    const rows = [...panel.querySelectorAll("tbody tr")];
    for (const row of rows) row.removeAttribute("aria-current");
    rows[index].setAttribute("aria-current", "step");
    panel.querySelector("#trace-note").textContent = worked.notes[index];
    panel.querySelector("#trace-step").textContent = (index + 1) + " / " + rows.length + " 步";
    const previous = panel.querySelector('[data-value="-1"]');
    const next = panel.querySelector('[data-value="1"]');
    previous.disabled = index === 0;
    next.disabled = index === rows.length - 1;
    if (trigger.disabled) (trigger === next ? previous : next).focus({ preventScroll: true });
  }

  function lessonCheckFromKey(key) {
    const [lessonId, group = "0", revisedIndex] = key.split(":");
    const lesson = lessonsById.get(lessonId);
    const index = Number(group === "chapter-v2" ? revisedIndex : group);
    const question = lesson && reader.checksFor(lesson)[index];
    return { lesson, index, question: question && checkKey(lesson, question, index) === key ? question : null };
  }

  function markLessonDone(trigger, id) {
    const lesson = lessonsById.get(id);
    if (!lesson) return;
    state.completed[id] = true;
    save();
    trigger.textContent = "已完成";
    trigger.setAttribute("aria-pressed", "true");
    trigger.disabled = true;
    trigger.parentElement.querySelector("a")?.focus({ preventScroll: true });
    rememberReading(trigger.closest("[data-reading-section]"));
    for (const link of main.querySelectorAll("[data-lesson-link]")) {
      if (link.dataset.lessonLink !== id) continue;
      const status = link.querySelector(".directory-status");
      status.hidden = false;
      status.textContent = "已完成";
    }
    const unit = unitsById.get(lesson.unitId);
    const count = unit.ids.filter((lessonId) => state.completed[lessonId]).length;
    for (const group of main.querySelectorAll("[data-directory-unit]")) {
      if (group.dataset.directoryUnit !== unit.id) continue;
      const hint = group.querySelector(".directory-count");
      hint.textContent = count + " / " + unit.ids.length;
      hint.setAttribute("aria-label", "已完成 " + hint.textContent + " 课");
    }
    notice("本课已标记完成。");
    drawChrome("learn");
  }

  main.addEventListener("click", (event) => {
    const drawer = event.target.closest("#reader-directory");
    if (drawer) {
      const link = event.target.closest("[data-lesson-link]");
      if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        if (link.dataset.lessonLink === activeLessonId) event.preventDefault();
        drawer.close();
      } else if (event.target === drawer) {
        drawer.close();
      }
    }
    const trigger = event.target.closest("[data-action]");
    if (!trigger || trigger.disabled) return;
    const { action, id, value } = trigger.dataset;
    switch (action) {
      case "open-paper": openPaper(id); break;
      case "request-submit": requestSubmission(); break;
      case "question": case "previous": case "next": navigateQuestion(action, Number(value)); break;
      case "flag": flagQuestion(trigger); break;
      case "exam-choice":
        rememberAnswer(Number(value));
        for (const option of trigger.closest(".choice-list").querySelectorAll(".choice")) {
          option.setAttribute("aria-pressed", String(option === trigger));
        }
        break;
      case "lesson-retry": {
        const { lesson, index, question } = lessonCheckFromKey(id);
        if (!question) return;
        delete state.quiz[id];
        delete state.quizDrafts[id];
        save();
        const panel = trigger.closest(".lesson-check");
        panel.innerHTML = lessonCheckMarkup(lesson, question, index);
        panel.querySelector("input")?.focus({ preventScroll: true });
        rememberReading(panel.closest("[data-reading-section]"));
        break;
      }
      case "complete-lesson": markLessonDone(trigger, id); break;
      case "directory-toggle":
        directoryCollapsed = !directoryCollapsed;
        main.querySelector("#reader-sidebar").hidden = directoryCollapsed;
        main.querySelector(".reader-layout").classList.toggle("reader-layout-wide", directoryCollapsed);
        trigger.setAttribute("aria-expanded", String(!directoryCollapsed));
        trigger.textContent = directoryCollapsed ? "展开目录" : "收起目录";
        break;
      case "directory-open":
        rememberReading();
        main.querySelector("#reader-directory").showModal();
        break;
      case "directory-close": drawer?.close(); break;
      case "master-topic": {
        const mastered = !state.masteredTopics[id];
        if (mastered) state.masteredTopics[id] = true;
        else delete state.masteredTopics[id];
        save();
        trigger.textContent = mastered ? "已掌握" : "标为掌握";
        trigger.setAttribute("aria-pressed", String(mastered));
        const current = main.querySelector('.lesson-toc a[aria-current="page"]');
        if (mastered) current?.insertAdjacentHTML("beforeend", icon("check"));
        else current?.querySelector(".icon")?.remove();
        break;
      }
      case "retry-choice": rehearse(id, Number(value)); break;
      case "mark-rehearsed": rehearse(id); break;
      case "open-example": loadExample(id); break;
      case "trace": advanceTrace(trigger, id, Number(value)); break;
      case "run-example": {
        const example = exampleById(id);
        if (!canRunExample(example)) return;
        void playback(trigger, document.querySelector("#example-output"), example.code, example.stdin, example.stdout);
        break;
      }
      case "run-lab": {
        const code = document.querySelector("#lab-code").value;
        const input = document.querySelector("#lab-stdin").value;
        void playback(trigger, document.querySelector("#lab-output"), code, input);
        break;
      }
      case "run-answer": playAnswer(trigger, id); break;
    }
  });

  main.addEventListener("input", (event) => {
    if (event.target.id === "exam-answer") rememberAnswer(event.target.value);
    if (event.target.id === "topic-search") {
      searchForm.query = event.target.value;
      updateTopicIndex();
    }
    if (event.target.id === "lab-code" || event.target.id === "lab-stdin") {
      state.lab = { code: document.querySelector("#lab-code").value, stdin: document.querySelector("#lab-stdin").value };
      save();
    }
  });

  main.addEventListener("change", (event) => {
    const quizForm = event.target.closest('form[data-form="lesson-check"]');
    if (quizForm && event.target.name === "answer" && event.target.checked) {
      state.quizDrafts[quizForm.dataset.id] = Number(event.target.value);
      rememberReading(quizForm.closest("[data-reading-section]"));
      save();
    }
    if (event.target.id === "lab-example" && event.target.value) loadExample(event.target.value);
    if (event.target.id === "topic-unit") {
      searchForm.unit = event.target.value;
      updateTopicIndex();
    }
    if (event.target.id === "slide-deck") {
      const number = Number(event.target.value);
      go(slideRoute(number, firstTeachingPage(number)));
    }
    if (event.target.id === "slide-page") {
      go(slideRoute(Number(event.target.dataset.deck), Number(event.target.value)));
    }
  });

  main.addEventListener("submit", (event) => {
    const { form, id } = event.target.dataset;
    if (!form) return;
    event.preventDefault();
    const fields = new FormData(event.target);
    if (form === "self-score") storeSelfScore(id, fields.get("score"));
    if (form === "retry-fill") rehearse(id, fields.get("answer"));
    if (form === "lesson-check") {
      const { lesson, index, question } = lessonCheckFromKey(id);
      const value = fields.get("answer");
      const selected = Number(value);
      if (value === null || !question || !Number.isInteger(selected) ||
          selected < 0 || selected >= question.options.length) return;
      state.quiz[id] = selected;
      delete state.quizDrafts[id];
      save();
      const panel = event.target.closest(".lesson-check");
      panel.innerHTML = lessonCheckMarkup(lesson, question, index);
      const feedback = panel.querySelector(".reader-feedback");
      feedback.focus();
      motion?.enter(feedback);
      rememberReading(panel.closest("[data-reading-section]"));
    }
  });

  main.addEventListener("toggle", (event) => {
    if (!activeLessonId || !event.target.matches(".reader-transcript") ||
        event.target.open === Boolean(state.reading[activeLessonId]?.transcriptOpen)) return;
    rememberReading(event.target.closest("[data-reading-section]"));
  }, true);

  dialog.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = event.submitter?.value;
    const handler = dialogAction;
    dialogAction = null;
    dialog.close();
    if (value && value !== "cancel") handler?.(value);
  });
  document.querySelector(".skip-link").addEventListener("click", (event) => {
    event.preventDefault();
    main.focus();
  });
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.addEventListener("hashchange", (event) => {
    rememberReading();
    if (motion) motion.navigate(main, event, () => render(true));
    else render(true);
  });
  window.addEventListener("scroll", () => {
    if (!activeLessonId || restoringReading) return;
    clearTimeout(readingTimer);
    readingTimer = setTimeout(rememberReading, 160);
  }, { passive: true });
  window.addEventListener("pagehide", () => rememberReading());
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") rememberReading();
  });
  window.addEventListener("resize", () => {
    const drawer = main.querySelector("#reader-directory[open]");
    const trigger = main.querySelector('[data-action="directory-open"]');
    if (drawer && getComputedStyle(trigger).display === "none") drawer.close();
  });
  window.addEventListener("storage", (event) => {
    if (event.key !== storageKey) return;
    state = readState();
    const active = currentExam();
    if (active) refreshBoard(active);
    else if (!activeLessonId && route()[0] !== "lab") render();
  });
  setInterval(() => { if (!expireSessions()) updateClock(); }, 1000);
  render();
})();
