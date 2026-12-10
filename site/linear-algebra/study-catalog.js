(() => {
  "use strict";

  const id = "linear-algebra";
  const progress = window.LinearStudyProgress;
  const reference = window.LINEAR_HANDOUT;
  const units = [...window.LINEAR_FOUNDATION_UNITS, ...window.LINEAR_CONTINUATION_UNITS];
  const demoLinks = {
    "la-least-squares-intro": "leastsquares", "la-gauss": "elimination", "la-systems-solution": "systems",
    "la-matrix-operations": "multiply", "la-matrix-inverse": "transform", "la-spatial-vectors": "space-plane",
    "la-vector-space": "combination", "la-rank": "elimination", "la-determinant-definition": "determinant",
    "la-determinant-operations": "determinant", "la-eigenvalues": "eigen",
    "la-orthogonal-projection": "projection", "la-least-squares": "leastsquares",
    "la-linear-transform": "transform", "la-space-geometry": "space-plane",
  };
  const origins = {
    system: "la-systems", matrix: "la-matrices", vector: "la-vectors", geometry: "la-vectors", det: "la-determinants",
    eigen: "la-eigen", inner: "la-orthogonality", space: "la-vectors", advanced: "la-applications", surfaces: "la-applications",
  };
  const deck = {
    ...reference,
    unit: "lecture-01-05",
    lessonId: "la-least-squares-intro",
    title: "线性代数课件 01—05",
    sourceSummary: "北京邮电大学数学科学学院 胡越。按 PDF 实际页序阅读导学和前五章。",
    keyTopics: ["方程组", "矩阵", "向量空间", "行列式", "特征值"],
  };
  const chapters = units.map((unit, index) => ({
    ...unit,
    handoutRoute: unit.learned,
    advanced: Boolean(unit.elective),
    label: !index ? "导学" : unit.elective ? "选学" : String(index).padStart(2, "0"),
    lessons: unit.lessons.map((lesson, position) => ({
      ...lesson,
      outlineNumber: index + "." + (position + 1),
      demo: demoLinks[lesson.id],
      ...(unit.learned ? { handout: {
        ...deck,
        lessonId: lesson.id,
        lessonLabel: "课件 01—05 · 第 " + lesson.sourcePageStart + " 页起",
        sources: lesson.sources,
        title: lesson.title,
      }} : {}),
    })),
  }));

  function mountPresentation(root, render) {
    render();
    const heading = root.querySelector("h1");
    if (!heading) return;
    const label = root.ownerDocument.createElement("h3");
    label.textContent = heading.textContent;
    heading.replaceWith(label);
  }
  const demos = [];
  if (typeof labModule !== "undefined") {
    for (const item of labModule.labs) {
      demos.push({ ...item, render(root) { mountPresentation(root, () => labModule.mountLab(root, item.id)); } });
    }
  }
  if (typeof geometryModule !== "undefined") {
    demos.push({ ...geometryModule.spacePlaneLab, render(root) { mountPresentation(root, () => geometryModule.mountSpacePlane(root)); } });
  }
  if (typeof surfaceModule !== "undefined") {
    demos.push({ ...surfaceModule.surfaceLab, render(root) { mountPresentation(root, () => surfaceModule.mountSurfaceLab(root)); } });
  }

  const seenPages = new Set();
  deck.sources = [];
  for (const chapter of chapters.filter(item => item.handoutRoute)) {
    for (const lesson of chapter.lessons) {
      for (const source of lesson.sources) {
        if (seenPages.has(source.page)) continue;
        seenPages.add(source.page);
        deck.sources.push(source);
      }
    }
  }
  deck.sources.sort((a, b) => a.page - b.page);
  deck.lessonPages = chapters.filter(item => item.handoutRoute).flatMap(chapter => chapter.lessons.map(lesson => ({ page: lesson.sourcePageStart, id: lesson.id })));

  function legacyRoute(old) {
    if (old.name === "lesson") return { ...old, id: progress.lessonId(old.id) };
    if (old.name === "chapter") return { ...old, id: origins[old.id] || old.id };
    if (old.name === "textbook") return { name: "handouts", id: "" };
    if (old.name === "records") return { name: old.id === "wrong" ? "mistakes" : "history", id: "" };
    if (old.name === "practice" && old.id.startsWith("chapter-")) {
      return { name: "practice", id: origins[old.id.slice(8)] || "" };
    }
    if (old.name === "practice" && old.id) return { name: "exams", id: "" };
    if (old.name === "result") return { name: "history", id: "" };
    return old;
  }

  const learned = chapters.filter(chapter => chapter.handoutRoute);
  const continuation = chapters.filter(chapter => !chapter.handoutRoute);
  const course = {
    id,
    title: "线性代数",
    description: "按课件 01—05 的顺序复习，再完成正交化、二次型及应用专题。",
    chapters: continuation,
    handoutRoute: { chapters: learned, handouts: [deck] },
    questions: window.LINEAR_REVISED_QUESTIONS,
    legacyQuestions: [],
    demos,
    studyPlan: {
      catalogTitle: "课程学习路线",
      catalogCaption: "先按课件 01—05 复习已学内容，再学正交化与二次型。带「选学」的应用专题可单独进入。",
      supplementTitle: "应用与进阶 · 选学",
      supplementCaption: "用线性变换、最小二乘与奇异值分解联系代数、几何和实际数据。",
      legacyKey: "xianxing-course-v1",
      migrateState: progress.migrate,
      legacyRoute,
      materialChapters: [{ id: deck.unit, title: "已学内容 · 课件 01—05" }],
      categories: ["基础题", "概念辨析题", "计算题", "证明题", "综合应用题"],
      exams: [
        { id: "midterm", title: "期中模拟", minutes: 45,
          chapters: ["la-systems", "la-matrices", "la-vectors"], selection: [[0, 1, 3], [1, 2, 4], [1, 3, 4]],
          detail: "方程组、矩阵运算、向量组与秩。" },
        { id: "final", title: "期末综合模拟", minutes: 90,
          chapters: ["la-systems", "la-matrices", "la-vectors", "la-determinants", "la-eigen", "la-orthogonality", "la-quadratic"],
          selection: [[1, 3], [1, 2], [1, 4], [0, 3], [1, 2], [0, 4], [2, 4]],
          detail: "从消元到谱定理与二次型，共七个必修主题。" },
        { id: "extended", title: "应用专题练习", minutes: 35,
          chapters: ["la-applications"], detail: "线性变换、最小二乘、奇异值与低秩近似。" },
      ],
    },
  };
  window.COURSE_CATALOG = { defaultId: id, courses: [course] };
})();
