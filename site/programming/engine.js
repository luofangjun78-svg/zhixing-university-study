(() => {
  "use strict";

  const isObjective = (question) => question.kind === "choice" || question.kind === "fill";
  const normalize = (value) => String(value ?? "").normalize("NFKC")
    .trim().toLowerCase().replace(/\s+/g, "").replace(/[、，]/g, ",");

  function answered(question, value) {
    if (question.kind === "choice") {
      return Number.isInteger(value) && value >= 0 && value < question.options.length;
    }
    return typeof value === "string" && value.trim().length > 0;
  }

  function correct(question, value) {
    if (!answered(question, value)) return false;
    if (question.kind === "choice") return value === question.correct;
    return question.kind === "fill" && question.accepted.some((entry) => normalize(entry) === normalize(value));
  }

  function newSession(paper, id, timed, now = Date.now()) {
    return {
      id, paperId: paper.id, startedAt: now, deadline: timed ? now + paper.minutes * 60000 : null,
      index: 0, answers: {}, marked: {},
    };
  }

  function sealSession(session, timedOut, now = Date.now()) {
    return {
      id: session.id, paperId: session.paperId, startedAt: session.startedAt,
      submittedAt: timedOut ? session.deadline : now, timedOut,
      answers: { ...session.answers }, manual: {},
    };
  }

  function questionResult(question, attempt) {
    const value = attempt.answers[question.id];
    if (!answered(question, value)) return { value, score: 0, status: "blank" };
    if (isObjective(question)) {
      return correct(question, value)
        ? { value, score: question.points, status: "correct" }
        : { value, score: 0, status: "wrong" };
    }
    const manual = attempt.manual?.[question.id];
    if (!Number.isFinite(manual) || manual < 0 || manual > question.points) {
      return { value, score: null, status: "pending" };
    }
    return { value, score: manual, status: manual === question.points ? "correct" : "partial" };
  }

  function scorePaper(paper, attempt) {
    const result = { total: 0, earned: 0, objective: 0, objectiveTotal: 0, pending: 0, answered: 0 };
    for (const question of paper.questions) {
      const grade = questionResult(question, attempt);
      result.total += question.points;
      result.earned += grade.score ?? 0;
      if (grade.status !== "blank") result.answered++;
      if (grade.status === "pending") result.pending++;
      if (isObjective(question)) {
        result.objectiveTotal += question.points;
        result.objective += grade.score;
      }
    }
    return result;
  }

  function wrongEntries(papers, attempts, rehearsed) {
    const latest = new Map();
    const paperIndex = new Map(papers.map((paper) => [paper.id, paper]));
    for (const attempt of attempts.slice().sort((a, b) => a.submittedAt - b.submittedAt)) {
      const paper = paperIndex.get(attempt.paperId);
      if (!paper) continue;
      for (const question of paper.questions) {
        const result = questionResult(question, attempt);
        if (result.status === "pending") continue;
        if (result.status === "correct") latest.delete(question.id);
        else latest.set(question.id, { paper, question, attempt, result });
      }
    }
    return [...latest.values()]
      .filter(({ question, attempt }) => (rehearsed[question.id] ?? 0) < attempt.submittedAt)
      .sort((a, b) => b.attempt.submittedAt - a.attempt.submittedAt);
  }

  function remaining(deadline, now = Date.now()) {
    return deadline === null ? null : Math.max(0, Math.ceil((deadline - now) / 1000));
  }

  function clockText(seconds) {
    const minutes = Math.floor(seconds / 60);
    return String(minutes).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
  }

  globalThis.CLAB_ENGINE = {
    isObjective, answered, correct, newSession, sealSession, questionResult, scorePaper,
    wrongEntries, remaining, clockText,
  };
})();
