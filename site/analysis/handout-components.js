(() => {
  "use strict";

  function numberLabel(number) {
    return String(number).padStart(2, "0");
  }

  function pageUrl(number, page = 1) {
    return `#handout/${numberLabel(number)}/${page}`;
  }

  function originalUrl(handout) {
    return `handouts/originals/${encodeURIComponent(handout.filename)}`;
  }

  function imageUrl(handout, page) {
    return `handouts/previews/${handout.number}/${page}.webp`;
  }

  function create({ route, icon, html, heading, tileIcon }) {
    let zoom = 100;
    let openHandout;
    let keyboardPaging = false;

    function pageLink(handout, page, label, css = "") {
      return `<a class="${css}" href="${pageUrl(handout.number, page)}">${html(label)}</a>`;
    }

    function lessonSources(lesson) {
      const handout = lesson.handout;
      const linkForSource = source => pageLink(handout, source.page, `第 ${source.page} 页 · ${source.label}`, "source-chip");
      const edition = handout.edition;
      const first = edition ? handout.sources.find(item => item.page === edition.insertedPage - 1) : handout.sources[0];
      const example = handout.sources.find(source => source !== first && (!edition || source.page > edition.insertedPage) && /例|演算|练习/.test(source.label)) || handout.sources[1];
      const shown = [first, edition && handout.sources.find(item => item.page === edition.insertedPage), example].filter(Boolean);
      const remaining = handout.sources.filter(source => !shown.includes(source));
      const sample = handout.sources.find(source => source.page === lesson.featuredPage);
      const size = sample && handout.dimensions[sample.page - 1];
      const pageKind = edition ? "含笔记版" : handout.privacyNote ? "课件公开版" : "课件原页";
      const preview = size ? `<figure class="lesson-source-preview">
        <a href="${pageUrl(handout.number, sample.page)}" aria-label="在阅读器中打开课件第 ${sample.page} 页">
          <img src="${imageUrl(handout, sample.page)}" width="${size[0]}" height="${size[1]}" loading="lazy" alt="${html(handout.title)}${pageKind}，第 ${sample.page} 页 · ${html(sample.label)}"></a>
        <figcaption>${pageKind} · 第 ${sample.page} 页 · ${html(sample.label)}</figcaption>
      </figure>` : "";
      return `<aside class="lesson-handout" aria-label="对应课件">
        <div class="lesson-handout-head">${tileIcon("file")}<div><span>${html(handout.lessonLabel || `课件 ${numberLabel(handout.number)}`)}</span><strong>${html(edition?.filename || handout.filename)}</strong></div>
        ${pageLink(handout, lesson.sourcePageStart || 1, edition ? "查看含笔记版" : handout.privacyNote ? "查看公开版" : "查看原件", "button secondary compact")}</div>
        ${preview}
        ${shown.length ? `<div class="source-links">${shown.map(linkForSource).join("")}</div>` : ""}
        ${remaining.length ? `<details class="source-more"><summary>更多参考页</summary><div class="source-links">${remaining.map(linkForSource).join("")}</div></details>` : ""}</aside>`;
    }

    function list({ handouts, chapters, completed, hint }) {
      const pageCount = handouts.reduce((sum, handout) => sum + handout.pages, 0);
      const groups = chapters.map(chapter => {
        const files = handouts.filter(handout => handout.unit === chapter.id);
        return `<section class="material-group"><h2>${html(chapter.title)}</h2><div class="material-grid">
          ${files.map(handout => {
            const keywords = [handout.number, handout.filename, handout.title, handout.sourceSummary, ...handout.keyTopics, ...(handout.searchTopics || [])].join(" ");
            return `<article class="panel material-card" data-keywords="${html(keywords)}">
              <div class="material-card-head">${tileIcon("file")}<div><div class="material-meta">课件 ${numberLabel(handout.number)} · PDF · ${handout.pages} 页${handout.trackLessons ? ` · 已学 ${handout.lessonPages.filter(l => completed[l.id]).length}/${handout.lessonPages.length} 课` : completed[handout.lessonId] ? " · 已复习" : ""}</div>
              <h3>${html(handout.title)}</h3></div></div>
              <p class="material-filename">${html(handout.edition?.filename || handout.filename)}</p>
              ${handout.privacyNote ? `<p class="material-meta">${html(handout.privacyNote)}</p>` : ""}
              ${handout.sourceSummary ? `<p class="material-desc">${html(handout.sourceSummary)}</p>` : ""}
              ${handout.keyTopics.length ? `<div class="material-tags">${handout.keyTopics.map(topic => `<span>${html(topic)}</span>`).join("")}</div>` : ""}
              <div class="actions material-actions">${pageLink(handout, 1, handout.edition ? "查看含笔记版" : handout.privacyNote ? "查看公开版" : "查看原件", "button primary compact")}
              ${handout.edition ? pageLink(handout, handout.edition.insertedPage, "补充笔记", "button secondary compact") : ""}
              ${handout.lessonId ? `<a class="button secondary compact" href="${route("lesson", handout.lessonId)}">${handout.trackLessons ? "进入本章" : "对应复习"}</a>` : ""}</div>
            </article>`;
          }).join("")}</div></section>`;
      }).join("");
      return { crumbs: [["课件原件"]], html: `<div class="material-index">
        ${heading("课件原件", "按授课顺序浏览，可在网站内逐页查看，也可打开或下载 PDF 文件。")}
        <div class="material-filter"><label class="field">搜索课件或知识点<input type="search" id="material-search" placeholder="${html(hint || "例如：等价无穷小")}" autocomplete="off"></label>
        <span id="material-count" class="material-meta" aria-live="polite">${handouts.length} 份课件 · ${pageCount} 页</span></div>
        ${groups}<p class="empty" id="material-empty" hidden>没有找到匹配的课件，试试主题或文件名。</p></div>`,
        mount: () => {
          const input = document.querySelector("#material-search");
          const groups = document.querySelectorAll(".material-group");
          const count = document.querySelector("#material-count");
          input.addEventListener("input", () => {
            const terms = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
            let visible = 0;
            for (const group of groups) {
              let matched = 0;
              for (const card of group.querySelectorAll(".material-card")) {
                const searchable = card.dataset.keywords.toLowerCase();
                card.hidden = !terms.every(term => searchable.includes(term));
                if (!card.hidden) matched++;
              }
              visible += matched;
              group.hidden = !matched;
            }
            count.textContent = terms.length ? `${visible} / ${handouts.length} 份课件` : `${handouts.length} 份课件 · ${pageCount} 页`;
            document.querySelector("#material-empty").hidden = Boolean(visible);
          });
        },
      };
    }

    function preview(handout, pageValue) {
      const page = Math.max(1, Math.min(handout.pages, Number.isInteger(pageValue) ? pageValue : 1));
      if (openHandout !== handout.number) zoom = 100;
      openHandout = handout.number;
      const [width, height] = handout.dimensions[page - 1];
      const previous = page > 1 ? pageLink(handout, page - 1, "上一页", "button secondary compact")
        : '<button type="button" class="button secondary compact" disabled>上一页</button>';
      const next = page < handout.pages ? pageLink(handout, page + 1, "下一页", "button primary compact")
        : '<button type="button" class="button primary compact" disabled>下一页</button>';
      const original = originalUrl(handout);
      const edition = handout.edition;
      const readingUrl = edition ? `handouts/editions/${encodeURIComponent(edition.filename)}` : "";
      const originalPage = edition && page >= edition.insertedPage ? page - 1 : page;
      const pageInfo = !edition ? "PDF" : page === edition.insertedPage ? "含笔记版" : `原件第 ${originalPage} 页 · 含笔记版`;
      const source = handout.sources.find(item => item.page === page);
      const relatedLesson = handout.lessonPages?.findLast(item => item.page <= page)?.id || handout.lessonId;
      return { crumbs: [["课件原件", "handouts"], [`课件 ${numberLabel(handout.number)}`]], html: `
        <div class="material-view">
          ${heading(handout.title, (edition?.filename || handout.filename) + (handout.privacyNote ? " · " + handout.privacyNote : ""), `课件 ${numberLabel(handout.number)} · ${handout.pages} 页`)}
          <div class="actions material-original-actions">
            ${edition ? `<a class="button primary compact" href="${readingUrl}#page=${page}" target="_blank" rel="noopener">${icon("file")}打开含笔记版</a>
            <a class="button secondary compact" href="${readingUrl}" download="${html(edition.filename)}">${icon("download")}下载含笔记版</a>` : ""}
            <a class="button secondary compact" href="${original}${edition || handout.trackLessons ? `#page=${originalPage}` : ""}" target="_blank" rel="noopener">${icon("file")}${handout.privacyNote ? "打开公开版 PDF" : "打开 PDF 原件"}</a>
            <a class="button secondary compact" href="${original}" download="${html(handout.filename)}">${icon("download")}${handout.privacyNote ? "下载公开版" : "下载原件"}</a>
            ${relatedLesson ? `<a class="button tertiary compact" href="${route("lesson", relatedLesson)}">${icon("book")}${handout.trackLessons ? "返回对应课时" : "返回对应复习"}</a>` : ""}
          </div>
          <div class="material-view-layout">
            <section class="material-preview" aria-label="课件逐页预览">
              <div class="material-toolbar">
                <form id="material-page-form" class="material-page-form" aria-label="跳转到指定页">
                  ${previous}<label for="material-page-input" class="sr-only">PDF 页码</label>
                  <input type="number" id="material-page-input" min="1" max="${handout.pages}" step="1" value="${page}" inputmode="numeric" required>
                  <span class="material-page-total">/ ${handout.pages}</span>
                  <button class="button secondary compact" type="submit">跳转</button>${next}
                </form>
                <label class="material-zoom-label" for="material-zoom">缩放<select id="material-zoom" aria-label="预览缩放">
                  ${[100, 125, 160, 200].map(value => `<option value="${value}"${value === zoom ? " selected" : ""}>${value === 100 ? "适应页面" : value + "%"}</option>`).join("")}
                </select></label>
              </div>
              <div class="material-canvas" tabindex="0" aria-label="课件页图像，可用左右方向键翻页">
                <img id="material-preview-image" width="${width}" height="${height}" style="--page-zoom:${zoom}%" src="${imageUrl(handout, page)}" alt="${html(handout.title)} · PDF 第 ${page} 页${source ? " · " + html(source.label) : ""}">
              </div>
              <p class="material-caption">${pageInfo} 第 ${page} 页 / 共 ${handout.pages} 页${source ? " · " + html(source.label) : ""}</p>
              <p id="material-image-error" class="notice warning" hidden>这一页的预览未能载入，可打开上方的${edition ? "含笔记版 PDF" : " PDF 原件"}。</p>
            </section>
            <aside class="panel material-key-pages" aria-label="复习时参考的页面">
              <h2>复习参考页</h2><p>${edition ? `第 ${edition.insertedPage} 页是补充笔记。后续页码比原件多 1，按含笔记版标注。` : "页码从 PDF 文件第一页开始计算。"}</p>
              ${handout.sources.length ? `<ul>${handout.sources.map(item => `<li><a class="key-page${item.page === page ? " is-selected" : ""}" href="${pageUrl(handout.number, item.page)}"${item.page === page ? ' aria-current="page"' : ""}><span>第 ${item.page} 页</span><strong>${html(item.label)}</strong></a></li>`).join("")}</ul>` : ""}
            </aside>
          </div>
        </div>`,
        mount: () => {
          const form = document.querySelector("#material-page-form");
          const canvas = document.querySelector(".material-canvas");
          const image = document.querySelector("#material-preview-image");
          if (keyboardPaging) {
            keyboardPaging = false;
            requestAnimationFrame(() => canvas.focus({ preventScroll: true }));
          }
          form.addEventListener("submit", event => {
            event.preventDefault();
            const next = document.querySelector("#material-page-input").valueAsNumber;
            if (Number.isInteger(next)) location.hash = pageUrl(handout.number, next);
          });
          document.querySelector("#material-zoom").addEventListener("change", event => {
            zoom = Number(event.target.value);
            image.style.setProperty("--page-zoom", `${zoom}%`);
            canvas.scrollLeft = 0;
          });
          canvas.addEventListener("keydown", event => {
            if (zoom > 100) return;
            const adjustment = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
            if (adjustment && page + adjustment >= 1 && page + adjustment <= handout.pages) {
              event.preventDefault();
              keyboardPaging = true;
              location.hash = pageUrl(handout.number, page + adjustment);
            }
          });
          const onError = () => { document.querySelector("#material-image-error").hidden = false; };
          image.addEventListener("error", onError, { once: true });
          if (image.complete && !image.naturalWidth) onError();
        },
      };
    }

    return { list, preview, lessonSources };
  }

  window.HandoutComponents = { create };
})();
