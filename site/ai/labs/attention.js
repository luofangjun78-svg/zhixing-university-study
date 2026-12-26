(() => {
  "use strict";

  const fmt = (x, digits = 4) => {
    if (Math.abs(x) < 1e-12) return "0";
    const rounded = Math.abs(x) < 10 ** (1 - digits)
      ? Number(x.toPrecision(3))
      : Number(x.toFixed(digits));
    return String(rounded).replace(/-/g, "−");
  };
  const vec = pair => "(" + pair.map(x => fmt(x)).join(", ") + ")";
  const scalar = (x, digits = 4) => x < 0 ? "(" + fmt(x, digits) + ")" : fmt(x, digits);
  const step = (n, text) => `<h4><span>${n}</span>${text}</h4>`;

  function range(name, label, min, max) {
    return `<label class="atl-range">
      <span>${label}</span><output data-value="${name}"></output>
      <input type="range" data-field="${name}" min="${min}" max="${max}" step="1" aria-label="${label}">
    </label>`;
  }

  function setField(lab, name, value) {
    lab.querySelector(`[data-field="${name}"]`).value = value;
    lab.querySelector(`[data-value="${name}"]`).textContent = fmt(value);
  }

  // Like the slides, follow a single query through four projected keys and values.
  const tokens = ["我", "爱", "学", "习"];
  const values = [[1, 0], [0, 1], [2, 1], [-1, 2]];
  const initialAttention = () => ({
    queries: [[1, 0], [1, 1], [-1, 1], [0, 1]],
    keys: [[1, 0], [0, 1], [1, 1], [-1, 0]],
    query: 1, key: 2, masked: false
  });

  function calculate({ queries, keys, query, masked }) {
    const q = queries[query];
    const rows = keys.map((k, j) => {
      const dot = q[0] * k[0] + q[1] * k[1];
      const hidden = masked && j > query;
      const score = hidden ? -Infinity : dot / Math.sqrt(q.length);
      return { dot, hidden, score, exp: Math.exp(score) };
    });
    // Components are integers from -2 to 2. The exponent stays within ±8/√2.
    const sum = rows.reduce((s, row) => s + row.exp, 0);
    const output = [0, 0];
    rows.forEach((row, j) => {
      row.weight = row.exp / sum;
      row.contribution = values[j].map((v, k) => {
        output[k] += row.weight * v;
        return row.weight * v;
      });
    });
    return { rows, sum, output };
  }

  function attention(root) {
    let state = initialAttention();
    root.innerHTML = `<div class="atl-lab">
      <div class="atl-head">
        <strong>单头自注意力 · 四个位置</strong>
        <button type="button" data-op="reset">恢复初值</button>
      </div>
      <div class="atl-paper">
        <div class="atl-flow-head">
          <b>选上排的查询 q</b>
          <label class="atl-mask"><input type="checkbox" data-mask> 因果掩码</label>
        </div>
        <div role="group" aria-label="选择查询位置" class="atl-tokens">
          ${tokens.map((token, i) => `<button type="button" data-query="${i}"><small>${i + 1}</small> ${token}</button>`).join("")}
        </div>
        <svg class="atl-edges" viewBox="0 0 400 58" preserveAspectRatio="none" aria-hidden="true"></svg>
        <div role="group" aria-label="选择要调节的键，下方数字为注意力权重" class="atl-tokens">
          ${tokens.map((token, i) => `<button type="button" data-key="${i}">${token}<span></span></button>`).join("")}
        </div>
        <div class="atl-flow-head">
          <b>选下排的键 k</b><span>线越粗，权重越大</span>
        </div>
        <p class="atl-note" data-mask-note></p>
      </div>
      <div class="atl-pairs">
        <div>
          <strong data-q></strong>
          ${range("q0", "查询分量 1", -2, 2)}${range("q1", "查询分量 2", -2, 2)}
        </div>
        <div>
          <strong data-k></strong>
          ${range("k0", "键分量 1", -2, 2)}${range("k1", "键分量 2", -2, 2)}
        </div>
      </div>
      <div class="atl-actions"><button type="button" data-op="zero">把当前 q 置零</button>
        <span>猜一猜，哪些位置会平分权重？</span>
      </div>
      ${step(1, "点积、缩放和掩码")}
      <p class="atl-note">用已投影的二维向量练习。课件点积法在这里加上标准缩放，分数 s = q · k / √2。被遮住的位置改成 −∞。</p>
      <div data-scores></div>
      ${step(2, "用 Softmax 分配权重")}
      <div class="atl-math" data-weights></div>
      ${step(3, "对值向量 V 加权求和")}
      <div data-sum></div>
      <div class="atl-result" aria-live="polite" aria-atomic="true"></div>
      <p class="atl-note">显示值经过四舍五入，计算保留完整精度。试着只让第一个字查询，打开掩码，看看输出和它的值向量有什么关系。</p>
    </div>`;
    const lab = root.firstElementChild;
    const get = selector => lab.querySelector(selector);

    function update() {
      const { queries, keys, query: i, key: j, masked } = state;
      const q = queries[i], k = keys[j];
      const { rows, sum, output } = calculate(state);
      const current = rows[j];
      const selected = t => t === j ? ' class="atl-selected"' : "";
      get("[data-mask]").checked = masked;
      get("[data-mask-note]").textContent = masked
        ? `位置 ${i + 1} 只看自己和前文，可见「${tokens.slice(0, i + 1).join("")}」。${current.hidden ? "所选键被遮住，调节它不会改变输出。" : ""}`
        : "每个位置都能参与计算。试着打开因果掩码，观察后文的权重。";
      get("[data-q]").textContent = `「${tokens[i]}」 q = ${vec(q)}`;
      get("[data-k]").textContent = `「${tokens[j]}」 k = ${vec(k)}`;
      for (const axis of [0, 1]) {
        setField(lab, "q" + axis, q[axis]);
        setField(lab, "k" + axis, k[axis]);
      }

      const x = t => 50 + 100 * t;
      get(".atl-edges").innerHTML = rows.map(({ weight, hidden }, t) => `
        <path d="M ${x(i)} 0 C ${x(i)} 30 ${x(t)} 28 ${x(t)} 58" fill="none"
          class="${hidden ? "atl-hidden" : t === j ? "atl-gold" : "atl-green"}"
          stroke-width="${hidden ? 1 : 1.5 + 12 * weight}" stroke="currentColor"
          ${hidden ? 'stroke-dasharray="4 5"' : ""}/>`).join("");
      rows.forEach(({ weight, hidden }, t) => {
        get(`[data-query="${t}"]`).setAttribute("aria-pressed", i === t);
        const button = get(`[data-key="${t}"]`);
        button.setAttribute("aria-pressed", j === t);
        button.setAttribute("aria-label", `键 ${t + 1} ${tokens[t]}，权重 ${fmt(weight)}${hidden ? "，已遮住" : ""}`);
        button.classList.toggle("atl-masked", hidden);
        button.querySelector("span").textContent = hidden ? "遮住 · 0" : weight < 0.001 ? "<0.001" : fmt(weight, 3);
      });

      const dot = `${fmt(q[0])} × ${scalar(k[0])} + ${fmt(q[1])} × ${scalar(k[1])}`;
      get("[data-scores]").innerHTML = `
        <div class="atl-math">「${tokens[i]}」对「${tokens[j]}」的点积 = ${dot} = ${fmt(current.dot)}
          <br>${current.hidden ? "掩码生效，s = −∞，exp(s) = 0" : `s = ${fmt(current.dot)} / √2 ≈ ${fmt(current.score)}`}
        </div>
        <table><thead><tr><th>键 k</th><th>点积</th><th>分数 s</th><th>exp(s)</th></tr></thead>
          <tbody>${rows.map((row, t) => `<tr${selected(t)}><th scope="row">${tokens[t]} ${vec(keys[t])}</th>
            <td>${fmt(row.dot)}</td><td>${row.hidden ? "−∞" : fmt(row.score, 3)}</td><td>${fmt(row.exp, 3)}</td></tr>`).join("")}</tbody>
        </table>`;
      get("[data-weights]").innerHTML = `分母 S ≈ ${rows.map(row => fmt(row.exp)).join(" + ")} ≈ ${fmt(sum)}
        <br>「${tokens[j]}」的权重 w = exp(s) / S
        <br>≈ ${fmt(current.exp)} / ${fmt(sum)} ≈ <b>${fmt(current.weight)}</b>`;
      get("[data-sum]").innerHTML = `<table><thead><tr><th>值 v</th><th>权重 w</th><th>贡献 w × v</th></tr></thead>
        <tbody>${rows.map((row, t) => `<tr${selected(t)}><th scope="row">${tokens[t]} ${vec(values[t])}</th>
          <td>${fmt(row.weight)}</td><td>${vec(row.contribution)}</td></tr>`).join("")}</tbody></table>`;
      get(".atl-result").textContent = `「${tokens[i]}」的输出 b = ∑ wⱼ vⱼ ≈ ${vec(output)}`;
    }

    lab.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      const { query, key, op } = button.dataset;
      if (query !== undefined) state.query = Number(query);
      if (key !== undefined) state.key = Number(key);
      if (op === "zero") state.queries[state.query] = [0, 0];
      if (op === "reset") state = initialAttention();
      update();
    });
    lab.addEventListener("input", ({ target }) => {
      if (target.hasAttribute("data-mask")) state.masked = target.checked;
      else {
        const [vector, axis] = target.dataset.field;
        const pair = vector === "q" ? state.queries[state.query] : state.keys[state.key];
        pair[axis] = Number(target.value);
      }
      update();
    });
    update();
  }

  // The same horizontal scale for every pair makes frequencies comparable.
  const initialPosition = () => ({ d: 8, i: 1, p: 8, offset: 4 });
  const lastPosition = 96;
  const at = x => x * 4;
  const heightAt = value => 80 - 72 * value;

  function wave(fn, frequency) {
    const points = [];
    for (let t = 0; t <= lastPosition; t += 0.125) {
      points.push(at(t) + "," + heightAt(fn(frequency * t)).toFixed(2));
    }
    return points.join(" ");
  }

  function marker(p, theta, color) {
    const sinY = heightAt(Math.sin(theta)), cosY = heightAt(Math.cos(theta));
    return `<g class="${color}" stroke="currentColor" transform="translate(${at(p)},0)">
      <path d="M0 0 V160" stroke-width="1.6" stroke-dasharray="4 3"/>
      <circle cy="${sinY}" r="4" stroke-width="2" fill="var(--atl-bg)"/>
      <circle cy="${cosY}" r="4" stroke-width="2" fill="currentColor"/>
    </g>`;
  }

  function ray(theta, color, dashed) {
    const x = 70 * Math.cos(theta), y = -70 * Math.sin(theta);
    return `<g class="${color}" stroke="currentColor">
      <path d="M0 0 L${x} ${y}" stroke-width="3" ${dashed ? 'stroke-dasharray="5 3"' : ""}/>
      <circle cx="${x}" cy="${y}" r="4" stroke-width="2" fill="${dashed ? "var(--atl-bg)" : "currentColor"}"/>
    </g>`;
  }

  function position(root) {
    let state = initialPosition(), lastFrequency;
    root.innerHTML = `<div class="atl-lab">
      <div class="atl-head">
        <strong>同一位置，两条波形</strong>
        <button type="button" data-op="reset">恢复初值</button>
      </div>
      <p class="atl-note">课件中的手工位置编码可以用正弦和余弦实现。位置、维度都从 0 数起。每两个相邻的偶、奇维度共用一个角频率。</p>
      <div class="atl-pairs">
        <div>
          <label class="atl-select">总维数 d
            <select data-field="d">${[4, 8, 16, 32, 64, 512].map(d => `<option>${d}</option>`).join("")}</select>
          </label>
          ${range("i", "维度对编号 i", 0, 3)}
        </div>
        <div>${range("p", "起始位置 p", 0, 64)}${range("offset", "相对距离 k", 0, 32)}</div>
      </div>
      <div class="atl-paper">
        <div class="atl-legend">
          <b class="atl-green" data-sin></b>
          <b class="atl-gold" data-cos></b>
        </div>
        <div class="atl-plot">
          <span class="atl-yaxis" aria-hidden="true"><span>1</span><span>0</span><span>−1</span></span>
          <svg class="atl-wave" role="img" viewBox="0 0 384 160">
            <path d="M0 8 H384 M0 80 H384 M0 152 H384 M0 0 V160 M128 0 V160 M256 0 V160 M384 0 V160" class="atl-grid"/>
            <polyline class="atl-green" fill="none" stroke="currentColor" stroke-width="2.4"/>
            <polyline class="atl-gold" fill="none" stroke="currentColor" stroke-dasharray="6 3" stroke-width="2.4"/>
            <g data-markers></g>
          </svg>
          <span class="atl-xaxis" aria-hidden="true"><span>0</span><span>32</span><span>64</span><span>96</span></span>
        </div>
        <div class="atl-legend">
          <b class="atl-blue" data-start></b>
          <b class="atl-rose" data-end></b>
        </div>
        <p class="atl-note">横轴是位置，纵轴是编码值。曲线连贯绘制，模型在整数位置取值。虚线曲线代表余弦。</p>
      </div>
      ${step(1, "从维度对算出角频率")}
      <div class="atl-math" data-frequency></div>
      <p class="atl-note">固定 d，增大 i，每走一步转过的角度就会变小。试着比较第一对和最后一对。</p>
      <div class="atl-actions">
        <button type="button" data-op="first">第一对</button>
        <button type="button" data-op="last">最后一对</button>
      </div>
      ${step(2, "把位置换成角度，再取正弦和余弦")}
      <div data-encoding></div>
      ${step(3, "移动起点，保持距离")}
      <div class="atl-orbit">
        <svg role="img" viewBox="-99 -99 198 198">
          <circle r="70" class="atl-grid"/>
          <path d="M-80 0 H80 M0 -80 V80" class="atl-grid"/>
          <g data-rays></g>
        </svg>
        <div>
          <div class="atl-math" data-angle></div>
          <p class="atl-note">圆上横坐标是 cos，纵坐标是 sin。蓝色实线表示起点角，红色虚线表示终点角。整圈转动后方向重复。</p>
        </div>
      </div>
      <div class="atl-math" data-product></div>
      <div class="atl-result" aria-live="polite" aria-atomic="true"></div>
      <p class="atl-note">只拖动 p，两条半径一起转动。角度差和这对编码的点积都保持不变。再改 k，观察点积何时接近 1。</p>
    </div>`;
    const lab = root.firstElementChild;
    const get = selector => lab.querySelector(selector);
    function update() {
      const { d, i, p, offset: k } = state;
      const frequency = 10000 ** (-2 * i / d);
      const angle = frequency * p, end = frequency * (p + k);
      const startVec = [Math.sin(angle), Math.cos(angle)];
      const endVec = [Math.sin(end), Math.cos(end)];
      const delta = frequency * k;
      get('[data-field="d"]').value = d;
      get('[data-field="i"]').max = d / 2 - 1;
      for (const name of ["i", "p", "offset"]) setField(lab, name, state[name]);
      get("[data-sin]").textContent = `第 ${2 * i} 维 · sin`;
      get("[data-cos]").textContent = `第 ${2 * i + 1} 维 · cos`;
      get("[data-start]").textContent = `起点 p = ${p}`;
      get("[data-end]").textContent = `终点 p + k = ${p + k}`;
      if (lastFrequency !== frequency) {
        get("polyline.atl-green").setAttribute("points", wave(Math.sin, frequency));
        get("polyline.atl-gold").setAttribute("points", wave(Math.cos, frequency));
        lastFrequency = frequency;
      }
      get(".atl-wave").setAttribute("aria-label", `位置 0 到 96，角频率 ${fmt(frequency, 6)}，第 ${2 * i} 维正弦和第 ${2 * i + 1} 维余弦编码。下表列出两处读数。`);
      get("[data-markers]").innerHTML = marker(p, angle, "atl-blue") + marker(p + k, end, "atl-rose");
      get("[data-frequency]").innerHTML = `ω = 1 / 10000<sup>2i/d</sup> = 1 / 10000<sup>${2*i}/${d}</sup>
        <br>≈ <b>${fmt(frequency, 6)}</b> 弧度 / 步
        <br>波形周期 2π / ω ≈ ${fmt(2 * Math.PI / frequency, 2)} 步`;
      const row = (t, theta, v, color) => `<tr><th scope="row" class="${color}">${t}</th>
        <td>${fmt(theta, 5)}</td><td>${fmt(v[0], 5)}</td><td>${fmt(v[1], 5)}</td></tr>`;
      get("[data-encoding]").innerHTML = `<div class="atl-math">
        θ = 位置 × ω。起点角 ≈ ${p} × ${fmt(frequency, 6)} ≈ ${fmt(angle, 5)} 弧度。
        <br>PE(位置, ${2*i}) = sin θ<br>PE(位置, ${2*i+1}) = cos θ</div>
        <table><thead><tr><th>位置</th><th>θ</th><th>sin θ</th><th>cos θ</th></tr></thead>
          <tbody>${row(p, angle, startVec, "atl-blue")}${row(p+k, end, endVec, "atl-rose")}</tbody></table>`;
      get(".atl-orbit svg").setAttribute("aria-label", `单位圆上两条半径的转角相差 ${fmt(delta, 5)} 弧度`);
      get("[data-rays]").innerHTML = ray(angle, "atl-blue", false) + ray(end, "atl-rose", true);
      get("[data-angle]").innerHTML = `转角差 Δθ = k × ω
        <br>≈ ${k} × ${fmt(frequency, 6)}
        <br>≈ <b>${fmt(delta, 5)} 弧度</b>`;
      get("[data-product]").innerHTML = `两处编码在这对维度上的点积
        <br>≈ ${fmt(startVec[0], 6)} × ${scalar(endVec[0], 6)} + ${scalar(startVec[1], 6)} × ${scalar(endVec[1], 6)}
        <br>由余弦差角公式，点积等于 cos(终点角 − 起点角)`;
      get(".atl-result").textContent = `点积 = cos(k × ω) ≈ ${fmt(Math.cos(delta), 6)}`;
    }
    lab.addEventListener("input", ({ target }) => {
      state[target.dataset.field] = Number(target.value);
      state.i = Math.min(state.i, state.d / 2 - 1);
      update();
    });
    lab.addEventListener("click", event => {
      const op = event.target.closest("button")?.dataset.op;
      if (!op) return;
      if (op === "first") state.i = 0;
      if (op === "last") state.i = state.d / 2 - 1;
      if (op === "reset") state = initialPosition();
      update();
    });
    update();
  }

  window.AI_DEMOS = [
    ...(window.AI_DEMOS || []),
    {
      id: "attention", title: "缩放点积自注意力",
      description: "调节查询和键，沿着四个字的连线追踪权重，再用因果掩码挡住后文，手算输出向量。",
      render: attention
    },
    {
      id: "position", title: "正弦位置编码",
      description: "切换维度对，在波形和单位圆上比较两个位置，验证它们的编码点积为什么只和相对距离有关。",
      render: position
    }
  ];
})();
