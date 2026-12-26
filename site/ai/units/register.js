(() => {
  "use strict";
  const keys = ["intro", "knowledge", "search", "learning", "networks", "deep", "bayes",
    "svm", "neural", "architectures", "self-supervised", "transformer"];
  const kinds = ["基础题", "概念辨析题", "概念辨析题", "证明题", "综合应用题"];
  const difficulty = [.44, .32, .28, .25, .21];
  const suffix = ["check", "distinguish", "compare", "reason", "apply"];
  window.AI_UNITS = [];
  window.addAiUnit = (number, title, summary, rows) => {
    const id = "ai-" + keys[number - 1];
    const questions = [];
    const lessons = rows.map(row => {
      const { id: slug, range, refs, topics, example, quiz, ...content } = row;
      const lesson = "ai-" + slug;
      const sources = refs.map(([page, label]) => ({ page, label }));
      const exercises = quiz.map((q, i) => {
        const core = {
          id: lesson + "-" + suffix[i], chapter: id, lesson, category: kinds[i], foundational: !i,
          difficultyCoefficient: difficulty[i], coverage: topics, prompt: q[0],
        };
        if (i < 3) {
          return { ...core, type: "choice", points: 5, options: q[1], correct: q[2],
            hint: q[3], steps: q.slice(4, -1), mistake: q.at(-1) };
        }
        const criteria = q[4];
        return { ...core, type: "written", points: 10, hint: q[1], steps: q[2], mistake: q[3],
          rubric: criteria.map((text, j) => ({
            text, points: Math.floor(10 / criteria.length) + Number(j < 10 % criteria.length),
          })) };
      });
      questions.push(...exercises);
      return { ...content, id: lesson, sourcePageStart: range[0], sourcePageEnd: range[1],
        sources, featuredPage: sources[0].page, keyTopics: topics,
        example: { prompt: example[0], steps: example.slice(1) }, exercise: exercises[0] };
    });
    window.AI_UNITS.push({ number, id, title, summary, lessons, questions });
  };
})();
