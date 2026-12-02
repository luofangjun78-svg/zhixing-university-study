const geometryModule = (() => {
const spacePlaneLab = {
  id: 'space-plane',
  title: '空间直线与平面',
  description: '改变法向量、直线起点和方向，转动视图，检查相交、平行和包含三种情形。',
  chapter: 'system',
};

const examples = {
  intersect: { nx: 1, ny: -1, nz: 1, k: 2, px: 0, py: 1, pz: 0, dx: 1, dy: 1, dz: 1 },
  parallel: { nx: 1, ny: -1, nz: 1, k: 2, px: 0, py: 1, pz: 0, dx: 1, dy: 1, dz: 0 },
  contained: { nx: 1, ny: -1, nz: 1, k: 2, px: 0, py: 0, pz: 2, dx: 1, dy: 1, dz: 0 },
};
const keys = Object.keys(examples.intersect);
const width = 620;
const height = 370;
const add = (a, b) => a.map((v, i) => v + b[i]);
const times = (a, c) => a.map(v => v * c);
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
const cross = ([x,y,z], [a,b,c]) => [y*c-z*b, z*a-x*c, x*b-y*a];
const unit = a => times(a, 1 / Math.hypot(...a));
const size = a => Math.max(...a.map(Math.abs));
const integer = n => String(n).replace('-', '−');
const tuple = a => '(' + a.join(', ') + ')';

function ratio(n, d) {
  if (d < 0) return ratio(-n, -d);
  let [a, b] = [Math.abs(n), d];
  while (b) [a, b] = [b, a % b];
  return d === a ? integer(n / a) : integer(n / a) + '/' + (d / a);
}

function solve(n, k, p, d) {
  if (!size(n) || !size(d)) return null;
  const denominator = dot(n, d);
  const projection = dot(n, p);
  const numerator = k - projection;
  const q = denominator ? add(p, times(d, numerator / denominator)) : null;
  return { denominator, numerator, projection, q };
}

function draw(svg, n, k, p, d, result, azimuth, elevation) {
  const rad = Math.PI / 180;
  const ca = Math.cos(azimuth * rad), sa = Math.sin(azimuth * rad);
  const cb = Math.cos(elevation * rad), sb = Math.sin(elevation * rad);
  const originPlane = times(n, k / dot(n, n));
  const q = result.q;
  const extent = Math.max(4, Math.ceil(size(p) * 1.2), Math.min(10, Math.ceil(size(originPlane) + 1)),
    q && size(q) <= 9 ? Math.ceil(size(q) + 1) : 0);
  const factor = 126 / extent;
  const screen = ([x,y,z]) => [width / 2 + factor * (ca * x - sa * y),
    height / 2 - factor * (cb * z - sb * (sa * x + ca * y))];
  const point = a => screen(a).map(v => v.toFixed(2)).join(',');
  const line = (a,b,style) => '<polyline class="' + style + '" points="' + point(a) + ' ' + point(b) + '"/>';
  const label = (a, text, style = '') => {
    const [x,y] = screen(a);
    return '<text class="' + style + '" x="' + (x + 8).toFixed(2) + '" y="' + (y - 7).toFixed(2) + '">' + text + '</text>';
  };
  const circle = (a, text, style) => {
    const [x,y] = screen(a);
    return '<circle class="' + style + '" cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="5"/>' + label(a, text, style);
  };
  const normal = unit(n);
  const standard = [0, 0, 0];
  const basis = [1, 0, 0];
  if (Math.abs(normal[0]) > .75) { basis[0] = 0; basis[1] = 1; }
  const u = unit(cross(n, basis));
  const v = cross(normal, u);
  const qRelative = q && size(q) <= extent ? add(q, times(originPlane, -1)) : null;
  const half = Math.max(extent * .79, qRelative ? Math.max(Math.abs(dot(qRelative,u)), Math.abs(dot(qRelative,v))) + .4 : 0);
  const corners = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j]) => add(originPlane, add(times(u,i*half), times(v,j*half))));
  const grid = [-.5,0,.5].map(t =>
    line(add(originPlane, add(times(u,half*t), times(v,-half))), add(originPlane, add(times(u,half*t), times(v,half))), 'space-grid') +
    line(add(originPlane, add(times(v,half*t), times(u,-half))), add(originPlane, add(times(v,half*t), times(u,half))), 'space-grid')).join('');
  const axes = ['x','y','z'].map((axis,i) => {
    const endpoint = [0,0,0];
    endpoint[i] = extent;
    return line(times(endpoint,-.73),endpoint,'space-axis') + label(endpoint, axis);
  }).join('');
  const direction = unit(d);
  const center = add(p, times(direction, -dot(p, direction)));
  const showPoint = q && size(q) <= extent;
  const length = Math.max(extent * 1.32, Math.abs(dot(p, direction)) + .35, showPoint ? Math.abs(dot(q, direction)) + .35 : 0);
  const endpoints = [add(center, times(direction,-length)), add(center, times(direction,length))];
  svg.innerHTML = '<title>空间中的平面、直线和交点</title>' + axes + label(standard,'O') +
    '<polygon class="space-sheet" points="' + corners.map(point).join(' ') + '"/>' + grid +
    line(originPlane,add(originPlane,times(normal,extent * .42)),'space-normal') +
    label(add(originPlane,times(normal,extent * .42)),'n','space-normal') +
    line(...endpoints,'space-line') + circle(p,'P','space-line') +
    (showPoint ? circle(q,'Q','space-intersection') : '');
  return Boolean(q && !showPoint);
}

