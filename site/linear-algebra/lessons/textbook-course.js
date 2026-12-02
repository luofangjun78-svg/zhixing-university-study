const textbookModule = (() => {
const newLessons = [
  {
    id: 'det-small', title: '二阶、三阶行列式',
    summary: '从二元方程组的消元分母出发，掌握低阶行列式的计算。',
    definition: '二阶行列式 det [[a,b],[c,d]]=ad−bc。三阶行列式由六项组成，每一项在各行、各列各取一个元素。设三行依次为 (a,b,c)、(d,e,f)、(g,h,i)，则 det A=aei+bfg+cdh−ceg−bdi−afh。',
    why: '对二元方程组 ax+by=p、cx+dy=q，消去 y 会得到 (ad−bc)x=pd−bq。这个共同系数决定了能否直接除法求解。',
    geometry: '把两列看成平行四边形的边，有向面积为 ad−bc。三列张成平行六面体，体积取三阶行列式的绝对值。',
    connection: '下一节用排列的逆序数解释六项各自的符号，进而定义一般 n 阶行列式。克拉默法则会回到这里的消元关系。',
    steps: ['从方程 2x+y=5、x+3y=5 出发。第一式乘 3 后减第二式，得到 (2·3−1·1)x=15−5=10。','系数行列式为 5，所以 x=2，代回第一式得 y=1。几何上两列 (2,1) 与 (1,3) 围成的平行四边形面积为 5。','再试三阶 A=[[1,2,0],[0,1,3],[2,0,4]]。六项中 1·1·4=4，2·3·2=12，其余为零，得到 det A=16。'],
    pitfalls: '行列式的值是数，系数排列本身是矩阵。三阶对角线助记法适用于三阶。消元系数为零时，应另行判断方程组是否相容。',
    check: { question: '求 det [[3,1],[2,2]]。交换两列后，行列式和面积分别是多少？', answer: '原值为 4，交换后为 −4，面积仍为 4。', explanation: '原值 3·2−1·2=4，交换得到 1·2−3·2=−4。面积取绝对值。' },
    lab: 'determinant',
  },
  {
    id: 'det-laplace', title: '拉普拉斯定理与分组展开',
    summary: '按指定的多行展开，把一阶代数余子式推广到高阶子式。',
    definition: '对 n 阶矩阵 A，固定 k 个行指标 I。每组选取 k 个列指标 J，把子式 det A[I,J] 乘以互补子式 det A[Iᶜ,Jᶜ]，再乘符号 (−1) 的幂，指数为 I 与 J 的指标之和。把所有 J 的结果相加，等于 det A。',
    why: '当一组行只有少量可能的非零子式时，一次分组选取比逐行展开更省。上三角分块的行列式也能由此读出。',
    geometry: '对分块上三角矩阵，前一组坐标张成的子空间在变换下保持。该子空间的体积倍率与剩余独立坐标上的倍率相乘。',
    connection: '取 k=1 就是按一行展开。分块矩阵一章会再次使用两个对角块的行列式乘积。',
    steps: ['设 A=[[2,1,1,0],[0,3,2,1],[0,0,1,2],[0,0,3,4]]。固定第 3、4 行，取 k=2。','底部两行的前两列全为零。因此只有 J={3,4} 的子式可能非零。符号指数为 3+4+3+4=14。','互补子式为 2·3=6，底部子式为 1·4−2·3=−2。相乘得到 det A=−12。'],
    proof: '按指定行所占列的集合对排列项分组。将两组指标分别挪到最前会产生上述符号，每组内的排列独立求和，给出两个较低阶行列式的乘积。',
    pitfalls: '子式中的行和列按原来的升序排列。互补子式要同时删去同一对子式所用的行与列。任意分块矩阵的行列式通常不能取对角块的乘积。',
    check: { question: '上例把右下角的 4 改成 6，行列式怎样变化？', answer: '变成 0。', explanation: '右下块两行成比例，互补展开中唯一可能非零的项也变成 0。' },
  },
  {
    id: 'matrix-intro', title: '矩阵的概念',
    summary: '用行列下标组织线性关系，区分矩阵的尺寸与元素。',
    definition: '矩阵 A=(aᵢⱼ)ₘₓₙ 有 m 行 n 列。aᵢⱼ 指第 i 行第 j 列的元素。只有一行或一列时分别称为行矩阵或列矩阵，m=n 时称方阵。矩阵相等要求尺寸相同且对应元素一一相等。单位矩阵的主对角元素是 1，其余为 0。',
    why: '一张系数表可以同时保留多个方程、输入变量的次序及向量的组合关系。矩阵格式给这些数据同一套写法。',
    geometry: '两行矩阵的各列可视为平面向量，三行矩阵的各列可视为空间向量。每列的条目是对应向量的坐标。',
    connection: '前章的行列式应用于方阵。这里可以先描述长方形矩阵，后面用秩研究这些列独立到什么程度。',
    steps: ['取方程 x+2y−z=4 与 3y+z=2。按固定的 x、y、z 次序写系数。','得到系数矩阵 A=[[1,2,−1],[0,3,1]]，尺寸 2×3，a₂₁=0。','将右端作为最后一列，得到增广矩阵 [[1,2,−1,4],[0,3,1,2]]，尺寸 2×4。'],
    pitfalls: '某未知量缺席时仍要在对应列填零。矩阵大小先写行数再写列数。两张系数表用的变量次序必须统一。',
    check: { question: 'A=[[1,0],[2,−1],[3,3]] 是几行几列？a₃₂ 是多少？', answer: '3×2，a₃₂=3。', explanation: '从外层数出三行，每行两个元素。第三行第二列为 3。' },
  },
  {
    id: 'vector-coordinates', title: '向量空间的基、维数与坐标',
    summary: '从有限个 n 维向量的生成空间读出维数，并用基唯一地表示向量。',
    definition: '向量组的线性组合所成的集合是其生成空间。既线性无关又能张成该空间的向量组是基。维数等于基的向量个数。向量在某有序基下的坐标，是按该顺序排列的线性组合系数。',
    why: '生成向量可能冗余，基保留了恰好够用的方向。用基表达一个低维子空间中的向量时，可以减少坐标数。',
    geometry: '通过原点的二维平面嵌在 ℝ³ 中时，平面内的点用两个基坐标就能精确定位，同时仍有三个标准坐标。',
    connection: '用向量组的秩求生成空间的维数。到第 9 章时，同样的基与坐标思想会适用于多项式等抽象向量。',
    steps: ['取 u=(1,0,1)、v=(0,1,1)、w=(1,1,2)，可见 w=u+v。','u、v 不成比例，因此独立并张成由三个向量生成的同一空间。该空间维数为 2。','解 (3,−2,1)=a·u+b·v。前两个分量给 a=3、b=−2，第三个分量核对为 1。它在基 (u,v) 下的坐标是 (3,−2)。'],
    proof: '若同一向量有两组系数表示，两个表示式相减得到基向量的零线性组合。线性无关使每个系数差都等于零。',
    pitfalls: '生成空间的维数不一定等于周围空间的维数。换基顺序会改变坐标顺序。仅有生成性时坐标可能不唯一。',
    check: { question: '在基 (v,u) 的顺序下，(3,−2,1) 的坐标怎样写？', answer: '(−2,3)。', explanation: '同一个向量等于 −2v+3u，系数须按新基的顺序排列。' },
  },
  {
    id: 'orthogonal-matrices', title: '正交矩阵与正交变换',
    summary: '从标准正交基组成的列矩阵理解 QᵀQ=I 和长度不变性。',
    definition: '实方阵 Q 满足 QᵀQ=I 时称为正交矩阵。其列构成标准正交基，且 Q⁻¹=Qᵀ。对应的 x↦Qx 保持内积，因此保持长度与夹角。只满足 BᵀB=I 的长方形矩阵拥有标准正交的列。',
    why: '使用正交变换改写坐标，可以保留距离和角度，同时让二次型沿主轴化简。',
    geometry: '平面上的旋转、关于过原点的直线的反射都给出正交变换。反射可以翻转定向，长度仍然保持。',
    connection: '施密特方法生成正交矩阵所需的标准正交列。对实对称矩阵，下一节选择正交特征基来形成 Q。',
    steps: ['设 Q=(1/5)[[3,−4],[4,3]]。两列长度都为 1，点积为 (−12+12)/25=0。','所以 QᵀQ=I，逆矩阵为 (1/5)[[3,4],[−4,3]]。','取 x=(5,0)，得 Qx=(3,4)，长度仍为 5。再求 det Q=(9+16)/25=1，对应旋转。'],
    proof: '对于所有 x、y，(Qx)ᵀ(Qy)=xᵀQᵀQy=xᵀy。对方阵，左逆存在也给出右逆，所以 Q⁻¹=Qᵀ。',
    pitfalls: '列向量彼此垂直还须逐个单位化。只有方阵才能使用这里的逆矩阵公式。实正交矩阵的行列式可以为 −1。',
    check: { question: 'Q=[[1,0],[0,−1]] 是否正交？对点 (2,3) 做了什么？', answer: '正交，(2,3) 映成 (2,−3)。', explanation: 'QᵀQ=I，变换关于 x 轴反射，长度为 √13。' },
    lab: 'transform',
  },
];

// Each row follows a numbered section in the printed contents. Ranges are printed page numbers.
const outline = [
  ['det','行列式','从二元消元的分母到 n 阶定义，再学习性质和展开。',1,31,27,[
    ['二、三阶行列式',1,4,['det-small']],
    ['全排列及其逆序数',4,5,['det-permutations']],
    ['n 阶行列式的概念',5,8,['det-definition']],
    ['行列式的性质',8,14,['det-properties']],
    ['行列式的展开定理',14,23,['det-cofactor','det-laplace']],
    ['克拉默法则',23,26,['cramer']],
  ]],
  ['matrix','矩阵','从系数表和运算进入逆矩阵、秩、初等矩阵及分块。',32,71,66,[
    ['矩阵的概念',32,35,['matrix-intro']],
    ['矩阵的运算',35,44,['matrix-arithmetic','matrix-transpose']],
    ['逆矩阵',44,49,['matrix-inverse']],
    ['矩阵的秩与初等变换',49,55,['rank-by-minors','matrix-rank']],
    ['初等矩阵',55,59,['matrix-elementary']],
    ['矩阵的分块法',59,65,['matrix-blocks']],
  ]],
  ['geometry','向量代数、平面与直线','用空间向量、叉积和点法式研究面积、体积、位置与距离。',72,96,93,[
    ['向量及其线性运算',72,79,['geometry-vector']],
    ['向量的数量积、向量积、混合积',79,85,['geometry-products']],
    ['平面及其方程',85,88,['geometry-plane','projection']],
    ['空间直线的方程',88,93,['geometry-line']],
  ]],
  ['vector','向量组的线性相关性','从 n 维向量的表示进入线性相关性、向量组的秩与生成空间。',97,118,115,[
    ['n 维向量的概念及其线性运算',97,99,['vector-combination']],
    ['向量组的线性相关性',99,104,['vector-independence']],
    ['线性相关性的判别定理',104,106,['vector-criteria']],
    ['向量组的秩',106,112,['vector-rank']],
    ['向量空间',112,114,['vector-space','vector-coordinates']],
  ]],
  ['system','线性方程组','先掌握齐次系统的基础解系，再从特解和零空间写出非齐次通解。',119,132,130,[
    ['齐次线性方程组',119,125,['system-gauss','system-homogeneous']],
    ['非齐次线性方程组',125,129,['system-consistency','system-general']],
  ]],
  ['eigen','特征值与特征向量','求特征值与特征向量，并通过相似化简寻找适合计算的表示。',133,146,144,[
    ['特征值与特征向量',133,138,['eigen-definition']],
    ['方阵的相似化简',138,143,['eigen-similarity','eigen-diagonal']],
  ]],
  ['inner','二次型','从标准正交基走向实对称矩阵、二次型标准形与正定性。',147,173,170,[
    ['标准正交基',148,154,['inner-product','gram-schmidt','orthogonal-matrices']],
    ['实对称矩阵的对角化',154,158,['eigen-symmetric']],
    ['实二次型及其标准形',158,164,['quadratic-matrix','quadratic-reduction']],
    ['实二次型的规范形',164,166,['quadratic-inertia']],
    ['正定二次型与正定矩阵',166,169,['quadratic-positive']],
  ]],
  ['surfaces','空间曲面与曲线','用旋转、柱面、二次型和投影解读三维几何模型。',174,186,184,[
    ['空间曲面及其方程',174,177,['surface-equations']],
    ['二次曲面及其分类',177,181,['surface-quadrics']],
    ['空间曲线及其方程',182,184,['surface-curves']],
  ]],
  ['space','线性空间与线性变换','在抽象空间中识别基、坐标和线性变换，再学习度量与同构。',187,208,205,[
    ['线性空间的概念与基本性质',187,190,['space-axioms']],
    ['线性空间的基与坐标',190,191,['vector-basis']],
    ['基变换与坐标变换',191,193,['space-coordinate-change']],
    ['线性变换的概念与基本性质',193,195,['space-transform']],
    ['线性变换的矩阵表示',195,198,['linear-map']],
    ['欧氏空间',198,202,['space-gram'],true],
    ['线性空间的同构',203,205,['space-isomorphism'],true],
  ]],
];

const edits = {
  'det-definition': {
    title: 'n 阶行列式的概念',
    summary: '使用排列的逆序数，把三阶公式推广到一般 n 阶。',
  },
  'matrix-transpose': {
    title: '转置、对称矩阵与反对称矩阵',
    extra: '满足 Aᵀ=−A 的实方阵称为反对称矩阵。它在主对角线上只能取零。任意实方阵都可分为 (A+Aᵀ)/2 与 (A−Aᵀ)/2 之和，前一项对称，后一项反对称。',
  },
  'vector-combination': {
    title: 'n 维向量与线性组合',
    extra: '教材中的 n 维向量是由 n 个实数组成的有序数组。逐坐标相加、逐坐标数乘，先使线性组合有了定义，再讨论能否用一个向量组表示给定向量。',
  },
  'vector-basis': {
    title: '线性空间的基与坐标',
    summary: '用有序基表示给定向量，并把坐标想法推广到多项式等对象。',
    definition: '在有限维实线性空间 V 中，一组有序向量 B=(b₁,…,bₙ) 同时线性无关并张成 V 时称为基。每个 x 可以唯一写成 c₁b₁+⋯+cₙbₙ。按 B 的顺序排列系数得到坐标列 [x]ᵦ=(c₁,…,cₙ)ᵀ。基中向量的个数称为维数。',
    why: '给定基后，多项式、矩阵等抽象向量可以用有限个实数记下。对应的向量加法和数乘也可逐坐标计算。',
    geometry: '在平面上，向量的两项坐标是沿两个基方向走的步数。在三维多项式空间中，三项系数扮演同样角色，三个基对象是多项式。',
    connection: '第 4 章已在 n 维数组中使用基与坐标。本节把它们推广到抽象空间。下一节会用过渡矩阵换算同一对象的坐标。',
    steps: ['考虑次数至多为 2 的实多项式空间 P₂。任意多项式是 a+bt+ct²，所以 (1,t,t²) 张成 P₂。','若 a+bt+ct² 恒等于零，比较系数得 a=b=c=0，因此三项线性无关。这是一组基，dim P₂=3。','取 f(t)=3−2t+t²，依序读出 [f]ᵦ=(3,−2,1)ᵀ。零多项式的坐标列是 (0,0,0)ᵀ。'],
    pitfalls: '比较系数要求多项式恒等，仅在一个 t 值相等不足以得到相同系数。基带有顺序，顺序一变，坐标分量随之重排。',
    check: { question: '在基 (t²,1,t) 下，同一个 f(t)=3−2t+t² 的坐标怎样写？', answer: '(1,3,−2)ᵀ。', explanation: '所在空间与多项式都相同，按新基顺序写成 1·t²+3·1−2·t 即可。' },
    lab: undefined,
  },
  'matrix-rank': {
    title: '初等变换与阶梯形求秩',
    extra: '交换两行、用非零数倍乘一行、把一行的倍数加到另一行，是三类初等行变换。将“行”换成“列”给出初等列变换。行变换和列变换都保持秩。',
  },
  'system-gauss': {
    title: '齐次系统的高斯消元',
    summary: '对系数矩阵消元，从阶梯形找到主元和自由未知量。',
    steps: ['求齐次系统 x+y+z=0、2x+3y+4z=0。写增广矩阵 [[1,1,1,0],[2,3,4,0]]，末列全为 0。','做 R₂←R₂−2R₁，第二行成为 (0,1,2,0)，所以 y=−2z。','令 z=t，代回第一式得到 x=t。解为 t(1,−2,1)，代回两式两边都为 0。'],
    check: { question: '若把第二式改为 2x+2y+2z=0，有几个自由变量？', answer: '有两个。', explanation: '第二行减去第一行的两倍变成零行。三个未知量中只有一个主元变量，另外两个可自由取值。' },
  },
  'projection': {
    title: '平面距离与正交投影',
    extra: '点 P 到平面 n·X=k 的垂足为 P−[(n·P−k)/(n·n)]n，因 n≠0 可以除以 n·n。接下来把同样的垂足思想写成投到一个方向或一个子空间上的投影。',
  },
  'linear-map': {
    title: '线性变换的矩阵表示',
    extra: '设 T 是空间 V 上的线性变换，在固定基下，第 j 列是 T 作用于第 j 个基向量后的坐标。换基时若 [x]旧=P[x]新，则 [T]新=P⁻¹[T]旧P。这是同一映射的两种矩阵表示。',
  },
  'surface-equations': { lab: 'surface-sections', labMode: 'paraboloid' },
  'surface-quadrics': { lab: 'surface-sections' },
  'surface-curves': { lab: 'surface-sections', labMode: 'helix' },
};

const exampleTargets = {
  'volume-from-edges': 'geometry-products',
  'intersection-of-planes': 'geometry-line',
  'line-plane-foot': 'geometry-line',
  'quadric-cross-sections': 'surface-quadrics',
  'helix-projection': 'surface-curves',
  'same-rotation-two-bases': 'linear-map',
};

function createTextbook(base, foundations, geometry, surfaces) {
  const library = new Map([...base.flatMap(chapter => chapter.lessons), ...newLessons, ...foundations, ...geometry, ...surfaces]
    .map(lesson => [lesson.id, lesson]));
  const getLesson = id => {
    const lesson = library.get(id);
    if (!lesson) throw new Error('Missing textbook lesson ' + id);
    const override = edits[id];
    if (!override) return { ...lesson };
    const { extra, ...changes } = override;
    const revised = { ...lesson, ...changes };
    if (extra) revised.definition += '\n' + extra;
    return revised;
  };
  const chapters = outline.map(([id,title,subtitle,start,end,exerciseStart,rows], chapterIndex) => {
    const sections = rows.map(([name,first,last,ids,star], sectionIndex) => {
      const metadata = {
        title: name, start: first, end: last, starred: Boolean(star),
        reference: '§' + (chapterIndex + 1) + '.' + (sectionIndex + 1),
      };
      return {
        ...metadata,
        lessons: ids.map(id => ({
          ...getLesson(id),
          bookSection: metadata,
          exampleIds: Object.keys(exampleTargets).filter(exampleId => exampleTargets[exampleId] === id),
        })),
      };
    });
    return { id,title,subtitle,start,end,exerciseStart,sections,lessons: sections.flatMap(section => section.lessons) };
  });
  const elective = {
    id: 'elective', title: '选学专题', subtitle: '最小二乘、奇异值分解',
    lessons: ['least-squares','svd'].map(getLesson),
  };
  return { chapters, elective, exampleTargets };
}

return { createTextbook };
})();
