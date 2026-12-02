(() => {
  "use strict";

  let activeAudio;
  let exerciseSerial = 0;
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  const escape = (text) => String(text ?? "").replace(/[&<>"']/g, (character) => entities[character]);
  const math = (text, tag) => "<" + tag + ' class="math">' + escape(text) + "</" + tag + ">";
  const asList = (text) => (Array.isArray(text) ? text : [text]).filter(Boolean);
  const disclosure = (label, content) => '<details class="disclosure"><summary>' + label
    + '</summary><div class="detail-content">' + content + "</div></details>";

  function voiceAPI() {
    try {
      return typeof window.SpeechSynthesisUtterance === "function" && window.speechSynthesis;
    } catch {
      return null;
    }
  }

  function speechChunks(transcript) {
    const fragments = [];
    const limit = 42;
    transcript.forEach((paragraph, index) => {
      const characters = Array.from(paragraph);
      for (let first = 0; first < characters.length;) {
        let end = Math.min(first + limit, characters.length);
        if (end < characters.length) {
          const recent = characters.slice(first + 11, end);
          const pause = recent.findLastIndex((character) => /[。！？；，、：.!?;,\s]/u.test(character));
          if (pause >= 0) end = first + pause + 12;
        }
        const text = characters.slice(first, end).join("").trim();
        if (text) fragments.push({text, paragraph: index + 1});
        first = end;
      }
    });
    return fragments;
  }

  function chineseVoice(voices) {
    const normalized = (voice) => voice.lang.replace(/_/g, "-").toLowerCase();
    const candidates = voices.filter((voice) => /^(zh|cmn)(-|$)/.test(normalized(voice))
      && !/-(hk|mo)(-|$)/.test(normalized(voice)));
    const mainland = candidates.filter((voice) => /^(zh|cmn)-(hans-)?cn$/.test(normalized(voice)));
    return mainland.find((voice) => voice.localService) ?? mainland[0]
      ?? candidates.find((voice) => voice.localService) ?? candidates[0];
  }

  function availableVoices(engine) {
    try {
      return engine.getVoices();
    } catch {
      return [];
    }
  }

  function finishAudio(session, message, cancel = false) {
    if (activeAudio !== session) return;
    activeAudio = null;
    clearTimeout(session.timer);
    if (session.utterance) {
      session.utterance.onstart = null;
      session.utterance.onend = null;
      session.utterance.onerror = null;
    }
    if (cancel) {
      try {
        session.engine.cancel();
      } catch {
        // The engine can disappear while the page is closing.
      }
    }
    session.setActive(false);
    session.status.textContent = message;
  }

  function stopAudio() {
    if (activeAudio) finishAudio(activeAudio, "已停止朗读。", true);
  }

  const speechErrors = {
    "not-allowed": "浏览器未允许语音播放。请再次点击「朗读讲解」，并检查浏览器的声音设置。",
    "language-unavailable": "当前语音服务没有可用的普通话语音，可展开讲稿阅读。",
    "voice-unavailable": "当前语音服务没有可用的普通话语音，可展开讲稿阅读。",
    "audio-busy": "当前音频设备忙，请稍后重新朗读。",
    "audio-hardware": "当前音频设备未能播放朗读，可展开讲稿阅读。",
    "network": "语音服务连接失败。可以重新尝试，或展开讲稿阅读。",
    "interrupted": "朗读被中断，可以重新开始。",
    "canceled": "朗读已取消，可以重新开始。"
  };

  function speakFragment(session) {
    if (activeAudio !== session) return;
    clearTimeout(session.timer);
    const fragment = session.fragments[session.index];
    if (!fragment) {
      finishAudio(session, "朗读完成。");
      return;
    }
    const fail = (message) => finishAudio(session, message, true);
    try {
      const utterance = new window.SpeechSynthesisUtterance(fragment.text);
      session.utterance = utterance;
      utterance.lang = "zh-CN";
      if (session.voice) utterance.voice = session.voice;
      utterance.rate = 0.96;
      utterance.onstart = () => {
        if (activeAudio !== session || session.utterance !== utterance) return;
        clearTimeout(session.timer);
        if (session.paragraph !== fragment.paragraph) {
          session.paragraph = fragment.paragraph;
          session.status.textContent = "正在朗读第 " + fragment.paragraph + " 段，共 " + session.length + " 段。";
        }
        session.timer = setTimeout(() => fail("语音服务未能读完这一段。请重试，或展开讲稿阅读。"), 21000);
      };
      utterance.onend = () => {
        if (activeAudio !== session || session.utterance !== utterance) return;
        clearTimeout(session.timer);
        session.index += 1;
        session.timer = setTimeout(() => speakFragment(session), 25);
      };
      utterance.onerror = (event) => {
        if (activeAudio !== session || session.utterance !== utterance) return;
        fail(speechErrors[event.error] ?? "语音服务未能播放这段讲解。请重试，或展开讲稿阅读。");
      };
      session.timer = setTimeout(() => fail("语音服务暂时没有开始播放。请重试，或展开讲稿阅读。"), 9000);
      session.engine.speak(utterance);
    } catch {
      fail("当前浏览器未能启动语音，可展开讲稿阅读。");
    }
  }

  function mountAudio(root, transcript) {
    const paragraphs = asList(transcript).map((line) => String(line).trim()).filter(Boolean);
    const fragments = speechChunks(paragraphs);
    const engine = voiceAPI();
    root.classList.add("course-audio");
    root.innerHTML = '<div class="actions course-study-actions">'
      + '<button type="button" class="button primary" data-course-audio-play>朗读讲解</button>'
      + '<button type="button" class="button secondary" data-course-audio-stop disabled>停止</button></div>'
      + '<p class="course-study-status" role="status"></p>'
      + disclosure("展开讲稿", paragraphs.map((line) => "<p>" + escape(line) + "</p>").join(""));
    const play = root.querySelector("[data-course-audio-play]");
    const stop = root.querySelector("[data-course-audio-stop]");
    const status = root.querySelector("[role=status]");
    if (!engine || !fragments.length) {
      play.disabled = true;
      status.textContent = engine ? "本节暂无可朗读的文字。" : "当前浏览器不支持语音朗读，可以展开讲稿阅读。";
      return;
    }
    availableVoices(engine);
    const setActive = (playing) => {
      play.setAttribute("aria-disabled", String(playing));
      stop.disabled = !playing;
    };
    play.addEventListener("click", () => {
      if (activeAudio?.status === status) return;
      stopAudio();
      const voices = availableVoices(engine);
      const voice = chineseVoice(voices);
      if (voices.length && !voice) {
        status.textContent = "当前设备没有提供普通话语音。可以展开讲稿，或在设备中启用中文语音后重试。";
        return;
      }
      status.textContent = "正在请求普通话语音…";
      setActive(true);
      activeAudio = {engine, fragments, voice, index: 0, length: paragraphs.length, status, setActive};
      speakFragment(activeAudio);
    });
    stop.addEventListener("click", () => {
      if (activeAudio?.status === status) stopAudio();
    });
  }

  function isChoice(exercise) {
    return Array.isArray(exercise?.options) && exercise.options.length > 1
      && Number.isInteger(exercise.correct) && exercise.correct >= 0 && exercise.correct < exercise.options.length;
  }

  function mountExercise(root, {exercise, question, record, onSave, typeset}) {
    const source = isChoice(question) ? question : exercise;
    const choice = isChoice(source);
    const serial = ++exerciseSerial;
    const inputName = "course-study-answer-" + serial;
    const promptId = "course-study-prompt-" + serial;
    const validIndex = (value) => Number.isInteger(value) && value >= 0 && value < source.options.length;
    const status = ["correct", "incorrect", "review"].includes(record?.status) ? record.status : "pending";
    const answer = choice
      ? (validIndex(record?.answer) ? record.answer : null)
      : (typeof record?.answer === "string" ? record.answer : "");
    const attempts = Number.isInteger(record?.attempts) && record.attempts >= 0 ? record.attempts : 0;
    const restoredStatus = choice
      ? (status !== "pending" && answer !== null ? (answer === source.correct ? "correct" : "incorrect") : "pending")
      : status;
    let state = {status: restoredStatus, answer, attempts};
    const messages = choice
      ? {correct:"回答正确。", incorrect:"回答有误。请对照正确选项和分步解析。"}
      : {review:"请对照参考解答，判断你的表达式和推理是否等价。", correct:"自评通过。", incorrect:"已标记为仍需复习。"};

    root.classList.add("course-exercise");
    const form = choice
      ? '<fieldset class="course-study-fieldset" aria-describedby="' + promptId + '"><legend class="sr-only">请选择一个答案</legend>'
      + '<div class="options course-study-options">' + source.options.map((option, index) => '<label class="option">'
        + '<input type="radio" name="' + inputName + '" value="' + index + '">'
        + '<span aria-hidden="true">' + String.fromCharCode(65 + index) + '.</span>' + math(option, "span")
        + '<span class="course-study-option-marker"></span></label>').join("") + '</div></fieldset>'
      : '<label class="course-study-written-label" for="' + inputName + '">写下你的答案或推导</label>'
      + '<textarea class="written" id="' + inputName + '" maxlength="8000" placeholder="可用普通文字或数学表达式，也可以在纸上作答。"></textarea>';
    const hint = asList(source.hint);
    const steps = asList(source.steps);
    const mistake = asList(source.mistake);
    root.innerHTML = '<div id="' + promptId + '">' + math(source.prompt, "p") + '</div>'
      + '<form>' + form + (hint.length ? disclosure("查看提示", hint.map((line) => math(line, "p")).join("")) : "")
      + '<div class="actions course-study-actions">'
      + '<button type="submit" class="button primary">' + (choice ? "检查答案" : "查看参考解答与自评") + '</button>'
      + '<button type="button" class="button secondary" data-course-retry hidden>再做一次</button>'
      + '<span class="course-study-attempts" data-course-attempts></span></div>'
      + '<p class="course-study-status" role="status"></p></form>'
      + '<div class="course-study-feedback" hidden>'
      + (choice ? '<p class="course-study-feedback-heading">正确选项 <strong>' + String.fromCharCode(65 + source.correct) + ".</strong> "
        + math(source.options[source.correct], "span") + '</p>' : "")
      + '<h3>' + (choice ? "分步解析" : "参考解答") + '</h3><ol>'
      + steps.map((line) => math(line, "li")).join("") + '</ol>'
      + (mistake.length ? '<h3>易错点</h3>' + mistake.map((line) => math(line, "p")).join("") : "")
      + (choice ? "" : '<div class="course-study-self"><p>核对结果、适用条件和关键推理。形式不同的等价表达式也可自评通过。</p>'
        + '<div class="actions"><button type="button" class="button secondary" data-course-self="correct">与参考答案等价</button>'
        + '<button type="button" class="button secondary" data-course-self="incorrect">仍需复习</button></div></div>')
      + "</div>";

    const formElement = root.querySelector("form");
    const statusElement = root.querySelector("[role=status]");
    const feedback = root.querySelector(".course-study-feedback");
    const submit = root.querySelector("[type=submit]");
    const retry = root.querySelector("[data-course-retry]");
    const attemptCount = root.querySelector("[data-course-attempts]");
    const radios = [...root.querySelectorAll("[type=radio]")];
    const optionMarkers = [...root.querySelectorAll(".course-study-option-marker")];
    const written = root.querySelector("textarea");
    const self = root.querySelector(".course-study-self");

    const save = (update) => {
      state = {...state, ...update};
      onSave?.({...state});
    };
    function sync() {
      const graded = state.status !== "pending";
      submit.hidden = graded;
      retry.hidden = !graded;
      feedback.hidden = !graded;
      feedback.dataset.status = state.status;
      statusElement.dataset.status = state.status;
      statusElement.textContent = messages[state.status] ?? "";
      attemptCount.textContent = state.attempts ? "已作答 " + state.attempts + " 次" : "";
      if (choice) {
        radios.forEach((radio, index) => {
          radio.checked = state.answer === index;
          radio.disabled = graded;
          const marker = optionMarkers[index];
          const correct = graded && index === source.correct;
          const wrong = graded && radio.checked && !correct;
          marker.textContent = correct ? "正确选项" : wrong ? "你的选择" : "";
          radio.closest("label").dataset.result = correct ? "correct" : wrong ? "incorrect" : "";
        });
      } else {
        written.value = state.answer;
        written.readOnly = graded;
        self.hidden = state.status !== "review";
      }
    }

    formElement.addEventListener("submit", (event) => {
      event.preventDefault();
      if (state.status !== "pending") return;
      if (choice && state.answer === null) {
        statusElement.textContent = "请先选择一个答案。";
        radios[0].focus();
        return;
      }
      save({
        status: choice ? (state.answer === source.correct ? "correct" : "incorrect") : "review",
        attempts: state.attempts + 1
      });
      sync();
      if (choice) retry.focus();
      else self.querySelector("button").focus();
    });
    radios.forEach((radio, index) => radio.addEventListener("change", () => {
      if (!radio.checked || state.status !== "pending") return;
      save({answer: index});
      statusElement.textContent = "";
    }));
    written?.addEventListener("input", () => save({answer: written.value}));
    retry.addEventListener("click", () => {
      save({answer: choice ? null : "", status: "pending"});
      sync();
      (radios[0] ?? written).focus();
    });
    root.querySelectorAll("[data-course-self]").forEach((button) => button.addEventListener("click", () => {
      if (state.status !== "review") return;
      save({status: button.dataset.courseSelf});
      sync();
      retry.focus();
    }));
    sync();
    typeset?.(root);
  }

  window.addEventListener("hashchange", stopAudio);
  window.addEventListener("pagehide", stopAudio);
  window.CourseStudyTools = {mountAudio, mountExercise, stopAudio};
})();
