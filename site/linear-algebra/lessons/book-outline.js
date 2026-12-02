const bookMapModule = (() => {
const book = {
  title: '线性代数与几何（第2版）',
  author: '刘吉佑、莫骄 编',
  publisher: '北京邮电大学出版社',
  year: 2018,
  isbn: '978-7-5635-5587-1',
  pdfPages: 239,
};

// 页码采用书页右下角或左下角印刷数字。同一印刷页有时包含相邻两节。
const readingSections = [
  {
    id: 'book-det-definition', chapters: ['det'],
    title: '二、三阶行列式、排列与 n 阶行列式', reference: '§1.1–§1.3', start: 1, end: 8,
    notes: '从二元方程组消元中出现的公共分母进入，再用排列的逆序数理解 n 阶公式的符号。',
    lessons: ['det-definition'],
  },
  {
    id: 'book-det-expansion', chapters: ['det'],
    title: '行列式的性质与展开定理', reference: '§1.4–§1.5', start: 8, end: 23,
    notes: '对照倍加、换行和提取公因子对行列式的不同影响，再用展开定理核对低阶计算。',
    lessons: ['det-properties', 'det-cofactor'],
  },
  {
    id: 'book-cramer', chapters: ['det', 'system'],
    title: '克拉默法则', reference: '§1.6', start: 23, end: 26,
    notes: '把替换系数列的公式与二元消元的结果对照，记清必须先检查方阵的行列式。',
    lessons: ['cramer', 'system-consistency'],
  },
  {
    id: 'book-matrix-arithmetic', chapters: ['matrix'],
    title: '矩阵的概念与运算', reference: '§2.1–§2.2', start: 32, end: 44,
    notes: '按矩阵尺寸检查加法、乘法和转置，并阅读对称矩阵与反对称矩阵的补充内容。',
    lessons: ['matrix-arithmetic', 'matrix-transpose'],
  },
  {
    id: 'book-matrix-inverse', chapters: ['matrix'],
    title: '逆矩阵', reference: '§2.3', start: 44, end: 49,
    notes: '把逆矩阵的定义、可逆判据和求逆过程放在一起阅读，理解伴随矩阵公式适用于什么情形。',
    lessons: ['matrix-inverse'],
  },
  {
    id: 'book-matrix-row', chapters: ['matrix', 'system'],
    title: '矩阵的秩与初等变换、初等矩阵', reference: '§2.4–§2.5', start: 49, end: 59,
    notes: '比较用非零子式定义秩与用消元计算秩，连通初等操作、增广矩阵和左乘初等矩阵。',
    lessons: ['matrix-rank', 'matrix-elementary', 'system-gauss'],
  },
  {
    id: 'book-matrix-blocks', chapters: ['matrix'],
    title: '矩阵的分块法', reference: '§2.6', start: 59, end: 65,
    notes: '用分块尺寸检查块乘法，进而理解对角分块为何可以分别求逆。',
    lessons: ['matrix-blocks'],
  },
  {
    id: 'book-space-vector', chapters: ['vector', 'advanced'],
    title: '向量及其线性运算', reference: '§3.1', start: 72, end: 79,
    notes: '从空间箭头连接坐标表示与线性组合，区分有符号的投影分量和投影向量。',
    lessons: ['vector-combination', 'projection'],
  },
  {
    id: 'book-vector-products', chapters: ['vector', 'det', 'inner'],
    title: '向量的数量积、向量积、混合积', reference: '§3.2', start: 79, end: 85,
    notes: '用功、力矩、面积和体积区分三种运算。三重积可写成三阶行列式，换序可能改变符号。',
    lessons: ['inner-product', 'det-definition', 'vector-independence'],
  },
  {
    id: 'book-planes-lines', chapters: ['vector', 'system', 'advanced'],
    title: '平面及其方程、空间直线的方程', reference: '§3.3–§3.4', start: 85, end: 92,
    notes: '由点和法向量写平面方程，用方向向量参数化直线，再从联立方程或正交投影求交线和距离。',
    lessons: ['vector-space', 'system-consistency', 'system-general', 'projection'],
  },
  {
    id: 'book-vector-independence', chapters: ['vector', 'matrix'],
    title: 'n 维向量、线性相关性与向量组的秩', reference: '§4.1–§4.4', start: 97, end: 112,
    notes: '区分单个向量、向量组和张成空间。借助判定定理和矩阵消元寻找极大线性无关组。',
    lessons: ['vector-combination', 'vector-independence', 'vector-rank', 'matrix-rank'],
  },
  {
    id: 'book-vector-space', chapters: ['vector'],
    title: '向量空间', reference: '§4.5', start: 112, end: 114,
    notes: '先辨认一个集合是否构成向量空间，再用基表达空间中的向量并读出维数。',
    lessons: ['vector-space', 'vector-basis'],
  },
  {
    id: 'book-systems', chapters: ['system'],
    title: '齐次与非齐次线性方程组', reference: '§5.1–§5.2', start: 119, end: 129,
    notes: '从基础解系进入自由变量，再把非齐次通解写成一个特解加齐次通解。',
    lessons: ['system-gauss', 'system-consistency', 'system-homogeneous', 'system-general'],
  },
  {
    id: 'book-eigen', chapters: ['eigen'],
    title: '特征值与特征向量、方阵的相似化简', reference: '§6.1–§6.2', start: 133, end: 143,
    notes: '把找特征方向化为齐次方程组，并用独立特征向量的个数判断相似对角化。',
    lessons: ['eigen-definition', 'eigen-similarity', 'eigen-diagonal'],
  },
  {
    id: 'book-orthogonal-basis', chapters: ['inner', 'advanced'],
    title: '标准正交基', reference: '§7.1', start: 148, end: 154,
    notes: '用施密特法逐次减去正交分量，再联系标准正交基、正交矩阵和长度不变性。',
    lessons: ['inner-product', 'gram-schmidt', 'projection'],
  },
  {
    id: 'book-symmetric-eigen', chapters: ['eigen', 'inner'],
    title: '实对称矩阵的对角化', reference: '§7.2', start: 154, end: 158,
    notes: '把实对称矩阵的正交特征基与一般相似对角化对照，理解二次型为什么可以沿主轴化简。',
    lessons: ['eigen-symmetric', 'quadratic-reduction'],
  },
  {
    id: 'book-quadratic-forms', chapters: ['inner'],
    title: '实二次型的标准形、规范形及正定性', reference: '§7.3–§7.5', start: 158, end: 169,
    notes: '核对交叉项系数、合同变换和标准形，比较配方、特征值与主子式判据的使用条件。',
    lessons: ['quadratic-matrix', 'quadratic-reduction', 'quadratic-positive'],
  },
  {
    id: 'book-surfaces', chapters: ['inner', 'advanced'],
    title: '空间曲面及其方程、二次曲面及其分类', reference: '§8.1–§8.2', start: 174, end: 181,
    notes: '结合柱面、旋转曲面和截痕读空间形状。带一次项时，先正交化二次部分，再按需要平移。',
    lessons: ['quadratic-matrix', 'quadratic-reduction', 'quadratic-positive'],
  },
  {
    id: 'book-space-curves', chapters: ['advanced'],
    title: '空间曲线及其方程', reference: '§8.3', start: 182, end: 183,
    notes: '对照曲面交线与参数方程两种写法，并用螺旋线理解空间曲线如何投影到坐标面。',
    lessons: ['linear-map', 'projection'],
  },
  {
    id: 'book-linear-space', chapters: ['vector', 'eigen'],
    title: '线性空间、基与坐标、基变换与坐标变换', reference: '§9.1–§9.3', start: 187, end: 193,
    notes: '把实数组推广到抽象线性空间。用过渡矩阵区分换基与改变向量本身。',
    lessons: ['vector-space', 'vector-basis', 'eigen-similarity'],
  },
  {
    id: 'book-linear-map', chapters: ['advanced', 'matrix', 'eigen'],
    title: '线性变换的概念、基本性质与矩阵表示', reference: '§9.4–§9.5', start: 193, end: 198,
    notes: '从保加法和保数乘的条件推出矩阵表示，并比较同一变换在不同基下的矩阵。',
    lessons: ['linear-map', 'matrix-arithmetic', 'eigen-similarity'],
  },
  {
    id: 'book-metric', chapters: ['advanced', 'inner', 'vector'],
    title: '欧氏空间与线性空间的同构', reference: '§9.6–§9.7', start: 198, end: 204,
    notes: '选读度量矩阵，理解非正交基下为什么要用 xᵀGy 算内积，并比较线性同构与保长度变换。',
    lessons: ['inner-product', 'gram-schmidt', 'vector-basis', 'linear-map'],
  },
];

return { book, readingSections };
})();
