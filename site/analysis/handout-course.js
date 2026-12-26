(() => {
  "use strict";

  const units = [
    { id: "review-sequences", title: "基本概念与数列极限", start: 1, end: 4, summary: "从集合、函数和有界性出发，练习数列极限的定义、性质与存在性判别，并过渡到函数极限。" },
    { id: "review-continuity", title: "函数极限与连续性", start: 5, end: 8, summary: "辨认连续与间断，复习两个重要极限、等价无穷小和闭区间上的连续函数定理。" },
    { id: "review-derivatives", title: "导数与微分", start: 9, end: 11, summary: "从瞬时变化率出发，练习导数运算、高阶导数和复合函数微分，并理解一阶微分的形式不变性。" },
    { id: "review-applications", title: "中值定理与导数应用", start: 12, end: 16, summary: "检查中值定理与洛必达法则的条件，用泰勒公式做局部展开，再用导数判断曲线的形状。" },
    { id: "review-integrals", title: "一元函数积分", start: 17, end: 24, summary: "从定积分和原函数出发，练习积分计算与广义积分判敛。用微元法计算质量、体积、弧长与旋转侧面积，再讨论曲率和积分不等式。" },
    { id: "review-ode", title: "常微分方程", start: 25, end: 25, summary: "从变化率和初值认识解曲线，练习分离变量、齐次与准齐次代换、常数变易法，并将解代回原式检验。" },
  ];
  const lessons = Object.assign({}, window.HANDOUT_LESSONS_A, window.HANDOUT_LESSONS_B, window.HANDOUT_LESSONS_C, window.HANDOUT_LESSONS_D, window.HANDOUT_LESSONS_E, window.HANDOUT_LESSONS_F, window.HANDOUT_LESSONS_G, window.HANDOUT_LESSONS_H);
  const handouts = (window.HANDOUT_FILES || []).map(file => {
    const content = lessons[file.number];
    const unit = units.find(item => item.start <= file.number && file.number <= item.end);
    return {
      ...file,
      unit: unit.id,
      lessonId: content ? `handout-${String(file.number).padStart(2, "0")}` : null,
      title: content?.title || file.filename,
      sourceSummary: content?.sourceSummary || "",
      keyTopics: content?.keyTopics || [],
      sources: content?.sources || [],
    };
  });
  const chapters = units.map(unit => ({
    ...unit,
    handoutRoute: true,
    lessons: handouts.filter(handout => handout.unit === unit.id && handout.lessonId).map(handout => ({
      ...lessons[handout.number],
      id: handout.lessonId,
      handout,
    })),
  }));

  window.HANDOUT_COURSE = { chapters, handouts };
})();
