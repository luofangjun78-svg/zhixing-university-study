(() => {
  "use strict";

  const format = "university-study-progress";
  const activityKey = "university-study:activity:v1";
  const completionFields = new Set(["completed", "complete", "bookmarks"]);
  const timestampFields = new Set(["rehearsed", "wrong"]);
  const ignoredKeys = new Set(["__proto__", "constructor", "prototype"]);
  const shapes = {
    programming: {
      maps: ["completed", "quiz", "quizDrafts", "reading", "masteredTopics", "sessions", "rehearsed"],
      lists: ["attempts"],
      optional: ["lab"],
    },
    analysis: {
      maps: ["complete", "review", "reading", "quickAnswers"],
      lists: ["attempts"],
      optional: ["draft"],
    },
    "linear-algebra": {
      maps: ["completed", "bookmarks", "wrong", "sessions", "complete", "review", "reading", "quickAnswers"],
      lists: ["results", "attempts"],
      optional: ["draft"],
    },
  };

  const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
  const own = (value, field) => Object.prototype.hasOwnProperty.call(value, field);
  const courses = () => Array.isArray(window.UNIVERSITY_COURSES) ? window.UNIVERSITY_COURSES : [];
  const registered = course => courses().find(item => item.id === (typeof course === "string" ? course : course?.id));
  const findLesson = (course, id) => {
    const canonical = typeof id === "string" && own(course.lessonAliases || {}, id) ? course.lessonAliases[id] : id;
    return course.lessons.find(lesson => lesson.id === canonical);
  };
  const text = (value, limit = 160) => typeof value === "string" ? value.trim().slice(0, limit) : "";
  const fieldShape = course => shapes[course.id] || { maps: [course.completionField], lists: [], optional: [] };

  function read(key) {
    try {
      const value = JSON.parse(window.localStorage.getItem(key) || "null");
      return isRecord(value) ? value : null;
    } catch {
      return null;
    }
  }

  function adaptState(course, state) {
    return course.lessonAliases && window.LinearStudyProgress ? window.LinearStudyProgress.migrate(state) : state;
  }

  function readState(course) {
    for (const key of [course.storageKey, ...(course.legacyStorageKeys || [])]) {
      const state = read(key);
      if (state) return adaptState(course, state);
    }
    return null;
  }

  function stats(course) {
    const source = registered(course);
    if (!source) return { done: 0, total: 0, percent: 0, state: {} };
    const state = readState(source) || {};
    const required = source.lessons.filter(lesson => lesson.required !== false);
    const done = required.filter(lesson => state[source.completionField]?.[lesson.id] === true).length;
    return { done, total: required.length, percent: required.length ? Math.round(100 * done / required.length) : 0, state };
  }

  function canonicalHash(course, lesson, record) {
    const value = record.hash;
    if (typeof value !== "string" || value.length > 320 || !value.startsWith(lesson.hash + "/")) return lesson.hash;
    const suffix = value.slice(lesson.hash.length + 1);
    if (course.id === "programming" && suffix === record.sectionId && own(course.sections || {}, suffix)) return value;
    if (course.id === "linear-algebra" && /^example\/[a-z0-9-]+$/i.test(suffix)) return value;
    return lesson.hash;
  }

  function normalize(course, record) {
    if (!isRecord(record)) return null;
    const lesson = findLesson(course, record.lessonId);
    if (!lesson) return null;

    const sameLesson = record.lessonId === lesson.id;
    const sectionId = sameLesson ? text(record.sectionId, 100) : "";
    const siteSection = course.sections?.[sectionId];
    const bookSection = course.sections?.[lesson.id];
    const sectionTitle = (sameLesson ? text(record.sectionTitle) : "")
      || (typeof siteSection === "string" ? siteSection : bookSection?.title)
      || "";
    const output = {
      courseId: course.id,
      hash: canonicalHash(course, lesson, { ...record, sectionId }),
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      chapterTitle: lesson.chapter || "",
      sectionId,
      sectionTitle,
    };
    for (const field of ["scrollY", "offset", "sectionOffset", "width", "page", "at"]) {
      const v = record[field];
      if ((sameLesson || field === "at") && Number.isFinite(v)) output[field] = v;
    }
    if (!(output.at > 0 && output.at <= 8_640_000_000_000_000)) delete output.at;
    if (output.scrollY < 0) delete output.scrollY;
    if (!(Number.isInteger(output.page) && output.page > 0)) delete output.page;
    return output;
  }

  function visit(course, record) {
    const source = registered(course);
    const saved = source && normalize(source, { ...record, at: Date.now() });
    if (!saved) return null;
    try {
      const current = read(activityKey) || {};
      window.localStorage.setItem(activityKey, JSON.stringify({ ...current, [source.id]: saved }));
    } catch {
      // The page still works if browser storage is unavailable.
    }
    return saved;
  }

  function nativeVisit(course, state) {
    if (!state) return null;
    const id = (course.recentFields || []).map(field => state[field]).find(value => findLesson(course, value));
    if (!id) return null;
    const lesson = findLesson(course, id);
    const reading = state.reading?.[id];
    const reference = course.sections?.[id];
    const sectionId = reading?.sectionId || reading?.section || reference?.id || "";
    const hash = course.id === "programming" && sectionId ? lesson.hash + "/" + sectionId : lesson.hash;
    return normalize(course, {
      lessonId: id, hash, sectionId, offset: reading?.offset, width: reading?.width, sectionOffset: reading?.offset,
    });
  }

  function last(course) {
    const source = registered(course);
    if (!source) return null;
    const recorded = normalize(source, read(activityKey)?.[source.id]);
    return recorded || nativeVisit(source, readState(source));
  }

  function latest() {
    const candidates = courses().map(last).filter(Boolean);
    const timed = candidates.filter(record => record.at).sort((a, b) => b.at - a.at);
    return timed[0] || (candidates.length === 1 ? candidates[0] : null);
  }

  function exportData() {
    const entries = courses().flatMap(course => {
      const state = readState(course);
      const position = last(course);
      if (!state && !position) return [];
      return [[course.id, { state: state || emptyNative(course), ...(position ? { visit: position } : {}) }]];
    });
    return { format, version: 1, exportedAt: new Date().toISOString(), courses: Object.fromEntries(entries) };
  }

  function clean(value, depth = 0) {
    if (depth > 22) throw new Error("进度文件的嵌套层数过多。");
    if (Array.isArray(value)) return value.map(item => clean(item, depth + 1));
    if (!isRecord(value)) return value;
    return Object.fromEntries(Object.entries(value).filter(([key]) => !ignoredKeys.has(key))
      .map(([key, item]) => [key, clean(item, depth + 1)]));
  }

  function emptyNative(course) {
    const { maps, lists, optional } = fieldShape(course);
    return Object.fromEntries([
      ...maps.map(field => [field, {}]),
      ...lists.map(field => [field, []]),
      ...optional.map(field => [field, null]),
    ]);
  }

  function hasAnswers(value) {
    return isRecord(value) && isRecord(value.answers) &&
      (value.deadline == null || Number.isFinite(value.deadline));
  }

  function validAnalysisRun(value) {
    return hasAnswers(value) && typeof value.id === "string" &&
      Array.isArray(value.questionIds) && value.questionIds.every(id => typeof id === "string");
  }

  function validHistoryRecord(course, value, field) {
    if (!isRecord(value) || typeof value.id !== "string") return false;
    if (course.id === "analysis" || course.id === "linear-algebra" && field === "attempts") return validAnalysisRun(value) && Number.isFinite(value.submitted);
    if (course.id === "programming") return hasAnswers(value) && typeof value.paperId === "string" && Number.isFinite(value.submittedAt);
    if (course.id === "linear-algebra") {
      return typeof value.setId === "string" && Number.isFinite(value.when) &&
        Array.isArray(value.items) && value.items.every(item => isRecord(item) && typeof item.questionId === "string");
    }
    return true;
  }

  function checkedState(course, raw) {
    let state = raw;
    if (typeof raw === "string") {
      try {
        state = clean(JSON.parse(raw));
      } catch {
        throw new Error(course.title + "的记录无法读取。");
      }
    }
    const { maps, lists, optional } = fieldShape(course);
    const fields = [...maps, ...lists, ...optional, ...(course.recentFields || [])];
    if (!isRecord(state) || !fields.some(field => own(state, field))) {
      throw new Error(course.title + "的学习记录格式无法识别。");
    }

    if (maps.some(field => own(state, field) && !isRecord(state[field])) ||
        lists.some(field => own(state, field) && (!Array.isArray(state[field]) || !state[field].every(item => validHistoryRecord(course, item, field)))) ||
        optional.some(field => own(state, field) && state[field] !== null && !isRecord(state[field]))) {
      throw new Error(course.title + "的进度或答卷格式有误。");
    }
    if ((state.sessions && Object.values(state.sessions).some(session => !hasAnswers(session) || !Number.isInteger(session.index) || session.index < 0)) ||
        ((course.id === "analysis" || course.id === "linear-algebra") && state.draft != null && !validAnalysisRun(state.draft)) ||
        (course.id === "programming" && state.reading && Object.values(state.reading).some(reading =>
          !isRecord(reading) || !own(course.sections || {}, reading.sectionId)))) {
      throw new Error(course.title + "的答题草稿或阅读位置格式有误。");
    }
    return adaptState(course, { ...emptyNative(course), ...state });
  }

  function importEntries(payload) {
    if (!isRecord(payload)) throw new Error("这不是有效的课程进度文件。");
    if (payload.format === format) {
      if (payload.version !== 1 || !isRecord(payload.courses)) throw new Error("这个进度文件的版本暂不支持。");
      return courses().filter(course => own(payload.courses, course.id)).map(course => ({
        course,
        state: payload.courses[course.id]?.state,
        visit: payload.courses[course.id]?.visit,
      }));
    }
    const single = registered(payload.courseId);
    if (single && own(payload, "state")) return [{ course: single, state: payload.state, visit: payload.visit }];
    return courses().flatMap(course => {
      const key = [course.storageKey, ...(course.legacyStorageKeys || [])].find(candidate => own(payload, candidate));
      return key ? [{ course, state: payload[key] }] : [];
    });
  }

  function migrateLinear(state, needed) {
    if (!needed || state.textbookVersion) return state;
    const sessions = { ...state.sessions };
    const former = new Set(["det", "matrix", "vector", "system", "eigen", "inner", "advanced"].map(unit => "chapter-" + unit));
    for (const key of former) {
      if (!own(sessions, key)) continue;
      sessions["previous-" + key] ||= sessions[key];
      delete sessions[key];
    }
    return {
      ...state, textbookVersion: 1, sessions,
      results: state.results.map(result => former.has(result.setId) ? { ...result, setId: "previous-" + result.setId } : result),
    };
  }

  function mergeMap(field, incoming, current) {
    const merged = { ...incoming, ...current };
    for (const key of Object.keys(incoming)) {
      if (completionFields.has(field) && incoming[key] === true) merged[key] = true;
      if (timestampFields.has(field) && Number.isFinite(incoming[key]) && Number.isFinite(current[key])) {
        merged[key] = Math.max(incoming[key], current[key]);
      }
      if (field === "review" && incoming[key]?.updated > (current[key]?.updated ?? 0)) merged[key] = incoming[key];
    }
    return merged;
  }

  function mergeHistory(incoming, current) {
    const unique = new Map();
    for (const record of [...current, ...incoming]) {
      if (!unique.has(record.id)) unique.set(record.id, record);
    }
    const date = record => record.when ?? record.submitted ?? record.submittedAt ?? 0;
    return [...unique.values()].sort((a, b) => date(b) - date(a));
  }

  function mergeNative(course, incoming, current, importedIsLater) {
    const upgrade = course.id === "linear-algebra" && (current.textbookVersion || incoming.textbookVersion);
    incoming = migrateLinear(incoming, upgrade);
    current = migrateLinear(current, upgrade);
    const merged = { ...incoming, ...current };
    const { maps, lists, optional } = fieldShape(course);
    for (const field of maps) merged[field] = mergeMap(field, incoming[field], current[field]);
    for (const field of lists) merged[field] = mergeHistory(incoming[field], current[field]);
    for (const field of optional) merged[field] = current[field] ?? incoming[field];
    for (const field of course.recentFields || []) {
      const preferred = importedIsLater ? incoming[field] : current[field];
      const fallback = importedIsLater ? current[field] : incoming[field];
      merged[field] = findLesson(course, preferred)?.id || findLesson(course, fallback)?.id || null;
    }
    if (course.id === "programming") {
      const submitted = new Set(merged.attempts.map(attempt => attempt.id));
      for (const [key, session] of Object.entries(merged.sessions)) {
        if (submitted.has(session.id)) delete merged.sessions[key];
      }
    }
    if ((course.id === "analysis" || course.id === "linear-algebra") && merged.draft && merged.attempts.some(attempt => attempt.id === merged.draft.id)) {
      merged.draft = null;
    }
    return merged;
  }

  function importData(source) {
    if (typeof source !== "string" || source.length > 5_000_000) throw new Error("进度文件过大或无法读取。");
    let payload;
    try {
      payload = clean(JSON.parse(source));
    } catch {
      throw new Error("无法读取进度文件，请选择导出的 JSON 文件。");
    }
    const entries = importEntries(payload);
    if (!entries.length) throw new Error("文件中没有本站可识别的课程记录。");

    const activity = read(activityKey) || {};
    const writes = entries.map(({ course, state, visit: incomingRecord }) => {
      const incoming = checkedState(course, state);
      const existing = readState(course);
      const current = existing ? checkedState(course, clean(existing)) : emptyNative(course);
      const imported = normalize(course, incomingRecord) || nativeVisit(course, incoming);
      const prior = normalize(course, activity[course.id]) || nativeVisit(course, current);
      const importedIsLater = Boolean(imported && (!prior || (imported.at || 0) > (prior.at || 0)));
      if (importedIsLater) activity[course.id] = imported;
      const merged = mergeNative(course, incoming, current, importedIsLater);
      if (importedIsLater && incoming.reading?.[imported.lessonId] && isRecord(merged.reading)) {
        merged.reading[imported.lessonId] = incoming.reading[imported.lessonId];
      }
      return [course.storageKey, JSON.stringify(merged)];
    });
    writes.push([activityKey, JSON.stringify(activity)]);
    const undo = [];
    try {
      for (const [key, value] of writes) {
        undo.push([key, window.localStorage.getItem(key)]);
        window.localStorage.setItem(key, value);
      }
    } catch {
      for (const [key, value] of undo.reverse()) {
        try {
          if (value === null) window.localStorage.removeItem(key);
          else window.localStorage.setItem(key, value);
        } catch {
          // If storage itself is inaccessible, no further changes can be made.
        }
      }
      throw new Error("浏览器无法保存导入的记录。请检查本地存储空间。");
    }
    return entries.map(({ course }) => course.id);
  }

  window.UniversityProgress = { stats, visit, last, latest, exportData, importData };
})();
