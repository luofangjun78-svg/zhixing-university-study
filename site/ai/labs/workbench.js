(() => {
  "use strict";
  const field = (name, label, min, max, value, step = 1) =>
    `<label class="ai-range"><span>${label}</span><output data-for="${name}"></output>
      <input type="range" data-field="${name}" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${label}"></label>`;

  function panel(root, title, controls, initial, draw) {
    root.innerHTML = `<section class="ai-experiment" aria-label="${title}">
      <div class="ai-experiment-head"><h3>${title}</h3><button type="button" data-reset>重置</button></div>
      <div class="ai-controls">${controls}</div>
      <div class="ai-board"></div><div class="ai-caption" role="status"></div>
    </section>`;
    const $ = selector => root.querySelector(selector);
    const controlsNode = $(".ai-controls");
    const board = $(".ai-board"), caption = $(".ai-caption");
    const render = () => {
      const state = {};
      for (const input of controlsNode.querySelectorAll("[data-field]")) {
        const name = input.dataset.field;
        state[name] = input.value;
        const output = $('output[data-for="' + name + '"]');
        if (output) output.textContent = input.value + (input.dataset.unit || "");
      }
      draw(state, board, caption, $);
    };
    controlsNode.addEventListener("input", render);
    $("[data-reset]").onclick = () => {
      for (const input of controlsNode.querySelectorAll("[data-field]")) {
        input.value = input.localName === "select" ? input.options[0].value : input.defaultValue;
      }
      initial($);
      render();
    };
    initial($);
    render();
    return render;
  }

  function routeLab(root) {
    let step = 0;
    const labels = { astar: "g + h", greedy: "h", cost: "g" };
    const xy = { S:[48,128], A:[213,47], B:[213,209], G:[378,128] };
    const run = panel(root, "哪条路先到终点？",
      `<label>排序依据<select data-field="mode">
        <option value="astar">A* · 已走加估计</option><option value="greedy">贪心 · 只看剩余</option>
        <option value="cost">一致代价 · 只看已走</option></select></label>
        ${field("a","S 到 A 的路程",1,12,10)}
        <div class="ai-stepping"><button type="button" data-back>上一步</button><button type="button" data-next>下一步</button></div>`,
      $ => {
        step = 0;
        $("[data-next]").onclick = () => { step++; run(); };
        $("[data-back]").onclick = () => { step--; run(); };
      }, ({mode,a}, board, caption, $) => {
        const h = { S:0, A:1, B:3, G:0 };
        const edges = [["S","A",+a],["S","B",2],["A","G",1],["B","G",3]];
        const order = node => mode === "cost" ? node.g : (mode === "greedy" ? 0 : node.g) + h[node.id];
        const open = [{id:"S",g:0,path:["S"]}], closed = [];
        let current;
        for (let i=0; i<step && open.length; i++) {
          current = open.shift();
          closed.push(current.id);
          if (current.id === "G") break;
          for (const [u,v,w] of edges) {
            if (u !== current.id) continue;
            const candidate = { id:v, g:current.g + w, path:[...current.path,v] };
            const prev = open.find(n => n.id === v);
            if (prev && prev.g > candidate.g) Object.assign(prev, candidate);
            if (!prev) open.push(candidate);
          }
          open.sort((x,y) => order(x) - order(y));
        }
        step = closed.length;
        const done = current?.id === "G";
        $("[data-next]").disabled = done;
        $("[data-back]").disabled = !step;
        const path = current?.path || [];
        const edgesSvg = edges.map(([u,v,c]) => {
          const [x,y]=xy[u], [r,t]=xy[v];
          const active = path.includes(u) && path[path.indexOf(u)+1]===v;
          return `<path d="M${x} ${y}L${r} ${t}" stroke="${active?"#743e70":"#b1aca5"}" stroke-width="${active?5:2}" fill="none"/>
            <rect x="${(x+r)/2-19}" y="${(y+t)/2-13}" width="38" height="26" rx="8" fill="#fffaf0"/>
            <text x="${(x+r)/2}" y="${(y+t)/2+6}">${c}</text>`;
        }).join("");
        const nodeSvg = Object.entries(xy).map(([id,[x,y]]) => {
          const active=current?.id===id, visited=closed.includes(id);
          return `<g transform="translate(${x} ${y})">
            <circle r="22" fill="${active?"#733c69":visited?"#d3e5dd":"#fffdf8"}" stroke="${active?"#733c69":"#528070"}" stroke-width="2"/>
            <text y="7" fill="${active?"white":"#263e34"}" font-size="21">${id}</text>
            <text y="42" fill="#62575d" font-size="16">h=${h[id]}</text></g>`;
        }).join("");
        board.innerHTML=`<svg class="ai-route" viewBox="0 0 426 265" role="img" aria-label="从 S 出发，经 A 的两段为 ${a} 加 1，经 B 为 2 加 3。"><g font-size="18" font-weight="650" text-anchor="middle" fill="#473645">${edgesSvg}${nodeSvg}</g></svg>
          <div class="ai-order"><b>OPEN · 按 ${labels[mode]} 从小到大</b>
            <p>${open.length ? open.map(n=>`<span>${n.id} · ${mode === "astar" ? `${n.g} + ${h[n.id]} = ` : ""}${order(n)}</span>`).join(""):"空"}</p>
            <b>已取出</b><p>${closed.join(" → ") || "尚未取出"}</p></div>`;
        caption.textContent=done ? `路径 ${path.join(" → ")}，总长 ${current.g}。${current.g > Math.min(+a+1,5) ? "只看剩余距离错过了经 B 的 5。":+a === 4 ? "两条路线都长 5，按入队顺序打破平局。" : "与两条路线中较小的代价相同。"}` :
          `第 ${step} 步。下一次取 ${open[0].id}，它的 g 为 ${open[0].g}，h 为 ${h[open[0].id]}。同分时先取更早入队的节点。`;
      });
    root.querySelector(".ai-controls").addEventListener("input", () => { step=0; },true);
  }

  function posterior(root) {
    panel(root, "被标记的邮件有多大概率是垃圾邮件？",
      field("base","垃圾邮件占比",1,99,10)+field("hit","垃圾邮件检出率",0,100,90)+field("falseAlarm","误报率",0,100,5),
      $ => { for (const input of $(".ai-controls").querySelectorAll("input")) input.dataset.unit="%"; },
      ({base,hit,falseAlarm},board,caption) => {
        const good=+base*+hit, bad=(100-base)*falseAlarm, total=good+bad;
        const pct=total ? good/total*100 : 0;
        board.innerHTML=`<div class="ai-prob">
          <div><span>实际为垃圾</span><b>${base*100} 封</b><span>命中 ${good} 封</span></div>
          <div><span>实际为正常</span><b>${10000-base*100} 封</b><span>误报 ${bad} 封</span></div>
          <div class="ai-posterior"><span>在全部 ${total} 封标记邮件里</span>
          <div class="ai-bar" style="--hit:${pct}%;${total?"":"background:#ddd"}"></div>
          <b>${total ? `${good} ÷ ${total} ≈ ${pct.toFixed(2)}%` : "条件概率无定义"}</b></div></div>`;
        caption.textContent=total ? `样本共 10 000 封。检出率 ${hit}% 的分母是 ${base*100} 封垃圾邮件。后验概率的分母是 ${total} 封被标记的邮件。降低垃圾邮件占比，观察两者的差距。` :
          "没有一封邮件被标记，不能用零作分母。调高检出率或误报率再观察。";
      });
  }

  function convolution(root) {
    const pixels=[[1,1,1,5,5],[1,1,1,5,5],[1,1,1,5,5],[1,1,1,5,5],[1,1,1,5,5]];
    const handout=[[17,24,1,8,15],[23,5,7,14,16],[4,6,13,20,22],[10,12,19,21,3],[11,18,25,2,9]];
    const masks={
      edge:[[-1,0,1],[-1,0,1],[-1,0,1]], horizontal:[[-1,-1,-1],[0,0,0],[1,1,1]],
      avg:[[1,1,1],[1,1,1],[1,1,1]], textbook:[[-1,1],[-1,1]],
      sobelX:[[1,0,-1],[2,0,-2],[1,0,-1]], sobelY:[[1,2,1],[0,0,0],[-1,-2,-1]],
    };
    const matrix=(title,n,items)=>`<div class="ai-gridbox"><b>${title}</b><div class="ai-pixels" style="--cols:${n}">${items.flat().join("")}</div></div>`;
    const cell=(value,active)=>`<span class="${active?"lit":""}">${value}</span>`;
    panel(root,"移动窗口，逐格计算卷积",
      `<label>卷积核<select data-field="kernel"><option value="edge">找竖直边缘</option><option value="horizontal">找水平边缘</option><option value="avg">均值滤波</option>
      <option value="textbook">第 15 页 · 2 × 2 原题</option><option value="sobelX">第 17 页 · Sobel x</option>
      <option value="sobelY">第 17 页 · Sobel y</option></select></label>`+
      field("row","窗口起始行",1,3,2)+field("col","窗口起始列",1,3,2),$=>{ for (const key of ["row","col"]) $(`[data-field="${key}"]`).max=3; },
      ({kernel,row,col},board,caption)=>{
        const y=row-1,x=col-1,k=masks[kernel], divisor=kernel==="avg"?9:1;
        const sample=kernel==="textbook"?handout:pixels, size=k.length, out=sample.length-size+1;
        const products=(a,b)=>k.map((line,i)=>line.reduce((s,val,j)=>s+val*sample[a+i][b+j],0));
        const value=(a,b)=>Number((products(a,b).reduce((p,q)=>p+q,0)/divisor).toFixed(2));
        board.innerHTML=matrix("输入 · 5 × 5",5,sample.map((line,i)=>line.map((v,j)=>cell(v,i>=y&&i<y+size&&j>=x&&j<x+size))))+
          matrix(divisor===9?"权重 ÷ 9":"权重",size,k.map(line=>line.map(v=>cell(v,false))))+
          matrix(`输出 · ${out} × ${out}`,out,Array.from({length:out},(_,i)=>Array.from({length:out},(_,j)=>cell(value(i,j),y===i&&x===j))));
        const note={
          textbook:"第 15 页原矩阵和原核。窗口每边有 5−2+1=4 个起点。",
          edge:"示意图从左到右变亮。左右作差，在亮度跳变处有响应。",
          horizontal:"示意图每一行都一样，上下作差为 0。",
          sobelX:"用第 17 页的核处理示意图。左减右，中间行加倍，左暗右亮时响应为负。",
          sobelY:"用第 17 页的核处理示意图。上减下，中间列加倍。图中各行相同，响应为 0。",
          avg:"九个输入等权平均。先按整数 1 计算，最后统一除以 9。"
        };
        caption.textContent=`${note[kernel]} 按互相关约定，步长 1，不填充。各行乘积和依次为 ${products(y,x).join("、")}。${divisor===9?"加总后除以 9，":"相加后，"}输出第 ${row} 行第 ${col} 列为 ${value(y,x)}。`;
      });
    root.querySelector("[data-field=kernel]").addEventListener("input",event=>{
      const original=event.target.value==="textbook";
      for(const name of ["row","col"]){
        const slider=root.querySelector(`[data-field="${name}"]`);
        slider.max=original?4:3;
        if(original)slider.value=1;
      }
    });
  }

  window.AI_DEMOS = [
    { id:"path",deck:3,page:27,title:"贪心与 A* 的路线选择",description:"换一种排序方式，逐步查看待选节点。比较到终点的最后一段和整条路径。",render:routeLab },
    { id:"posterior",deck:7,page:14,title:"贝叶斯与误报",description:"用一万封邮件换算先验和后验。检出率很高时，被拦截的邮件还有多少是正常邮件？",render:posterior },
    { id:"convolution",deck:6,page:16,title:"卷积与边缘检测",description:"重算第 15 页的矩阵，再比较两种方向的 Sobel 算子与均值滤波。",render:convolution },
  ];
})();
