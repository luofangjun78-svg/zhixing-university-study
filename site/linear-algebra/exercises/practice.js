const practiceModule = (() => {
const questions = [
  {
    id: 'd-sign', chapter: 'det', topic: '行列式的性质', title: '行交换与行倍乘', type: 'concept',
    prompt: '已知三阶矩阵 A 的行列式为 3。先交换 A 的前两行，再把所得矩阵的一行乘以 2。新矩阵的行列式是多少？',
    choices: ['−6', '−24', '6', '24'], correct: 0,
    hints: ['先只看交换两行的效果。', '只有一行被乘以 2。'],
    answer: '−6。',
    explanation: ['交换两行让行列式从 3 变为 −3。', '单独将一行乘以 2，让行列式再乘以 2，得到 −6。'],
    mistakes: '把单行倍乘误当成整矩阵倍乘。只有三行都乘以 2 时才会出现因子 2³。',
  },
  {
    id: 'd-shape', chapter: 'det', topic: '行列式的定义', title: '长方形矩阵与有向面积', type: 'concept',
    prompt: 'A 有 2 行 3 列。关于通常的矩阵行列式，下列说法哪项正确？',
    choices: ['det A 恒为 0', 'det A 没有定义', '取左侧两列就能得到 det A', 'det A 等于三个列向量长度的乘积'], correct: 1,
    hints: ['回忆 n 阶行列式需要几行、几列。', '由选定的行列得到的行列式叫子式。'],
    answer: 'det A 没有定义。',
    explanation: ['A 描述从 ℝ³ 到 ℝ² 的变换。通常的行列式适用于同维空间上的方阵。', '选择两列可形成一个 2 × 2 子式，其有向面积只反映这两列。'],
    mistakes: '把无定义理解成数值恰好为 0，或者把某个子式当成整个数组的行列式。',
  },
  {
    id: 'd-cofactor', chapter: 'det', topic: '余子式与展开', title: '顺着只有一个非零元的行展开', type: 'calculation',
    prompt: 'A 的三行依次为 (0, 2, 0)、(3, 1, 4)、(1, 0, 2)。沿第一行展开，求 det A。',
    input: 'scalar', expected: -4,
    hints: ['第一行只有 a₁₂ 产生一项。', '删掉第 1 行、第 2 列后，代数余子式还有一个符号因子。'],
    answer: 'det A = −4。',
    explanation: ['删掉第 1 行与第 2 列，余子式为 3·2 − 4·1 = 2。', '代数余子式 A₁₂ = (−1)³·2 = −2。', '第一行展开得到 0 + 2·(−2) + 0 = −4。'],
    mistakes: '余子式 M₁₂ 与代数余子式 A₁₂ 相差一个负号。行列式展开使用后者。',
  },
  {
    id: 'd-rows', chapter: 'det', topic: '行列式的计算', title: '消元再读对角线', type: 'calculation',
    prompt: '用初等行变换求三阶矩阵 A 的行列式。A 的三行是 (2, 1, −1)、(4, 3, 1)、(2, 2, 3)。',
    input: 'scalar', expected: 2,
    hints: ['第一列以 2 为主元，可同时消去下面两个元素。', '每步都使用倍加，行列式保持原值。'],
    answer: 'det A = 2。',
    explanation: ['令 R₂ ← R₂ − 2R₁、R₃ ← R₃ − R₁，得到第二行 (0, 1, 3) 与第三行 (0, 1, 4)。', '令 R₃ ← R₃ − R₂，第三行变为 (0, 0, 1)。', '上三角矩阵的行列式是 2·1·1 = 2。三次行倍加均保持行列式。'],
    mistakes: '若另外把第一行除以 2，就要按这次倍乘补回因子 2。',
  },
  {
    id: 'd-proof', chapter: 'det', topic: '克拉默法则', title: '证明替换列公式', type: 'proof',
    prompt: '设 n 阶矩阵 A 的列为 a₁,…,aₙ，且 det A ≠ 0。设 x 满足 Ax = b。证明把 A 的第 j 列换成 b 后，所得行列式等于 xⱼ det A，并写出 xⱼ 的公式。',
    hints: ['使用 b = x₁a₁ + ⋯ + xₙaₙ。', '对替换的那一列逐项展开，观察哪些项出现相同列。'],
    answer: '设 Aⱼ 为换列后的矩阵，则 det Aⱼ = xⱼ det A，故 xⱼ = det Aⱼ / det A。',
    explanation: ['把 b 写成 A 的列的线性组合。利用对第 j 列的线性性，det Aⱼ = ∑ₖ xₖ det(a₁,…,aₖ,…,aₙ)，其中替换位置固定为第 j 列。', '当 k ≠ j 时，第 j 列与第 k 列相同，相关行列式为 0。当 k = j 时保留原来的全部列，得到 xⱼ det A。', 'det A ≠ 0 保证方阵可逆、方程有唯一解，也保证分式的分母非零。'],
    rubric: ['正确写出 b 的线性组合。', '使用单列线性性并解释重复列消去。', '保留 j 项并说明非零行列式条件。'],
    mistakes: '求 xⱼ 时应换第 j 列。对行做替换不会得到这里的证明。',
  },
  {
    id: 'd-cramer', chapter: 'det', topic: '克拉默法则的使用条件', title: '参数经过奇异点时会怎样', type: 'synthesis',
    prompt: '方程组 ax + y = 1、2x + y = 2。分类讨论 a，并给出每一类的解或无解理由。',
    hints: ['系数行列式是 a − 2。', '在 a = 2 时，直接比较原方程。'],
    answer: 'a ≠ 2 时唯一解 (−1/(a−2), (2a−2)/(a−2))。a = 2 时无解。',
    explanation: ['系数行列式 D = a·1 − 2·1 = a − 2。', '换第一列得 Dₓ = 1·1 − 2·1 = −1。换第二列得 Dᵧ = a·2 − 2·1 = 2a − 2。', '若 a ≠ 2，则 (x,y) = (Dₓ/D, Dᵧ/D)。若 a = 2，两个方程左边均为 2x + y，右边分别为 1 和 2，矛盾。'],
    rubric: ['算出 D 并区分 a = 2。', '用克拉默法则或消元给出非奇异情形的解。', '用两式矛盾说明奇异情形无解。'],
    mistakes: 'D = 0 时需另行判断相容性。奇异方程组还可能有无穷多解。',
  },
  {
    id: 'm-shape', chapter: 'matrix', topic: '矩阵乘法', title: '乘起来会得到几行几列', type: 'concept',
    prompt: 'A 是 2 × 3 矩阵，B 是 3 × 4 矩阵。哪项正确？',
    choices: ['AB、BA 都有定义', 'AB 有定义，大小为 3 × 3', 'AB 有定义，大小为 2 × 4，BA 无定义', 'AB 无定义，BA 有定义'], correct: 2,
    hints: ['乘积的内侧维度要相同。', '结果的大小取两个外侧维度。'],
    answer: 'AB 是 2 × 4 矩阵，BA 无定义。',
    explanation: ['(2 × 3)(3 × 4) 的内侧尺寸都为 3，结果保留 2 行、4 列。', '(3 × 4)(2 × 3) 的内侧为 4 与 2，尺寸不匹配。'],
    mistakes: '矩阵乘法的顺序会影响能否相乘、结果尺寸及元素。',
  },
  {
    id: 'm-transpose', chapter: 'matrix', topic: '转置和对称矩阵', title: '辨别乘积的转置', type: 'concept',
    prompt: '对可相乘的实矩阵 A、B，下列哪个式子恒成立？',
    choices: ['(AB)ᵀ = AᵀBᵀ', '(AB)ᵀ = BᵀAᵀ', 'AB = BA', 'AᵀA 为零矩阵'], correct: 1,
    hints: ['看乘积第 (i,j) 个位置的点积。', '可用交换后的尺寸检查公式。'],
    answer: '(AB)ᵀ = BᵀAᵀ。',
    explanation: ['(AB)ᵀ 的第 (i,j) 项等于 AB 的第 (j,i) 项，即 A 的第 j 行与 B 的第 i 列的点积。', 'BᵀAᵀ 的第 (i,j) 项是 Bᵀ 的第 i 行与 Aᵀ 的第 j 列的点积，数值相同。', '取 B = Aᵀ 可得到 AAᵀ 的对称性。'],
    mistakes: '转置矩阵乘积时要反转因子顺序。',
  },
  {
    id: 'm-inverse', chapter: 'matrix', topic: '逆矩阵', title: '用增广块求二阶逆矩阵', type: 'calculation',
    prompt: '求两行为 (2, 1)、(1, 3) 的 A 的逆矩阵。按行输入答案。',
    input: 'matrix', expected: [[3/5, -1/5], [-1/5, 2/5]],
    hints: ['写出 [A | I]，先交换两行得到主元 1。', '左半块化到 I 时，右半块就是 A⁻¹。'],
    answer: 'A⁻¹ = [[3/5, −1/5], [−1/5, 2/5]]。',
    explanation: ['起始矩阵两行为 (2,1 | 1,0)、(1,3 | 0,1)。交换两行后，令 R₂ ← R₂ − 2R₁，第二行变为 (0,−5 | 1,−2)。', '第二行除以 −5，得到 (0,1 | −1/5,2/5)。', '令 R₁ ← R₁ − 3R₂，第一行变为 (1,0 | 3/5,−1/5)，从右半块读出 A⁻¹。'],
    mistakes: '每次初等行变换必须同时作用于左右两块。一般不能逐元素取倒数。',
  },
  {
    id: 'm-rank', chapter: 'matrix', topic: '矩阵的秩', title: '长方形矩阵也能求秩', type: 'calculation',
    prompt: 'A 的三行是 (1, 2, 0, 1)、(2, 4, 1, 3)、(3, 6, 1, 4)。用初等行变换求 rank A。',
    input: 'scalar', expected: 2,
    hints: ['用第一行消去第二、第三行的第一项。', '化成阶梯形后数主元。'],
    answer: 'rank A = 2。',
    explanation: ['令 R₂ ← R₂ − 2R₁、R₃ ← R₃ − 3R₁，后两行都成为 (0,0,1,1)。', '令 R₃ ← R₃ − R₂，得到零行。阶梯形在第 1、3 列各有一个主元，故秩为 2。', '原矩阵的第 1、3 列组成列空间的一组基。'],
    mistakes: '不能直接数原矩阵中的非零行。若要给出原矩阵列空间的基，应回到原矩阵取主元列。',
  },
  {
    id: 'm-elementary', chapter: 'matrix', topic: '初等变换与初等矩阵', title: '证明左乘对应行倍加', type: 'proof',
    prompt: '对 m × n 矩阵 A，令 E 由 m 阶单位矩阵执行 Rᵢ ← Rᵢ + kRⱼ 得到，其中 i ≠ j。证明 EA 就是对 A 执行同一个行变换，并给出 E 的逆。',
    hints: ['令 eᵢ、eⱼ 为 ℝᵐ 的标准基列向量。E 可写成 I + keᵢeⱼᵀ。', 'eⱼᵀA 提取第 j 行，左乘 eᵢ 把它放到第 i 行。'],
    answer: 'EA = A + keᵢ(eⱼᵀA)，且 E⁻¹ = I − keᵢeⱼᵀ。',
    explanation: ['eᵢeⱼᵀ 仅第 (i,j) 项为 1。因此 E = I + keᵢeⱼᵀ。', '展开乘法后，新增矩阵只有第 i 行非零，其值为 A 的第 j 行乘以 k。', '因为 i ≠ j，eⱼᵀeᵢ = 0。于是 (eᵢeⱼᵀ)² = 0，两种顺序相乘 (I + keᵢeⱼᵀ)(I − keᵢeⱼᵀ) 均得 I。'],
    rubric: ['表示 E 或按行写出矩阵乘法。', '说明第 i 行的变化与其余行的值。', '说明逆操作或验证所给逆矩阵。'],
    mistakes: '实现行变换需要左乘 m 阶矩阵。右乘作用在列上。',
  },
  {
    id: 'm-block', chapter: 'matrix', topic: '分块矩阵', title: '用分块结构求四阶逆', type: 'synthesis',
    prompt: '令 B = [[1, 2], [0, −1]]，I、0 分别为二阶单位矩阵与二阶零矩阵。A 的第一块行为 (I, B)，第二块行为 (0, I)。求 A⁻¹，按四行输入。',
    input: 'matrix', expected: [[1,0,-1,-2],[0,1,0,1],[0,0,1,0],[0,0,0,1]],
    hints: ['试写形如 [[I, C], [0, I]] 的逆矩阵。', '按分块乘法算右上块，它应等于 0。'],
    answer: 'A⁻¹ = [[1, 0, −1, −2], [0, 1, 0, 1], [0, 0, 1, 0], [0, 0, 0, 1]]。',
    explanation: ['让候选逆的两块行为 (I,C)、(0,I)。相乘后左上、右下都为 I，左下为 0，右上为 IC + BI = C + B。', '取 C = −B，反向相乘右上同样为 0。', '把二阶块逐项展开，就得到给出的四阶矩阵。'],
    mistakes: '分块乘法必须按块的大小配合。求逆也不能把每个块逐一求逆。',
  },
  {
    id: 'v-coordinates', chapter: 'vector', topic: '基与坐标', title: '向量一样，坐标可以不同', type: 'concept',
    prompt: '取 ℝ² 中有序基 B = ((1,1), (1,−1))。向量 v 在标准基中的坐标是 (2,0)。[v]ᴮ 是什么？',
    choices: ['(2,0)', '(1,−1)', '(0,2)', '(1,1)'], correct: 3,
    hints: ['将 (2,0) 写成 B 中两个向量的线性组合。', '令 α + β = 2、α − β = 0。'],
    answer: '[v]ᴮ = (1,1)。',
    explanation: ['若 v = α(1,1) + β(1,−1)，则 v 的标准坐标为 (α+β, α−β)。', '解出 α = β = 1。换基改变用于描述 v 的系数，v 所在的位置相同。'],
    mistakes: '直接抄写 (2,0) 会混淆标准坐标和基 B 下的坐标。',
  },
  {
    id: 'v-space', chapter: 'vector', topic: '向量空间和子空间', title: '找出真正的子空间', type: 'concept',
    prompt: '以下 ℝ² 的子集中，哪一个是实向量子空间？',
    choices: ['满足 x + y = 0 的向量', '满足 x + y = 1 的向量', '满足 x ≥ 0 的向量', '满足 xy = 0 的向量'], correct: 0,
    hints: ['先检查零向量。', '然后分别检查加法和任意实数倍。'],
    answer: '满足 x + y = 0 的向量组成子空间。',
    explanation: ['第一项是 span{(1,−1)}，任意线性组合仍满足同一齐次方程。', '第二项缺少零向量。第三项中 (1,0) 的负倍不在集合内。第四项含 (1,0) 和 (0,1)，但它们的和不在集合内。'],
    mistakes: '子空间要求包含零向量并对线性组合封闭。仅画出一条直线或两条坐标轴不足以判断。',
  },
  {
    id: 'v-span', chapter: 'vector', topic: '向量组的秩与极大无关组', title: '找出平面的一组生成向量', type: 'calculation',
    prompt: '在 ℝ³ 中，v₁ = (1,0,1)、v₂ = (0,1,1)、v₃ = (1,1,2)。用一组生成向量给出 span{v₁,v₂,v₃}。可输入形如 span{(1,0,0), (0,1,0)} 的表达式。',
    input: 'span', expected: [[1,0,1],[0,1,1]],
    hints: ['比较 v₃ 与 v₁ + v₂。', '可检查 v₁、v₂ 的前两个分量。'],
    answer: 'span{(1,0,1), (0,1,1)}，即平面 z = x + y。',
    explanation: ['v₃ = v₁ + v₂，所以删去 v₃ 后张成范围不变。', '若 αv₁ + βv₂ = 0，前两坐标给出 α = β = 0，因此 v₁、v₂ 无关。', '任意 αv₁ + βv₂ = (α,β,α+β)，对应整个平面 z = x + y。'],
    mistakes: '可选其他等价生成组。给出两个独立向量之后，还需保证它们张成的是题中的平面。',
  },
  {
    id: 'v-change', chapter: 'vector', topic: '基变换', title: '把 B 坐标换成 C 坐标', type: 'calculation',
    prompt: '有序基 B = ((1,1),(1,−1))，C = ((1,0),(1,1))。求满足 [v]ᶜ = P[v]ᴮ 的矩阵 P。',
    input: 'matrix', expected: [[0,2],[1,-1]],
    hints: ['P 的两列来自 B 的两个基向量在 C 下的坐标。', '标准坐标 (x,y) 在 C 下的坐标是 (x−y,y)。'],
    answer: 'P = [[0, 2], [1, −1]]。',
    explanation: ['设 C 的两个基向量系数为 a、b，则 a(1,0) + b(1,1) = (a+b,b)。', '对 B 的第一个向量 (1,1)，得 C 坐标 (0,1)。对第二个 (1,−1)，得 C 坐标 (2,−1)。', '按 B 的顺序放为 P 的两列，因为 [v]ᴮ 的分量用于对这两列加权。'],
    mistakes: '两列应是 B 的基向量在 C 下的坐标。倒过来构造会得到反方向的换基矩阵。',
  },
  {
    id: 'v-unique', chapter: 'vector', topic: '线性无关与唯一表示', title: '证明唯一性来自线性无关', type: 'proof',
    prompt: '证明 v₁,…,vₖ 线性无关，当且仅当它们张成空间中的每个向量对这组生成向量都恰有一种系数表示。',
    hints: ['张成的定义已经保证存在性。', '正向相减两种表示，反向比较零向量的表示。'],
    answer: '两种表示的差给出零向量的线性组合。线性无关等价于这个组合只能取全零系数。',
    explanation: ['若向量组无关，任取张成空间中的 v，定义保证至少有一组表示。若存在两组表示 ∑aᵢvᵢ = ∑bᵢvᵢ，移项得 ∑(aᵢ−bᵢ)vᵢ = 0。无关性推出 aᵢ = bᵢ。', '若每个向量都只有一种表示，则 0 的唯一表示就是全零系数。任意 ∑cᵢvᵢ = 0 因而只能取 cᵢ = 0，这正是线性无关。'],
    rubric: ['说明任意张成空间中的向量都有一种表示。', '用相减与无关性证明表示唯一。', '用零向量的唯一表示证明反向。'],
    mistakes: '存在表示来自张成。只证明存在会漏掉无关性的关键作用。',
  },
  {
    id: 'v-family', chapter: 'vector', topic: '线性表示与相关性', title: '写出同一向量的所有表示', type: 'synthesis',
    prompt: '设 v₁ = (1,1,0)、v₂ = (0,1,1)、v₃ = (2,1,−1)。求满足 x₁v₁ + x₂v₂ + x₃v₃ = (3,4,1) 的所有系数向量。',
    input: 'family', expected: {point:[3,1,0], directions:[[-2,1,1]]},
    hints: ['先找 v₃ 和 v₁、v₂ 的关系。', '展开成 (x₁+2x₃)v₁ + (x₂−x₃)v₂。'],
    answer: '(x₁,x₂,x₃) = (3,1,0) + t(−2,1,1)，t ∈ ℝ。',
    explanation: ['v₃ = 2v₁ − v₂，且 v₁、v₂ 从首、末坐标可知无关。', '目标向量 (3,4,1) = 3v₁ + v₂，因此 x₁ + 2x₃ = 3、x₂ − x₃ = 1。', '令 x₃ = t，得到 x₁ = 3 − 2t、x₂ = 1 + t，t 可取任意实数。'],
    mistakes: '找出一组系数只给出一个解。相关性意味着存在方向可产生同一个目标向量。',
  },
  {
    id: 's-rank', chapter: 'system', topic: '方程组解的判定', title: '用两个秩判断解的数目', type: 'concept',
    prompt: '线性方程组 Ax = b 有 5 个未知数，rank A = rank[A | b] = 3。哪项正确？',
    choices: ['无解', '唯一解', '有无穷多解，有 2 个自由变量', '有无穷多解，有 3 个自由变量'], correct: 2,
    hints: ['两种秩相同说明增广列未引入矛盾。', '自由变量数 = 未知数个数 − 系数矩阵秩。'],
    answer: '有无穷多解，有 2 个自由变量。',
    explanation: ['两种秩相同说明系统相容。', '系数矩阵的 3 个主元固定 3 个主元变量，余下 5 − 3 = 2 个变量可自由取实值。'],
    mistakes: '把自由变量数写成秩，或把方程个数当成未知数个数。',
  },
  {
    id: 's-contradiction', chapter: 'system', topic: '增广矩阵与相容性', title: '看懂增广矩阵中的异常一行', type: 'concept',
    prompt: '三元线性方程组的增广矩阵经行消元后，出现一行 (0,0,0 | 2)。哪项正确？',
    choices: ['该行给出一个自由变量', '该行可删除，继续求唯一解', '方程组无解', '只有零解'], correct: 2,
    hints: ['把这一行翻译成一条方程。', '左端取任何 x 都等于 0。'],
    answer: '方程组无解。',
    explanation: ['这一行表示 0x₁ + 0x₂ + 0x₃ = 2，即 0 = 2。', '初等行变换保持方程组的解集，因此原方程组同样矛盾。'],
    mistakes: '整行全零时可以忽略。这里增广列的非零项要一起检查。',
  },
  {
    id: 's-gauss', chapter: 'system', topic: '高斯消元', title: '三元方程组的消元与回代', type: 'calculation',
    prompt: '解方程组 x + y + z = 4、2x − y + z = 8、x + 2y − z = −3。输入 (x,y,z)。',
    input: 'vector', expected: [2,-1,3],
    hints: ['令 R₂ ← R₂ − 2R₁、R₃ ← R₃ − R₁。', '第三个式子可写作 y = 2z − 7，代入第二个式子。'],
    answer: '(x,y,z) = (2,−1,3)。',
    explanation: ['第一列消元后，下两行分别是 (0,−3,−1 | 0) 和 (0,1,−2 | −7)。', '令 R₂ ← R₂ + 3R₃，得到 (0,0,−7 | −21)，故 z = 3。', '向 y − 2z = −7 回代得到 y = −1，再向第一式回代得到 x = 2。'],
    mistakes: '消元时应更新增广列。回代后可把答案代回三条原方程检查。',
  },
  {
    id: 's-kernel', chapter: 'system', topic: '齐次方程组与基础解系', title: '从自由变量构造解空间', type: 'calculation',
    prompt: '设 A 的两行是 (1,2,0,−1) 与 (0,0,1,3)。用生成向量表示 Ax = 0 的解空间。',
    input: 'span', expected: [[-2,1,0,0],[1,0,-3,1]],
    hints: ['选 x₂ = s、x₄ = t。', '分别取 (s,t) = (1,0) 和 (0,1)，得到两个基本方向。'],
    answer: 'span{(−2,1,0,0), (1,0,−3,1)}，维数为 2。',
    explanation: ['主元变量 x₁ = −2x₂ + x₄、x₃ = −3x₄。', '令 x₂ = s、x₄ = t，解为 (−2s+t,s,−3t,t) = s(−2,1,0,0) + t(1,0,−3,1)。', '这两个方向的自由变量坐标分别为 (1,0) 与 (0,1)，因而无关，构成基础解系。'],
    mistakes: '两个自由变量都应保留。一个满足 Ax = 0 的非零向量不足以张成二维解空间。',
  },
  {
    id: 's-proof', chapter: 'system', topic: '非齐次通解的结构', title: '证明解集是零空间的平移', type: 'proof',
    prompt: '假设 Ax = b 至少有一个解 x₀。证明所有解恰好是 x₀ + ker A，并说明 b ≠ 0 时这个集合为何不是向量子空间。',
    hints: ['两个非齐次解相减，乘 A 后得到什么？', '向量子空间必须包含零向量。'],
    answer: '解集等于 {x₀ + z | Az = 0}。若 b ≠ 0，则 0 不满足原方程。',
    explanation: ['任意解 x 有 A(x − x₀) = b − b = 0，故 x = x₀ + z 且 z ∈ ker A。', '取任意 z ∈ ker A，有 A(x₀ + z) = b + 0 = b，证明反向包含。', '当 b ≠ 0，A0 = 0 ≠ b，因此解集不含零向量。'],
    rubric: ['使用 x₀ 确实存在的条件。', '证明两边相互包含。', '说明 b ≠ 0 时零向量不属于解集。'],
    mistakes: '秩条件不相容时没有 x₀，不能套用这个表示。',
  },
  {
    id: 's-family', chapter: 'system', topic: '非齐次通解', title: '同一条解直线的不同写法', type: 'synthesis',
    prompt: '写出 x + 2y − z = 3、2x + 4y − 2z = 6、y + z = 1 的全部解。允许使用任意实参数及任意等价的参数化。',
    input: 'family', expected: {point:[1,1,0], directions:[[3,-1,1]]},
    hints: ['第二条方程是第一条的 2 倍。', '令 z = t，从第三式求 y，再代入第一式。'],
    answer: '(x,y,z) = (1,1,0) + t(3,−1,1)，t ∈ ℝ。',
    explanation: ['行倍加消掉重复方程，剩下 x + 2y − z = 3 与 y + z = 1 两条独立约束。', '令 z = t，第三式得到 y = 1 − t，第一式得到 x = 1 + 3t。', '(1,1,0) 是一个特解，(3,−1,1) 是对应齐次解空间的方向。可挪动起点或非零缩放方向来重新参数化。'],
    mistakes: '参数应遍历全体实数。仅给出特解，或把 t 限制为非负数，会漏掉部分解。',
  },
  {
    id: 'e-zero', chapter: 'eigen', topic: '特征值与特征向量定义', title: '零矩阵的特征向量', type: 'concept',
    prompt: '设 A 为二阶零矩阵。下列关于它在 ℝ² 上的特征向量的说法哪项正确？',
    choices: ['只有零向量是特征向量', 'ℝ² 中任意非零向量都是 λ = 0 的特征向量', '没有特征向量，因为 Ax = 0', '任意实数都是它的特征值'], correct: 1,
    hints: ['特征向量要求 v ≠ 0。', '对任意非零 v 检查 0·v = λv 会强迫 λ 取何值。'],
    answer: '任意非零向量都是 λ = 0 的特征向量。',
    explanation: ['若 v ≠ 0，有 Av = 0 = 0v，故 v 是 λ = 0 的特征向量。', '若 λ ≠ 0，λv 不为零，所以矛盾。零向量满足所有齐次关系，但按定义不计入特征向量。'],
    mistakes: '允许特征值等于 0，特征向量必须非零。',
  },
  {
    id: 'e-repeat', chapter: 'eigen', topic: '相似对角化条件', title: '重根与特征空间维数', type: 'concept',
    prompt: 'A = [[2,1],[0,2]] 的特征多项式为 (λ−2)²。下列哪项正确？',
    choices: ['A 有两个线性无关的特征向量', 'A 相似于 2I', 'λ = 2 的特征空间是一条过原点的直线，A 无法对角化', 'λ = 2 的特征空间只含零向量'], correct: 2,
    hints: ['计算 (A − 2I)v = 0。', '二阶矩阵对角化需要两个线性无关的特征向量。'],
    answer: '特征空间是 {(t,0) | t ∈ ℝ}，因此 A 无法对角化。',
    explanation: ['A − 2I = [[0,1],[0,0]]，所以 y = 0，x 自由。', '几何重数是 1，代数重数是 2。所有特征向量共线，无法组成 ℝ² 的一组基。'],
    mistakes: '特征值是二重根时，仍需要求零空间判断其几何重数。',
  },
  {
    id: 'e-values', chapter: 'eigen', topic: '计算特征值', title: '求非对称矩阵的特征值', type: 'calculation',
    prompt: 'A = [[4,1],[2,3]]。求其实特征值，并按从小到大输入两个数。',
    input: 'vector', expected: [2,5],
    hints: ['列出 det(λI − A) = 0。', '二次多项式的常数项为 4·3 − 1·2。'],
    answer: 'λ₁ = 2、λ₂ = 5。',
    explanation: ['det(λI − A) = (λ−4)(λ−3) − 2 = λ² − 7λ + 10。', '因式分解为 (λ−2)(λ−5)，所以两个特征值分别为 2 和 5。', '求向量时分别代入 (A−λI)v = 0，可用 (1,−2) 与 (1,1) 验证。'],
    mistakes: '只有三角矩阵才可以直接从主对角线读取全部特征值。',
  },
  {
    id: 'e-power', chapter: 'eigen', topic: '对角化与矩阵幂', title: '用正交对角化算三次幂', type: 'calculation',
    prompt: '设 A = [[2,1],[1,2]]。利用单位特征向量求 A³，按行输入结果。',
    input: 'matrix', expected: [[14,13],[13,14]],
    hints: ['检验方向 (1,−1) 和 (1,1) 的变换结果。', '对角形中的特征值分别取三次方。'],
    answer: 'A³ = [[14,13],[13,14]]。',
    explanation: ['(1,−1) 与 (1,1) 的特征值分别是 1 和 3。将二者除以 √2 形成正交矩阵 Q 的两列。', '由 A = Q diag(1,3) Qᵀ 得 A³ = Q diag(1,27) Qᵀ。', '按外积展开，原对角项为 (1+27)/2 = 14，非对角项为 (−1+27)/2 = 13。'],
    mistakes: '矩阵的三次幂是矩阵乘法。逐元素立方会得到错误答案。',
  },
  {
    id: 'e-proof', chapter: 'eigen', topic: '相似矩阵', title: '证明换基保留特征多项式', type: 'proof',
    prompt: 'B = P⁻¹AP，P 可逆。证明 det(λI − B) = det(λI − A)，并说明两矩阵的特征向量怎样对应。',
    hints: ['λI = P⁻¹(λI)P。', '若 Av = λv，试把 v 写为 Pw。'],
    answer: 'λI − B = P⁻¹(λI − A)P，故特征多项式相同。A 的向量 v 对应 B 的向量 P⁻¹v。',
    explanation: ['使用 λI = P⁻¹(λI)P，合并出 λI − B = P⁻¹(λI − A)P。', '取行列式并用乘积公式。det P⁻¹·det P = 1，故所求特征多项式保持不变。', '若 v ≠ 0 且 Av = λv，令 w = P⁻¹v，则 w ≠ 0 且 Bw = P⁻¹Av = λw。反向令 v = Pw 同理。'],
    rubric: ['正确因式分解 λI − B。', '使用行列式乘法并约去可逆矩阵因子。', '写出非零特征向量在两组坐标下的双向对应。'],
    mistakes: '相似矩阵的特征值相同，但一般不会直接共享同一组坐标向量。',
  },
  {
    id: 'e-orthogonal', chapter: 'eigen', topic: '实对称矩阵的正交对角化', title: '从方向读出正负伸缩', type: 'synthesis',
    prompt: 'A = [[0,2],[2,0]]。找一个正交矩阵 Q，使 QᵀAQ = diag(−2,2)。说明两条特征方向上的几何作用。',
    hints: ['特征值 −2 对应 x 与 y 互为相反数。', '保持顺序，单位化特征向量并把它们放到 Q 的两列。'],
    answer: '可取 Q = (1/√2)[[1,1],[−1,1]]。沿直线 y = −x 放大 2 倍并反向，沿 y = x 放大 2 倍并保持方向。',
    explanation: ['A(x,y) = (2y,2x)。若 y = −x，结果是 −2(x,y)。若 y = x，结果是 2(x,y)。', '将两个特征向量 (1,−1)、(1,1) 单位化。它们互相正交，按 −2、2 的顺序放成 Q 的列。', 'AQ = Q diag(−2,2)，左乘 Qᵀ 即验证所求。任一列乘以 −1 仍然成立。'],
    rubric: ['求出与 −2、2 对应的两条特征方向。', '给出正确列序的单位正交矩阵并验证。', '区分正特征值的同向伸缩与负特征值的反向伸缩。'],
    mistakes: '交换列会改变对角元素的顺序。只取两列正交而不单位化，Q⁻¹ 一般不等于 Qᵀ。',
  },
  {
    id: 'i-zero', chapter: 'inner', topic: '内积、夹角与正交', title: '零向量能定义夹角吗', type: 'concept',
    prompt: '在欧氏空间中，若 v = 0 而 w ≠ 0，哪项正确？',
    choices: ['v·w = 0，二者的夹角为 90°', 'v·w = 0，按照内积定义它们正交，夹角公式无定义', 'v·w 无定义', 'v·w = ‖w‖'], correct: 1,
    hints: ['正交用内积为零定义。', '计算夹角余弦时分母为 ‖v‖‖w‖。'],
    answer: '内积为 0，按内积定义正交。夹角无定义。',
    explanation: ['零向量的所有分量为 0，所以与任意向量的内积都为 0。', '夹角公式要除以两个长度的乘积。零向量长度为 0，公式不适用，也没有非零方向用来度量夹角。'],
    mistakes: '把「内积为零」直接换成「夹角 90°」之前，应先检查两向量的长度。',
  },
  {
    id: 'i-sign', chapter: 'inner', topic: '二次型正定性', title: '对角元素为正就够了吗', type: 'concept',
    prompt: '实对称矩阵 A = [[1,2],[2,1]] 所对应的二次型是什么类型？',
    choices: ['正定', '半正定但不正定', '负定', '不定'], correct: 3,
    hints: ['计算 q(1,1) 和 q(1,−1)。', '也可检查二阶行列式。'],
    answer: '不定。',
    explanation: ['q(x,y) = x² + 4xy + y²。代入 (1,1) 得 6，代入 (1,−1) 得 −2。', '该二次型对不同的非零向量可取正值和负值，所以不定。其特征值也分别为 3 和 −1。'],
    mistakes: '矩阵的正对角元素只说明沿坐标轴的值为正。带交叉项时还要检查其他方向。',
  },
  {
    id: 'i-schmidt', chapter: 'inner', topic: '施密特正交化', title: '减去投影并规范化', type: 'calculation',
    prompt: '按 v₁ = (1,1,0)、v₂ = (1,0,1) 的顺序施密特正交化，再逐个除以自身长度。求第二个单位向量，保持由此过程得到的符号。',
    input: 'vector', expected: [1/Math.sqrt(6), -1/Math.sqrt(6), 2/Math.sqrt(6)],
    hints: ['投影系数是 (v₂·v₁)/(v₁·v₁)。', '余量为 (1/2,−1/2,1)，再除以它的长度。'],
    answer: 'e₂ = (1/√6, −1/√6, 2/√6)。',
    explanation: ['v₂·v₁ = 1，v₁·v₁ = 2，因此应从 v₂ 减去 (1/2)v₁。', '第二个正交向量 w₂ = (1/2,−1/2,1)，与 v₁ 内积为 0，长度为 √6/2。', '把 w₂ 除以 √6/2，得到 e₂。'],
    mistakes: '投影系数分母是投影方向的长度平方。得到非零正交向量后再单位化。',
  },
  {
    id: 'i-matrix', chapter: 'inner', topic: '二次型的矩阵表示', title: '用对称矩阵装入交叉项', type: 'calculation',
    prompt: '求 q(x) = 3x₁² + 4x₁x₂ − 2x₁x₃ + x₂² + 6x₂x₃ + 5x₃² 的实对称表示矩阵 A，使 q(x) = xᵀAx。',
    input: 'matrix', expected: [[3,2,-1],[2,1,3],[-1,3,5]],
    hints: ['对角元素直接取平方项系数。', '对称矩阵的 aᵢⱼ 与 aⱼᵢ 对交叉项各贡献一次。'],
    answer: 'A = [[3,2,−1],[2,1,3],[−1,3,5]]。',
    explanation: ['三个平方项确定主对角线 (3,1,5)。', '将交叉项系数减半，得 a₁₂ = 2、a₁₃ = −1、a₂₃ = 3。', '利用 A 对称填上对应下三角项。展开 xᵀAx 可重新得到全部系数。'],
    mistakes: '不要把整个交叉项系数同时填进两个位置，那会让交叉项加倍。',
  },
  {
    id: 'i-proof', chapter: 'inner', topic: '正定性与顺序主子式', title: '用配方法证明二阶判据', type: 'proof',
    prompt: '设 q(x,y) = ax² + 2bxy + cy²。证明 q 正定当且仅当 a > 0 且 ac − b² > 0。',
    hints: ['必要性先代入 (1,0)，得到 a > 0。', '对 x 配方，再代入 (−b/a,1)。'],
    answer: 'q = a(x + by/a)² + [(ac − b²)/a]y²。正定恰好要求两个平方项的系数都为正。',
    explanation: ['若 q 正定，代入 (1,0) 得 a > 0，因此可用 a 作分母。配方得到题解中的表达式。', '代入非零向量 (−b/a,1) 得 (ac − b²)/a > 0，因此 ac − b² > 0。', '反之，两系数为正。若两个平方同时为零，则 y = 0、x = 0。任一非零向量的 q 必为正。'],
    rubric: ['说明为什么可在 a > 0 的条件下配方。', '正确推导必要条件 a > 0、ac − b² > 0。', '用两个平方不同时为零证明充分性。'],
    mistakes: '应用二阶判据时两项都要严格为正。行列式为正也可能对应负定。',
  },
  {
    id: 'i-reduce', chapter: 'inner', topic: '配方法与正交标准形', title: '两种换元化同一个二次型', type: 'synthesis',
    prompt: '对 q(x,y) = 2x² + 4xy + 5y²，分别用配方法和正交变换化为无交叉项的形式，写出各自的换元，并判断正定性。',
    hints: ['配方时试用 u = x + y。', '用 [[2,2],[2,5]] 求特征值与单位特征向量。'],
    answer: '取 u = x+y、v = y，配方得 2u² + 3v²。取 (x,y)ᵀ = Q(s,t)ᵀ，Q 的两列为 (−2,1)/√5、(1,2)/√5，正交式为 s² + 6t²。q 正定。',
    explanation: ['2x² + 4xy + 5y² = 2(x+y)² + 3y²，换元 u = x+y、v = y 可逆。', '对称矩阵 A = [[2,2],[2,5]] 的特征多项式为 λ² − 7λ + 6。特征值 1、6 对应 (−2,1)、(1,2)，其点积为 0，各自长度为 √5。', '以两单位向量为 Q 的列，得 QᵀAQ = diag(1,6)，从而 q = s² + 6t²。两种可逆换元的结果都只含正系数的平方项，故 q 正定。'],
    rubric: ['配方正确并给出可逆换元。', '求出正确的特征值和单位正交特征向量。', '写出对应的正交换元、标准形和正定性判断。'],
    mistakes: '配方使用一般可逆换元，平方项的系数不必等于特征值。正交换元得到的系数等于特征值。',
  },
  {
    id: 'a-linear', chapter: 'advanced', topic: '线性变换与矩阵', title: '检查映射是否保留线性组合', type: 'concept',
    prompt: '下列 ℝ² → ℝ² 的映射中，哪一个是线性的？',
    choices: ['T(x,y) = (x + 1,y)', 'T(x,y) = (xy,0)', 'T(x,y) = (|x|,|y|)', 'T(x,y) = (x−y,x+y)'], correct: 3,
    hints: ['从矩阵乘以 (x,y)ᵀ 看哪些形式可写出。', '经过原点只是线性的必要条件。'],
    answer: 'T(x,y) = (x−y,x+y) 是线性的。',
    explanation: ['第四项可写作 [[1,−1],[1,1]](x,y)ᵀ，矩阵乘法保加法及数乘。', '第一项把 0 映射到 (1,0)。第二项在输入倍乘 2 时第一分量变为 4 倍。第三项对负数倍不保持数乘。'],
    mistakes: '单独检验 T(0) = 0 无法证明线性。',
  },
  {
    id: 'a-svd', chapter: 'advanced', topic: '奇异值的几何意义', title: '负号与奇异值', type: 'concept',
    prompt: 'A = diag(3,−2) 把单位圆变成一个椭圆。该椭圆两条半轴的长度分别是多少？',
    choices: ['3 和 −2', '9 和 4', '3 和 2', '√3 和 √2'], correct: 2,
    hints: ['看 A 对相互正交的两个标准基向量的作用。', '奇异值是 AᵀA 的特征值的非负平方根。'],
    answer: '半轴长度是 3 和 2。',
    explanation: ['e₁、e₂ 分别映为 (3,0)、(0,−2)，长度是 3、2。第二个方向反向来自 −2 的符号。', 'AᵀA = diag(9,4)，对应奇异值 √9 = 3、√4 = 2。'],
    mistakes: '奇异值不能为负。一般矩阵的奇异值要从 AᵀA 求取，不能直接对特征值取绝对值。',
  },
  {
    id: 'a-projection', chapter: 'advanced', topic: '正交投影', title: '求三维向量在一条直线上的投影', type: 'calculation',
    prompt: '将 v = (2,1,3) 正交投影到由 u = (1,−1,2) 张成的直线。求投影向量。',
    input: 'vector', expected: [7/6,-7/6,7/3],
    hints: ['写投影 p = cu。', '解 (v − cu)·u = 0。'],
    answer: 'p = (7/6, −7/6, 7/3)。',
    explanation: ['v·u = 2 − 1 + 6 = 7，u·u = 1+1+4 = 6。', '使残差正交的系数 c = 7/6，乘以 u 得到所求投影向量。', '残差 v−p = (5/6,13/6,2/3)，与 u 的内积为 5/6 − 13/6 + 4/3 = 0。'],
    mistakes: '投影系数和投影向量是两种不同的结果。只有方向已经单位化时，才可省去分母。',
  },
  {
    id: 'a-fit', chapter: 'advanced', topic: '最小二乘直线', title: '用三个点拟合一条直线', type: 'calculation',
    prompt: '用最小二乘法为 (0,1)、(1,2)、(2,2) 拟合 y = a + bx，输入 (a,b)。目标为最小化这三个点的纵向残差平方和。',
    input: 'vector', expected: [7/6,1/2],
    hints: ['设计矩阵 X 的各行是 (1,0)、(1,1)、(1,2)。', '先算 XᵀX 与 Xᵀy，然后解正规方程。'],
    answer: 'a = 7/6，b = 1/2。',
    explanation: ['XᵀX = [[3,3],[3,5]]，Xᵀy = (5,6)。', '两式分别是 3a+3b=5 和 3a+5b=6。后式减前式得 b=1/2，回代得 a=7/6。', '残差依次为 −1/6、1/3、−1/6，与 X 的两列正交。X 的两列独立，所以系数唯一。'],
    mistakes: '题目最小化纵向残差平方和。点到拟合直线的垂直距离对应其他拟合问题。',
  },
  {
    id: 'a-proof', chapter: 'advanced', topic: '最小二乘与正交条件', title: '证明残差的正交性为何充分', type: 'proof',
    prompt: '对实矩阵 A 和向量 b，设 Aᵀ(b − Ax̂) = 0。证明 x̂ 使 ‖b − Ax‖² 最小，并说明何时最小二乘系数唯一。',
    hints: ['把任意 x 写成 x̂ + h。', '平方展开，利用残差与像空间正交消去交叉项。'],
    answer: '‖b−A(x̂+h)‖² = ‖b−Ax̂‖² + ‖Ah‖²。等号成立当且仅当 h ∈ ker A，所以 x̂ 唯一等价于 A 列满秩。',
    explanation: ['令 r = b−Ax̂。由于 Aᵀr=0，对任意 h 都有 rᵀAh = 0。', '平方展开 ‖r−Ah‖² 得 ‖r‖²+‖Ah‖²，因而最小值在 h=0 处取得。', '所有与 x̂ 同样好的解恰为 x̂ + ker A。核只含零向量时才有唯一系数。'],
    rubric: ['利用 Aᵀr = 0 证明交叉项消失。', '用平方恒非负证明全局最小。', '写出等号条件和系数唯一条件。'],
    mistakes: 'A 列相关时也存在最小二乘拟合，拟合向量 Ax̂ 仍唯一。多个系数可产生同一拟合向量。',
  },
  {
    id: 'a-rank-one', chapter: 'advanced', topic: '秩一矩阵的奇异值分解', title: '从外积分离伸缩与方向', type: 'synthesis',
    prompt: 'A = [[1,2],[2,4],[−1,−2]]。求 A 的唯一非零奇异值及一对对应单位奇异向量，并指出哪些输入被映成零向量。',
    hints: ['令 u = (1,2,−1)、v = (1,2)，验证 A = uvᵀ。', '分别将 u、v 除以长度，观察剩余的标量因子。'],
    answer: 'σ = √30。一对左、右奇异向量分别为 (1,2,−1)/√6 与 (1,2)/√5。ker A = span{(2,−1)}。',
    explanation: ['A 的两列分别为 u 和 2u，所以 A = uvᵀ。', '设 û = u/√6、v̂ = v/√5，则 A = √30 ûv̂ᵀ。验证 Av̂ = √30 û、Aᵀû = √30 v̂。', '当且仅当 vᵀx = 0 时 Ax = 0，故核由 (2,−1) 张成。由于 A 秩为 1，只存在一个非零奇异值。'],
    rubric: ['写出正确的秩一外积。', '计算 σ 并验证一对对应的单位奇异向量。', '给出核并解释只有一个非零奇异值。'],
    mistakes: '左奇异向量在 ℝ³，右奇异向量在 ℝ²。将一对单位向量同时变号仍然给出原矩阵。',
  },
];

const lessonLinks = {
  'd-sign': 'det-properties', 'd-shape': 'det-definition', 'd-cofactor': 'det-cofactor',
  'd-rows': 'det-properties', 'd-proof': 'cramer', 'd-cramer': 'cramer',
  'm-shape': 'matrix-arithmetic', 'm-transpose': 'matrix-transpose', 'm-inverse': 'matrix-inverse',
  'm-rank': 'matrix-rank', 'm-elementary': 'matrix-elementary', 'm-block': 'matrix-blocks',
  'v-coordinates': 'vector-basis', 'v-space': 'vector-space', 'v-span': 'vector-rank',
  'v-change': 'vector-basis', 'v-unique': 'vector-independence', 'v-family': 'vector-combination',
  's-rank': 'system-consistency', 's-contradiction': 'system-consistency', 's-gauss': 'system-gauss',
  's-kernel': 'system-homogeneous', 's-proof': 'system-general', 's-family': 'system-general',
  'e-zero': 'eigen-definition', 'e-repeat': 'eigen-diagonal', 'e-values': 'eigen-definition',
  'e-power': 'eigen-symmetric', 'e-proof': 'eigen-similarity', 'e-orthogonal': 'eigen-symmetric',
  'i-zero': 'inner-product', 'i-sign': 'quadratic-positive', 'i-schmidt': 'gram-schmidt',
  'i-matrix': 'quadratic-matrix', 'i-proof': 'quadratic-positive', 'i-reduce': 'quadratic-reduction',
  'a-linear': 'linear-map', 'a-svd': 'svd', 'a-projection': 'projection',
  'a-fit': 'least-squares', 'a-proof': 'least-squares', 'a-rank-one': 'svd',
};

for (const question of questions) question.lesson = lessonLinks[question.id];

const exams = [
  {
    id: 'midterm', title: '期中模拟', minutes: 75,
    description: '第 1–4 章，共 12 道原创题。覆盖行列式、矩阵、向量空间与方程组。',
    questionIds: ['d-sign','m-shape','v-space','s-rank','d-cofactor','m-inverse','v-change','s-gauss','s-kernel','d-proof','m-elementary','v-family'],
  },
  {
    id: 'final', title: '期末综合模拟', minutes: 105,
    description: '第 1–6 章，共 15 道原创题。应用与进阶为选学内容，可在第 7 章单独练习。',
    questionIds: ['d-shape','m-transpose','v-coordinates','s-contradiction','e-repeat','i-sign','d-rows','m-rank','v-span','s-family','e-values','i-schmidt','e-proof','i-proof','i-reduce'],
  },
];

const openToClose = { '(': ')', '[': ']', '{': '}' };
const closeBrackets = new Set(Object.values(openToClose));
const parameterName = /^[A-Za-zα-ωΑ-Ω](?:_?\d+)?$/u;
const knownResults = /^(?:[A-Za-zα-ωΑ-Ω](?:[\d_]*|\s*\^\{?[-\d]+\}?)|(?:det|rank)\s*\(?\s*[A-Za-z]\s*\)?)$/iu;

function normalizeText(raw) {
  return String(raw)
    .replaceAll('ᵀ', '^T')
    .replaceAll('⁻¹', '^-1')
    .replaceAll('²', '^2')
    .replaceAll('³', '^3')
    .normalize('NFKC')
    .replace(/[−–—﹣]/g, '-')
    .replace(/[、]/g, ',')
    .replace(/[⁄∕÷]/g, '/')
    .replace(/[×·⋅]/g, '*')
    .replaceAll('\r\n', '\n')
    .replace(/\\(?:left|right)/g, '')
    .replace(/\\begin\{(?:p|b|B)?matrix\}|\\end\{(?:p|b|B)?matrix\}/g, '')
    .replace(/\\(?:d|t)?frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))')
    .replace(/\\sqrt\{([^{}]+)\}/g, 'sqrt($1)')
    .replace(/\\mathbb\{R\}/g, 'R')
    .replace(/\\in\b/g, '∈')
    .replaceAll('\\\\', ';')
    .replaceAll('&', ',')
    .trim()
    .replace(/。$/u, '');
}

// A safe, bounded arithmetic parser. Coefficients form affine expressions so the
// same parser can read both numeric cells and coordinates of solution families.
function readAffine(source, allowParameters = false) {
  const tokens = [];
  const token = /\s*(?:(\d+(?:\.\d*)?|\.\d+)([eE][+-]?\d+)?|([A-Za-zα-ωΑ-Ω][A-Za-zα-ωΑ-Ω_0-9]*)|([+\-*/^()√]))/uy;
  const input = source.trim();
  while (token.lastIndex < input.length) {
    const match = token.exec(input);
    if (!match || tokens.length >= 96) return null;
    tokens.push(match[1] ? Number(match[1] + (match[2] || '')) : match[3] || match[4]);
  }
  let index = 0;
  const numeric = constant => ({constant, terms: new Map()});
  const next = () => tokens[index];

  function atom() {
    const current = tokens[index++];
    if (typeof current === 'number') return numeric(current);
    if (current === '(') {
      const value = sum();
      if (tokens[index++] !== ')') throw new Error('Parentheses');
      return value;
    }
    if (current === '√' || current === 'sqrt') {
      const value = atom();
      if (value.terms.size || value.constant < 0) throw new Error('Non-real or variable square root');
      return numeric(Math.sqrt(value.constant));
    }
    if (current === 'pi' || current === 'π') return numeric(Math.PI);
    if (allowParameters && typeof current === 'string' && parameterName.test(current)) {
      return {constant: 0, terms: new Map([[current, 1]])};
    }
    throw new Error('Unreadable expression');
  }

  function power() {
    const base = atom();
    if (next() !== '^') return base;
    index++;
    const exponent = unary();
    if (exponent.terms.size) throw new Error('Variable exponent');
    if (!base.terms.size) return numeric(base.constant ** exponent.constant);
    if (exponent.constant === 0) return numeric(1);
    if (exponent.constant === 1) return base;
    throw new Error('Nonlinear power');
  }

  function unary() {
    if (next() === '+' || next() === '-') {
      const sign = tokens[index++];
      return scaled(unary(), sign === '-' ? -1 : 1);
    }
    return power();
  }

  function product() {
    let value = unary();
    while (index < tokens.length) {
      const operator = next();
      if (operator === '*' || operator === '/') {
        index++;
        const right = unary();
        if (operator === '/') {
          if (right.terms.size || right.constant === 0) throw new Error('Invalid divisor');
          value = scaled(value, 1 / right.constant);
        } else {
          value = multiplyAffine(value, right);
        }
      } else if (operator === '(' || operator === '√' || operator === 'sqrt'
        || (typeof operator === 'string' && parameterName.test(operator))) {
        value = multiplyAffine(value, unary());
      } else {
        break;
      }
    }
    return value;
  }

  function sum() {
    let value = product();
    while (next() === '+' || next() === '-') {
      const sign = tokens[index++];
      value = addAffine(value, scaled(product(), sign === '-' ? -1 : 1));
    }
    return value;
  }

  try {
    const result = sum();
    return index === tokens.length && finiteAffine(result) ? result : null;
  } catch {
    return null;
  }
}

function finiteAffine(value) {
  return Number.isFinite(value.constant) && [...value.terms.values()].every(Number.isFinite);
}

function scaled(value, factor) {
  if (!Number.isFinite(factor) || !finiteAffine(value)) throw new Error('Nonfinite coefficient');
  const terms = new Map();
  for (const [name, coefficient] of value.terms) {
    const product = factor * coefficient;
    if (product !== 0) terms.set(name, product);
  }
  return {constant: value.constant * factor, terms};
}

function addAffine(left, right) {
  if (!finiteAffine(left) || !finiteAffine(right)) throw new Error('Nonfinite coefficient');
  const terms = new Map(left.terms);
  for (const [name, coefficient] of right.terms) {
    const sum = (terms.get(name) || 0) + coefficient;
    if (sum === 0) terms.delete(name);
    else terms.set(name, sum);
  }
  return {constant: left.constant + right.constant, terms};
}

function multiplyAffine(left, right) {
  if (left.terms.size && right.terms.size) throw new Error('Nonlinear product');
  return left.terms.size ? scaled(left, right.constant) : scaled(right, left.constant);
}

// Return only top-level bracket pairs. Nested pairs stay in the associated group.
function topGroups(text) {
  const stack = [];
  const groups = [];
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (openToClose[char]) stack.push([i, openToClose[char]]);
    else if (closeBrackets.has(char)) {
      const opened = stack.pop();
      if (!opened || opened[1] !== char) return null;
      if (!stack.length) groups.push([opened[0], i]);
    }
  }
  return stack.length ? null : groups;
}

