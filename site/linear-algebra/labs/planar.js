const labModule = (() => {
const labs = [
  { id: 'combination', title: '向量组合与张成', chapter: 'vector', description: '拖动两个向量的端点，改变系数，观察合成向量和张成空间。' },
  { id: 'transform', title: '矩阵变换网格', chapter: 'matrix', description: '改变矩阵四个元素，比较原网格和变换后的网格。' },
  { id: 'multiply', title: '矩阵乘法与变换复合', chapter: 'matrix', description: '比较先做 B 再做 A，与直接做 AB 的结果。' },
  { id: 'determinant', title: '行列式与有向面积', chapter: 'det', description: '让矩阵作用于单位正方形，比较方向和面积。' },
  { id: 'elimination', title: '消元计算器', chapter: 'system', description: '输入矩阵，逐步查看高斯–若尔当消元、主元和解。' },
  { id: 'systems', title: '方程组的交点', chapter: 'system', description: '改变两个方程的系数，与消元结论对照，观察直线怎样相交。' },
  { id: 'eigen', title: '特征向量方向', chapter: 'eigen', description: '拖动候选向量，比较 v 与 Av；也可以直接选取计算出的实特征方向。' },
  { id: 'projection', title: '正交投影', chapter: 'inner', description: '拖动目标向量和方向向量，观察垂足与残差。' },
  { id: 'leastsquares', title: '最小二乘拟合', chapter: 'advanced', description: '调整采样点，观察拟合直线与各点的纵向残差。' },
];

const EPS = 1e-9;
const width = 600;
const height = 378;
const minus = '−';
const vectorText = v => '(' + v.map(fmt).join(', ') + ')';
const matrixText = A => '[' + A.map(row => '[' + row.map(fmt).join(', ') + ']').join(', ') + ']';
const rowDot = (v, w) => v.reduce((sum, item, index) => sum + item * w[index], 0);
const apply = (A, v) => A.map(row => rowDot(row, v));
const column = (A, index) => A.map(row => row[index]);
const times = (A, B) => A.map(row => B[0].map((_, index) => rowDot(row, column(B, index))));
const cross = (v, w) => v[0] * w[1] - v[1] * w[0];
const add = (v, w) => v.map((value, i) => value + w[i]);
const subtract = (v, w) => v.map((value, i) => value - w[i]);
const scale = (v, c) => v.map(value => c * value);
const norm = v => Math.hypot(...v);
const zero = [0, 0];
const near = (value, scaleValue) => Math.abs(value) <= EPS * Math.abs(scaleValue);
const isZero = v => v.every(value => value === 0);

function fmt(value) {
  if (!Number.isFinite(value)) return '超出显示范围';
  if (value === 0) return '0';
  const absolute = Math.abs(value);
  const display = absolute >= 1e5 || absolute < 1e-4
    ? value.toExponential(3)
    : Number(value.toPrecision(6)).toString();
  return display.replaceAll('-', minus);
}

const part = (title, text) => '<li><strong>' + title + '</strong><div>' + text + '</div></li>';
const field = (name, label, value, limits = {}) => {
  const { min = -12, max = 12, step = 'any' } = limits;
  return '<label class="la-field"><span>' + label + '</span><input type="number" inputmode="decimal" name="' + name +
    '" value="' + value + '" min="' + min + '" max="' + max + '" step="' + step + '"></label>';
};
const group = (label, content) => '<fieldset class="la-group"><legend>' + label + '</legend><div class="la-fields">' + content + '</div></fieldset>';
const pair = (key, label, value) => group(label, field(key + 'x', 'x', value[0]) + field(key + 'y', 'y', value[1]));
const mat = (key, label, A) => group(label, '<div class="la-matrix-fields">' +
  A.flatMap((row, i) => row.map((value, j) => field(key + i + j, (i + 1) + ' 行 ' + (j + 1) + ' 列', value))).join('') + '</div>');
const pairNames = key => [key + 'x', key + 'y'];
const readPair = (ctx, key) => pairNames(key).map(name => ctx.read(name));
const readMat = (ctx, key) => [0, 1].map(i => [0, 1].map(j => ctx.read(key + i + j)));
const readExactMat = (ctx, key) => [0, 1].map(i => [0, 1].map(j => ctx.readExact(key + i + j)));

function plot(limits, label, content) {
  const { x, y } = limits;
  const dx = value => 300 + value * width / (2 * x);
  const dy = value => 189 - value * height / (2 * y);
  const xy = v => dx(v[0]) + ',' + dy(v[1]);
  const pointAttrs = v => ' cx="' + dx(v[0]) + '" cy="' + dy(v[1]) + '"';
  function segment(a, b, style = 'muted') {
    return '<line class="la-stroke ' + style + '" x1="' + dx(a[0]) + '" y1="' + dy(a[1]) +
      '" x2="' + dx(b[0]) + '" y2="' + dy(b[1]) + '"/>';
  }
  function polygon(points, style) {
    return '<polygon class="la-polygon ' + style + '" points="' + points.map(xy).join(' ') + '"/>';
  }
  function caption(v, title, style, offset = [8, -9]) {
    const xpos = Math.max(13, Math.min(width - 29, dx(v[0]) + offset[0]));
    const ypos = Math.max(15, Math.min(height - 8, dy(v[1]) + offset[1]));
    return '<text class="la-caption ' + style + '" x="' + xpos + '" y="' + ypos + '">' + title + '</text>';
  }
  function dot(v, title, style = 'primary', index = null, offset) {
    const labelText = title ? caption(v, title, style, offset) : '';
    const handle = index === null ? '' : '<circle class="la-grab-target ' + style + '"' + pointAttrs(v) + ' r="19" data-drag="' + index + '"><title>拖动 ' + title + '</title></circle>';
    return '<circle class="la-dot ' + style + '"' + pointAttrs(v) + ' r="5.5"/>' + labelText + handle;
  }
  function arrow(v, title, style = 'primary', index = null, offset) {
    const length = norm([dx(v[0]) - dx(0), dy(v[1]) - dy(0)]);
    const headLength = Math.min(11, length * .6);
    if (length < .5) return dot(v, title, style, index, offset);
    const end = [dx(v[0]), dy(v[1])];
    const ux = (end[0] - dx(0)) / length;
    const uy = (end[1] - dy(0)) / length;
    const base = [end[0] - ux * headLength, end[1] - uy * headLength];
    const head = [end, [base[0] - uy * headLength * .48, base[1] + ux * headLength * .48],
      [base[0] + uy * headLength * .48, base[1] - ux * headLength * .48]];
    return segment(zero, v, style + ' la-arrow-line') + '<polygon class="la-head ' + style + '" points="' +
      head.map(p => p.join(',')).join(' ') + '"/>' +
      (title ? caption(v, title, style, offset) : '') +
      (index === null ? '' : dot(v, '', style, index));
  }
  let grid = '';
  const magnitude = 10 ** Math.floor(Math.log10(x / 5));
  const normalized = x / 5 / magnitude;
  const step = Math.max(1, (normalized > 5 ? 10 : normalized > 2 ? 5 : normalized > 1 ? 2 : 1) * magnitude);
  for (let i = step; i < x; i += step) {
    grid += segment([i, -y], [i, y], 'grid') + segment([-i, -y], [-i, y], 'grid');
    grid += '<text class="la-tick" x="' + (dx(i) + 3) + '" y="' + (dy(0) + 15) + '">' + fmt(i) + '</text>';
    grid += '<text class="la-tick" x="' + (dx(-i) + 3) + '" y="' + (dy(0) + 15) + '">' + fmt(-i) + '</text>';
  }
  for (let i = step; i < y; i += step) {
    grid += segment([-x, i], [x, i], 'grid') + segment([-x, -i], [x, -i], 'grid');
    grid += '<text class="la-tick" x="' + (dx(0) + 5) + '" y="' + (dy(i) - 4) + '">' + fmt(i) + '</text>';
    grid += '<text class="la-tick" x="' + (dx(0) + 5) + '" y="' + (dy(-i) - 4) + '">' + fmt(-i) + '</text>';
  }
  const axes = segment([-x, 0], [x, 0], 'axis') + segment([0, -y], [0, y], 'axis') +
    caption([x, 0], 'x', 'axis', [-22, -10]) + caption([0, y], 'y', 'axis', [8, 14]);
  return { label, html: '<title>' + label + '</title>' + grid + axes + content({ segment, polygon, dot, arrow, caption }) };
}

function bounds(points, base = 5, cap = Infinity) {
  const needed = points.reduce((extent, point) => Math.max(extent, Math.abs(point[0]) * 1.15, Math.abs(point[1]) * width / height * 1.15), base);
  const x = Math.min(cap, Math.ceil(needed));
  return { x, y: x * height / width };
}

function lineEnds(a, b, c, limits) {
  const { x, y } = limits;
  const endpoints = [];
  if (b !== 0) {
    for (const edge of [-x, x]) {
      const other = (c - a * edge) / b;
      if (Math.abs(other) <= y + EPS) endpoints.push([edge, other]);
    }
  }
  if (a !== 0) {
    for (const edge of [-y, y]) {
      const other = (c - b * edge) / a;
      const point = [other, edge];
      if (Math.abs(other) <= x + EPS && endpoints.every(item => norm(subtract(item, point)) > EPS)) endpoints.push(point);
    }
  }
  return endpoints.length >= 2 ? endpoints.slice(0, 2) : null;
}

function matrixActionDetails(A, v, result) {
  return '〔' + A.map((row, i) =>
    row.map((item, j) => '(' + fmt(item) + ') × (' + fmt(v[j]) + ')').join(' + ') + ' = ' + fmt(result[i])
  ).join('；') + '〕';
}

function areaState(exact) {
  const [a, b] = exact;
  const exactDet = qDet(exact);
  const det = asNumber(exactDet);
  return {
    det,
    equation: '(' + qFmt(a[0]) + ') × (' + qFmt(b[1]) + ') − (' + qFmt(a[1]) + ') × (' + qFmt(b[0]) + ') = ' + qFmt(exactDet),
    orientation: det === 0
      ? '面积为零，图形压缩到直线或一点。'
      : det < 0 ? '面积乘以 |det A|，方向翻转。' : '面积乘以 det A，方向保持。',
  };
}

const combinations = {
  fields: pair('u', '向量 u', [2, 1]) + pair('v', '向量 v', [-1, 2]) +
    group('组合系数', field('a', 'α', 1.5, { min: -5, max: 5 }) + field('b', 'β', 1, { min: -5, max: 5 })),
  legend: [['primary', '向量 u'], ['secondary', '向量 v'], ['result', 'αu + βv']],
  drag: [pairNames('u'), pairNames('v')],
  evaluate(ctx) {
    const u = readPair(ctx, 'u');
    const v = readPair(ctx, 'v');
    const a = ctx.read('a');
    const b = ctx.read('b');
    const first = scale(u, a);
    const second = scale(v, b);
    const w = add(first, second);
    const area = qDet(['u', 'v'].map(key => pairNames(key).map(ctx.readExact)));
    const rank = isZero(u) && isZero(v) ? 0 : qIsZero(area) ? 1 : 2;
    const space = rank === 2 ? 'u、v 线性无关，张成整个平面 ℝ²。' :
      rank === 1 ? 'u、v 线性相关，张成经过原点、沿非零向量方向的直线。' : 'u、v 都是零向量，只张成原点。';
    const limits = ctx.plotBounds([u, v, first, second, w]);
    return {
      limits,
      graph: plot(limits, '二维坐标中的向量及其合成', ({ segment, polygon, arrow }) => {
        const direction = isZero(u) ? v : u;
        const ends = rank === 1 ? lineEnds(direction[1], -direction[0], 0, limits) : null;
        const span = rank === 2 ? polygon([[-limits.x, -limits.y], [limits.x, -limits.y], [limits.x, limits.y], [-limits.x, limits.y]], 'span') :
          ends ? segment(...ends, 'span-line') : '';
        return span + segment(first, w, 'secondary la-dash') + segment(second, w, 'primary la-dash') +
          segment(zero, first, 'primary la-dash') + segment(zero, second, 'secondary la-dash') +
          arrow(w, 'w', 'result', null, [8, 20]) + arrow(u, 'u', 'primary', 0) + arrow(v, 'v', 'secondary', 1);
      }),
      steps: part('算出两个倍向量', 'αu = ' + vectorText(first) + '，βv = ' + vectorText(second) + '。虚线显示首尾相接。') +
        part('按坐标相加', vectorText(first) + ' + ' + vectorText(second) + ' = ' + vectorText(w) + '。') +
        part('判断张成范围', 'det[u v] = ' + qFmt(area) + '。' + space),
    };
  },
};

const transforms = {
  fields: mat('A', '矩阵 A', [[1.2, 0.7], [0.25, 1]]),
  legend: [['muted', '原单位正方形'], ['primary', '变换后网格与方格'], ['secondary', 'Ae₂']],
  evaluate(ctx) {
    const A = readMat(ctx, 'A');
    const u = column(A, 0);
    const v = column(A, 1);
    const original = [zero, [1, 0], [1, 1], [0, 1]];
    const transformed = original.map(point => apply(A, point));
    const gridPoints = [[-3, -3], [3, -3], [3, 3], [-3, 3]].map(point => apply(A, point));
    const limits = ctx.plotBounds(gridPoints, 4);
    const { det, orientation } = areaState(readExactMat(ctx, 'A'));
    return {
      limits,
      graph: plot(limits, '变换前后网格与单位方格', ({ segment, polygon, arrow }) => {
        let lines = '';
        for (let i = -3; i <= 3; i++) {
          lines += segment(apply(A, [i, -3]), apply(A, [i, 3]), 'new-grid');
          lines += segment(apply(A, [-3, i]), apply(A, [3, i]), 'new-grid');
        }
        return lines + polygon(original, 'muted') + polygon(transformed, 'primary') +
          arrow(u, 'Ae₁', 'primary') + arrow(v, 'Ae₂', 'secondary');
      }),
      steps: part('跟踪标准基', 'Ae₁ = ' + vectorText(u) + ' 是 A 的第一列。Ae₂ = ' + vectorText(v) + ' 是 A 的第二列。') +
        part('变换单位方格', '四个顶点依次变为 ' + transformed.map(vectorText).join('、') + '。直线连接仍对应直线连接。') +
        part('读出面积与方向', 'det A = ' + fmt(det) + '。' + orientation),
    };
  },
};

const multiplications = {
  fields: mat('A', '后作用的矩阵 A', [[1, .5], [-1, 1]]) + mat('B', '先作用的矩阵 B', [[0, -1], [1, 0]]) + pair('v', '输入向量 x', [2, 1]),
  legend: [['muted', '输入 x'], ['secondary', '中间结果 Bx'], ['result', '最终结果 A(Bx)']],
  drag: [pairNames('v')],
  evaluate(ctx) {
    const A = readMat(ctx, 'A');
    const B = readMat(ctx, 'B');
    const v = readPair(ctx, 'v');
    const middle = apply(B, v);
    const output = apply(A, middle);
    const AB = times(A, B);
    const direct = apply(AB, v);
    const limits = ctx.plotBounds([v, middle, output]);
    const productEntries = AB.flatMap((row, i) => row.map((value, j) =>
      '(AB)₍' + (i + 1) + ',' + (j + 1) + '₎ = ' + A[i].map((item, k) => '(' + fmt(item) + ') × (' + fmt(B[k][j]) + ')').join(' + ') + ' = ' + fmt(value)
    ));
    return {
      limits,
      graph: plot(limits, '矩阵乘法的两个连续变换', ({ arrow }) => arrow(output, 'A(Bx)', 'result', null, [8, 19]) +
        arrow(middle, 'Bx', 'secondary') + arrow(v, 'x', 'muted', 0)),
      steps: part('先作用 B', matrixActionDetails(B, v, middle) + '，Bx = ' + vectorText(middle) + '。') +
        part('再作用 A', matrixActionDetails(A, middle, output) + '，A(Bx) = ' + vectorText(output) + '。') +
        part('直接计算 AB', productEntries.join('；<br>') + '。<br>AB = ' + matrixText(AB) + '，(AB)x ≈ ' + vectorText(direct) + '。精确算术中两条路径相等。'),
    };
  },
};

const determinants = {
  fields: mat('A', '矩阵 A', [[2, -1], [1, 1.5]]),
  legend: [['muted', '原单位正方形'], ['primary', '变换后的平行四边形'], ['secondary', '第二列向量']],
  evaluate(ctx) {
    const A = readMat(ctx, 'A');
    const [u, v] = [column(A, 0), column(A, 1)];
    const sum = add(u, v);
    const limits = ctx.plotBounds([u, v, sum]);
    const { det, equation, orientation } = areaState(readExactMat(ctx, 'A'));
    return {
      limits,
      graph: plot(limits, '单位正方形与矩阵变换后的有向面积', ({ segment, polygon, arrow }) =>
        polygon([zero, [1, 0], [1, 1], [0, 1]], 'muted') + polygon([zero, u, sum, v], 'primary') +
        segment(u, sum, 'primary') + segment(v, sum, 'primary') + arrow(u, 'Ae₁', 'primary') + arrow(v, 'Ae₂', 'secondary')),
      steps: part('确定平行四边形的边', '两条边是 A 的列向量 ' + vectorText(u) + ' 与 ' + vectorText(v) + '。') +
        part('计算有向面积', 'det A = ' + equation + '。') +
        part('读出面积变化', '单位方格面积为 1，新面积为 |det A| = ' + fmt(Math.abs(det)) + '。' + orientation),
    };
  },
};
const qZero = { num: 0n, den: 1n };
const qOne = { num: 1n, den: 1n };

function rational(num, den = 1n) {
  if (den === 0n) throw new Error('分数的分母必须非零。');
  if (num === 0n) return qZero;
  if (den < 0n) return rational(-num, -den);
  let a = num < 0n ? -num : num;
  let b = den;
  while (b !== 0n) [a, b] = [b, a % b];
  return { num: num / a, den: den / a };
}

const qAdd = (a, b) => rational(a.num * b.den + b.num * a.den, a.den * b.den);
const qNeg = a => ({ num: -a.num, den: a.den });
const qSub = (a, b) => qAdd(a, qNeg(b));
const qMul = (a, b) => rational(a.num * b.num, a.den * b.den);
const qDiv = (a, b) => rational(a.num * b.den, a.den * b.num);
const qAbsNumber = a => Math.abs(Number(a.num) / Number(a.den));
const qDet = A => qSub(qMul(A[0][0], A[1][1]), qMul(A[0][1], A[1][0]));
const qFmt = a => a.num.toString().replace('-', minus) + (a.den === 1n ? '' : '/' + a.den);
const qVector = values => '(' + values.map(qFmt).join(', ') + ')';
const qIsZero = a => a.num === 0n;

function parseRational(source) {
  const token = source.trim().replaceAll(minus, '-');
  if (/^[+-]?\d{1,12}\/[+-]?\d{1,12}$/.test(token)) {
    const [num, den] = token.split('/').map(BigInt);
    return rational(num, den);
  }
  const match = token.match(/^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d{1,2}))?$/i);
  if (!match || !(match[2] || match[3]) || (match[2] + (match[3] || '')).length > 12 || Math.abs(Number(match[4] || 0)) > 12) {
    throw new Error('请输入有效整数、小数或分数，每个整数至多 12 位，小数至多 12 位数字，科学计数法指数范围为 −12 至 12。');
  }
  const decimals = match[3] || '';
  const shift = Number(match[4] || 0) - decimals.length;
  let num = BigInt(match[2] + decimals);
  if (match[1] === '-') num = -num;
  return shift >= 0 ? rational(num * 10n ** BigInt(shift)) : rational(num, 10n ** BigInt(-shift));
}

