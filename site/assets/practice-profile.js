(() => {
  'use strict';

  function summarize(questions) {
    const count = questions.length;
    if (!count || questions.some(question => !Number.isFinite(question.difficultyCoefficient))) return null;

    const foundationalCount = questions.filter(question => question.foundational).length;
    const foundationalPercent = 100 * foundationalCount / count;
    const coefficient = questions.reduce((total, question) => total + question.difficultyCoefficient, 0) / count;
    const percentLabel = Number(foundationalPercent.toFixed(1)) + '%';
    const label = `${count} 题 · 基础题 ${foundationalCount} 道（${percentLabel}） · 题均设计难度系数 ${coefficient.toFixed(2)}`;
    return { count, foundationalCount, foundationalPercent, coefficient, label };
  }

  window.UNIVERSITY_PRACTICE_PROFILE = Object.freeze({
    summarize,
    explanation: '难度系数是命题时预计的得分比例，数值越低表示题目越难。'
  });
})();