function splitTop(text, delimiters, accept = () => true, keepDelimiter = false) {
  const groups = topGroups(text);
  if (!groups) return null;
  const parts = [];
  let start = 0;
  let group = 0;
  for (let i = 0; i < text.length; i++) {
    if (groups[group]?.[0] === i) {
      i = groups[group++][1];
    } else if (delimiters.includes(text[i]) && accept(text, i)) {
      parts.push(text.slice(start, i).trim());
      start = keepDelimiter ? i : i + 1;
    }
  }
  parts.push(text.slice(start).trim());
  return parts;
}

function unwrap(text) {
  const groups = topGroups(text);
  return groups?.length === 1 && groups[0][0] === 0 && groups[0][1] === text.length - 1
    ? text.slice(1, -1).trim()
    : null;
}

function dropResultLabel(text) {
  const equals = splitTop(text, '=');
  if (equals?.length !== 2) return text;
  const left = equals[0];
  if (knownResults.test(left)) return equals[1];
  const names = unwrap(left.replace(/\^\{?T\}?$/i, ''))?.split(',');
  if (names?.length && names.every(name => /^[A-Za-z][\d_]*$/.test(name.trim()))) return equals[1];
  return text;
}

function readRow(text, allowParameters) {
  const unwrapped = unwrap(text);
  const body = unwrapped ?? text;
  const cells = splitTop(body, ',;\n');
  if (!cells?.length || cells.some(cell => cell === '')) return null;
  if (cells.length === 1) {
    const words = body.trim().split(/\s+/);
    if (words.length > 1 && words.every(word => /^[-+]?(?:\d+\.?\d*|\.\d+)(?:\/[-+]?(?:\d+\.?\d*|\.\d+))?$/.test(word))) {
      const numbers = words.map(word => readAffine(word));
      return numbers.every(Boolean) ? numbers : null;
    }
  }
  const values = cells.map(cell => readAffine(cell, allowParameters));
  return values.every(Boolean) ? values : null;
}