function parseRows(source, maxRows, maxCols) {
  if (source.length > 2500) throw new Error('输入过长，请缩短矩阵或坐标数据。');
  const lines = source.trim().split(/\r?\n/).filter(line => line.trim());
  if (!lines.length) throw new Error('请输入至少一行。');
  if (lines.length > maxRows) throw new Error('行数最多为 ' + maxRows + '。');
  const entries = lines.map(line => line.trim().split(/[\s,，|]+/));
  const length = entries[0].length;
  if (length > maxCols) throw new Error('列数最多为 ' + maxCols + '。');
  if (entries.some(row => row.length !== length)) throw new Error('每一行的列数必须相同。');
  return entries.map(row => row.map(parseRational));
}

function reduceRows(input) {
  const rows = input.map(row => row.slice());
  const entries = [];
  const pivots = [];
  const record = label => entries.push({ label, rows: rows.map(row => row.slice()) });
  record('读取原矩阵');
  for (let j = 0; j < rows[0].length && pivots.length < rows.length; j++) {
    const head = pivots.length;
    let pivot = head;
    for (let i = head + 1; i < rows.length; i++) {
      if (qAbsNumber(rows[i][j]) > qAbsNumber(rows[pivot][j])) pivot = i;
    }
    if (qIsZero(rows[pivot][j])) continue;
    pivots.push(j);
    if (pivot !== head) {
      [rows[pivot], rows[head]] = [rows[head], rows[pivot]];
      record('交换第 ' + (head + 1) + ' 行与第 ' + (pivot + 1) + ' 行');
    }
    const divisor = rows[head][j];
    if (divisor.num !== divisor.den) {
      rows[head] = rows[head].map(x => qDiv(x, divisor));
      record('R' + (head + 1) + ' ← R' + (head + 1) + ' ÷ (' + qFmt(divisor) + ')');
    }
    rows.forEach((row, i) => {
      const multiplier = row[j];
      if (i === head || qIsZero(multiplier)) return;
      rows[i] = row.map((x, k) => qSub(x, qMul(multiplier, rows[head][k])));
      const sign = multiplier.num < 0n ? ' + ' : ' − ';
      const size = multiplier.num < 0n ? qNeg(multiplier) : multiplier;
      record('R' + (i + 1) + ' ← R' + (i + 1) + sign + qFmt(size) + ' × R' + (head + 1));
    });
  }
  return { rows, entries, pivots };
}

