(() => {
  "use strict";

  const wiki = (slug) => "https://wiki.byrdocs.org/exam/" + encodeURIComponent(slug) + "/";
  const course = "计算导论与程序设计";
  const archives = [
    { id: "2025-mid", year: "2025–2026", stage: "期中", college: "计算机学院、网络空间安全学院", url: wiki("25-26-1-" + course + "-期中") },
    { id: "2025-final-cs", year: "2025–2026", stage: "期末", college: "计算机学院、网络空间安全学院、未来学院", url: wiki("25-26-1-" + course + "-期末（计算机学院-网络空间安全学院-未来学院）") },
    { id: "2025-final-ic", year: "2025–2026", stage: "期末", college: "信息与通信工程学院", url: wiki("25-26-1-" + course + "-期末（信息与通信工程学院）") },
    { id: "2025-final-ee", year: "2025–2026", stage: "期末", college: "电子工程学院、集成电路学院", url: wiki("25-26-1-" + course + "-期末") },
    { id: "2024-mid", year: "2024–2025", stage: "期中", college: "网络空间安全学院", url: wiki("24-25-1-" + course + "-期中") },
    { id: "2024-final-cs", year: "2024–2025", stage: "期末", college: "计算机学院", url: wiki("24-25-1-" + course + "-期末") },
    { id: "2024-final-security", year: "2024–2025", stage: "期末", college: "网络空间安全学院", url: wiki("24-25-1-" + course + "-期末（网络空间安全学院）") },
    { id: "2023-mid", year: "2023–2024", stage: "期中", college: "国际学院", pdf: true, url: "https://byrdocs.org/?c=test&q=0c10e628e6282462754b765dfddad110" },
  ];
  const c = (...lines) => lines.join("\n");
  const sample = (input, output) => ({ input, output });
  const step = (points, body, code = "") => ({ points, body, code });
  const choice = (number, title, prompt, options, correct, explanation, snippet = "") =>
    ({ number, title, kind: "choice", points: 2, prompt, options, correct, explanation, snippet });
  const fill = (number, title, prompt, answer, explanation, snippet = "") =>
    ({ number, title, kind: "fill", points: 2, prompt, accepted: [answer], explanation, snippet });
  const written = (number, title, prompt, parts, rubric) =>
    ({ number, title, kind: "written", points: 10, prompt, parts, rubric });
  const problem = (number, kind, title, prompt, rest) =>
    ({ number, kind, title, points: kind === "algorithm" ? 50 : 100, prompt, ...rest });

  function paper(id, minutes, subtitle, questions) {
    const origin = archives.find((entry) => entry.id === id);
    return {
      id, type: "past", stage: origin.stage, year: origin.year, college: origin.college,
      title: origin.year + " 学年 " + origin.stage, subtitle, sourceUrl: origin.url,
      minutes, questions: questions.map((q) => ({ ...q, id: id + "-" + q.number })),
    };
  }

  const include = "#include <stdio.h>";
  const gcd = c(
    "int gcd(int a, int b) {",
    "    while (b != 0) {", "        int r = a % b;", "        a = b;", "        b = r;", "    }",
    "    return a;", "}",
  );
  const digitSum = c(
    "int digit_sum(int n) {", "    int sum = 0;", "    while (n > 0) {",
    "        sum += n % 10;", "        n /= 10;", "    }", "    return sum;", "}",
  );
  const judgeOne = (name) => c(
    include, "int " + name + "(int n);", "",
    "int main(void) {", "    int t, x;", '    scanf("%d", &t);', "    while (t-- > 0) {",
    '        scanf("%d", &x);', '        puts(' + name + '(x) ? "YES" : "NO");',
    "    }", "    return 0;", "}",
  );

  const mid2025 = paper("2025-mid", 80, "进制、函数调用、数位和与整除", [
    fill("3", "十进制 89 的多种表示",
      "下列四个写法中，有几个既符合各自的进制规则，又等于十进制 89？填入个数。<br><code>(1011001)<sub>2</sub></code>、<code>(155)<sub>7</sub></code>、<code>(98)<sub>9</sub></code>、<code>(81)<sub>11</sub></code>",
      "3", "二进制是 64+16+8+1。七进制是 49+35+5。十一进制是 88+1。九进制中不能使用数字 9。"),
    choice("6", "整数提升与赋值转换",
      "假定 <code>int</code> 能表示 <code>char</code> 的全部值。以下赋值表达式涉及几次类型转换？",
      ["0 次", "1 次", "2 次", "3 次"], 3,
      "乘法的两个 <code>c</code> 分别提升为 <code>int</code>，再把整数乘积转换成 <code>float</code>。",
      "char c;\nfloat f;\n/* c 已有有效值 */\nf = c * c;"),
    choice("8", "两项中恰有一项为真",
      "<code>A</code>、<code>B</code> 是普通整数表达式。检验它们恰好一真一假的写法是？",
      ["<code>A &amp;&amp; B == 0</code>", "<code>A + B == 1</code>", "<code>(!A + !B) == 1</code>", "<code>A || B == 1</code>"], 2,
      "<code>!</code> 把零变成 1，非零变成 0。恰有一个为假时，两项取反后的和为 1。"),
    fill("9", "计算两层循环的累加值", "执行代码后，<code>sum</code> 最终是多少？",
      "34", "各轮外层循环的增量为 3、4+6、5+7+9，总和 34。",
      c("int sum = 0;", "for (int i = 1; i <= 3; ++i) {",
        "    for (int j = 2; j <= 2 * i; j += 2) {", "        sum += i + j;", "    }", "}")),
    written("8-1", "字符序列转换成整数",
      "键盘输入的是数字字符 1、2、3。用 <code>scanf(\"%d\", &amp;num)</code> 读入到 <code>int num</code>。",
      ["从表示方式与数据类型说说读取前后的区别。", "从左到右读字符 <code>ch</code>，写出把它累积到初值为 0 的 <code>num</code> 的关系式。"],
      [
        step(5, "输入由三个数字字符的编码组成。读入后的 <code>num</code> 是一个 <code>int</code> 对象，存放数值 123。"),
        step(5, "把已有的十进制值左移一位，再加上新数位。三次更新得 1、12、123。", "num = num * 10 + (ch - '0');"),
      ]),
    written("8-3", "嵌套调用的顺序",
      "<code>main</code> 调用 A，A 先调用 B，之后调用 D。B 内部会调用 C。",
      ["分别列出 A、B、C、D 的调用顺序与返回顺序。", "另一个程序调用顺序是 a、b、c、d，返回顺序 a、d、b、c 是否可行？说明理由。"],
      [
        step(5, "调用顺序 A、B、C、D。C 结束后 B 才返回，A 再调用 D。返回顺序 C、B、D、A。"),
        step(5, "不可能。若 d 先于 b 和 c 返回，则 d 进入时 b、c 都在栈内，c 在 b 上方。d 返回后 c 必须先退出。"),
      ]),
    problem("8-4", "algorithm", "回文密码", "如果两个正整数各自正反读相同，并且它们的和也正反读相同，就认为这一对通过校验。",
      {
        parts: [
          "分别给出 <code>isPalindrome</code>、<code>sumPalindrome</code> 的函数原型和参数、返回值的含义。",
          "实现两个函数。<code>sumPalindrome</code> 要调用前者。通过时返回和，失败时返回 -1。",
          "给出 <code>main</code> 的读取、调用与输出流程。",
        ],
        inputFormat: "首行是组数 <code>t</code>（1 到 10），每组两个 1 到 100000 的整数。",
        outputFormat: "每组一行。通过则输出和，否则输出 <code>invalid</code>。",
        samples: [sample("3\n121 202\n121 22\n11 11", "323\ninvalid\n22")],
        rubric: [
          step(10, "<code>int isPalindrome(int n);</code> 接收正整数，判断为真返回 1。"),
          step(10, "<code>int sumPalindrome(int x, int y);</code> 通过返回和，失败返回 -1。"),
          step(10, "反复取个位并构造逆序整数，最后与原值比较。"),
          step(10, "对 x、y 以及二者的和调用判断函数。"),
          step(10, "主函数逐组处理并输出规定格式。"),
        ],
        solutionCode: c(
          include, "int isPalindrome(int n) {", "    int rest = n, reversed = 0;",
          "    while (rest > 0) {", "        reversed = reversed * 10 + rest % 10;",
          "        rest /= 10;", "    }", "    return n == reversed;", "}", "",
          "int sumPalindrome(int x, int y) {", "    int sum = x + y;",
          "    if (isPalindrome(x) && isPalindrome(y) && isPalindrome(sum)) return sum;",
          "    return -1;", "}", "",
          "int main(void) {", "    int t;", '    scanf("%d", &t);', "    while (t-- > 0) {",
          "        int x, y;", '        scanf("%d%d", &x, &y);', "        int answer = sumPalindrome(x, y);",
          '        if (answer < 0) puts("invalid");', '        else printf("%d\\n", answer);',
          "    }", "    return 0;", "}",
        ),
      }),
    problem("6-1", "function", "奇偶位置的数位和",
      "实现 <code>int isOddEvenEqualed(int n)</code>。从个位开始编号，奇数位置的数字和等于偶数位置的数字和时返回 1，其余返回 0。",
      {
        inputFormat: "测试组数小于 10。随后逐组读入可由 <code>int</code> 表示的正整数。",
        outputFormat: "相等输出 <code>YES</code>，否则输出 <code>NO</code>。",
        samples: [sample("3\n132\n471\n1001", "YES\nNO\nYES")],
        driver: judgeOne("isOddEvenEqualed"),
        explanation: "按位交替加减：奇数位加、偶数位减。最终差为 0 时，两边数位和相等。",
        solutionCode: c(
          "int isOddEvenEqualed(int n) {", "    int balance = 0, sign = 1;", "    while (n > 0) {",
          "        balance += sign * (n % 10);", "        sign = -sign;", "        n /= 10;", "    }",
          "    return balance == 0;", "}",
        ),
      }),
    problem("6-2", "function", "质因子与原数的数位和",
      "实现 <code>int isSumOfDigitsEqualed(int n)</code>。取出合数的全部质因子，重复因子照计。若这些因子的十进制数位和加起来等于原数的数位和，返回 1。",
      {
        inputFormat: "首行组数小于 30。每组为一个大于 3、小于 100000 的合数。",
        outputFormat: "满足条件时输出 <code>YES</code>，否则输出 <code>NO</code>。",
        samples: [sample("3\n58\n27\n18", "YES\nYES\nNO")],
        driver: judgeOne("isSumOfDigitsEqualed"),
        explanation: "先保存原数的数位和。每次成功试除就把当前质因子的数位和加入累计，最后别漏掉大于 1 的剩余因子。58 的因子为 2 和 29，两边数位和都是 13。",
        solutionCode: c(
          digitSum, "", "int isSumOfDigitsEqualed(int n) {",
          "    int target = digit_sum(n), total = 0;",
          "    for (int d = 2; d <= n / d; ++d) {", "        while (n % d == 0) {",
          "            total += digit_sum(d);", "            n /= d;", "        }", "    }",
          "    if (n > 1) total += digit_sum(n);", "    return total == target;", "}",
        ),
      }),
    problem("7-1", "program", "同余条件下的最小值",
      "给定下界 <code>n</code>。找出严格大于它的最小整数 <code>x</code>，使 <code>x % 83 == 2</code>、<code>x % 89 == 3</code>、<code>x % 97 == 2</code>。",
      {
        inputFormat: "一行一个整数 n，满足 0 &lt; n &lt; 100000000。",
        outputFormat: "一行输出所求最小整数。",
        samples: [sample("611878", "1328417")],
        explanation: "从第一个大于 n 且模 83 为 2 的数开始，每次增加 83。三个模数互质，同余解的间隔是 83×89×97，找到第一个即可。",
        solutionCode: c(
          include, "int main(void) {", "    int n;", '    scanf("%d", &n);',
          "    int x = n + 1;", "    x += (2 - x % 83 + 83) % 83;",
          "    while (x % 89 != 3 || x % 97 != 2) x += 83;",
          '    printf("%d\\n", x);', "    return 0;", "}",
        ),
      }),
    problem("7-2", "program", "按公约数计数",
      "每组输入若干正整数对。将最大公约数严格大于 100 的对计入结果。<code>0 0</code> 是本组结束标志。",
      {
        inputFormat: "首行组数 1 到 10。之后每组一行，其中的实际数据都是 int 范围内的正整数。",
        outputFormat: "每组一行，输出符合条件的对数。",
        samples: [sample("2\n200 300 220 330 9 27 0 0\n101 202 180 240 0 0", "1\n1")],
        explanation: "读一对就计算一次最大公约数，并当场更新计数。恰等于 100 的对不计入。结束标记要先处理。",
        solutionCode: c(
          include, gcd, "", "int main(void) {", "    int t;", '    scanf("%d", &t);',
          "    while (t-- > 0) {", "        int count = 0;",
          "        for (;;) {", "            int a, b;", '            scanf("%d%d", &a, &b);',
          "            if (a == 0 && b == 0) break;", "            if (gcd(a, b) > 100) ++count;",
          "        }", '        printf("%d\\n", count);', "    }", "    return 0;", "}",
        ),
      }),
    problem("7-3", "program", "最大值和严格次大值",
      "对每组正整数，输出最大值及严格小于最大值的最大整数。输入至少有两个不同的值。",
      {
        inputFormat: "首行组数小于 20。每组先给个数（2 到 1000），随后给出该组正整数，每个不大于 1000000。",
        outputFormat: "每组一行，输出最大值、次大值，以一个空格分隔。",
        samples: [sample("2\n6\n8 8 2 6 7 7\n3\n2 1 2", "8 7\n2 1")],
        explanation: "读到新最大值时，将旧最大值移到次大值。相等时不改次大值。其余新值可以和已有次大值比较。",
        solutionCode: c(
          include, "int main(void) {", "    int t;", '    scanf("%d", &t);', "    while (t-- > 0) {",
          "        int n, largest = 0, second = 0;", '        scanf("%d", &n);',
          "        while (n-- > 0) {", "            int x;", '            scanf("%d", &x);',
          "            if (x > largest) {", "                second = largest;", "                largest = x;",
          "            } else if (x < largest && x > second) {", "                second = x;", "            }",
          "        }", '        printf("%d %d\\n", largest, second);', "    }", "    return 0;", "}",
        ),
      }),
  ]);

  const mid2024 = paper("2024-mid", 55, "进制、表达式、活动记录与闰年算法", [
    choice("2", "比较不同进制的数",
      "以下各数，哪个换成十进制后最小？",
      ["(11001)<sub>2</sub>", "(220)<sub>3</sub>", "(32)<sub>7</sub>", "(28)<sub>9</sub>"], 2,
      "依次为 25、24、23、26。最小为 23。"),
    choice("3", "前缀表达式",
      "原子是一个变量或一个数字。组成复合式时，先放二元运算符，再放两个完整表达式。哪个串满足这种前缀规则？",
      ["<code>b*3-2</code>", "<code>*-+abc</code>", "<code>-*/b5b6</code>", "<code>*8c/8</code>"], 2,
      "第三项可拆成 <code>- ( * ( / b 5 ) b ) 6</code>。其他写法存在缺项、余项或运算符位置不符合规则。"),
    choice("4", "程序与算法",
      "关于算法和程序的关系，哪个判断正确？",
      ["程序可以体现算法的一种具体实现。", "有效算法可以没有任何输出。", "编写算法时不必考虑每一步是否可执行。", "无法终止的循环满足算法的有穷性。"], 0,
      "算法可以用自然语言或伪代码描述，也可以用程序实现。算法通常要求步骤可执行、具有输出且有限步终止。"),
    fill("6", "四个整数的实数平均值",
      "设 <code>a,b,c,d</code> 均为 int，求和不溢出，且平均值不是整数。下列几种计算方式中，几种能保留小数部分？",
      "2", "第 2 种和第 3 种在除法前发生浮点转换。第 1、4 种先做整数除法。",
      c("(a + b + c + d) / 4", "(a + b + c + d) / 4.0",
        "(float)(a + b + c + d) / 4", "(float)((a + b + c + d) / 4)")),
    choice("8", "三个整数中只有一个非零",
      "对于任意整型 <code>a</code>、<code>b</code>、<code>c</code>，用哪个式子判断恰好有一个非零？",
      ["<code>a == 1 || b == 1 || c == 1</code>", "<code>a || b || c</code>", "<code>(a+b+c) == 1</code>", "<code>(!a+!b+!c) == 2</code>"], 3,
      "<code>!x</code> 在 x 为 0 时值为 1。和为 2 说明恰好两个整数为 0。"),
    fill("10", "赋值作为循环条件",
      "以下循环体执行多少次？", "2",
      "条件是赋值表达式，用 b 的值判断真假。检查时 b 依次为 2、1、0，只有前两次进入循环。",
      c("int a = 3, b = 2;", "while ((a = b)) {", "    ++a;", "    --b;", "}")),
    written("8-2", "活动记录适合用栈保存的原因",
      "说明栈的取放规律，并结合 C 程序嵌套函数调用讲清它和活动记录的关系。",
      [], [
        step(4, "栈遵循后进先出。新元素压在栈顶，移除时先弹出栈顶。"),
        step(6, "调用时压入新活动记录。被调用函数先于调用者返回，应先清理它的记录，于是调用和返回顺序与栈一致。"),
      ]),
    written("8-3", "汉字编码需要的空间",
      "为约 3500 个不同汉字设计等长二进制编码。假定每汉字独立占用整数个字节。",
      ["至少需要几个字节表示一个汉字？", "只存 62 万个汉字时共有多少字节？按 1 MiB = 1048576 字节计算，保留两位小数。"],
      [
        step(5, "2<sup>11</sup> = 2048 不够，2<sup>12</sup> = 4096 足够。按整字节分配需要 2 字节。"),
        step(5, "620000×2 = 1240000 字节，即约 1.18 MiB。若用十进制 1 MB = 1000000 字节，则为 1.24 MB。"),
      ]),
    problem("8-4", "algorithm", "闰年与最大公约数",
      "每组给出两个年份。按公历规则，只有两者均为闰年才输出它们的最大公约数，否则输出 <code>no</code>。",
      {
        inputFormat: "先读组数（1 到 9），然后逐组读入两个 1 到 2500 的整数。",
        outputFormat: "每组一行，输出最大公约数或 <code>no</code>。",
        parts: ["写出 <code>isLeapYear</code> 和 <code>gcd</code> 的原型与含义。",
          "分别实现闰年判断与迭代辗转相除。", "实现逐组读入并调用两个函数的主程序。"],
        samples: [sample("3\n2000 2024\n1900 2000\n2020 2024", "8\nno\n4")],
        rubric: [
          step(10, "<code>int isLeapYear(int year);</code> 输入年份，闰年返回 1。"),
          step(10, "<code>int gcd(int a, int b);</code> 输入正整数对，返回最大公约数。"),
          step(10, "400 的倍数是闰年，其他年份须能被 4 整除但不能被 100 整除。"),
          step(10, "反复将 (a,b) 替换成 (b,a%b)，直到 b 为 0。"),
          step(10, "逐组判断并按要求输出。"),
        ],
        solutionCode: c(
          include, "", "int isLeapYear(int year) {",
          "    return year % 400 == 0 || (year % 4 == 0 && year % 100 != 0);", "}", gcd, "",
          "int main(void) {", "    int t;", '    scanf("%d", &t);', "    while (t-- > 0) {",
          "        int x, y;", '        scanf("%d%d", &x, &y);',
          '        if (isLeapYear(x) && isLeapYear(y)) printf("%d\\n", gcd(x, y));',
          '        else puts("no");', "    }", "    return 0;", "}",
        ),
      }),
  ]);

  const final2024 = paper("2024-final-cs", 38, "数组、平均值与二维矩阵", [
    problem("7-1", "function", "挑出大于平均值的整数",
      "实现 <code>int getBigNumbers(int numbers[], int bigNumbers[], int size)</code>。保持原有相对顺序，把严格高于整体平均值的元素写入 <code>bigNumbers</code>，返回写入个数。",
      {
        browserRun: false,
        inputFormat: "给出整数个数（2 到 99）及对应整数。",
        outputFormat: "一行按顺序输出筛到的元素，以空格分隔。",
        samples: [sample("6\n3 12 -4 5 9 5", "12 9")],
        driver: c(
          include, "int getBigNumbers(int numbers[], int bigNumbers[], int size);", "",
          "int main(void) {", "    int n, values[100], selected[100];", '    scanf("%d", &n);',
          '    for (int i = 0; i < n; ++i) scanf("%d", &values[i]);',
          "    int count = getBigNumbers(values, selected, n);", "    for (int i = 0; i < count; ++i) {",
          '        printf("%d%s", selected[i], i + 1 == count ? "\\n" : " ");',
          "    }", "    return 0;", "}",
        ),
        explanation: "先用较宽的整数类型求和，再做第二次遍历。判断 <code>numbers[i] * size &gt; sum</code> 可以避免整数除法丢失小数，乘法前要先扩大类型。",
        solutionCode: c(
          "int getBigNumbers(int numbers[], int bigNumbers[], int size) {",
          "    long long sum = 0;", "    int count = 0;",
          "    for (int i = 0; i < size; ++i) sum += numbers[i];",
          "    for (int i = 0; i < size; ++i) {",
          "        if ((long long)numbers[i] * size > sum) bigNumbers[count++] = numbers[i];",
          "    }", "    return count;", "}",
        ),
      }),
    problem("7-2", "function", "两个矩阵逐项相加",
      "编写三个函数，分别读取、相加和输出两个同形矩阵。函数声明见下方裁判程序。第二维的容量 <code>MAX_COL</code> 为 10。",
      {
        browserRun: false,
        inputFormat: "先给行数、列数（均在 1 到 10），然后按行给出两个整数矩阵。",
        outputFormat: "相加后的矩阵。同行元素用单个空格分隔，行尾无空格。",
        samples: [sample("2 3\n1 2 3\n4 5 6\n7 8 9\n2 1 0", "8 10 12\n6 6 6")],
        driver: c(
          include, "#define MAX_COL 10",
          "void matrixInput(int m[][MAX_COL], int rows, int cols);",
          "void matrixAddition(int a[][MAX_COL], int b[][MAX_COL], int out[][MAX_COL], int rows, int cols);",
          "void matrixOutput(int m[][MAX_COL], int rows, int cols);", "",
          "int main(void) {", "    int r, c, a[10][10], b[10][10], out[10][10];",
          '    scanf("%d%d", &r, &c);', "    matrixInput(a, r, c);", "    matrixInput(b, r, c);",
          "    matrixAddition(a, b, out, r, c);", "    matrixOutput(out, r, c);",
          "    return 0;", "}",
        ),
        explanation: "用外层循环走行，内层循环走列。同一下标的两个元素相加。输出时先判断是否已经到了行内最后一列，再决定空格或换行。",
        solutionCode: c(
          "void matrixInput(int m[][MAX_COL], int rows, int cols) {",
          "    for (int i = 0; i < rows; ++i)", "        for (int j = 0; j < cols; ++j)",
          '            scanf("%d", &m[i][j]);', "}", "",
          "void matrixAddition(int a[][MAX_COL], int b[][MAX_COL], int out[][MAX_COL], int rows, int cols) {",
          "    for (int i = 0; i < rows; ++i)", "        for (int j = 0; j < cols; ++j)",
          "            out[i][j] = a[i][j] + b[i][j];", "}", "",
          "void matrixOutput(int m[][MAX_COL], int rows, int cols) {",
          "    for (int i = 0; i < rows; ++i)", "        for (int j = 0; j < cols; ++j)",
          '            printf("%d%c", m[i][j], j + 1 == cols ? \'\\n\' : \' \');', "}",
        ),
      }),
  ]);

  const final2025 = paper("2025-final-cs", 50, "数组布局、查找、字符串原地处理与矩阵", [
    choice("2", "结构体和枚举的性质",
      "下面关于 C 语言结构体和枚举的说法，哪一项成立？",
      ["结构体永远不会引入成员之间的填充。", "枚举为一组整数常量提供有意义的名称。",
       "结构体指针一定比整数指针占用更多空间。", "同类型的两个结构体对象可以直接用 == 比较。"], 1,
      "枚举常量可以用名称表达整数的含义。结构体可能有填充。标准 C 允许结构体赋值，但没有为结构体对象定义 <code>==</code>。"),
    choice("5", "三维数组内的元素偏移",
      "数组 <code>int a[7][8][10]</code> 按 C 的顺序布局。下标 <code>[5][6][7]</code> 与 <code>[4][3][2]</code> 的线性偏移相差多少个元素？",
      ["135", "115", "540", "460"], 1,
      "两处偏移为 <code>5*80+6*10+7</code> 和 <code>4*80+3*10+2</code>，差为 115。题目计算的是布局偏移。"),
    choice("8", "指令与主存",
      "关于一般计算机运行程序的过程，哪项说法合理？",
      ["指令集与所用处理器无关。", "内存可存数据，但不能存机器指令。", "运行中的程序指令和数据可以存入主存供 CPU 读取。", "处理器始终按连续地址执行指令。"], 2,
      "存储程序计算机把指令和数据都存入内存。跳转也会改变接下来要取指的地址。"),
    choice("9", "交换次数与二分查找",
      "用相邻交换的冒泡排序将 <code>{1,9,6,3,4}</code> 排升序。随后二分查找 <code>7</code>，每次取下标中点的下整。相邻交换次数与访问的中间元素次数依次是？",
      ["5，2", "5，3", "10，3", "10，5"], 1,
      "5 个逆序对分别是 (9,6)、(9,3)、(9,4)、(6,3)、(6,4)，一次相邻交换消掉一个。排序后依次比较 4、6、9。"),
    choice("10", "二维对象与逐行分配",
      "同一矩阵分别用 <code>int a[5][6]</code> 和 <code>int *b[5]</code> 保存。<code>b</code> 的每行独立分配。哪个关于下标和地址的说法有问题？",
      ["<code>*(a[2]+3)</code> 与 <code>b[2][3]</code> 取到相同数据。", "<code>*(*(a+3)+4)</code> 与 <code>b[3][4]</code> 取到相同数据。",
       "同一行的下标 4 与 1 都相差 3 个元素。", "可以直接用指针相减得到独立分配的两行之间的元素距离。"], 3,
      "C 指针相减的操作数要指向同一个数组对象（或其末后一位）。独立分配的两行不能这样求差。"),
    problem("6-1", "function", "在原字符串中删除重复字符",
      "实现 <code>int deduplicate(char *str)</code>。每种字符仅保留从左向右第一次出现的那一项。保留项的相对顺序与原串一致，结果写回 <code>str</code>，函数返回删除个数。",
      {
        browserRun: false,
        inputFormat: "一行包含 1 到 99 个小写英文字母。",
        outputFormat: "第一行输出删除数，第二行输出处理后的字符串。",
        samples: [sample("abracadabra", "6\nabrcd")],
        driver: c(
          include, "int deduplicate(char *str);", "", "int main(void) {",
          "    char str[100];", '    scanf("%99s", str);',
          "    int removed = deduplicate(str);", '    printf("%d\\n%s\\n", removed, str);',
          "    return 0;", "}",
        ),
        explanation: "用 26 个标记记录见过的字母，读位置向前走，写位置只在首次出现时前进。处理结束要在新串末尾写终止符。原长度减去写入的字符数就是删除数。",
        solutionCode: c(
          "int deduplicate(char *str) {", "    int seen[26] = {0};", "    int read = 0, write = 0;",
          "    while (str[read] != '\\0') {", "        int index = str[read] - 'a';",
          "        if (!seen[index]) {", "            seen[index] = 1;",
          "            str[write] = str[read];", "            ++write;", "        }",
          "        ++read;", "    }", "    str[write] = '\\0';",
          "    return read - write;", "}",
        ),
      }),
    problem("7-2", "program", "矩阵的 2×2 最大池化",
      "把偶数阶方阵从左上角分割成互不重叠的 2×2 小块，每块用四个元素中的最大值代替，保留所有小块原来的行列顺序。",
      {
        browserRun: false,
        inputFormat: "先读偶数 n（2 到 100），接着 n 行，每行 n 个 int 范围内的整数。",
        outputFormat: "输出 n/2 行，每行 n/2 个整数，元素之间一个空格。",
        samples: [sample("4\n-8 -2 4 1\n-3 -6 7 2\n4 5 -9 -7\n1 3 -8 -4", "-2 7\n5 -4")],
        explanation: "让行列下标分别按步长 2 移动，每轮比较小块的四个元素。用小块左上角初始化最大值，全部为负数的块也能正确处理。",
        solutionCode: c(
          include, "int main(void) {", "    int n, a[100][100];", '    scanf("%d", &n);',
          "    for (int i = 0; i < n; ++i)", "        for (int j = 0; j < n; ++j)",
          '            scanf("%d", &a[i][j]);', "",
          "    for (int i = 0; i < n; i += 2) {", "        for (int j = 0; j < n; j += 2) {",
          "            int best = a[i][j];", "            for (int r = i; r < i + 2; ++r)",
          "                for (int k = j; k < j + 2; ++k)",
          "                    if (a[r][k] > best) best = a[r][k];",
          '            printf("%d%c", best, j + 2 == n ? \'\\n\' : \' \');',
          "        }", "    }", "    return 0;", "}",
        ),
      }),
    {
      ...written("8-2", "void 指针与 malloc",
        "在标准 C99 中，<code>void *p</code> 能否做 <code>p++</code>？为什么 <code>malloc</code> 返回 <code>void *</code>？",
        [], [
          step(3, "标准 C 指针加一需要对象类型的大小作为步长。<code>void</code> 没有这样的大小，不能直接对 <code>void *</code> 递增。"),
          step(4, "<code>malloc</code> 按字节数申请存储，调用时不指定将放入的对象类型。返回的通用指针可转换到满足要求的对象指针类型。"),
        ]),
      points: 7,
    },
  ]);

  window.CLAB_PAST = {
    archives, papers: [mid2025, mid2024, final2024, final2025],
    directory: "https://byrdocs.org/?c=test&q=" + encodeURIComponent(course),
    license: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
  };
})();