function transpose(rows) {
  return rows[0].map((_, column) => rows.map(row => row[column]));
}

function readMatrix(text, allowParameters = false) {
  const transposeMark = /\^\{?T\}?$/i;
  const isTransposed = transposeMark.test(text.trim());
  const source = text.trim().replace(transposeMark, '').trim();
  const body = (unwrap(source) ?? source).replace(/[,;]\s*\n\s*/g, match => match.trim());
  const chunks = splitTop(body, ',;\n');
  if (!chunks?.length || chunks.some(chunk => chunk === '')) return null;
  let rows;
  if (chunks.every(chunk => unwrap(chunk) !== null) && chunks.some(chunk => splitTop(unwrap(chunk), ',;\n')?.length > 1)) {
    rows = chunks.map(chunk => readRow(chunk, allowParameters));
  } else {
    rows = splitTop(body, ';\n')?.map(chunk => readRow(chunk, allowParameters));
  }
  if (!rows?.length || rows.some(row => !row) || !rows.every(row => row.length === rows[0].length)) return null;
  return isTransposed ? transpose(rows) : rows;
}

function readFactoredMatrix(text, allowParameters = false) {
  const direct = readMatrix(text, allowParameters);
  if (direct) return direct;
  const groups = topGroups(text);
  if (!groups) return null;
  for (const [start, end] of groups) {
    if (start === 0 && end === text.length - 1) continue;
    const matrix = readMatrix(text.slice(start, end + 1), allowParameters);
    if (!matrix || matrix.length * matrix[0].length < 2) continue;
    const prefix = text.slice(0, start).trim().replace(/\*\s*$/, '').trim();
    const rawSuffix = text.slice(end + 1).trim();
    const transposeMark = /^\^\{?T\}?/i;
    const suffix = rawSuffix.replace(transposeMark, '').replace(/^\s*\*/, '').trim();
    const left = readAffine(prefix === '+' ? '1' : prefix === '-' ? '-1' : prefix || '1', allowParameters);
    const right = readAffine(suffix.startsWith('/') ? `1${suffix}` : suffix || '1', allowParameters);
    if (!left || !right) continue;
    try {
      const factor = multiplyAffine(left, right);
      const scaledMatrix = matrix.map(row => row.map(cell => multiplyAffine(cell, factor)));
      if (scaledMatrix.every(row => row.every(finiteAffine))) {
        return transposeMark.test(rawSuffix) ? transpose(scaledMatrix) : scaledMatrix;
      }
    } catch {
      return null;
    }
  }
  return null;
}

