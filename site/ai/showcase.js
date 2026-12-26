(() => {
  "use strict";
  const dots = points => points.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="3.6"/>`).join("");
  const graph = `<g fill="#fbf9ee" stroke-width="2" stroke="currentColor">
    <path d="M9 33 35 11 65 31 35 53Z M35 11v42" fill="none" stroke-dasharray="3 3" opacity=".52"/>
    <path d="M9 33 35 53 65 31" fill="none" stroke-width="3"/>
    ${dots([[9,33],[35,11],[35,53],[65,31]])}</g>`;
  const filter = `<g fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.6">
    <path d="m5 38 33-17 32 17-32 18Z" fill="currentColor" fill-opacity=".18"/>
    <path d="m5 31 33-17 32 17-32 18Z" fill="#fffbec"/>
    <path d="m5 24 33-17 32 17-32 18Z" fill="#fffbec"/>
    <path d="m16 18 32 18M27 13l32 17M16 30l33-17M27 36l32-18"/>
    <path d="m27 24 11-6 11 6-11 6Z" fill="currentColor"/></g>`;
  const weights = [0.12,0.34,0.75,1];
  const attention = [0,1,2,3].map(i => {
    const x=10+18*i;
    return `<g fill="currentColor" stroke="currentColor">
      <path d="M46 11 Q46 30 ${x} 51" fill="none" stroke-width="${1.4+weights[i]*1.9}" opacity="${weights[i]}"/>
      <rect x="${x-5}" y="47" width="10" height="10" rx="2" fill-opacity="${weights[i]}"/>
      <circle cx="${x}" cy="10" r="4.6" fill-opacity="${i===2?1:.14}"/></g>`;
  }).join("");
  window.AI_HIGHLIGHTS = `<section class="ai-showcase">
    <div class="ai-topline"><h2>动手实验</h2><a class="inline-link" href="#labs">全部实验 →</a></div>
    <div class="ai-features">${[
      ["path","搜索路径","比较贪心和 A*",graph],
      ["convolution","卷积窗口","移动滤镜找边缘",filter],
      ["attention","自注意力","观察词与词的权重",attention],
    ].map(([slug,title,description,art]) => `<a href="#lab/${slug}">
      <svg viewBox="0 0 76 64" aria-hidden="true">${art}</svg>
      <span><strong>${title}</strong><small>${description}</small></span>
    </a>`).join("")}</div></section>`;
})();