function exactTable(rows, augmented) {
  const columns = rows[0].length;
  const headers = rows[0].map((_, i) => {
    const isRight = augmented && i + 1 === columns;
    return '<th scope="col"' + (isRight ? ' class="la-augmented"' : '') + '>' +
      (isRight ? '右端 b' : augmented ? 'x' + (i + 1) : '第 ' + (i + 1) + ' 列') + '</th>';
  }).join('');
  const data = rows.map((row, index) => '<tr><th scope="row">R' + (index + 1) + '</th>' +
    row.map((value, i) => '<td' + (augmented && i + 1 === columns ? ' class="la-augmented"' : '') + '>' + qFmt(value) + '</td>').join('') + '</tr>').join('');
  return '<div class="la-table-wrap" tabindex="0" role="region" aria-label="消元步骤矩阵"><table class="la-exact"><thead><tr><th scope="col">行</th>' +
    headers + '</tr></thead><tbody>' + data + '</tbody></table></div>';
}

function analyzeReduced(reduced, isAugmented) {
  const { rows, pivots } = reduced;
  const last = rows[0].length - 1;
  if (!isAugmented) return part('读取主元和秩', '秩为 ' + pivots.length + '。' + (pivots.length
    ? '主元所在列为 ' + pivots.map(p => p + 1).join('、') + '。'
    : '所有列都没有主元。'));
  const inconsistent = pivots.includes(last);
  const rank = pivots.length - Number(inconsistent);
  const rankText = 'r(A) = ' + rank + '，r([A | b]) = ' + pivots.length + '，未知量个数为 ' + last + '。';
  if (inconsistent) return part('比较系数秩与增广秩', rankText + '增广列出现主元，最后出现 0 = 1，方程组无解。');
  const freeColumns = Array.from({ length: last }, (_, i) => i).filter(i => !pivots.includes(i));
  const particular = Array.from({ length: last }, () => qZero);
  pivots.forEach((pivot, i) => { particular[pivot] = rows[i][last]; });
  if (!freeColumns.length) return part('读取唯一解', rankText + 'x = ' + qVector(particular) + '（列向量）。');
  const directions = freeColumns.map(freeColumn => {
    const direction = Array.from({ length: last }, () => qZero);
    direction[freeColumn] = qOne;
    pivots.forEach((pivot, i) => { direction[pivot] = qNeg(rows[i][freeColumn]); });
    return direction;
  });
  return part('读取通解与基础解系', rankText + '自由变量为 ' + freeColumns.map(i => 'x' + (i + 1)).join('、') +
    '，因此有无穷多解。令自由变量依次为 t₁、t₂ 等，通解为 x = ' + qVector(particular) + ' + ' +
    directions.map((v, i) => 't' + (i + 1) + ' ' + qVector(v)).join(' + ') + '（各向量均为列向量）。自由变量全取零给出特解；逐个令一个自由变量取 1、其余取 0，在齐次方程组中得到上式的方向向量。');
}

