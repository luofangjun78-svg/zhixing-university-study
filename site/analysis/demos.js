(() => {
  'use strict';

  const palette = {
    ink: '#15203b', muted: '#506384', blue: '#3158e9', teal: '#008d8b',
    amber: '#bb632c', grid: '#e0e9f7', axis: '#8495b4', white: '#fff'
  };
  let uniqueId = 0;
  const nextId = () => 'math-lab-' + ++uniqueId;
  const format = (number, places = 3) => {
    const rounded = Number(number.toFixed(places));
    return Object.is(rounded, -0) ? '0' : String(rounded).replace('-', '−');
  };
  const signed = (number, places = 3) => number > 0 ? '+' + format(number, places) : format(number, places);
  const choice = (key, label, options, initial) => ({key, label, options, initial});
  const slider = (key, label, min, max, step, initial) => ({key, label, min, max, step, initial});

  function frame(xMin, xMax, yMin, yMax, settings = {}) {
    const {
      width = 620, height = 305, xLabel = 'x', yLabel = 'y',
      xTicks = [], yTicks = [], left = 55, right = 26, top = 25, bottom = 42,
      anchorX = 0, anchorY = 0
    } = settings;
    const x1 = left;
    const x2 = width - right;
    const y1 = top;
    const y2 = height - bottom;
    const id = nextId();
    const x = (value) => x1 + (value - xMin) / (xMax - xMin) * (x2 - x1);
    const y = (value) => y2 - (value - yMin) / (yMax - yMin) * (y2 - y1);
    const xValue = (value) => xMin + (value - x1) / (x2 - x1) * (xMax - xMin);
    const plot = {x, y, xValue, width, height, x1, x2, y1, y2, id};
    plot.line = (a, b, c, d, color, options) => line(x(a), y(b), x(c), y(d), color, options);
    plot.dot = (a, b, color, options) => dot(x(a), y(b), color, options);
    plot.rect = (a, b, c, d, fill, options) => rect(x(a), y(d), x(c) - x(a), y(b) - y(d), fill, options);
    plot.path = (fn, a, b, color, options) => {
      const coords = Array.from({length: 81}, (_, index) => {
        const t = a + (b - a) * index / 80;
        return [x(t), y(fn(t))];
      });
      return polyline(coords, color, options);
    };
    plot.text = (a, b, text, color, options) => label(x(a), y(b), text, color, options);
    plot.draw = (content, overlay = '', underlay = '') => {
      const verticalAxis = Math.max(x1, Math.min(x2, x(anchorX)));
      const horizontalAxis = Math.max(y1, Math.min(y2, y(anchorY)));
      const grid = xTicks.map((value) => line(x(value), y1, x(value), y2, palette.grid, {width: 1})).join('')
        + yTicks.map((value) => line(x1, y(value), x2, y(value), palette.grid, {width: 1})).join('');
      const ticks = xTicks.map((value) => label(x(value), y2 + 20, format(value), palette.muted, {align: 'middle'})).join('')
        + yTicks.map((value) => label(x1 - 8, y(value) + 4, format(value), palette.muted, {align: 'end'})).join('');
      return `
        <defs><clipPath id="${id}"><rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}"/></clipPath></defs>
        ${rect(x1, y1, x2 - x1, y2 - y1, '#fff', {stroke: palette.grid})}
        <g clip-path="url(#${id})">${underlay}</g>
        ${grid}
        ${line(x1, horizontalAxis, x2, horizontalAxis, palette.axis, {width: 1.25})}
        ${line(verticalAxis, y1, verticalAxis, y2, palette.axis, {width: 1.25})}
        ${ticks}
        ${label(x2 + 8, horizontalAxis + 4, xLabel, palette.muted)}
        ${label(verticalAxis + 7, y1 - 8, yLabel, palette.muted)}
        <g clip-path="url(#${id})">${content}</g>
        ${overlay}`;
    };
    return plot;
  }

  function line(x1, y1, x2, y2, color, {width = 2, dash = '', opacity = 1} = {}) {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}" opacity="${opacity}" vector-effect="non-scaling-stroke" stroke-linecap="round"/>`;
  }

  function polyline(coords, color, {width = 2.7, dash = '', opacity = 1} = {}) {
    const points = coords.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
    return `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}" opacity="${opacity}" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>`;
  }

  function rect(x, y, width, height, fill, {stroke = 'none', opacity = 1} = {}) {
    return `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}" stroke="${stroke}" opacity="${opacity}" vector-effect="non-scaling-stroke"/>`;
  }

  function dot(x, y, color, {radius = 5, hollow = false} = {}) {
    return `<circle cx="${x}" cy="${y}" r="${radius}" fill="${hollow ? palette.white : color}" stroke="${hollow ? color : palette.white}" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
  }

  function label(x, y, text, color = palette.ink, {align = 'start', weight = 600, size = 13} = {}) {
    return `<text x="${x}" y="${y}" text-anchor="${align}" fill="${color}" font-weight="${weight}" font-size="${size}">${text}</text>`;
  }

  function polygon(coords, fill, stroke = 'none') {
    return `<polygon points="${coords.map((point) => point.join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
  }

  function arrow(start, end, color) {
    const angle = Math.atan2(end[1] - start[1], end[0] - start[0]);
    const tip = [end];
    for (const turn of [-0.48, 0.48]) {
      tip.push([end[0] - 11 * Math.cos(angle + turn), end[1] - 11 * Math.sin(angle + turn)]);
    }
    return line(...start, ...end, color, {width: 2.6}) + polygon(tip, color);
  }

  function mount(root, {instruction, charts, controls, update, hero = false}) {
    root.classList.add('math-lab');
    if (hero) root.classList.add('math-lab--hero');
    const specs = controls.map((control) => ({...control, id: nextId()}));
    root.innerHTML = `
      ${hero ? '<div class="math-lab-hero-header"><span>割线与切线</span><span class="math-lab-hero-function">f(x) = x²</span></div>' : ''}
      ${instruction ? `<p class="math-lab-instruction">${instruction}</p>` : ''}
      <div class="math-lab-visuals${charts.length > 1 ? ' math-lab-visuals--pair' : ''}">
        ${charts.map(({name, width = 620, height = 305, caption, drag}) => `
          <figure class="math-lab-chart">
            ${caption ? `<figcaption>${caption}</figcaption>` : ''}
            <svg role="img" aria-label="${name}" viewBox="0 0 ${width} ${height}"${drag ? ' data-draggable' : ''}></svg>
          </figure>`).join('')}
      </div>
      <div class="math-lab-controls">
        ${specs.map(({id, label: name, options, min, max, step, initial}) => `<div class="math-lab-control">
          <label for="${id}">${name}${options ? '' : `<output for="${id}"></output>`}</label>
          ${options ? `<select id="${id}">${options.map(([value, text]) => `<option value="${value}"${initial === value ? ' selected' : ''}>${text}</option>`).join('')}</select>`
            : `<input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${initial}">`}
        </div>`).join('')}
      </div>
      ${hero ? '<p class="math-lab-hero-result" aria-live="polite"></p>'
        : '<dl class="math-lab-values"></dl><p class="math-lab-explanation" aria-live="polite"></p>'}`;
    const svgs = [...root.querySelectorAll('svg')];
    const inputs = specs.map(({id}) => root.querySelector('#' + id));
    const outputs = specs.map(({id, options}) => options ? null : root.querySelector('output[for="' + id + '"]'));
    const numbers = root.querySelector('.math-lab-values');
    const explanation = root.querySelector(hero ? '.math-lab-hero-result' : '.math-lab-explanation');
    const render = () => {
      const state = Object.fromEntries(specs.map(({key, options}, index) => {
        const value = options ? inputs[index].value : Number(inputs[index].value);
        if (outputs[index]) outputs[index].textContent = format(value);
        return [key, value];
      }));
      const {plots, values, note} = update(state);
      plots.forEach((content, index) => { svgs[index].innerHTML = content; });
      if (numbers) {
        numbers.innerHTML = values.map(([name, value]) => `<div class="math-lab-value"><dt>${name}</dt><dd>${value}</dd></div>`).join('');
      }
      explanation.innerHTML = note;
    };
    inputs.forEach((input) => input.addEventListener('input', render));
    charts.forEach(({drag}, index) => {
      if (!drag) return;
      const svg = svgs[index];
      const input = inputs[specs.findIndex(({key}) => key === drag.key)];
      const applyPoint = (event) => {
        const transform = svg.getScreenCTM();
        if (!transform) return;
        const point = svg.createSVGPoint();
        point.x = event.clientX;
        point.y = event.clientY;
        input.value = String(drag.plot.xValue(point.matrixTransform(transform.inverse()).x));
        render();
      };
      svg.addEventListener('pointerdown', (event) => {
        if (!event.isPrimary || event.button !== 0) return;
        svg.setPointerCapture(event.pointerId);
        applyPoint(event);
      });
      svg.addEventListener('pointermove', (event) => {
        if (svg.hasPointerCapture(event.pointerId)) applyPoint(event);
      });
    });
    render();
  }

  function sequence(root) {
    const chart = frame(0, 42, -0.08, 1.64, {
      xLabel: 'n', yLabel: 'aₙ', xTicks: [1, 10, 20, 30, 40], yTicks: [0, .5, 1, 1.5]
    });
    const term = (n) => 1 + (-1) ** n / n;
    mount(root, {
      instruction: '拖动图上的蓝点或调整项数 n。观察奇数项和偶数项怎样从两侧接近水平线。',
      charts: [{name: '交错数列及其极限 1', drag: {key: 'n', plot: chart}}],
      controls: [slider('n', '项数 n', 1, 40, 1, 8)],
      update({n}) {
        const current = term(n);
        const dots = Array.from({length: 40}, (_, index) => {
          const k = index + 1;
          return chart.dot(k, term(k), k % 2 ? '#7893cf' : '#47a6a5', {radius: 3.4});
        }).join('');
        const content = chart.line(0, 1, 42, 1, palette.teal, {dash: '7 5'})
          + chart.line(n, 0, n, current, palette.blue, {width: 1.2, dash: '3 4'})
          + dots + chart.dot(n, current, palette.blue, {radius: 7});
        return {
          plots: [chart.draw(content, chart.text(41, 1.08, '极限 1', palette.teal, {align: 'end'}))],
          values: [['当前项 aₙ', format(current, 5)], ['到极限的距离 |aₙ − 1|', '1/' + n + ' ≈ ' + format(1 / n, 5)]],
          note: 'aₙ = 1 + (−1)ⁿ/n。奇数项低于 1，偶数项高于 1，两侧的偏差都等于 1/n，因此 aₙ 收敛到 1。'
        };
      }
    });
  }

  function oneSided(root) {
    const chart = frame(-2.2, 2.2, -1.25, 3.5, {
      xTicks: [-2, -1, 0, 1, 2], yTicks: [-1, 0, 1, 2, 3]
    });
    mount(root, {
      instruction: '分别从左右拖动蓝点靠近 x = 0，再把它停在 x = 0。空心圆表示该分支接近的高度。',
      charts: [{name: '分段函数在零点的左右极限', drag: {key: 'x', plot: chart}}],
      controls: [slider('x', '取点 x', -2, 2, .01, -.75)],
      update({x}) {
        const y = x < 0 ? 1 + x : x > 0 ? 3 - x : 2;
        const content = chart.line(-2.2, -1.2, 0, 1, palette.blue, {width: 2.9})
          + chart.line(0, 3, 2.2, .8, palette.teal, {width: 2.9})
          + chart.dot(0, 1, palette.blue, {hollow: true})
          + chart.dot(0, 3, palette.teal, {hollow: true})
          + chart.dot(0, 2, palette.ink, {radius: 5.5})
          + chart.line(x, 0, x, y, palette.ink, {width: 1.2, dash: '4 4'})
          + chart.dot(x, y, palette.blue, {radius: 7});
        const messages = x < 0 ? '当前在左支 f(x) = 1 + x，沿左支接近 0 时，函数值趋近 1。'
          : x > 0 ? '当前在右支 f(x) = 3 − x，沿右支接近 0 时，函数值趋近 3。'
            : '当前实心点表示 f(0) = 2。极限考察的是 x ≠ 0 的邻近点。';
        return {
          plots: [chart.draw(content,
            chart.text(-.15, 1.15, '左极限 1', palette.blue, {align: 'end'})
              + chart.text(.13, 3.15, '右极限 3', palette.teal))],
          values: [['f(x)', format(y)], ['x → 0⁻', '1'], ['x → 0⁺', '3']],
          note: messages + ' 由于左右极限不同，x → 0 的双侧极限不存在。'
        };
      }
    });
  }

  function epsilon(root) {
    const chart = frame(.35, 1.65, -.18, 2.72, {
      xTicks: [.5, .75, 1, 1.25, 1.5], yTicks: [0, .5, 1, 1.5, 2, 2.5], anchorX: .35
    });
    mount(root, {
      instruction: '先调整输出容差 ε，再调整输入半径 δ。观察加粗曲线在 x 的开区间 (1 − δ, 1 + δ) 上是否全被水平蓝带包住。',
      charts: [{name: '平方函数在 x = 1 处的 epsilon delta 图'}],
      controls: [slider('epsilon', '输出容差 ε', .05, 1.1, .01, .48), slider('delta', '输入半径 δ', .02, .55, .01, .2)],
      update({epsilon: tolerance, delta}) {
        const boundary = 2 * delta + delta ** 2;
        const valid = boundary <= tolerance + 1e-12;
        const highlights = chart.rect(.35, 1 - tolerance, 1.65, 1 + tolerance, '#dfe9ff')
          + chart.rect(1 - delta, -.18, 1 + delta, 2.72, '#c4eee9', {opacity: .55});
        const content = chart.line(.35, 1 - tolerance, 1.65, 1 - tolerance, palette.blue, {dash: '5 5', width: 1.4})
          + chart.line(.35, 1 + tolerance, 1.65, 1 + tolerance, palette.blue, {dash: '5 5', width: 1.4})
          + chart.line(1 - delta, -.18, 1 - delta, 2.72, palette.teal, {dash: '5 5', width: 1.4})
          + chart.line(1 + delta, -.18, 1 + delta, 2.72, palette.teal, {dash: '5 5', width: 1.4})
          + chart.path((x) => x * x, .35, 1.65, '#7691ce', {width: 1.9})
          + chart.path((x) => x * x, 1 - delta, 1 + delta, valid ? palette.teal : palette.amber, {width: 3.7})
          + chart.dot(1, 1, palette.ink)
          + chart.dot(1 - delta, (1 - delta) ** 2, palette.teal, {hollow: true})
          + chart.dot(1 + delta, (1 + delta) ** 2, palette.teal, {hollow: true});
        const conclusion = valid ? '这个 δ 可行。即使边界误差刚好等于 ε，输入区间的端点也已经排除。'
          : '这个 δ 过大。靠近右端点的区间内部仍有点超出输出容差，请减小 δ。';
        return {
          plots: [chart.draw(content, '', highlights)],
          values: [['当前输入条件', '0 &lt; |x − 1| &lt; ' + format(delta)], ['当前输出要求', '|x² − 1| &lt; ' + format(tolerance)], ['区间内误差的上确界', format(boundary, 5)]],
          note: '当 0 &lt; δ &lt; 1 时，区间左端的边界误差为 2δ − δ²，右端为 2δ + δ²。' + conclusion + ' 任意 ε &gt; 0 都可选 δ = min(1/2, ε/3)，因为 |x² − 1| = |x − 1||x + 1| &lt; 3δ ≤ ε。又因为 f(1) = 1，函数在这里连续。'
        };
      }
    });
  }

  function secant(root, hero = false) {
    const xMin = hero ? -.75 : -.6;
    const xMax = hero ? 2.22 : 2.65;
    const width = hero ? 480 : 620;
    const height = hero ? 193 : 305;
    const yMax = hero ? 4.35 : 6.45;
    const chart = frame(xMin, xMax, -.35, yMax, {
      width, height, xTicks: [-.5, 0, .5, 1, 1.5, 2],
      yTicks: hero ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5, 6],
      left: hero ? 31 : 55, right: hero ? 21 : 26,
      top: hero ? 17 : 25, bottom: hero ? 25 : 42
    });
    mount(root, {
      hero,
      instruction: hero ? '' : '把蓝点 Q 拖向固定的黑点 P，或使用滑块改变 Q 的横坐标。比较实线割线与虚线切线。',
      charts: [{name: '平方函数的割线与切线，固定点 P 位于 (1, 1)', width, height, drag: {key: 'x', plot: chart}}],
      controls: [slider('x', hero ? '拖动蓝点 Q 或调整 x' : '动点 Q 的横坐标 x', .12, hero ? 2 : 2.45, .01, 1.67)],
      update({x}) {
        const sharedPoint = x === 1;
        const y = x * x;
        const slope = x + 1;
        const content = chart.path((t) => t * t, xMin, xMax, palette.blue, {width: hero ? 2.8 : 3.2})
          + chart.line(xMin, 2 * xMin - 1, xMax, 2 * xMax - 1, palette.teal, {dash: '7 5', width: 2})
          + (sharedPoint ? '' : chart.line(xMin, 1 + slope * (xMin - 1), xMax, 1 + slope * (xMax - 1), palette.amber, {width: 2.4}))
          + chart.line(x, 0, x, y, '#7b95dc', {dash: '4 4', width: 1.25})
          + chart.dot(1, 1, palette.ink, {radius: 5.8})
          + (sharedPoint ? '' : chart.dot(x, y, palette.blue, {radius: 7}));
        const annotations = label(chart.x(1) - 9, chart.y(1) + 15, 'P', palette.ink, {align: 'end'})
          + (sharedPoint || Math.abs(x - 1) < .12 ? '' : label(chart.x(x) + 10, chart.y(y) - 5, 'Q', palette.blue));
        const values = [['Δx = x − 1', signed(x - 1)], ['割线斜率', sharedPoint ? '重合时无割线' : format(slope)], ['切线斜率 f′(1)', '2']];
        const fullNote = sharedPoint
          ? 'P 与 Q 重合，此时差商分母为 0。导数来自差商的极限：当 x ≠ 1 时，(x² − 1)/(x − 1) = x + 1，故 x → 1 时斜率趋近 2。'
          : '橙色割线的斜率为 (x² − 1)/(x − 1) = x + 1。x 接近 1 时，斜率趋近 2，割线趋近青色虚线所示的切线。';
        const heroNote = sharedPoint ? '两点重合时，割线斜率无定义，切线斜率为 2。'
          : '<span class="math-lab-hero-secant">割线斜率 ' + format(slope) + '</span>　·　<span class="math-lab-hero-tangent">切线斜率 2</span>';
        return {plots: [chart.draw(content, annotations)], values, note: hero ? heroNote : fullNote};
      }
    });
  }

  function derivative(root) {
    const fn = (x) => x ** 3 - 3 * x;
    const derivativeFn = (x) => 3 * x ** 2 - 3;
    const chart = frame(-1.98, 1.98, -3.65, 8.75, {
      xTicks: [-1.5, -1, 0, 1, 1.5], yTicks: [-3, -2, 0, 2, 4, 6, 8]
    });
    mount(root, {
      instruction: '移动取点 x。蓝色实线是 f，青色虚线是 f′。比较导数的符号和函数曲线的升降。',
      charts: [{name: '三次函数与导函数的同轴对照'}],
      controls: [slider('x', '横坐标 x', -1.9, 1.9, .01, .45)],
      update({x}) {
        const d = derivativeFn(x);
        const content = chart.path(fn, -1.98, 1.98, palette.blue)
          + chart.path(derivativeFn, -1.98, 1.98, palette.teal, {dash: '7 5'})
          + chart.line(x, -3.65, x, 8.75, palette.axis, {dash: '3 4', width: 1})
          + chart.dot(x, fn(x), palette.blue, {radius: 6.1})
          + chart.dot(x, d, palette.teal, {radius: 6.1});
        const center = chart.rect(-1, -3.65, 1, 8.75, '#ffe9d7', {opacity: .65});
        const outer = chart.rect(-1.98, -3.65, -1, 8.75, '#dcf5ef', {opacity: .65})
          + chart.rect(1, -3.65, 1.98, 8.75, '#dcf5ef', {opacity: .65});
        const labels = chart.text(-1.55, 7.6, '递增', palette.teal, {align: 'middle'})
          + chart.text(0, 7.6, '递减', palette.amber, {align: 'middle'})
          + chart.text(1.55, 7.6, '递增', palette.teal, {align: 'middle'});
        const conclusion = d > 0 ? '当前点位于递增区间。' : d < 0 ? '当前点位于递减区间。'
          : x < 0 ? 'x = −1 处导数从正变负，是局部极大点。' : 'x = 1 处导数从负变正，是局部极小点。';
        return {
          plots: [chart.draw(content, labels, center + outer)],
          values: [['f(x) = x³ − 3x', format(fn(x), 5)], ['f′(x) = 3x² − 3', format(d, 5)]],
          note: conclusion + ' 由中值定理，区间内部导数始终为正时函数严格递增，始终为负时严格递减。这里分界点是 x = −1 和 x = 1。'
        };
      }
    });
  }

  function riemann(root) {
    const chart = frame(-.11, 2.13, -.3, 5.45, {
      xTicks: [0, .5, 1, 1.5, 2], yTicks: [0, 1, 2, 3, 4, 5]
    });
    const fn = (x) => 1 + x ** 2;
    const integral = 14 / 3;
    mount(root, {
      instruction: '改变分割数，再切换取样方式。每个矩形的高度取自蓝色曲线上对应的点。',
      charts: [{name: '函数 1 + x² 在 0 到 2 上的黎曼矩形'}],
      controls: [
        slider('n', '矩形个数 n', 2, 36, 1, 6),
        choice('sample', '取样位置', [['left', '左端点'], ['middle', '中点'], ['right', '右端点']], 'right')
      ],
      update({n, sample}) {
        const step = 2 / n;
        const offset = {left: 0, middle: .5, right: 1}[sample];
        const rectangles = Array.from({length: n}, (_, index) => {
          const left = index * step;
          const right = (index + 1) * step;
          const x = (index + offset) * step;
          return {left, right, x, y: fn(x)};
        });
        const sum = rectangles.reduce((total, {y}) => total + y * step, 0);
        const blocks = rectangles.map(({left, right, y}) => chart.rect(left, 0, right, y, '#d8e4ff', {stroke: '#9db5f7', opacity: .85})).join('');
        const dots = rectangles.map(({x, y}) => chart.dot(x, y, palette.blue, {radius: 3.5})).join('');
        const direction = sample === 'right' ? '函数在 [0, 2] 上递增，右端点和大于积分。'
          : sample === 'left' ? '函数在 [0, 2] 上递增，左端点和小于积分。'
            : '本例函数向上凸，每一小段内中点对应的矩形面积小于该段的曲线下面积。';
        return {
          plots: [chart.draw(blocks + chart.path(fn, 0, 2, palette.blue) + dots)],
          values: [['矩形宽 Δx', '2/' + n + ' ≈ ' + format(step, 6)], ['黎曼和', format(sum, 6)], ['精确积分', '14/3 ≈ ' + format(integral, 6)], ['黎曼和 − 积分', signed(sum - integral, 6)]],
          note: direction + ' 分割越细，三种取法都趋于同一个定积分 ∫₀²(1 + x²) dx = [x + x³/3]₀² = 14/3。'
        };
      }
    });
  }

  function integralTail(root) {
    const chart = frame(.75, 12.4, -.06, 1.12, {
      xLabel: 't', yLabel: 'f(t)', xTicks: [1, 2, 4, 6, 8, 10, 12],
      yTicks: [0, .25, .5, .75, 1]
    });
    mount(root, {
      instruction: '拖动蓝点改变上限 R，观察从 1 到 R 的阴影面积。把指数 p 调到 1 的两侧，比较面积随 R 增大时的极限。',
      charts: [{name: '幂函数曲线与从 1 到 R 的积分面积', caption: 'f(t) = 1 / tᵖ，阴影面积为 F(R)', drag: {key: 'limit', plot: chart}}],
      controls: [
        slider('limit', '积分上限 R', 1, 12, .1, 4),
        slider('power', '指数 p', .5, 2, .05, 2)
      ],
      update({limit, power}) {
        const fn = t => t ** (-power);
        const area = power === 1 ? Math.log(limit) : Math.expm1((1 - power) * Math.log(limit)) / (1 - power);
        const edge = Array.from({length: 161}, (_, index) => {
          const t = 1 + (limit - 1) * index / 160;
          return [chart.x(t), chart.y(fn(t))];
        });
        const region = polygon([[chart.x(1), chart.y(0)], ...edge, [chart.x(limit), chart.y(0)]], '#d5e3ff');
        const curve = chart.path(fn, 1, 12, palette.blue)
          + chart.line(limit, 0, limit, fn(limit), palette.teal, {dash: '4 3'})
          + chart.dot(limit, fn(limit), palette.blue, {radius: 6});
        const formula = power === 1 ? 'F(R) = ln R' : 'F(R) = (R<sup>1−p</sup> − 1) / (1 − p)';
        const reason = power > 1
          ? 'p 大于 1，R<sup>1−p</sup> 趋于 0。尾部面积还剩 ' + format(limit ** (1 - power) / (power - 1), 5) + '。'
          : power === 1
            ? 'p 等于 1，ln R 会无限增大。即使曲线越来越贴近横轴，累积面积依然发散。'
            : 'p 小于 1，幂指数 1 − p 为正，累积面积随 R 增长而趋于正无穷。';
        return {
          plots: [chart.draw(curve, '', region)],
          values: [
            ['当前面积 F(R)', format(area, 5)],
            ['面积变化率 F′(R)', format(fn(limit), 5)],
            ['当 R 趋于正无穷', power > 1 ? '收敛到 ' + format(1 / (power - 1), 5) : '发散到 +∞']
          ],
          note: '由变上限积分求导公式，F′(R) = 1 / R<sup>p</sup>。计算可得 ' + formula + '。' + reason
        };
      }
    });
  }

  function integralEndpoints(root) {
    mount(root, {
      instruction: '同一条曲线 x⁻ᵖ，分别从 1 向左、向右累加。增大 R 让左端靠近 0，右端走向无穷，再把 p 调到 1 的两侧。',
      charts: [
        {name: '零点一侧的幂函数瑕积分', caption: '零点附近 · 从 1/R 到 1', width: 340, height: 250},
        {name: '无穷远一侧的幂函数积分', caption: '无穷远处 · 从 1 到 R', width: 340, height: 250}
      ],
      controls: [slider('limit', '截断参数 R', 1, 10, .1, 4), slider('power', '指数 p', .5, 2, .05, 2)],
      update({limit, power}) {
        const fn = x => x ** (-power);
        const near = 1 / limit;
        const peak = Math.ceil(fn(near));
        const size = {width: 340, height: 250, left: 43, bottom: 34};
        const left = frame(0, 1.06, 0, peak * 1.1, {...size, xTicks: [0, .5, 1], yTicks: [0, peak / 2, peak]});
        const right = frame(.6, 10.4, 0, 1.1, {...size, xTicks: [1, 4, 7, 10], yTicks: [0, .5, 1]});
        const draw = (plot, a, b, end, color, shade) => {
          const points = Array.from({length: 121}, (_, i) => {
            const x = a * Math.pow(b / a, i / 120);
            return [plot.x(x), plot.y(fn(x))];
          });
          const area = polygon([[plot.x(a), plot.y(0)], ...points, [plot.x(b), plot.y(0)]], shade);
          const curve = polyline(points, color) + plot.line(end, 0, end, fn(end), color, {dash: '4 3'})
            + plot.dot(end, fn(end), color);
          return plot.draw(curve, '', area);
        };
        const integral = exponent => exponent === 0 ? Math.log(limit) : Math.expm1(exponent * Math.log(limit)) / exponent;
        const result = exponent => exponent < 0 ? '收敛到 ' + format(-1 / exponent, 5) : '发散到 +∞';
        const formula = power === 1
          ? 'p = 1 时，两段面积都等于 ln R，均发散。'
          : '左侧面积为 (R<sup>p−1</sup> − 1)/(p − 1)，右侧为 (R<sup>1−p</sup> − 1)/(1 − p)。'
            + (power < 1 ? '此时 p 小于 1，只有零点附近的积分收敛。' : '此时 p 大于 1，只有无穷远处的积分收敛。');
        return {
          plots: [draw(left, near, 1, near, palette.teal, '#c7eee9'), draw(right, 1, limit, limit, palette.blue, '#d5e3ff')],
          values: [
            ['左侧面积', format(integral(power - 1), 5)], ['左侧极限', result(power - 1)],
            ['右侧面积', format(integral(1 - power), 5)], ['右侧极限', result(1 - power)]
          ],
          note: formula + ' 左图的纵轴随高度调整，请按读数比较面积。'
        };
      }
    });
  }

  function revolution(root) {
    const size = {width: 340, height: 305};
    const ticks = [0, 1, 2, 3, 4];
    const plot = frame(-.15, 4.25, -.15, 4.25, {...size, left: 45, right: 45, bottom: 30, xTicks: ticks, yTicks: ticks});
    const height = x => x * (4 - x);
    const area = Array.from({length: 121}, (_, i) => [plot.x(i / 30), plot.y(height(i / 30))]);
    const region = polygon(area, '#e9f1ff');
    const boundary = plot.path(height, 0, 4, palette.blue);
    mount(root, {
      instruction: '例 8 的抛物线 y = 4x − x² 绕纵轴旋转。切换竖条和横条，观察高亮小条旋转后的形状。增加分割数，比较中点近似与精确体积。',
      charts: [
        {name: '抛物线下的分割和高亮小条', caption: '平面区域与分割', ...size},
        {name: '高亮小条旋转形成的圆柱壳或圆环', caption: '取小条中点近似', ...size}
      ],
      controls: [
        choice('cut', '切分方式', [['shell', '竖切 · 圆柱壳'], ['washer', '横切 · 圆环']], 'shell'),
        slider('n', '分割数 n', 2, 64, 1, 8),
        slider('where', '选取位置（%）', 0, 100, 1, 40)
      ],
      update({cut, n, where}) {
        const shell = cut === 'shell';
        const step = 4 / n;
        const selected = Math.min(n - 1, Math.floor(n * where / 100));
        let sum = 0;
        let slices = '';
        let detail = '';
        let dimensions = '';
        let term = 0;
        for (let i = 0; i < n; i++) {
          const a = i * step;
          const mid = a + step / 2;
          const h = height(mid);
          const r = 2 - Math.sqrt(4 - mid);
          const R = 4 - r;
          const volume = Math.PI * step * (shell ? 2 * mid * h : R ** 2 - r ** 2);
          sum += volume;
          const selectedSlice = i === selected;
          const fill = selectedSlice ? '#f9c18b' : '#cde4ff';
          const outline = {stroke: selectedSlice ? palette.amber : '#90b5e3', opacity: selectedSlice ? 1 : .75};
          slices += shell ? plot.rect(a, 0, a + step, h, fill, outline) : plot.rect(r, a, R, a + step, fill, outline);
          if (!selectedSlice) continue;
          term = volume;
          if (shell) {
            const outer = (a + step) * 30;
            const inner = a * 30;
            const base = 215;
            const top = base - h * 38;
            const ellipse = (y, radius, fill) => `<ellipse cx="170" cy="${y}" rx="${radius}" ry="${radius * .29}" fill="${fill}" stroke="${palette.amber}" stroke-width="1.6"/>`;
            detail = line(170, 10, 170, 255, palette.axis, {dash: '4 4'})
              + ellipse(base, outer, '#f7b67c')
              + rect(170 - outer, top, 2 * outer, base - top, '#f7b67c')
              + line(170 - outer, top, 170 - outer, base, palette.amber)
              + line(170 + outer, top, 170 + outer, base, palette.amber)
              + ellipse(top, outer, '#ffe1bd')
              + (inner > 0 ? ellipse(top, inner, '#fff') : '')
              + line(170, top, 170 + mid * 30, top, palette.teal)
              + label(170, 278, '半径 ' + format(mid) + ' · 高 ' + format(h), palette.ink, {align: 'middle', size: 16});
            dimensions = '壳的中线半径 x = ' + format(mid, 4) + '，高度 h = ' + format(h, 4) + '。按 2πxh Δx 累加。';
          } else {
            const disk = (radius, fill) => `<circle cx="170" cy="135" r="${radius * 30}" fill="${fill}" stroke="${palette.amber}" stroke-width="1.6"/>`;
            detail = disk(R, '#f9c18b') + disk(r, '#fff')
              + line(170, 135, 170 + R * 30, 135, palette.teal)
              + line(170, 135, 170, 135 - r * 30, palette.blue)
              + dot(170, 135, palette.ink, {radius: 3})
              + label(170, 278, '外半径 ' + format(R) + ' · 内半径 ' + format(r), palette.ink, {align: 'middle', size: 16});
            dimensions = '在 y = ' + format(mid, 4) + ' 处取外半径 R = ' + format(R, 4) + '、内半径 r = ' + format(r, 4) + '。按 π(R² − r²) Δy 累加。';
          }
        }
        const exact = 128 * Math.PI / 3;
        return {
          plots: [plot.draw(slices + boundary, '', region), detail],
          values: [
            ['第 ' + (selected + 1) + ' 条的近似体积', format(term, 5)],
            ['中点和', format(sum, 5)], ['精确体积 128π/3', '≈ ' + format(exact, 5)],
            ['绝对误差', format(Math.abs(sum - exact), 5)]
          ],
          note: dimensions + ' 每条厚度为 4/' + n + '。' + (shell ? '积分为 2π∫₀⁴ x(4x − x²) dx。' : '积分为 8π∫₀⁴ √(4 − y) dy。')
        };
      }
    });
  }

  function catenary(root) {
    const {blue, teal, amber} = palette;
    const dims = {width: 382, height: 328, left: 40, right: 22, top: 25, bottom: 43};
    // Equal pixel scales on the two axes keep the osculating circle round.
    const plot = frame(-2, 2, 0.5, 3.75, {
      ...dims, xTicks: [-1.5, -1, 0, 1, 1.5], yTicks: [1, 2, 3]
    });
    const a = 1.5;
    const exact = 2 * Math.sinh(a);
    const wire = plot.path(Math.cosh, -a, a, blue, {width: 3});
    const drag = {key: 't', plot};
    mount(root, {
      instruction: '固定两端 x = ±1.5，蓝线是 y = cosh x。先把分段数从 2 调到 32，再沿曲线拖动观察点。哪一处的曲率圆最小？',
      charts: [
        {...dims, name: '悬链线与等距取点的内接折线', caption: '橙色折线近似电线的长度', drag},
        {...dims, name: '悬链线在观察点处的切线和曲率圆', caption: '橙色切线与青色曲率圆', drag}
      ],
      controls: [
        slider('n', '水平等分数 n', 2, 32, 1, 4),
        slider('t', '观察点 x', -a, a, 0.05, 0)
      ],
      update({n, t}) {
        const dx = 2 * a / n;
        let length = 0;
        const sample = Array.from({length: n + 1}, (_, i) => {
          const x = -a + i * dx;
          if (i) length += Math.hypot(dx, Math.cosh(x) - Math.cosh(x - dx));
          return [plot.x(x), plot.y(Math.cosh(x))];
        });
        const y = Math.cosh(t), slope = Math.sinh(t), radius = y * y;
        const centerX = t - slope * y, centerY = 2 * y;
        const circle = ' <circle cx="' + plot.x(centerX) + '" cy="' + plot.y(centerY) +
          '" r="' + (plot.x(radius) - plot.x(0)) + '" stroke="' + teal +
          '" fill="#008d8b" fill-opacity=".06" stroke-width="2.2"/>';
        const point = plot.dot(t, y, blue, {radius: 5.5});
        const guide = plot.line(t, 0.5, t, y, blue, {dash: '3 4', width: 1.5});
        const tangent = plot.line(t - 1, y - slope, t + 1, y + slope, amber, {width: 2});
        return {
          plots: [
            plot.draw(wire + polyline(sample, amber, {width: 1.8}) +
              sample.map(p => dot(...p, amber, {radius: n > 16 ? 2.6 : 3.8})).join('') + guide + point),
            plot.draw(circle + plot.line(t, y, centerX, centerY, teal, {dash: '4 4', width: 1.5}) +
              plot.dot(centerX, centerY, teal, {radius: 4}) + wire + tangent + point)
          ],
          values: [
            ['折线长', format(length, 5)], ['弧长 − 折线长', format(exact - length, 6)],
            ['曲率 κ', format(1 / radius, 5)], ['半径 R', format(radius, 5)]
          ],
          note: '每段弦长取 √(Δx² + Δy²)，相加后与弧长 2 sinh(1.5) ≈ ' + format(exact, 5) +
            ' 比较。当前斜率为 ' + format(slope, 4) + '，κ = 1 / cosh² x，R = cosh² x。' +
            (t === 0 ? '最低点的切线水平，曲率最大。' : '从最低点向两端走，切线变陡，曲率变小。') +
            (centerY + radius > 3.75 ? '圆的一部分已超出图框。' : '')
        };
      }
    });
  }

  function odeFamily(root) {
    const {blue, teal, amber} = palette;
    const size = {width: 382, height: 322, left: 35, right: 23, xTicks: [-0.5, 0, 0.5, 1]};
    const a = -0.85, b = 1.1;
    const family = frame(a, b, -2.5, 11, {...size, yTicks: [-2, 0, 2, 4, 6, 8, 10]});
    const reduced = frame(a, b, -2, 5.5, {...size, yLabel: 'u', yTicks: [-1, 0, 1, 2, 3, 4, 5]});
    const slope = (x, y) => y / (1 + x) + (1 + x) * Math.exp(x);
    // Draw segments in screen coordinates so all directions have comparable length.
    let field = '';
    for (let i = 0; i <= 12; i++) {
      const x = -0.8 + 0.15 * i;
      for (let y = -2; y <= 10; y++) {
        const theta = Math.atan2(family.y(slope(x, y)) - family.y(0), family.x(1) - family.x(0));
        const dx = 7 * Math.cos(theta), dy = 7 * Math.sin(theta);
        field += line(family.x(x) - dx, family.y(y) - dy, family.x(x) + dx, family.y(y) + dy,
          '#899ab8', {width: 1.45, opacity: .75});
      }
    }
    const drag = {key: 't', plot: family};
    mount(root, {
      instruction: '第 16 页例 10，在 x > −1 上求解 (1 + x)y′ − y = (1 + x)²eˣ。调节初值选一条解，再拖动观察点。右图的竖直差值会随 x 改变吗？',
      charts: [
        {...size, name: '斜率场、蓝色特解及观察点的切线', caption: '蓝线经过青色初值点，橙线沿着斜率场', drag},
        {...size, name: '变换后的解与指数函数的竖直差值', caption: '蓝线 u = y / (1 + x)，青色虚线为 eˣ', drag: {...drag, plot: reduced}}
      ],
      controls: [
        slider('y0', '初值 y(0)', -1, 3, 0.25, 2),
        slider('t', '观察点 x', -0.8, 1, 0.05, 0.5)
      ],
      update({y0, t}) {
        const c = y0 - 1;
        const u = x => Math.exp(x) + c;
        const y = x => (1 + x) * u(x);
        const h = y(t), k = slope(t, h);
        const guide = (plot, z) => plot.line(t, 0, t, z, blue, {dash: '3 4', width: 1.4});
        const left = field + family.path(y, a, b, blue, {width: 3}) + guide(family, h)
          + family.line(t - 0.28, h - 0.28 * k, t + 0.28, h + 0.28 * k, amber)
          + family.dot(0, y0, teal, {radius: 6}) + family.dot(t, h, blue, {radius: 5});
        const right = reduced.path(u, a, b, blue, {width: 3.2})
          + reduced.path(Math.exp, a, b, teal, {width: 2.2, dash: '5 5'})
          + guide(reduced, u(t)) + reduced.line(t, u(t), t, Math.exp(t), amber, {width: 3})
          + reduced.dot(t, Math.exp(t), teal) + reduced.dot(t, u(t), blue);
        return {
          plots: [family.draw(left), reduced.draw(right)],
          values: [
            ['解的高度 y', format(h, 4)], ['切线斜率 y′', format(k, 4)],
            ['变换后 u', format(u(t), 4)], ['差值 u − eˣ', format(c)]
          ],
          note: '商法则给出 u′ = [(1 + x)y′ − y] / (1 + x)² = eˣ。积分后 u = eˣ + C，' +
            'C = y(0) − 1 = ' + format(c) + '。' +
            (c === 0 ? '此时两条曲线完全重合。' : '蓝线比指数曲线' + (c > 0 ? '高 ' : '低 ') + format(Math.abs(c)) + ' 个单位。') +
            '代回检验，(1 + x)y′ − y 与 (1 + x)²eˣ 均约为 ' + format((1 + t) * k - h, 5) + '。'
        };
      }
    });
  }

  function gradient(root) {
    const width = 370;
    const height = 290;
    const domain = 1.3;
    const chart = frame(-1.65, 1.65, -1.65, 1.65, {
      width, height, left: 62, right: 62, top: 18, bottom: 26,
      xTicks: [-1.5, -1, -.5, 0, .5, 1, 1.5], yTicks: [-1.5, -1, -.5, 0, .5, 1, 1.5]
    });
    const project = (x, y, z) => [185 + 60 * x - 57 * y, 163 + 22 * x + 22 * y - 22 * z];
    const lattice = Array.from({length: 13}, (_, index) => -domain + 2 * domain * index / 12);
    const samples = Array.from({length: 121}, (_, index) => -1.65 + 3.3 * index / 120);

    mount(root, {
      instruction: '修改系数 a 改变曲面形状，再移动点 (x, y)。右图的箭头给出该点的梯度方向，长度在图中固定。',
      charts: [
        {name: '可调二元函数三维曲面', width, height, caption: '曲面 z = ax² + y²'},
        {name: '二元函数等高线与梯度方向', width, height, caption: 'xy 平面中的等高线与梯度'}
      ],
      controls: [
        slider('a', '系数 a', -1.4, 1.4, .1, .6),
        slider('x', '取点横坐标 x', -1.2, 1.2, .1, .6),
        slider('y', '取点纵坐标 y', -1.2, 1.2, .1, -.5)
      ],
      update({a, x, y}) {
        const fn = (u, v) => a * u ** 2 + v ** 2;
        const gx = 2 * a * x;
        const gy = 2 * y;
        const magnitude = Math.hypot(gx, gy);
        const base = project(x, y, 0);
        const point = project(x, y, fn(x, y));
        const floor = [project(-domain, -domain, 0), project(domain, -domain, 0),
          project(domain, domain, 0), project(-domain, domain, 0)];
        const wire = lattice.map((fixed) =>
          polyline(lattice.map((t) => project(t, fixed, fn(t, fixed))), '#3466c9', {width: 1.1, opacity: .68})
          + polyline(lattice.map((t) => project(fixed, t, fn(fixed, t))), '#368f99', {width: 1.1, opacity: .68})
        ).join('');
        const start = project(0, 0, 0);
        const xEnd = project(domain + .29, 0, 0);
        const yEnd = project(0, domain + .29, 0);
        const zEnd = project(0, 0, 4.35);
        const isometric = polygon(floor, '#edf4ff', '#c8d8f5')
          + arrow(start, xEnd, palette.axis) + arrow(start, yEnd, palette.axis) + arrow(start, zEnd, palette.axis)
          + label(xEnd[0] + 9, xEnd[1] + 4, 'x', palette.muted)
          + label(yEnd[0] - 9, yEnd[1] + 4, 'y', palette.muted, {align: 'end'})
          + label(zEnd[0] + 9, zEnd[1] - 4, 'z', palette.muted)
          + wire + line(...base, ...point, palette.blue, {width: 1.6, dash: '4 4'})
          + dot(...base, palette.blue, {hollow: true, radius: 4}) + dot(...point, palette.blue, {radius: 6});

        const contours = [-1.2, -.65, -.22, .22, .65, 1.2, 1.8, 2.6, 3.4].map((level) => {
          const branches = [-1, 1].map((sign) => {
            let group = [];
            const groups = [];
            for (const u of samples) {
              const square = level - a * u ** 2;
              if (square >= 0) {
                group.push([chart.x(u), chart.y(sign * Math.sqrt(square))]);
              } else if (group.length) {
                groups.push(group);
                group = [];
              }
            }
            if (group.length) groups.push(group);
            return groups.map((coords) => polyline(coords, '#9bb4df', {width: 1.15})).join('');
          });
          return branches.join('');
        }).join('');
        const direction = magnitude ? arrow([chart.x(x), chart.y(y)],
          [chart.x(x + .39 * gx / magnitude), chart.y(y + .39 * gy / magnitude)], palette.blue) : '';
        const shape = a > 0 ? '曲面呈椭圆抛物面。' : a < 0 ? '曲面在原点附近呈鞍形。' : '曲面沿 x 方向保持同样的高度，形成抛物柱面。';
        const conclusion = magnitude ? '沿蓝色箭头的单位方向前进，函数值在一阶近似下增长最快，最大方向导数等于梯度长度。'
          : '当前位置的梯度为零，任一单位方向的一阶方向导数都是零。';
        return {
          plots: [isometric, chart.draw(contours + direction + chart.dot(x, y, palette.blue, {radius: 5.5}))],
          values: [['f(x, y) = ax² + y²', format(fn(x, y), 5)], ['∇f = (2ax, 2y)', '(' + format(gx) + ', ' + format(gy) + ')'], ['梯度长度 ‖∇f‖', format(magnitude, 5)]],
          note: shape + ' ' + conclusion
        };
      }
    });
  }

  function doubleIntegral(root) {
    const chart = frame(-.13, 1.17, -.2, 2.68, {
      xTicks: [0, .25, .5, .75, 1], yTicks: [0, .5, 1, 1.5, 2, 2.5]
    });
    const integralFormula = (vertical) => {
      const outer = vertical ? '<mn>1</mn>' : '<mi>k</mi>';
      const innerLower = vertical ? '<mn>0</mn>' : '<mfrac><mi>y</mi><mi>k</mi></mfrac>';
      const innerUpper = vertical ? '<mrow><mi>k</mi><mi>x</mi></mrow>' : '<mn>1</mn>';
      const differentials = vertical ? '<mi>d</mi><mi>y</mi><mi>d</mi><mi>x</mi>' : '<mi>d</mi><mi>x</mi><mi>d</mi><mi>y</mi>';
      return '<math><msubsup><mo>∫</mo><mn>0</mn>' + outer + '</msubsup>'
        + '<msubsup><mo>∫</mo>' + innerLower + innerUpper + '</msubsup>'
        + '<mo>(</mo><mi>x</mi><mo>+</mo><mi>y</mi><mo>)</mo><mspace width="0.2em"/>' + differentials + '</math>';
    };
    mount(root, {
      instruction: '改变斜边斜率 k，再切换积分次序。滑动取点查看蓝色切片的起点和终点。',
      charts: [{name: '三角形积分区域的竖切片或横切片'}],
      controls: [
        slider('k', '斜边斜率 k', .5, 2.5, .05, 1.45),
        slider('position', '切片相对位置（%）', 5, 95, 1, 42),
        choice('order', '积分次序', [['vertical', '先对 y，再对 x'], ['horizontal', '先对 x，再对 y']], 'vertical')
      ],
      update({k, position, order}) {
        const vertical = order === 'vertical';
        const ratio = position / 100;
        const ySlice = ratio * k;
        const lower = ratio - .035;
        const upper = ratio + .035;
        const region = polygon([[chart.x(0), chart.y(0)], [chart.x(1), chart.y(0)], [chart.x(1), chart.y(k)]], '#dbe7ff', '#9eb5eb');
        const stripPoints = vertical
          ? [[lower, 0], [upper, 0], [upper, k * upper], [lower, k * lower]]
          : [[lower, k * lower], [1, k * lower], [1, k * upper], [upper, k * upper]];
        const strip = polygon(stripPoints.map(([x, y]) => [chart.x(x), chart.y(y)]), '#b4cdfc');
        const endpoints = vertical ? [[ratio, 0], [ratio, ySlice]] : [[ratio, ySlice], [1, ySlice]];
        const slice = chart.line(...endpoints[0], ...endpoints[1], palette.blue, {width: 3.2})
          + endpoints.map(([x, y]) => chart.dot(x, y, palette.blue, {radius: 4.8})).join('');
        const boundary = chart.line(0, 0, 1, k, palette.teal, {width: 2.4})
          + chart.line(1, 0, 1, k, palette.teal, {width: 2.4});
        const interval = vertical ? '0 ≤ y ≤ ' + format(ySlice, 5) : format(ratio) + ' ≤ x ≤ 1';
        const explanation = vertical
          ? '先固定 x∈[0, 1]，在竖切片上让 y 从 0 变化到 kx，再把所有竖切片累加。'
          : '先固定 y∈[0, k]，在横切片上让 x 从斜边的 y/k 变化到右边界 1，再把所有横切片累加。';
        return {
          plots: [chart.draw(strip + boundary + slice, chart.text(.97, k + .09, 'y = kx', palette.teal, {align: 'end'}), region)],
          values: [
            [vertical ? '当前固定的 x' : '当前固定的 y', format(vertical ? ratio : ySlice, 5)],
            ['当前切片上下限', interval],
            ['累次积分', integralFormula(vertical)],
            ['积分值 k/3 + k²/6', '≈ ' + format(k / 3 + k ** 2 / 6, 6)]
          ],
          note: explanation + ' 被积函数 x + y 在有界闭三角形上连续，两种切法覆盖同一区域，积分相等。用竖切法，内积分为 kx² + k²x²/2，再对 x 在 [0, 1] 上积分即得 k/3 + k²/6。'
        };
      }
    });
  }

  window.MATH_DEMOS = [
    {id: 'sequence', title: '数列从两侧逼近', description: '用交错数列观察项与极限的距离怎样缩小。', render: sequence},
    {id: 'one-sided', title: '左右极限', description: '沿两条分支走向同一个输入，比较接近的高度。', render: oneSided},
    {id: 'epsilon', title: 'ε–δ 与连续性', description: '调整输出带和输入带，判断整段曲线是否满足容差。', render: epsilon},
    {id: 'secant', title: '从割线到切线', description: '改变动点位置，比较差商与导数。', render: secant},
    {id: 'derivative', title: '导数与单调性', description: '在同一坐标系中查看函数与导函数。', render: derivative},
    {id: 'riemann', title: '黎曼和与定积分', description: '比较左端点、中点和右端点的矩形逼近。', render: riemann},
    {id: 'integral-tail', title: '变上限积分与 p 积分', description: '拖动上限观察面积变化，比较不同指数下的收敛与发散。', render: integralTail},
    {id: 'integral-endpoints', title: '同一个幂函数，两种端点', description: '改变指数与截断位置，对照零点附近和无穷远处的收敛条件。', render: integralEndpoints},
    {id: 'revolution', title: '圆柱壳法与圆环法', description: '切换切片方向，对照同一旋转体的两种体积算法。', render: revolution},
    {id: 'catenary', title: '悬链线的弧长与曲率', description: '加密内接折线，拖动观察点，比较切线倾斜程度与曲率圆的半径。', render: catenary},
    {id: 'ode-family', title: '初值怎样选出一条解曲线', description: '在斜率场中调整初值，再用常数变易法解释变换后的曲线为什么上下平移。', render: odeFamily},
    {id: 'gradient', title: '曲面、等高线与梯度', description: '改变曲面形状，观察梯度如何指出升得最快的方向。', render: gradient},
    {id: 'double-integral', title: '二重积分换序', description: '用两种方向切分同一个可变三角形。', render: doubleIntegral}
  ];
  window.renderMathHero = (root) => secant(root, true);
})();
