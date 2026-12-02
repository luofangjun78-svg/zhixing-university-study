function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function safeJson(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

function webOrigin(value) {
  const url = new URL(value);
  if (!["https:", "http:"].includes(url.protocol)) throw new Error("Progress exporter requires an HTTP origin.");
  return url.origin;
}

function exporterConfig(course) {
  const { id, title, storageKey, legacyStorageKeys = [], oldOrigin } = course;
  if (typeof id !== "string" || !/^[a-z][a-z\d-]*$/.test(id) || typeof title !== "string" ||
    typeof storageKey !== "string" || !storageKey || !Array.isArray(legacyStorageKeys) ||
    legacyStorageKeys.some(key => typeof key !== "string" || !key)) {
    throw new Error("Invalid course for progress exporter.");
  }
  return {
    id,
    title,
    keys: [...new Set([storageKey, ...legacyStorageKeys])],
    oldOrigin: oldOrigin ? webOrigin(oldOrigin) : null,
  };
}

function readCourseProgress(config) {
  if (config.oldOrigin && location.origin !== config.oldOrigin) {
    return { issue: "请在原课程网站打开此页，以读取该站的学习进度。" };
  }
  let malformed = false;
  try {
    for (const key of config.keys) {
      const raw = localStorage.getItem(key);
      if (raw === null) continue;
      try {
        const state = JSON.parse(raw);
        if (state && typeof state === "object" && !Array.isArray(state)) return { state };
      } catch {
        // An older storage key can still have a readable copy.
      }
      malformed = true;
    }
  } catch {
    return { issue: "浏览器无法读取学习记录。请在平时学习所用的浏览器中打开此页。" };
  }
  return { issue: malformed ? "找到了学习记录，但记录格式无法读取。" : "此浏览器在原课程网站没有学习记录。" };
}

function downloadCourseProgress(config, state) {
  const backup = {
    format: "university-study-progress",
    version: 1,
    exportedAt: new Date().toISOString(),
    courses: { [config.id]: { state } },
  };
  const file = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "university-study-" + config.id + "-progress.json";
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }
}

const clientFunctions = readCourseProgress.toString() + "\n" + downloadCourseProgress.toString();

export function makeExporter(course, hubOrigin) {
  const config = exporterConfig(course);
  const title = escapeHtml(config.title);
  const home = escapeHtml(webOrigin(hubOrigin));
  const client = clientFunctions + "\n" + [
    "const config = " + safeJson(config) + ";",
    'const button = document.querySelector("#export-progress");',
    'const message = document.querySelector("#status");',
    "function refresh() {",
    "  const result = readCourseProgress(config);",
    "  button.disabled = !result.state;",
    '  message.textContent = result.issue || "已找到此浏览器在原课程网站的学习记录。";',
    "  return result.state;",
    "}",
    'button.addEventListener("click", () => {',
    "  const state = refresh();",
    "  if (!state) return;",
    "  try {",
    "    downloadCourseProgress(config, state);",
    '    message.textContent = "已开始下载。可在总网站导入这个 JSON 文件。";',
    "  } catch {",
    '    message.textContent = "下载未成功，请重试。";',
    "  }",
    "});",
    'window.addEventListener("storage", event => {',
    "  if (event.key === null || config.keys.includes(event.key)) refresh();",
    "});",
    "refresh();",
  ].join("\n");

  return [
    "<!doctype html>",
    '<html lang="zh-CN">',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    "<title>导出学习进度 · " + title + "</title>",
    "<style>",
    "*,*::before,*::after{box-sizing:border-box}",
    "body{margin:0;background:#f3f6fb;color:#182842;font:16px/1.65 system-ui,sans-serif}",
    "main{width:min(100% - 32px,620px);margin:clamp(24px,8vh,84px) auto;padding:clamp(20px,5vw,38px);background:#fff;border:1px solid #d8e2ef;border-radius:14px}",
    "h1{font-size:clamp(1.45rem,5vw,2rem);line-height:1.3;margin:0}",
    "p{margin:12px 0;color:#435676}",
    ".course{color:#315fae;font-weight:650;margin:0 0 8px}",
    ".actions{display:flex;flex-wrap:wrap;gap:10px;margin:22px 0}",
    "button,a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:9px 15px;border-radius:8px;font:inherit;font-weight:650}",
    "button{border:1px solid #2053b3;background:#2053b3;color:#fff;cursor:pointer}",
    "button:hover:enabled{background:#15439d}",
    "button:disabled{background:#e6edf8;border-color:#e6edf8;color:#435676;cursor:default}",
    "a{border:1px solid #d8e2ef;color:#194a9e;text-decoration:none}",
    "a:hover{background:#eef4ff}",
    ":focus-visible{outline:3px solid #2873d9;outline-offset:3px}",
    "#status{min-height:2em;margin-bottom:0}",
    "</style>",
    "<main>",
    '<p class="course">' + title + "</p>",
    "<h1>导出学习进度</h1>",
    "<p>下载此浏览器在原课程网站保存的进度。在「我的课程」里选择「导入进度」，打开下载的 JSON 文件。</p>",
    '<div class="actions"><button type="button" id="export-progress" disabled>下载进度 JSON</button>',
    '<a href="' + home + '/">打开我的课程</a></div>',
    '<p id="status" role="status" aria-live="polite"></p>',
    "<noscript><p>请启用 JavaScript 读取学习进度并生成备份。</p></noscript>",
    "</main>",
    "<script>" + client + "</script>",
    "</html>",
  ].join("\n");
}

export function makeBookmarklet(course) {
  const config = exporterConfig(course);
  if (!config.oldOrigin) throw new Error("A progress export bookmarklet requires the old course origin.");
  const client = [
    "(() => {",
    clientFunctions,
    "const config = " + safeJson(config) + ";",
    "const result = readCourseProgress(config);",
    "if (!result.state) return alert(result.issue);",
    "downloadCourseProgress(config, result.state);",
    "})()",
  ].join("\n");
  return "javascript:" + encodeURIComponent(client);
}