const eliminations = {
  fields: '<label class="la-text-field"><span>矩阵各行</span><textarea name="matrix" rows="5" spellcheck="false" aria-describedby="la-matrix-help">1 2 −1 | 3\n2 5 1 | 8\n3 7 0 | 11</textarea></label>' +
    '<label class="la-check"><input name="augmented" type="checkbox" checked> 将最后一列视为增广列</label>' +
    '<p class="la-field-note" id="la-matrix-help">每行一组数，用空格、逗号或竖线分隔。接受整数、小数和分数（如 2/3）。最多 5 行，5 个未知量或 5 个普通列。</p>',
  evaluate(ctx) {
    const isAugmented = ctx.input('augmented').checked;
    const input = parseRows(ctx.input('matrix').value, 5, isAugmented ? 6 : 5);
    if (isAugmented && input[0].length < 2) throw new Error('增广矩阵至少要有一列系数和一列右端常数。');
    const reduced = reduceRows(input);
    const { entries } = reduced;
    const index = Math.min(ctx.step, entries.length - 1);
    const current = entries[index];
    const operation = '步骤 ' + index + ' / ' + (entries.length - 1) + ' · ' + current.label;
    const stage = '<div class="la-elimination"><p class="la-operation" tabindex="-1" data-la-operation>' + operation + '</p>' +
      exactTable(current.rows, isAugmented) + '<div class="la-stepper">' +
      '<button type="button" data-la-step="prev"' + (index <= 0 ? ' disabled' : '') + '>上一步</button>' +
      '<button type="button" data-la-step="next"' + (index >= entries.length - 1 ? ' disabled' : '') + '>下一步</button>' +
      '<button type="button" data-la-step="last" data-la-index="' + (entries.length - 1) + '"' + (index >= entries.length - 1 ? ' disabled' : '') + '>直接看结果</button></div></div>';
    const done = index === entries.length - 1;
    return {
      stage,
      steps: part('消元规则', '在当前列选择主元，必要时交换两行。将主元除成 1，再用主元行把同列其余元素化为 0。分数全程用整数分子和分母进行精确运算。') +
        (done ? analyzeReduced(reduced, isAugmented) : part('读当前状态', operation + '。继续到最后一步可查看秩和解。')),
    };
  },
};

