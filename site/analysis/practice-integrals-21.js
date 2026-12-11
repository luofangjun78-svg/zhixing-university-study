(() => {
  "use strict";

  const m = String.raw;
  const questions = [
    {
      key: "moving-endpoints",
      type: "choice",
      category: "基础题",
      difficultyCoefficient: 0.45,
      coverage: ["变上限积分", "变下限积分", "链式法则"],
      prompt: m`设 \(F(x)=\displaystyle\int_{1-x}^{1+x^2}\frac{dt}{1+t^2}\)，求 \(F'(1)\)。`,
      options: [m`\(-3/5\)`, m`\(2/5\)`, m`\(7/5\)`, m`\(6/5\)`],
      correct: 2,
      hint: m`把积分拆成两个从 0 出发的变上限积分。注意下限 \(1-x\) 的导数。`,
      steps: [
        m`记 \(G(u)=\int_0^u(1+t^2)^{-1}\,dt\)。被积函数连续，所以 \(G'(u)=1/(1+u^2)\)，且 \(F(x)=G(1+x^2)-G(1-x)\)。`,
        m`分别用链式法则得到 \(F'(x)=\frac{2x}{1+(1+x^2)^2}+\frac{1}{1+(1-x)^2}\)。代入 \(x=1\)，得 \(2/5+1=7/5\)。`,
      ],
      mistake: "下限一项有两个负号，一个来自交换积分限，另一个来自下限本身的导数。",
    },
    {
      key: "jump-and-composition",
      type: "choice",
      category: "概念辨析题",
      difficultyCoefficient: 0.30,
      coverage: ["跳跃间断", "有限点改值", "变上限积分的连续性", "复合函数的可导性"],
      prompt: m`设 \(f(t)=-1\)（\(t<0\)），\(f(t)=2\)（\(t\ge0\)）。定义 \(A(x)=\int_0^x f(t)\,dt\)，\(B(x)=A(x^2)\)。下列判断哪项正确？`,
      options: [
        m`\(f\) 在 0 处间断，所以 \(A\) 在 0 处也间断。`,
        m`\(A'(0)=f(0)=2\)，且 \(B'(0)=0\)。`,
        m`\(A'(0)\) 不存在，所以 \(B'(0)\) 也不存在。`,
        m`\(A\) 在 0 处连续但不可导，而 \(B'(0)=0\)。单独改变 \(f(0)\) 的值不影响这些结论。`,
      ],
      correct: 3,
      hint: m`先按 \(x\) 的正负写出 \(A(x)\)，再观察 \(x^2\) 能落在哪个分支。`,
      steps: [
        m`当 \(x<0\) 时，反向积分给出 \(A(x)=-x\)。当 \(x\ge0\) 时，\(A(x)=2x\)。两段在 0 处都趋于 \(A(0)=0\)，但左右导数分别为 \(-1\) 和 2。`,
        m`因 \(x^2\ge0\)，对每个实数 \(x\) 都有 \(B(x)=2x^2\)，所以 \(B'(0)=0\)。这一步可以直接用显式表达式求导。`,
        m`在一个点上改变有界可积函数的有限函数值，定积分不变。因此 \(A\) 和 \(B\) 的函数值及可导性都不受影响。`,
      ],
      mistake: m`微积分基本定理中 \(A'(0)=f(0)\) 的常用充分条件是 \(f\) 在 0 处连续。外层函数在某点不可导时，复合函数仍可能可导。`,
    },
    {
      key: "asymmetric-cutoffs",
      type: "choice",
      category: "概念辨析题",
      difficultyCoefficient: 0.28,
      coverage: ["无穷限广义积分", "分段收敛", "对称截断", "奇函数积分"],
      prompt: m`设 \(g(x)=x/(1+x^2)\)，\(I=\int_{-\infty}^{+\infty}g(x)\,dx\)。另记 \(J=\lim_{R\to+\infty}\int_{-R}^{R}g(x)\,dx\)，\(K=\lim_{R\to+\infty}\int_{-R}^{2R}g(x)\,dx\)。以下哪项正确？`,
      options: [
        m`\(I\) 收敛且 \(I=J=K=0\)。`,
        m`\(I\) 发散，\(J=0\)，\(K=\ln2\)。`,
        m`\(I\) 收敛且等于 \(\ln2\)，而 \(J=0\)。`,
        m`\(I\) 发散，所以 \(J,K\) 都不存在。`,
      ],
      correct: 1,
      hint: m`先在 0 处分成两个单边广义积分。再用原函数 \(\tfrac12\ln(1+x^2)\) 分别计算两种截断。`,
      steps: [
        m`正半轴的截断积分为 \(\tfrac12\ln(1+R^2)\to+\infty\)，负半轴的对应积分趋于 \(-\infty\)。两边各自都没有有限极限，所以 \(I\) 发散。`,
        m`\(g\) 是奇函数，在每个有限对称区间上两侧积分相消，故 \(J=0\)。`,
        m`另一种截断给出 \(K=\lim_{R\to+\infty}\tfrac12\ln\frac{1+4R^2}{1+R^2}=\tfrac12\ln4=\ln2\)。改变两端趋于无穷的相对速度，截断极限发生了变化。`,
      ],
      mistake: "对称截断可能掩盖两边各自的发散。全实轴广义积分需要先确认两个单边积分分别收敛。",
    },
    {
      key: "unique-balance-point",
      type: "written",
      category: "计算题",
      difficultyCoefficient: 0.25,
      coverage: ["变上限积分", "零点定理", "单调性与唯一性", "最优上界"],
      prompt: m`设 \(f\) 在 \([0,1]\) 上连续、恒正且单调不增，记 \(F(x)=\int_0^x f(t)\,dt\)。证明方程 \(F(c)=(1-c)^2 f(c)\) 在 \((0,1)\) 内恰有一个解，并求对所有这样的 \(f\) 都成立的最小上界 \(c\le M\)。`,
      hint: m`比较两边随 \(c\) 增大时的变化。再用 \([0,c]\) 上的最小值估计积分，并尝试常值函数。`,
      steps: [
        m`令 \(H(x)=F(x)-(1-x)^2f(x)\)。由连续性得 \(H\) 在闭区间上连续，且 \(H(0)=-f(0)<0\)，\(H(1)=F(1)>0\)。由零点定理，区间内部至少有一个解。`,
        m`由于 \(f>0\)，\(F\) 严格递增。两个非负且单调不增的函数 \((1-x)^2\) 和 \(f(x)\) 的乘积单调不增，因此 \(H\) 严格递增，解唯一。`,
        m`对 \(0\le t\le c\)，有 \(f(t)\ge f(c)\)。所以 \(cf(c)\le F(c)=(1-c)^2f(c)\)。除以正数 \(f(c)\) 后得 \(c^2-3c+1\ge0\)，结合 \(0<c<1\) 得 \(c\le(3-\sqrt5)/2\)。`,
        m`取 \(f\equiv1\)，方程成为 \(c=(1-c)^2\)，区间内的解恰为 \((3-\sqrt5)/2\)。所以最小上界为 \(M=(3-\sqrt5)/2\)。`,
      ],
      mistake: "题设只保证连续和单调，不能直接对 f 求导。得到一个上界后，还需说明这个界为何不能再缩小。",
      criteria: ["构造连续函数并利用端点异号证明存在性。", "用积分与乘积的单调性证明唯一性。", "推出上界，并以常值函数验证最优性。"],
    },
    {
      key: "log-tail-parameter",
      type: "written",
      category: "综合应用题",
      difficultyCoefficient: 0.22,
      coverage: ["变上限积分求导", "链式法则", "无穷限广义积分", "分部积分", "临界参数"],
      prompt: m`给定 \(p>0\)，令 \(F_p(x)=\int_0^{\ln(1+x^2)} t e^{(1-p)t}\,dt\)。先求 \(F_p'(x)\)，再据此讨论 \(I_p=\int_0^{+\infty}\frac{x\ln(1+x^2)}{(1+x^2)^p}\,dx\) 的敛散性，收敛时求其值。`,
      hint: m`先积分到有限的 \(R\)，用 \(F_p(R)\) 表示结果。再按 \(1-p\) 的正负和是否为零分别处理。`,
      steps: [
        m`被积函数连续。设 \(u=\ln(1+x^2)\)，由链式法则 \(F_p'(x)=u e^{(1-p)u}\frac{2x}{1+x^2}=\frac{2x\ln(1+x^2)}{(1+x^2)^p}\)。`,
        m`\(F_p(0)=0\)。先在 \([0,R]\) 上用牛顿–莱布尼茨公式，截断积分等于 \(F_p(R)/2=\tfrac12\int_0^L t e^{(1-p)t}\,dt\)，其中 \(L=\ln(1+R^2)\to+\infty\)。`,
        m`若 \(0<p\le1\)，则 \(t\ge0\) 时 \(e^{(1-p)t}\ge1\)。截断积分至少为 \(L^2/4\)，所以发散。临界值 \(p=1\) 时恰好等于此下界。`,
        m`若 \(p>1\)，令 \(q=p-1>0\)。分部积分得 \(\tfrac12\int_0^L t e^{-qt}\,dt=\frac{1-(1+qL)e^{-qL}}{2q^2}\)。令 \(L\to+\infty\)，指数衰减使 \((1+qL)e^{-qL}\to0\)，故 \(I_p=\frac{1}{2(p-1)^2}\)。`,
      ],
      mistake: "求导时要乘上复合上限的导数。把截断积分写成分部积分公式时，先分出 p=1，避免出现零分母。",
      criteria: ["用链式法则求导，并将有限区间积分写成端点差。", "通过下界证明 0<p≤1 时发散，正确处理临界值。", "在 p>1 时完成分部积分、极限和收敛值计算。"],
    },
  ];

  window.MATH_INTEGRAL_PRACTICE_21 = questions.map(({ key, criteria, ...item }) => ({
    ...item,
    id: `analysis-v2-h21-${key}`,
    chapter: "review-integrals",
    lesson: "handout-21",
    foundational: item.category === "基础题",
    points: item.type === "choice" ? 5 : 10,
    ...(criteria ? { rubric: criteria.map((text, index) => ({ text, points: index === 0 ? 4 : 3 })) } : {}),
  }));
})();