function readVector(text, allowParameters = false) {
  const matrix = readFactoredMatrix(text, allowParameters);
  return matrix && (matrix.length === 1 || matrix[0].length === 1) ? matrix.flat() : null;
}

function readNamedCoordinates(text) {
  const entries = splitTop(text, ',;\n');
  if (!entries || entries.length < 2) return null;
  const coordinates = Object.create(null);
  for (const entry of entries) {
    const match = /^([xyz]|x_?[1-9]\d*)\s*=\s*(.+)$/i.exec(entry);
    if (!match) return null;
    const name = match[1].toLowerCase().replace('_', '');
    if (coordinates[name]) return null;
    coordinates[name] = readAffine(match[2], true);
    if (!coordinates[name]) return null;
  }
  const named = 'xyz'.slice(0, entries.length).split('');
  const indexed = Array.from({length: entries.length}, (_, index) => `x${index + 1}`);
  for (const names of [named, indexed]) {
    if (entries.length === names.length && names.every(name => coordinates[name])) return names.map(name => coordinates[name]);
  }
  return null;
}

function withoutRealParameterDeclaration(text) {
  const trimmed = text.replace(/\s*[)）]\s*$/, '');
  const suffix = /(?:[,;]|\s|\()(?:\s*(?:其中|参数)\s*)?\s*([A-Za-zα-ωΑ-Ω][\d_]*(?:\s*[,、]\s*[A-Za-zα-ωΑ-Ω][\d_]*)*)\s*(?:∈\s*R|(?:为|均为)\s*(?:任意)?实数)\s*$/u.exec(trimmed);
  return suffix ? trimmed.slice(0, suffix.index).trim().replace(/[,;]\s*$/, '').trim() : text;
}

