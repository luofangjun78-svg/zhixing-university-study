(() => {
  'use strict';

  // Integer hundredths keep samples on the threshold in the predicted-positive column.
  const mail = [
    [97, true], [91, false], [83, true], [75, true], [65, false],
    [53, true], [42, true], [32, false], [20, false], [7, false],
  ];
  const meanings = {
    TP: ['命中', '实际是垃圾邮件，被成功拦下。'],
    FN: ['漏检', '实际是垃圾邮件，却被放行。'],
    FP: ['误报', '实际是正常邮件，却被拦下。'],
    TN: ['正确放行', '实际是正常邮件，被正确放行。'],
  };
  const metrics = [
    ['准确率', '(TP + TN) / 全部', '没有样本'],
    ['精确率', 'TP / (TP + FP)', '没有预测为正的邮件'],
    ['召回率', 'TP / (TP + FN)', '没有实际正例'],
    ['F1', '2TP / (2TP + FP + FN)', '实际和预测正例均为空'],
  ];
  const decimal = score => (score / 100).toFixed(2);
  const percent = value => Number((100 * value).toFixed(1)) + '%';

  function render(root) {
    const cell = key => `<td><button type="button" data-cell="${key}" aria-pressed="false">
      <span>${key} · ${meanings[key][0]}</span><strong></strong>
    </button></td>`;
    root.innerHTML = `<section class="mx-lab" aria-label="垃圾邮件分类实验">
      <div class="mx-head">
        <strong>垃圾邮件过滤器</strong>
        <button type="button" data-reset>恢复初值</button>
      </div>
      <div class="mx-controls">
        <div class="mx-bar">
          <span>拦截阈值 <output data-threshold></output></span>
          <span data-count></span>
        </div>
        <input type="range" min="0" max="100" step="1" value="50" aria-label="拦截阈值">
        <div class="mx-ends"><span>0 · 全部拦截</span><span>1 · 全部放行</span></div>
        <div class="mx-modes" role="group" aria-label="选择测试样本">
          <button type="button" data-mode="mixed">混合样本</button>
          <button type="button" data-mode="normal">仅正常</button>
          <button type="button" data-mode="spam">仅垃圾</button>
        </div>
      </div>
      <p class="mx-sub">分数达到阈值就拦截。每格写着真实类别和得分，点选可把阈值移到该分数。</p>
      <div class="mx-samples" aria-label="按得分排序的模拟邮件"></div>
      <div class="mx-results">
        <div class="mx-block">
          <table aria-label="混淆矩阵">
            <thead><tr><th>实际 ↓</th><th scope="col">预测拦截</th><th scope="col">预测放行</th></tr></thead>
            <tbody>
              <tr><th scope="row">垃圾</th>${cell("TP")}${cell("FN")}</tr>
              <tr><th scope="row">正常</th>${cell("FP")}${cell("TN")}</tr>
            </tbody>
          </table>
          <p class="mx-detail" role="status"></p>
        </div>
        <div class="mx-rates" aria-label="评价指标">
          ${metrics.map(([name, formula]) => `<div class="mx-rate">
            <b>${name}</b><span></span><strong></strong><small>${formula}</small><i aria-hidden="true"></i>
          </div>`).join('')}
        </div>
      </div>
      <p class="mx-note" aria-live="polite"></p>
    </section>`;
    const lab = root.querySelector('.mx-lab');
    const get = selector => lab.querySelector(selector);
    const slider = get('input');
    let mode = 'mixed';
    let selected = '';
    let cards = [];

    function setMode(next) {
      mode = next;
      const subset = mail.filter(([, spam]) => mode === 'mixed' || spam === (mode === 'spam'));
      get('.mx-samples').innerHTML = subset.map(([score, spam]) => `<button type="button" data-score="${score}"
        aria-label="设阈值为 ${decimal(score)}，${spam ? "垃圾" : "正常"}邮件">
        <span>${spam ? "垃圾" : "正常"}</span><strong>${decimal(score)}</strong><small></small>
      </button>`).join('');
      cards = subset.map(([score, spam], i) => ({ score, spam, el: get('.mx-samples').children[i] }));
      lab.querySelectorAll('[data-mode]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
      });
    }

    function update() {
      const threshold = Number(slider.value);
      const counts = { TP: 0, FN: 0, FP: 0, TN: 0 };
      get('[data-threshold]').textContent = decimal(threshold);
      slider.setAttribute('aria-valuetext', decimal(threshold));
      for (const { score, spam, el } of cards) {
        const blocked = score >= threshold;
        const key = spam ? (blocked ? 'TP' : 'FN') : (blocked ? 'FP' : 'TN');
        counts[key]++;
        el.dataset.result = key;
        el.classList.toggle('mx-match', key === selected);
        el.querySelector('small').textContent = key;
        el.setAttribute('aria-label', `${spam ? "垃圾" : "正常"}邮件，${key} ${meanings[key][0]}。设阈值为 ${decimal(score)}`);
      }
      const { TP, FN, FP, TN } = counts;
      get('[data-count]').textContent = `拦截 ${TP + FP} / ${cards.length} 封`;
      lab.querySelectorAll('[data-cell]').forEach(button => {
        const key = button.dataset.cell;
        button.querySelector('strong').textContent = counts[key];
        button.setAttribute('aria-pressed', String(key === selected));
      });
      get('.mx-detail').textContent = selected
        ? `${selected} 共 ${counts[selected]} 封。${meanings[selected][1]}`
        : '点选矩阵中的一格，查看它对应的邮件。再次点选可取消。';

      // Compute F1 from counts. It can be zero even when precision is undefined.
      const fractions = [[TP + TN, cards.length], [TP, TP + FP], [TP, TP + FN], [2 * TP, 2 * TP + FP + FN]];
      const notes = [];
      lab.querySelectorAll('.mx-rate').forEach((row, i) => {
        const [num, den] = fractions[i];
        row.querySelector('span').textContent = `${num} / ${den}`;
        row.querySelector('strong').textContent = den ? percent(num / den) : '未定义';
        row.style.setProperty('--ratio', den ? num / den : 0);
        if (!den) notes.push(metrics[i][0] + '未定义，' + metrics[i][2] + '。');
      });
      get('.mx-note').textContent = notes.join('') || (mode === 'mixed'
        ? '试着从 0.50 降到 0.42。新增的一封垃圾邮件会从 FN 移到 TP，实际正例的总数保持不变。'
        : '单一类别可用来检查指标的分母。切换到混合样本，再比较误报和漏检。');
    }

    slider.addEventListener('input', update);
    lab.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      const { mode, score, cell } = button.dataset;
      if (button.hasAttribute('data-reset')) {
        slider.value = '50';
        selected = '';
        setMode('mixed');
      } else if (mode) setMode(mode);
      else if (score) slider.value = score;
      else if (cell) selected = selected === cell ? '' : cell;
      update();
    });
    setMode('mixed');
    update();
  }

  window.AI_DEMOS.push({
    id: 'metrics', deck: 4, page: 37, title: '分类阈值与混淆矩阵',
    description: '拖动阈值，观察 10 封模拟邮件怎样移入矩阵的四格，核算准确率、精确率、召回率和 F1。',
    render,
  });
})();