const systems = {
  fields: mat('A', '两条方程的系数 A', [[1, 1], [2, -1]]) + pair('b', '等号右边的常数 b₁、b₂', [3, 0]),
  legend: [['primary', '第一条方程'], ['secondary', '第二条方程'], ['result', '唯一解']],
  evaluate(ctx) {
    const names = ['A00', 'A01', 'A10', 'A11', 'bx', 'by'];
    const numbers = names.map(ctx.read);
    const exact = names.map(ctx.readExact);
    const [r1, s1, r2, s2, t1, t2] = exact;
    const [a, b, c, d, e, f] = numbers;
    const rows = [[a, b, e], [c, d, f]];
    const exactA = [[r1, s1], [r2, s2]];
    const det = qDet(exactA);
    const detX = qDet([[t1, s1], [t2, s2]]);
    const detY = qDet([[r1, t1], [r2, t2]]);
    const firstZero = qIsZero(r1) && qIsZero(s1);
    const secondZero = qIsZero(r2) && qIsZero(s2);
    const impossible = (firstZero && !qIsZero(t1)) || (secondZero && !qIsZero(t2));
    const unique = !qIsZero(det);
    const all = firstZero && secondZero && !impossible;
    const inconsistent = impossible || (!unique && (!qIsZero(detX) || !qIsZero(detY)));
    const answer = unique ? [qDiv(detX, det), qDiv(detY, det)] : null;
    const point = answer && answer.map(x => Number(x.num) / Number(x.den));
    const proposed = point ? [point] : rows.filter(row => row[0] || row[1]).map(([m, n, p]) => scale([m, n], p / (m * m + n * n)));
    const limits = ctx.plotBounds(proposed, 5, 27);
    const onscreen = point && Math.abs(point[0]) < limits.x && Math.abs(point[1]) < limits.y;
    const rank = unique ? 2 : firstZero && secondZero ? 0 : 1;
    const summary = unique ? '有唯一解 ' + qVector(answer) + '。' + (onscreen ? '' : '交点在当前视窗外。') :
      inconsistent ? impossible ? '至少一条方程要求 0 等于非零值，方程组无解。' : '两条直线平行且分离，方程组无解。' :
        all ? '两条方程均为 0 = 0，整个平面都是解。' :
          firstZero || secondZero ? '一条方程恒成立，另一条方程给出解直线，有无穷多解。' : '两条直线重合，有无穷多解。';
    return {
      limits,
      graph: plot(limits, '方程组的两条直线及交点', ({ segment, dot, polygon }) => {
        let shade = '';
        if (all) shade = polygon([[-limits.x, -limits.y], [limits.x, -limits.y], [limits.x, limits.y], [-limits.x, limits.y]], 'span');
        return shade + rows.map((row, i) => {
          const endpoints = lineEnds(...row, limits);
          if (!endpoints) return '';
          const style = i === 0 ? 'primary' : 'secondary la-dash';
          return segment(...endpoints, style + ' la-arrow-line');
        }).join('') + (onscreen ? dot(point, '交点', 'result') : '');
      }),
      steps: part('写出两条方程', rows.map(([m, n, p]) => '(' + fmt(m) + ')x + (' + fmt(n) + ')y = ' + fmt(p)).join('；') + '。') +
        part('计算秩和交点', 'Δ = ' + qFmt(det) + '，Δₓ = ' + qFmt(detX) + '，Δᵧ = ' + qFmt(detY) + '。' +
          'r(A) = ' + rank + '，r([A | b]) = ' + (rank + Number(inconsistent)) + '。' +
          (unique ? 'x = Δₓ / Δ，y = Δᵧ / Δ。' : 'Δ 为零时，继续比较秩判断解的情况。')) +
        part('结合图形判读', summary + (rows.some(row => (row[0] || row[1]) && !lineEnds(...row, limits)) ? '有直线在当前视窗外。' : '')),
    };
  },
};
function asNumber(value) {
  return Number(value.num) / Number(value.den);
}