function readFamily(text, dimension) {
  const source = withoutRealParameterDeclaration(text);
  let components = readNamedCoordinates(unwrap(source) ?? source);
  if (!components) {
    const body = dropResultLabel(source);
    components = readVector(body, true);
    if (!components || components.length !== dimension) {
      const terms = splitTop(body, '+-', (value, index) => index > 0 && !/\s*[/*^(+\-]\s*$/.test(value.slice(0, index))
        && !/[0-9][eE]$/.test(value.slice(0, index)), true);
      if (!terms || terms.length < 2) return components ? describeFamily(components) : null;
      const vectors = terms.map(term => readVector(term, true));
      if (vectors.some(vector => !vector || vector.length !== dimension)) return null;
      try {
        components = vectors.reduce((acc, vector) => acc.map((component, index) => addAffine(component, vector[index])));
      } catch {
        return null;
      }
    }
  }
  return describeFamily(components);
}

function describeFamily(components) {
  if (!components.every(finiteAffine)) return null;
  const names = new Set(components.flatMap(component => [...component.terms.keys()]));
  return {
    point: components.map(component => component.constant),
    directions: [...names].map(name => components.map(component => component.terms.get(name) || 0)),
  };
}

function readSpan(text, dimension) {
  const source = dropResultLabel(text).replace(/^\s*(?:span|张成)\s*/i, '').trim();
  const body = unwrap(source) ?? source;
  const entries = splitTop(body, ',;\n');
  if (entries?.length === 1 && entries[0] === '') return [];
  if (entries?.length && entries.every(entry => entry && unwrap(entry.replace(/\^\{?T\}?$/i, '').trim()) !== null)) {
    const vectors = entries.map(entry => readVector(entry)?.map(cell => cell.constant));
    if (vectors.every(Boolean)) return vectors;
  }
  const vector = readVector(source);
  if (vector?.length === dimension) return [vector.map(cell => cell.constant)];
  const family = readFamily(text, dimension);
  if (family && family.point.every(value => value === 0)) return family.directions;
  return null;
}

function numericallyEqual(left, right) {
  return Math.abs(left - right) <= 1e-8 * Math.max(1, Math.abs(left), Math.abs(right));
}

function dot(left, right) {
  return left.reduce((sum, value, index) => sum + value * right[index], 0);
}

function unit(vector) {
  const scale = Math.max(...vector.map(Math.abs));
  if (!scale) return vector;
  const scaled = vector.map(value => value / scale);
  const length = Math.hypot(...scaled);
  return scaled.map(value => value / length);
}

function orthogonalResidual(vector, basis) {
  let residual = vector;
  // Re-orthogonalize once to keep the residual stable under rounding.
  for (let pass = 0; pass < 2; pass++) {
    for (const direction of basis) {
      const projection = dot(residual, direction);
      residual = residual.map((value, index) => value - projection * direction[index]);
    }
  }
  return residual;
}

function orthonormalBasis(vectors) {
  const basis = [];
  let uncertain = false;
  for (const vector of vectors) {
    const residual = orthogonalResidual(unit(vector), basis);
    const length = Math.hypot(...residual);
    if (length >= 1e-7) basis.push(unit(residual));
    else if (length > 1e-12) uncertain = true;
  }
  return {basis, uncertain};
}

function compareSpans(actual, expected, dimension) {
  if (!actual.every(vector => vector.length === dimension)) return 'incorrect';
  const left = orthonormalBasis(actual);
  const right = orthonormalBasis(expected);
  if (left.uncertain || right.uncertain) return 'review';
  if (left.basis.length !== right.basis.length) return 'incorrect';
  const distance = Math.max(0, ...left.basis.map(vector => Math.hypot(...orthogonalResidual(vector, right.basis))));
  if (distance <= 1e-12) return 'correct';
  return distance < 1e-7 ? 'review' : 'incorrect';
}

function compareFamilies(actual, expected) {
  if (actual.point.length !== expected.point.length) return 'incorrect';
  if (actual.point.some(value => Math.abs(value) > 1e12)) return 'review';
  const spans = compareSpans(actual.directions, expected.directions, expected.point.length);
  if (spans !== 'correct') return spans;
  const basis = orthonormalBasis(expected.directions).basis;
  const offset = actual.point.map((value, index) => value - expected.point[index]);
  const distance = Math.hypot(...orthogonalResidual(offset, basis));
  if (distance <= 1e-10 * Math.max(1, Math.hypot(...offset))) return 'correct';
  return distance <= 1e-8 * Math.max(1, Math.hypot(...offset)) ? 'review' : 'incorrect';
}

const gradingMessages = {
  correct: '答案正确，数学上等价的写法也计为正确。',
  incorrect: '结果与参考答案不一致。可在交卷后查看分步解析。',
  review: '当前写法或数值精度需要核对。请结合参考答案和评分要点自评。',
  empty: '还未填写答案。',
};

function gradeAnswer(question, raw) {
  const result = (status, message = gradingMessages[status]) => ({status, message});
  if (raw === null || raw === undefined || String(raw).trim() === '') return result('empty');
  if (question.choices) {
    const label = String(raw).trim();
    const index = /^[A-Z]$/i.test(label) ? label.toUpperCase().charCodeAt(0) - 65 : /^\d+$/.test(label) ? Number(label) : -1;
    if (index < 0 || index >= question.choices.length) return result('review');
    return result(index === question.correct ? 'correct' : 'incorrect');
  }
  if (!question.input) return result('review', '查看参考答案和评分要点后自评。');
  const input = normalizeText(raw);
  if (input.length > 1200) return result('review');
  const text = dropResultLabel(input);
  const expected = question.expected;
  if (question.input === 'scalar') {
    const value = readAffine(text)?.constant;
    if (value === undefined) return result('review');
    return result(numericallyEqual(value, expected) ? 'correct' : 'incorrect');
  }
  if (question.input === 'vector') {
    const values = readVector(text)?.map(cell => cell.constant);
    if (!values) return result('review');
    const equal = values.length === expected.length && values.every((value, index) => numericallyEqual(value, expected[index]));
    return result(equal ? 'correct' : 'incorrect');
  }
  if (question.input === 'matrix') {
    const rows = readFactoredMatrix(text)?.map(row => row.map(cell => cell.constant));
    if (!rows) return result('review');
    const equal = rows.length === expected.length && rows.every((row, i) =>
      row.length === expected[i].length && row.every((value, j) => numericallyEqual(value, expected[i][j])));
    return result(equal ? 'correct' : 'incorrect');
  }
  if (question.input === 'span') {
    const span = readSpan(input, expected[0].length);
    return result(span ? compareSpans(span, expected, expected[0].length) : 'review');
  }
  if (question.input === 'family') {
    const family = readFamily(input, expected.point.length);
    return result(family ? compareFamilies(family, expected) : 'review');
  }
  return result('review');
}

return { questions, exams, gradeAnswer };
})();
