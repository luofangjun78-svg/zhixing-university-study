(() => {
  "use strict";
  const id = "ai";
  const phases = [
    { id: "foundations", title: "基础与方法", end: 3 },
    { id: "learning", title: "机器学习与神经网络", end: 6 },
    { id: "models", title: "分类器与深度模型专题", end: 10 },
    { id: "representation", title: "自监督学习与 Transformer", end: 12 },
  ];
  const units = window.AI_UNITS.map(unit => unit.id === "ai-transformer" ? { ...unit, number: 12 } : unit)
    .sort((a, b) => a.number - b.number);
  const handouts = [];
  const demos = window.AI_DEMOS;
  const chapters = units.map(unit => {
    const { number, id, title, summary, lessons } = unit;
    const phase = phases.find(item => number <= item.end);
    const label = String(number).padStart(2, "0");
    const deck = {
      ...window.AI_HANDOUTS[number - 1], title, unit: phase.id, sourceSummary: summary,
      lessonId: lessons[0].id, lessonPages: lessons.map(l => ({ page: l.sourcePageStart, id: l.id })),
      trackLessons: true,
      searchTopics: lessons.flatMap(lesson => [lesson.title, ...lesson.keyTopics]),
      keyTopics: [...new Set(lessons.flatMap(lesson => lesson.keyTopics))].slice(0, 5),
      sources: lessons.flatMap(l => l.sources),
    };
    handouts.push(deck);
    const entries = lessons.map((lesson, i) => {
      const { sourcePageStart, sourcePageEnd } = lesson;
      const lab = demos.find(d => d.deck === number && d.page >= sourcePageStart && d.page <= sourcePageEnd);
      return { ...lesson, demo: lesson.demo || lab?.id, outlineNumber: number + "." + (i + 1),
        handout: { ...deck, lessonId: lesson.id, sources: lesson.sources, title: lesson.title,
          lessonLabel: "课件 " + label + " · 第 " + sourcePageStart + "–" + sourcePageEnd + " 页" } };
    });
    return { id, title, summary, label, phase: phase.id, handoutRoute: true, lessons: entries };
  });
  const makeTest = (id, title, minutes, detail, indices) => ({
    id, title, minutes, detail,
    chapters: indices.map(([n]) => chapters[n - 1].id),
    selection: indices.map(([, ...items]) => items),
  });
  const course = {
    id, title: "人工智能原理及应用",
    description: "从知识表示与搜索，到机器学习、神经网络与 Transformer。",
    chapters: [], handoutRoute: { chapters, handouts }, demos,
    questions: units.flatMap(unit => unit.questions), legacyQuestions: [],
    studyPlan: {
      catalogTitle: "课程学习路线", phases, highlights: window.AI_HIGHLIGHTS,
      catalogCaption: "按课件顺序学习。展开章节可选课，进入课时后可对照原页、听讲解或做题。",
      materialChapters: phases, materialHint: "搜索支持向量机、卷积、注意力…",
      labCaption: "先预测结果，再调整参数或逐步执行。每个实验都可以回到相应课时。",
      definitionTitle: "核心概念与方法", conditionTitle: "推导与适用条件", workshopPageLabel: "课件",
      legacyRoute: route => route,
      categories: ["基础题", "概念辨析题", "证明题", "综合应用题"],
      exams: [
        makeTest("basics", "基础方法自测", 45, "从知识表示、状态空间搜索到学习与泛化。", [
          [1, 1, 6], [2, 2, 8, 11], [3, 0, 7, 19], [4, 5, 14],
        ]),
        makeTest("models", "模型专题自测", 50, "分类器、神经网络、卷积和序列模型。", [
          [5, 1, 9], [6, 0, 7], [7, 6, 3], [8, 1, 9], [9, 5], [10, 2, 8],
        ]),
        makeTest("final", "综合模拟", 90, "覆盖全部 12 份课件，含模型辨析、推导与实际应用。", [
          [1, 0], [2, 6], [3, 8], [4, 2, 9], [5, 3], [6, 6],
          [7, 9], [8, 2], [9, 1], [10, 0], [11, 6, 8], [12, 7, 21],
        ]),
      ],
    },
  };
  window.COURSE_CATALOG = { defaultId: id, courses: [course] };
})();