function eigenData(A, exact) {
  const [[a, b], [c, d]] = exact;
  const trace = qAdd(a, d);
  const det = qDet(exact);
  const difference = qSub(a, d);
  const discriminant = qAdd(qMul(difference, difference), qMul(rational(4n), qMul(b, c)));
  const center = asNumber(trace) / 2;
  if (discriminant.num < 0n) {
    const imaginary = Math.sqrt(-asNumber(discriminant)) / 2;
    return { trace, det, discriminant, labels: [fmt(center) + ' ± ' + fmt(imaginary) + 'i'], directions: [] };
  }
  const root = Math.sqrt(asNumber(discriminant));
  const main = center + (center < 0 ? -root : root) / 2;
  const nearRoot = main === 0 ? 0 : asNumber(det) / main;
  const eigenvalues = qIsZero(discriminant) ? [center] : [main, nearRoot].sort((v, w) => w - v);
  const scalar = qIsZero(difference) && qIsZero(b) && qIsZero(c);
  const directions = eigenvalues.map(value => {
    if (scalar) return [2, 1];
    const candidates = [[A[0][0] - value, A[0][1]], [A[1][0], A[1][1] - value]];
    const chosen = norm(candidates[0]) >= norm(candidates[1]) ? candidates[0] : candidates[1];
    if (isZero(chosen)) return [2, 1];
    return scale([-chosen[1], chosen[0]], 2 / norm(chosen));
  });
  return { trace, det, discriminant, labels: eigenvalues.map(fmt), scalar, directions };
}

const eigenvectors = {
  fields: mat('A', '矩阵 A', [[3, 1], [0, 1]]) + pair('v', '候选向量 v', [1, 1]),
  legend: [['primary', '候选向量 v'], ['result', '变换结果 Av']],
  drag: [pairNames('v')],
  evaluate(ctx) {
    const A = readMat(ctx, 'A');
    const exact = readExactMat(ctx, 'A');
    const v = readPair(ctx, 'v');
    const Av = apply(A, v);
    const { trace, det, discriminant, labels, directions, scalar } = eigenData(A, exact);
    const limits = ctx.plotBounds([v, Av]);
    const length = norm(v);
    const crossed = cross(v, Av);
    const value = isZero(v) ? 0 : rowDot(v, Av) / rowDot(v, v);
    const eigen = !isZero(v) && directions.length > 0 && near(norm(subtract(Av, scale(v, value))), Math.hypot(...A.flat()) * length);
    const explanation = isZero(v) ? 'v 是零向量，按定义不能作为特征向量。' :
      eigen ? '在当前精度下 Av ≈ λv，λ ≈ ' + fmt(value) + '。' +
        (isZero(Av) || (qIsZero(det) && near(value, Math.hypot(...A.flat()))) ? '若 λ = 0，Av 为零向量。' :
          value > 0 ? 'λ > 0 时方向保持。' : 'λ < 0 时方向反转。') :
        '当前 v 与 Av 不满足实特征向量条件。';
    const details = discriminant.num < 0n ? '判别式为负，只有共轭复特征值。在实平面不存在特征方向。' :
      qIsZero(discriminant) ? scalar ? '这是数量矩阵，任意非零向量都是特征向量。' :
        '只有一个重特征值。A − λI 是秩 1 矩阵，仅有一个独立特征方向。' :
        '两个不同实根对应两个独立特征方向。';
    const controls = directions.map((_, i) => '<button type="button" data-la-action="' + i + '">' +
      (scalar ? '选取一个非零向量' : '选取 λ ≈ ' + labels[i] + ' 的方向') + '</button>').join('');
    return {
      limits,
      controls,
      actions: directions.map(direction => pairNames('v').map((key, i) => {
        const coordinate = direction[i];
        return [key, Math.abs(coordinate) < 1e-12 ? 0 : Number(coordinate.toPrecision(10))];
      })),
      graph: plot(limits, '候选向量与矩阵作用后的向量', ({ arrow, segment }) => {
        const ends = isZero(v) ? null : lineEnds(v[1], -v[0], 0, limits);
        return (ends ? segment(...ends, 'primary la-dash') : '') +
          arrow(Av, 'Av', 'result', null, [9, 20]) + arrow(v, 'v', 'primary', 0);
      }),
      steps: part('计算特征值', 'tr A = ' + qFmt(trace) + '，det A = ' + qFmt(det) + '。令 λ² − (tr A)λ + det A = 0，判别式为 ' +
        qFmt(discriminant) + '，λ ≈ ' + labels.join('、') + '。' + details) +
        part('计算候选向量的像', 'Av = ' + vectorText(Av) + '。逐行内积为 ' + matrixActionDetails(A, v, Av) + '。') +
        part('对照方向', 'det[v Av] = ' + fmt(crossed) + '。' + explanation +
          (directions.length ? '选取特征方向时，从 (A − λI)v = 0 的一条非零行中取垂直方向。' : '')),
    };
  },
};

const projections = {
  fields: pair('v', '目标向量 v', [3, 2]) + pair('u', '投影方向 u', [2, 0.5]),
  legend: [['primary', '目标向量 v'], ['secondary', '投影方向 u'], ['result', '投影 p'], ['residual', '残差 v − p']],
  drag: [pairNames('v'), pairNames('u')],
  evaluate(ctx) {
    const v = readPair(ctx, 'v');
    const u = readPair(ctx, 'u');
    const denominator = rowDot(u, u);
    const numerator = rowDot(u, v);
    const factor = denominator ? numerator / denominator : 0;
    const point = scale(u, factor);
    const residual = subtract(v, point);
    const limits = ctx.plotBounds([v, u, point]);
    return {
      limits,
      graph: plot(limits, '目标向量、投影到方向直线的垂足和残差', ({ arrow, segment }) => {
        const ends = denominator ? lineEnds(u[1], -u[0], 0, limits) : null;
        return (ends ? segment(...ends, 'secondary la-dash') : '') + segment(point, v, 'residual la-dash la-arrow-line') +
          arrow(point, 'p', 'result', null, [8, 20]) + arrow(v, 'v', 'primary', 0) + arrow(u, 'u', 'secondary', 1);
      }),
      steps: part('计算两个内积', 'v · u = ' + fmt(numerator) + '，u · u = ' + fmt(denominator) + '。') +
        part('算出投影', denominator ? 'p = [(v · u)/(u · u)]u = (' + fmt(factor) + ')u = ' + vectorText(point) + '。' :
          'u = 0 时，除法公式无意义。span{u} = {0}，因此到这个子空间的投影是原点。') +
        part('检查残差', 'r = v − p = ' + vectorText(residual) + '。' +
          (denominator ? 'r · u ≈ ' + fmt(near(rowDot(residual, u), norm(v) * norm(u)) ? 0 : rowDot(residual, u)) +
            '。这说明从垂足指向 v 的虚线与目标直线垂直。' : '零子空间只有一个点，残差等于 v。')),
    };
  },
};