function field(key, label) {
  const max = key === 'k' ? 48 : 12;
  return '<label><span>' + label + '</span><input type="number" name="' + key +
    '" min="-' + max + '" max="' + max + '" step="1" inputmode="numeric" required></label>';
}
function group(title, prefix, symbols) {
  return '<fieldset><legend>' + title + '</legend><div class="space-fields">' +
    [...'xyz'].map((axis,i) => field(prefix + axis, symbols[i])).join('') + '</div></fieldset>';
}

function mountSpacePlane(root, preset) {
  const original = { ...examples.intersect };
  for (const key of keys) {
    const candidate = preset?.values?.[key];
    const bound = key === 'k' ? 48 : 12;
    if (Number.isInteger(candidate) && Math.abs(candidate) <= bound) original[key] = candidate;
  }
  root.innerHTML = '<section class="space-lab"><header class="page-head"><h1>' + spacePlaneLab.title + '</h1><p>' +
    spacePlaneLab.description + '</p></header>' + (preset?.label ? '<p class="pill space-context"></p>' : '') +
    '<div class="space-layout"><div class="stack"><figure class="panel space-figure"><svg viewBox="0 0 ' + width + ' ' + height +
    '" role="img" aria-label="空间直线和平面的示意图"></svg><figcaption><span class="space-key is-plane">平面</span><span class="space-key is-line">直线</span><span class="space-key is-point">交点</span></figcaption></figure>' +
    '<div class="panel space-angles"><label>左右旋转<input type="range" name="azimuth" min="-180" max="180" value="58"></label>' +
    '<label>俯仰角度<input type="range" name="elevation" min="-80" max="80" value="22"></label></div></div>' +
    '<div class="panel space-controls stack"><div><h2>设置平面与直线</h2><p class="meta">平面 n·X = k，直线 X = P + td。请输入整数。</p></div>' +
    group('法向量 n','n',['nₓ','nᵧ','n𝓏']) + '<div class="space-fields">' + field('k','常数 k') + '</div>' +
    group('直线上一点 P','p',['x₀','y₀','z₀']) + group('方向向量 d','d',['dₓ','dᵧ','d𝓏']) +
    '<div class="actions"><button class="btn" data-space="intersect">相交</button><button class="btn" data-space="parallel">平行</button><button class="btn" data-space="contained">包含</button>' +
    '<button class="btn" data-space="reset">' + (preset?.label ? '恢复教材例题' : '恢复示例') + '</button></div></div></div>' +
    '<section class="panel space-result"><h2>计算与判断</h2><div data-space-result aria-live="polite"></div></section></section>';
  if (preset?.label) root.querySelector('.space-context').textContent = '教材例题 · ' + preset.label;
  const controls = Object.fromEntries([...root.querySelectorAll('input')].map(input => [input.name, input]));
  const svg = root.querySelector('svg');
  const output = root.querySelector('[data-space-result]');
  function update() {
    svg.innerHTML = '';
    if (keys.some(key => !controls[key].validity.valid || !Number.isInteger(controls[key].valueAsNumber))) {
      output.textContent = '请为各输入框填写范围内的整数。';
      return;
    }
    const [nx,ny,nz,k,px,py,pz,dx,dy,dz] = keys.map(key => controls[key].valueAsNumber);
    const n = [nx,ny,nz], p = [px,py,pz], d = [dx,dy,dz];
    const result = solve(n,k,p,d);
    if (!result) {
      output.textContent = !size(n) ? '法向量 n 为零向量，此方程无法确定一个平面。' :
        '方向向量 d 为零向量，参数式只能给出一个点 P。';
      return;
    }
    const offscreen = draw(svg,n,k,p,d,result,controls.azimuth.valueAsNumber,controls.elevation.valueAsNumber);
    const { denominator, numerator, projection } = result;
    const conclusion = denominator ? '唯一交点 Q = ' + tuple(p.map((value,i) => ratio(value*denominator + d[i]*numerator,denominator))) +
      '，参数 t = ' + ratio(numerator,denominator) + '。' : numerator ? '方程 0·t = ' + integer(numerator) + ' 无解，直线与平面平行且不相交。' :
      '方程 0·t = 0 对任意实数成立，整条直线位于平面内。';
    output.innerHTML = '<ol><li>把 X = P + td 代入平面方程，得到 (n·d)t = k − n·P。</li><li>n·d = ' + tuple(n.map(integer)) + '·' +
      tuple(d.map(integer)) + ' = ' + integer(denominator) + '，n·P = ' + tuple(n.map(integer)) + '·' + tuple(p.map(integer)) +
      ' = ' + integer(projection) + '。因此 ' + integer(denominator) + '·t = ' + integer(numerator) + '。</li><li><strong>' + conclusion +
      '</strong>' + (offscreen ? '<p class="meta">交点超出当前图示范围，坐标可由上式读出。</p>' : '') + '</li></ol>';
  }
  function load(fields) {
    for (const key of keys) controls[key].value = fields[key];
    update();
  }
  root.addEventListener('input', update);
  root.addEventListener('click', event => {
    const button = event.target.closest('[data-space]');
    if (button) load(button.dataset.space === 'reset' ? original : examples[button.dataset.space]);
  });
  load(original);
}

return { spacePlaneLab, mountSpacePlane };
})();
