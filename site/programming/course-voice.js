(() => {
  "use strict";

  const synthesis = window.speechSynthesis;
  const Utterance = window.SpeechSynthesisUtterance;
  const supported = Boolean(synthesis && typeof Utterance === "function");
  const maxChunkLength = 68;
  let binding = null;
  let reading = null;

  function voiceLanguage(voice) {
    return voice.lang.toLowerCase().replace(/_/g, "-");
  }

  function mandarinVoice() {
    let best = null;
    let bestScore = -1;

    for (const voice of synthesis.getVoices()) {
      const language = voiceLanguage(voice);
      const mandarin = /^cmn(?:-|$)|^zh(?:$|-(?:cn|sg|tw|hans|hant)(?:-|$))/.test(language);
      const cantoneseRegion = /-(?:hk|mo)(?:-|$)/.test(language);
      if (!mandarin || (cantoneseRegion && !/^cmn(?:-|$)/.test(language))) continue;

      const mainland = /(?:^|-)(?:cn|hans)(?:-|$)/.test(language);
      const score = (voice.localService ? 4 : 0) + (mainland ? 2 : 0) + (voice.default ? 1 : 0);
      if (score > bestScore) {
        best = voice;
        bestScore = score;
      }
    }

    return best;
  }

  function transcriptChunks(root) {
    const paragraphs = Array.from(root.querySelectorAll("[data-course-voice-text]"), (node) =>
      (node.innerText || node.textContent || "").trim());
    const sentences = paragraphs.join("\n").match(/[^。！？!?；\n]+[。！？!?；]*|[。！？!?；]+/gu) ?? [];
    const chunks = [];

    for (const sentence of sentences) {
      const characters = Array.from(sentence.trim());
      for (let start = 0; start < characters.length;) {
        let end = Math.min(start + maxChunkLength, characters.length);
        if (end < characters.length) {
          for (let boundary = end; boundary > start + maxChunkLength / 2; boundary -= 1) {
            if (/[，、：,:\s]/u.test(characters[boundary - 1])) {
              end = boundary;
              break;
            }
          }
        }
        const chunk = characters.slice(start, end).join("").trim();
        if (chunk) chunks.push(chunk);
        start = end;
      }
    }

    return chunks;
  }

  function update(controls, active, message) {
    controls.play.disabled = active || !supported || controls.chunks.length === 0;
    controls.stop.disabled = !active;
    if (controls.status) controls.status.textContent = message;
  }

  function finish(session, message) {
    if (reading !== session) return;
    const { controls } = session;
    const restoreFocus = controls.stop.ownerDocument?.activeElement === controls.stop;
    reading = null;
    update(controls, false, message);
    if (restoreFocus) controls.play.focus({ preventScroll: true });
  }

  function stop() {
    if (!reading) return;
    const session = reading;
    finish(session, "已停止朗读。");
    synthesis.cancel();
  }

  function readNext(session) {
    if (reading !== session) return;
    if (session.index === session.controls.chunks.length) {
      finish(session, "本节讲解已读完。");
      return;
    }

    const utterance = new Utterance(session.controls.chunks[session.index]);
    session.utterance = utterance;
    utterance.voice = session.voice;
    utterance.lang = session.voice.lang;
    utterance.rate = 0.95;
    utterance.onstart = () => {
      if (reading === session && session.utterance === utterance && session.index === 0) {
        update(session.controls, true, "正在朗读讲解。");
      }
    };
    utterance.onend = () => {
      if (reading !== session || session.utterance !== utterance) return;
      session.index += 1;
      readNext(session);
    };
    utterance.onerror = (event) => {
      if (reading !== session || session.utterance !== utterance) return;
      const message = event.error === "not-allowed"
        ? "浏览器阻止了朗读。请再次点击「朗读讲解」。"
        : "中文语音播放失败，可以重试或阅读讲稿。";
      finish(session, message);
    };

    try {
      synthesis.speak(utterance);
    } catch {
      finish(session, "中文语音播放失败，可以重试或阅读讲稿。");
    }
  }

  function start() {
    if (!binding || !supported || reading || !binding.chunks.length) return;
    const voice = mandarinVoice();
    if (!voice) {
      update(binding, false, "浏览器暂未提供可用的普通话语音。可以先阅读讲稿。");
      return;
    }

    const session = { controls: binding, voice, index: 0, utterance: null };
    const transferFocus = binding.play.ownerDocument?.activeElement === binding.play;
    reading = session;
    update(binding, true, "正在准备朗读。");
    if (transferFocus) binding.stop.focus({ preventScroll: true });
    readNext(session);
  }

  function refreshAvailability() {
    if (!binding || reading || !supported) return;
    const hasVoices = synthesis.getVoices().length > 0;
    const message = binding.chunks.length && hasVoices && !mandarinVoice()
      ? "可以在设备或浏览器中启用普通话语音。"
      : "";
    update(binding, false, message);
  }

  function mount(root) {
    stop();
    if (binding) {
      binding.play.removeEventListener("click", start);
      binding.stop.removeEventListener("click", stop);
    }
    binding = null;

    const play = root.querySelector("[data-course-voice-play]");
    const halt = root.querySelector("[data-course-voice-stop]");
    if (!play || !halt) return;

    binding = {
      play,
      stop: halt,
      status: root.querySelector("[data-course-voice-status]"),
      chunks: transcriptChunks(root),
    };
    play.addEventListener("click", start);
    halt.addEventListener("click", stop);

    update(binding, false, supported ? "" : "此浏览器暂不支持朗读。可以阅读讲稿。");
    refreshAvailability();
  }

  synthesis?.addEventListener?.("voiceschanged", refreshAvailability);
  window.addEventListener("pagehide", stop);
  window.CLAB_VOICE = Object.freeze({ mount, stop });
})();