const leastSquares = {
  fields: '<label class="la-text-field"><span>数据点 (x, y)</span><textarea name="points" rows="6" spellcheck="false" aria-describedby="la-points-help">−3 −2\n−1 1\n1 1.5\n3 4</textarea></label>' +
    '<p class="la-field-note" id="la-points-help">输入 2 至 8 行，每行两个坐标，用空格或逗号分隔。坐标范围为 −100 至 100。也可直接拖动图中的标号点。</p>',
  legend: [['primary', '样本点'], ['result', '拟合直线'], ['residual', '纵向残差']],
  drag: 'points',
  evaluate(ctx) {
    const source = ctx.input('points').value;
    const pointLines = source.trim().split(/\r?\n/).filter(line => line.trim());
    const points = parseRows(source, 8, 2).map(row => row.map(asNumber));
    if (points.length < 2 || points[0].length !== 2) throw new Error('请输入至少两行，每行恰好输入两个坐标。');
    if (points.some(row => row.some(value => Math.abs(value) > 100))) throw new Error('每个坐标须在 −100 至 100 之间。');
    const n = points.length;
    const sum = values => values.reduce((total, value) => total + value, 0);
    const xs = column(points, 0);
    const ys = column(points, 1);
    const sumX = sum(xs);
    const sumY = sum(ys);
    const meanX = sumX / n;
    const meanY = sumY / n;
    const centeredX = xs.map(value => value - meanX);
    const centeredY = ys.map(value => value - meanY);
    const xx = rowDot(centeredX, centeredX);
    const xy = rowDot(centeredX, centeredY);
    const xResolution = Math.max(...xs.map(Math.abs)) * Number.EPSILON * 32;
    const constant = xx <= n * xResolution ** 2;
    const slope = constant ? 0 : xy / xx;
    const intercept = meanY - slope * meanX;
    const predicted = xs.map(value => meanY + slope * (value - meanX));
    const residuals = ys.map((value, i) => value - predicted[i]);
    const sse = rowDot(residuals, residuals);
    const targets = points.map(([x], i) => [x, predicted[i]]);
    const limits = ctx.plotBounds(points.concat(targets), 5);
    return {
      limits,
      pointLines,
      graph: plot(limits, '最小二乘拟合直线和每个数据点的纵向残差', ({ dot, segment }) => {
        const ends = lineEnds(-slope, 1, intercept, limits);
        return (ends ? segment(...ends, 'result la-arrow-line') : '') + points.map((point, i) =>
          segment(targets[i], point, 'residual la-dash la-arrow-line') + dot(point, 'P' + (i + 1), 'primary', i)).join('');
      }),
      steps: part('建立最小二乘问题', '令设计矩阵每行为 [xᵢ, 1]。求 m、b 最小化 Σ[yᵢ − (mxᵢ + b)]²。正规方程为 ' +
        matrixText([[rowDot(xs, xs), sumX], [sumX, n]]) + ' · (m, b)ᵀ = ' + vectorText([rowDot(xs, ys), sumY]) + 'ᵀ。') +
        part('用中心化公式求解', 'x̄ = ' + fmt(meanX) + '，ȳ = ' + fmt(meanY) + '，Sₓₓ = ' + fmt(xx) + '，Sₓᵧ = ' + fmt(xy) + '。' +
          (constant ? '横坐标在当前精度下相同。任意满足 mx̄ + b = ȳ 的参数都给出同样的拟合值。图中取 m = 0。' :
            'm = Sₓᵧ/Sₓₓ ≈ ' + fmt(slope) + '，b = ȳ − mx̄ ≈ ' + fmt(intercept) + '。')) +
        part('检查拟合值和误差', '拟合值向量为 ' + vectorText(predicted) + '，残差为 ' + vectorText(residuals) +
          '，Σrᵢ² ≈ ' + fmt(sse) + '。在数据空间，拟合值是 y 到设计矩阵列空间的正交投影。在图中所示残差沿 y 方向。'),
    };
  },
};

const implementations = {
  combination: combinations,
  transform: transforms,
  multiply: multiplications,
  determinant: determinants,
  elimination: eliminations,
  systems,
  eigen: eigenvectors,
  projection: projections,
  leastsquares: leastSquares,
};

function applyPreset(inputs, preset) {
  if (!preset?.values || typeof preset.values !== 'object') return false;
  const changes = Object.entries(preset.values).map(([name, value]) => ({
    element: inputs.find(element => element.name === name), value,
  }));
  if (!changes.length || changes.some(({ element }) => !element)) return false;
  for (const { element, value } of changes) {
    if (element.type === 'checkbox') {
      if (typeof value !== 'boolean') return false;
      element.checked = value;
      continue;
    }
    if (typeof value !== 'string' && !(element.type === 'number' && Number.isFinite(value))) return false;
    element.value = String(value);
    if ((element.type === 'number' || element.tagName === 'SELECT') && (!element.value || !element.validity.valid)) return false;
  }
  return true;
}

function restoreInputs(fields) {
  for (const { element, value, checked } of fields) {
    element.value = value;
    if (element.type === 'checkbox') element.checked = checked;
  }
}

