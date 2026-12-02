const surfaceModule = (() => {
const surfaceLab = {
  id: 'surface-sections',
  title: '曲面截痕与曲线投影',
  description: '移动水平截平面，比较椭圆、单点和空集，再观察圆柱螺旋线的坐标投影。',
  chapter: 'surfaces',
};

const tau = 2 * Math.PI;
const graphModes = [
  { id: 'ellipsoid', title: '椭球面' },
  { id: 'paraboloid', title: '椭圆抛物面' },
  { id: 'helix', title: '圆柱螺旋线' },
];

const number = value => String(Math.round(value * 10000) / 10000).replace('-', '−');
const point = coordinates => coordinates.map(value => value.toFixed(2)).join(',');
const points = coordinates => coordinates.map(point).join(' ');
const sample = (count, fn) => Array.from({ length: count + 1 }, (_, i) => fn(i / count));
const polyline = (coordinates, cls) => '<polyline class="' + cls + '" points="' + points(coordinates) + '"/>';
const polygon = (coordinates, cls) => '<polygon class="' + cls + '" points="' + points(coordinates) + '"/>';
const text = ([x,y], value, cls = '') => '<text class="' + cls + '" x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '">' + value + '</text>';
const dot = ([x,y], cls = 'surface-dot') => '<circle class="' + cls + '" cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="4.3"/>';
const shifted = ([x,y],dx,dy) => [x+dx,y+dy];

function rings(a,b,h,project) {
  return sample(56,t => project([a*Math.cos(tau*t), b*Math.sin(tau*t), h]));
}

function axes(project, ranges, labels) {
  return ranges.map(([lo, hi],index) => {
    const begin = [0,0,0], end = [0,0,0];
    begin[index] = lo;
    end[index] = hi;
    return polyline([project(begin),project(end)], 'surface-axis') + text(shifted(project(end),6,-5),labels[index]);
  }).join('');
}

function frame(name,width,height) {
  return '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' + name + '"></svg>';
}

function sectionCase(mode,h) {
  const ellipsoid = mode === 'ellipsoid';
  const rhs = ellipsoid ? 4 - h*h : h;
  const tolerance = 1e-10;
  if (rhs < -tolerance) return { kind: 'empty', rhs, a: 0, b: 0 };
  if (Math.abs(rhs) <= tolerance) return { kind: 'point', rhs: 0, a: 0, b: 0 };
  return ellipsoid
    ? { kind: 'ellipse', rhs, a: Math.sqrt(rhs)/2, b: Math.sqrt(rhs/2) }
    : { kind: 'ellipse', rhs, a: Math.sqrt(rhs), b: Math.sqrt(2*rhs) };
}

function drawSectionSpace(svg,mode,h,result) {
  const ellipsoid = mode === 'ellipsoid';
  const origin = ellipsoid ? 148 : 190;
  const project = ([u,v,w]) => [230 + 44*u + 25*v, origin + 10*u - 12*v - 43*w];
  const profile = ellipsoid
    ? t => [Math.sin(Math.PI*t), Math.sqrt(2)*Math.sin(Math.PI*t), 2*Math.cos(Math.PI*t)]
    : t => [Math.sqrt(3)*t, Math.sqrt(6)*t, 3*t*t];
  const meridians = Array.from({ length: 8 }, (_,i) => {
    const theta = tau*i/8;
    return polyline(sample(38,t => {
      const [a,b,w] = profile(t);
      return project([a*Math.cos(theta),b*Math.sin(theta),w]);
    }), 'surface-wire');
  }).join('');
  const latitude = sample(10,t => {
    const [a,b,w] = profile(t);
    return polyline(rings(a,b,w,project),'surface-wire surface-ring');
  }).join('');
  const plane = polygon([[-2.2,-2.7,h],[2.2,-2.7,h],[2.2,2.7,h],[-2.2,2.7,h]].map(project), 'surface-plane');
  const contour = result.kind === 'ellipse' ? polygon(rings(result.a,result.b,h,project),'surface-contour')
    : result.kind === 'point' ? dot(project([0,0,h])) : '';
  const axisRanges = [[-2.35,2.65],[-2.5,2.85],ellipsoid ? [-2.68,2.69] : [-1.13,3.52]];
  svg.innerHTML = axes(project,axisRanges,['u','v','w']) + latitude + meridians + plane + contour +
    text(shifted(project([2.18,-2.55,h]),2,-7),'w = ' + number(h),'surface-plane-label');
}

function drawSectionTop(svg,result) {
  const project = ([u,v]) => [180+35*u, 112-35*v];
  const labels = [[3.75,0,'u',0,-8],[0,2.65,'v',6,0]].map(([u,v,label,dx,dy]) =>
    text(shifted(project([u,v]),dx,dy),label)).join('');
  const axes2 = polyline([project([-4,0]),project([4,0])], 'surface-axis') +
    polyline([project([0,-2.65]),project([0,2.65])], 'surface-axis') + labels;
  const body = result.kind === 'point' ? dot(project([0,0])) : result.kind === 'empty' ? '' :
    polygon(rings(result.a,result.b,0,project),'surface-contour') +
    polyline([project([0,0]),project([result.a,0])], 'surface-radius') +
    polyline([project([0,0]),project([0,result.b])], 'surface-radius') +
    text(shifted(project([result.a/2,0]),2,16), 'a') + text(shifted(project([0,result.b/2]),12,-2), 'b');
  svg.innerHTML = axes2 + body;
}

function sectionResult(output,mode,h,result) {
  const ellipsoid = mode === 'ellipsoid';
  const rhs = ellipsoid ? '4 − (' + number(h) + ')²' : number(h);
  const headline = result.kind === 'ellipse' ? '截痕为椭圆' : result.kind === 'point' ? '截痕为一个点' : '截痕为空集';
  const ua = ellipsoid ? '√(' + number(result.rhs) + ')/2' : '√(' + number(result.rhs) + ')';
  const va = ellipsoid ? '√(' + number(result.rhs) + '/2)' : '√(2 × ' + number(result.rhs) + ')';
  const axesText = result.kind === 'ellipse' ? '<p>沿 u 轴的半轴 a = ' + ua + ' ≈ ' + number(result.a) +
    '，沿 v 轴的半轴 b = ' + va + ' ≈ ' + number(result.b) + '。</p>'
    : result.kind === 'point' ? '<p>此时 u=v=0，唯一交点为 (0,0,' + number(h) + ')。</p>'
    : '<p>左边是两个非负项的和，无法等于负数。</p>';
  output.dataset.surfaceState = result.kind;
  output.innerHTML = '<h3>' + headline + '</h3><p>代入 w = ' + number(h) + '，得到 ' +
    (ellipsoid ? '4u² + 2v²' : 'u² + v²/2') + ' = ' + rhs +
    (ellipsoid ? ' = ' + number(result.rhs) : '') + '。</p>' + axesText;
}

function prepareSection(root,mode) {
  const ellipsoid = mode === 'ellipsoid';
  const graph = ellipsoid ? '4u² + 2v² + w² = 4' : 'u² + v²/2 = w';
  const tip = ellipsoid ? 'w 与例题中的 z 是同一坐标。试将 w 调到 ±2，再越过端点。'
    : '在正交主轴坐标中，w=z−1。试比较 w 为负、为零与为正时的截痕。';
  root.innerHTML = '<div class="panel surface-controls"><div><h3>' + graph + '</h3><p>' + tip + '</p></div>' +
    '<label for="surface-height">截平面高度 w = <output id="surface-height-value" for="surface-height"></output></label>' +
    '<input type="range" id="surface-height" min="' + (ellipsoid ? '-2.5' : '-1') + '" max="' +
    (ellipsoid ? '2.5' : '3') + '" step="0.1" value="1"></div>' +
    '<div class="surface-layout"><figure class="panel surface-figure">' + frame('曲面与水平截平面的空间图',460,290) +
    '<figcaption>空间示意图 · 蓝色网格为曲面，橙色区域为截平面</figcaption></figure>' +
    '<figure class="panel surface-figure">' + frame('截痕投影到 uv 平面',360,225) +
    '<figcaption>截面俯视图 · a、b 沿主轴方向</figcaption></figure></div>' +
    '<section class="panel surface-output" aria-live="polite"></section>';
  const slider = root.querySelector('input');
  const output = root.querySelector('.surface-output');
  const value = root.querySelector('output');
  const [spatial,top] = root.querySelectorAll('svg');
  function update() {
    const h = slider.valueAsNumber;
    const result = sectionCase(mode,h);
    slider.setAttribute('aria-valuetext', number(h));
    value.value = number(h);
    drawSectionSpace(spatial,mode,h,result);
    drawSectionTop(top,result);
    sectionResult(output,mode,h,result);
  }
  slider.addEventListener('input',update);
  update();
}

function piPart(numerator,denominator) {
  if (!numerator) return '0';
  let a = numerator, b = denominator;
  while (b) [a,b] = [b,a%b];
  const n = numerator/a, d = denominator/a;
  return (n === 1 ? '' : n) + 'π' + (d === 1 ? '' : '/' + d);
}

function helix(t) {
  return [2*Math.cos(t),2*Math.sin(t),t/2];
}

function drawHelix(root,t) {
  const [space,top,side] = root.querySelectorAll('svg');
  const positions = sample(144,x => helix(2*tau*x));
  const trace = sample(96,x => helix(t*x));
  const current = helix(t);
  const projectSpace = ([x,y,z]) => [230 + 48*x + 25*y, 224 + 10*x - 11*y - 27*z];
  const projectXY = ([x,y]) => [128+38*x,100-38*y];
  const projectXZ = ([x,,z]) => [128+23*x,168-23*z];
  space.innerHTML = axes(projectSpace,[[-2.5,2.5],[-2.5,2.55],[-.65,6.7]],['x','y','z']) +
    polygon(rings(2,2,0,projectSpace),'surface-helix-foot') + polyline(positions.map(projectSpace),'surface-ghost') +
    polyline(trace.map(projectSpace),'surface-trajectory') + dot(projectSpace(current));
  top.innerHTML = polyline([projectXY([-2.8,0]),projectXY([2.8,0])],'surface-axis') +
    polyline([projectXY([0,-2.5]),projectXY([0,2.45])],'surface-axis') +
    text(shifted(projectXY([2.8,0]),3,-4),'x') + text(shifted(projectXY([0,2.4]),5,0),'y') +
    polyline(positions.map(projectXY),'surface-ghost') + polyline(trace.map(projectXY),'surface-trajectory') + dot(projectXY(current));
  side.innerHTML = polyline([projectXZ([-3,0,0]),projectXZ([3,0,0])],'surface-axis') +
    polyline([projectXZ([0,0,-.7]),projectXZ([0,0,6.9])],'surface-axis') +
    text(shifted(projectXZ([3,0,0]),4,-3),'x') + text(shifted(projectXZ([0,0,6.8]),7,2),'z') +
    polyline(positions.map(projectXZ),'surface-ghost') + polyline(trace.map(projectXZ),'surface-trajectory') + dot(projectXZ(current));
  return current;
}

function prepareHelix(root) {
  root.innerHTML = '<div class="panel surface-controls"><div><h3>C(t) = (2 cos t, 2 sin t, t/2)</h3>' +
    '<p>沿圆柱转动的同时上升。观察同一点投影到 xy 平面和 xz 平面后的位置。</p></div>' +
    '<label for="surface-parameter">参数 t = <output id="surface-parameter-value" for="surface-parameter"></output></label>' +
    '<input type="range" id="surface-parameter" min="0" max="24" step="1" value="6"></div>' +
    '<div class="surface-layout"><figure class="panel surface-figure">' + frame('圆柱螺旋线空间轨迹',460,285) +
    '<figcaption>空间轨迹 · 深色线段为已经走过的部分</figcaption></figure>' +
    '<div class="surface-projections"><figure class="panel surface-figure">' + frame('螺旋线在 xy 平面上的投影',256,200) +
    '<figcaption>xy 投影 · 半径为 2 的圆</figcaption></figure><figure class="panel surface-figure">' +
    frame('螺旋线在 xz 平面上的投影',256,193) +
    '<figcaption>xz 投影 · x = 2 cos(2z)</figcaption></figure></div></div><section class="panel surface-output" aria-live="polite"></section>';
  const slider = root.querySelector('input');
  const value = root.querySelector('output');
  const output = root.querySelector('.surface-output');
  function update() {
    const step = slider.valueAsNumber;
    const parameter = piPart(step,6);
    const t = step*Math.PI/6;
    const [x,y] = drawHelix(root,t).map(number);
    const z = piPart(step,12);
    slider.setAttribute('aria-valuetext',parameter);
    value.value = parameter;
    output.innerHTML = '<h3>当前点与两个投影</h3><p>C(t) = (' + [x,y,z].join(', ') + ')。xy 投影坐标为 (' + x +
      ', ' + y + ')，xz 投影坐标为 (' + x + ', ' + z + ')。三角函数的数值保留至多四位小数。</p>' +
      '<p>t 增加 2π 时，水平位置复原，高度增加 π，所以螺距为 π。</p>';
  }
  slider.addEventListener('input',update);
  update();
}

function mountSurfaceLab(root,mode) {
  const available = new Set(graphModes.map(item => item.id));
  root.innerHTML = '<section class="surface-lab"><header class="page-head"><h1>' + surfaceLab.title + '</h1><p>' +
    surfaceLab.description + '</p></header><div class="actions surface-modes" role="group" aria-label="选择要观察的图形">' +
    graphModes.map(item => '<button class="btn" type="button" data-surface-mode="' + item.id + '">' + item.title + '</button>').join('') +
    '</div><div class="surface-content"></div></section>';
  const content = root.querySelector('.surface-content');
  const buttons = [...root.querySelectorAll('[data-surface-mode]')];
  function show(target) {
    for (const button of buttons) {
      const selected = button.dataset.surfaceMode === target;
      button.classList.toggle('primary',selected);
      button.setAttribute('aria-pressed',String(selected));
    }
    if (target === 'helix') prepareHelix(content);
    else prepareSection(content,target);
  }
  for (const button of buttons) button.addEventListener('click', () => show(button.dataset.surfaceMode));
  show(available.has(mode) ? mode : 'ellipsoid');
}

return { surfaceLab, mountSurfaceLab };
})();