function mountLab(root, id, preset) {
  const meta = labs.find(item => item.id === id);
  const lab = implementations[id];
  if (!meta || !lab) {
    root.textContent = '未找到该实验。';
    return;
  }
  const hasGraph = id !== 'elimination';
  const canDrag = Boolean(lab.drag);
  const legend = lab.legend ? '<ul class="la-legend" aria-label="图例">' + lab.legend.map(([color, label]) =>
    '<li><span class="la-key ' + color + '"></span>' + label + '</li>').join('') + '</ul>' : '';
  root.innerHTML = '<section class="la-lab"><header class="la-header"><h1>' + meta.title + '</h1><p>' + meta.description +
    '</p><p class="la-preset-note" hidden></p></header><div class="la-layout"><div class="la-visual">' + (hasGraph
      ? '<figure class="la-figure"><svg class="la-plot' + (canDrag ? ' la-draggable' : '') + '" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + width + ' ' + height +
        '" role="img"></svg><figcaption>' + legend + '</figcaption></figure>'
      : '<div data-la-stage></div>') +
    '</div><div class="la-controls">' + lab.fields + '<div class="la-actions" data-la-actions></div>' +
    '<button type="button" class="la-reset" data-la-reset>恢复示例</button></div></div>' +
    '<p role="status" class="la-error" data-la-error hidden></p><section class="la-calculation">' +
    '<h3>计算过程</h3><ol class="la-steps" data-la-steps></ol>' +
    (hasGraph ? '<p class="la-precision">图形按实数坐标等比例绘制。小数显示最多约六位有效数字。' +
      (id === 'eigen' ? '特征方向比较采用约 10⁻⁹ 的相对容差。' : '') + '</p>' : '') +
    '</section></section>';
  const host = root.querySelector('.la-lab');
  const input = name => host.querySelector('[name="' + name + '"]');
  const allInputs = Array.from(host.querySelectorAll('input, textarea, select'));
  const captureInputs = () => allInputs.map(element => ({ element, value: element.value, checked: element.checked }));
  let defaults = captureInputs();
  const svg = host.querySelector('svg');
  const plotStage = host.querySelector('.la-figure');
  const alternateStage = host.querySelector('[data-la-stage]');
  const actions = host.querySelector('[data-la-actions]');
  const error = host.querySelector('[data-la-error]');
  const steps = host.querySelector('[data-la-steps]');
  const calculation = host.querySelector('.la-calculation');
  let current = null;
  let step = 0;
  let drag = null;
  const readExact = name => parseRational(input(name).value);

  function read(name) {
    const element = input(name);
    if (!element.value) throw new Error('请填写所有数值。');
    const value = element.valueAsNumber;
    if (!Number.isFinite(value) || value < Number(element.min) || value > Number(element.max)) {
      throw new Error('数值须在 ' + element.min + ' 至 ' + element.max + ' 之间。');
    }
    readExact(name);
    return value;
  }

  function refresh() {
    try {
      const plotBounds = (...args) => drag?.limits ?? bounds(...args);
      current = lab.evaluate({ input, read, readExact, step, plotBounds });
      error.hidden = true;
      calculation.hidden = false;
      if (alternateStage) {
        alternateStage.innerHTML = current.stage;
        alternateStage.hidden = false;
      }
      if (svg) {
        svg.setAttribute('aria-label', current.graph.label);
        svg.innerHTML = current.graph.html;
        plotStage.hidden = false;
      }
      const nextActions = current.controls || '';
      if (actions.innerHTML !== nextActions) actions.innerHTML = nextActions;
      steps.innerHTML = current.steps;
    } catch (problem) {
      current = null;
      error.textContent = problem.message;
      error.hidden = false;
      calculation.hidden = true;
      actions.innerHTML = '';
      if (plotStage) plotStage.hidden = true;
      if (alternateStage) alternateStage.hidden = true;
    }
  }

  host.addEventListener('input', event => {
    if (!allInputs.includes(event.target)) return;
    step = 0;
    refresh();
  });

  host.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-la-reset')) {
      restoreInputs(defaults);
      step = 0;
      refresh();
    }
    if (button.hasAttribute('data-la-action') && current) {
      current.actions[Number(button.dataset.laAction)].forEach(([fieldName, value]) => { input(fieldName).value = value; });
      refresh();
    }
    if (button.hasAttribute('data-la-step')) {
      const direction = button.dataset.laStep;
      step = direction === 'last' ? Number(button.dataset.laIndex) : step + (direction === 'next' ? 1 : -1);
      refresh();
      const sameControl = host.querySelector('[data-la-step="' + direction + '"]:enabled');
      const operation = host.querySelector('[data-la-operation]');
      (sameControl || operation)?.focus({ preventScroll: true });
    }
  });

  if (svg && canDrag) {
    svg.addEventListener('pointerdown', event => {
      const handle = event.target.closest('[data-drag]');
      if (!current || !handle || event.button > 0 || drag) return;
      drag = { index: Number(handle.dataset.drag), pointerId: event.pointerId, limits: current.limits };
      svg.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    svg.addEventListener('pointermove', event => {
      if (!drag || !current || drag.pointerId !== event.pointerId) return;
      const matrix = svg.getScreenCTM();
      if (!matrix) return;
      const location = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
      const { x, y } = drag.limits;
      const point = [(location.x / width * 2 - 1) * x, (1 - location.y / height * 2) * y];
      const limit = lab.drag === 'points' ? 100 : 12;
      const position = point.map(value => Math.round(Math.max(-limit, Math.min(limit, value)) * 10) / 10);
      if (lab.drag === 'points') {
        const updated = current.pointLines.map((row, i) => i === drag.index ? position.join(' ') : row);
        input('points').value = updated.join('\n');
      } else {
        lab.drag[drag.index].forEach((fieldName, i) => { input(fieldName).value = position[i]; });
      }
      refresh();
    });
    svg.addEventListener('lostpointercapture', () => { drag = null; refresh(); });
  }
  if (applyPreset(allInputs, preset)) {
    refresh();
    if (current) {
      const label = typeof preset.label === 'string' && preset.label.trim();
      const presetNote = host.querySelector('.la-preset-note');
      presetNote.textContent = label ? '已载入例题 · ' + label : '已载入例题数据';
      presetNote.hidden = false;
      host.querySelector('[data-la-reset]').textContent = '恢复例题数据';
      defaults = captureInputs();
      return;
    }
  }
  if (preset) restoreInputs(defaults);
  refresh();
}

return { labs, mountLab };
})();
