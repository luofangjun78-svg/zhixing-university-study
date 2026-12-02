(() => {
  "use strict";
  const example = (lines, stdout, stdin = "") => ({ code: lines.join("\n"), stdin, stdout });
  const quiz = (prompt, options, correct, explanation) => ({ prompt, options, correct, explanation });
  window.CLAB_LESSONS = [
    {
      id: "first-program", title: "第一段 C 程序", stage: "语言入门", icon: "code", tone: "blue", minutes: 9,
      summary: "读懂 main、头文件和 printf，写出第一个能运行的程序。",
      sections: [
        ["从 main 开始", "C 程序从 <code>main</code> 进入。<code>int main(void)</code> 表示它不接收参数，返回一个整数退出状态。"],
        ["使用标准库", "<code>#include &lt;stdio.h&gt;</code> 提供标准输入输出函数的声明。<code>printf</code> 把格式化文本写到输出，<code>\\n</code> 表示换行。"],
        ["从源代码到程序", "将文件保存为 <code>main.c</code>。使用 GCC 时，可用 <code>gcc -std=c99 main.c -o main</code> 编译，再运行得到的程序。编译错误要先解决，输出则用样例检查。"],
      ],
      example: example([
        "#include <stdio.h>", "", "int main(void) {", '    printf("Hello!\\n");',
        "    return 0;", "}",
      ], "Hello!\n"),
      quiz: quiz("以下哪个函数是这段 C 程序的入口？", ["printf", "main", "scanf", "stdio"], 1,
        "执行从 <code>main</code> 开始，<code>printf</code> 由它调用。"),
    },
    {
      id: "types", title: "变量与进制", stage: "语言入门", icon: "calculator", tone: "violet", minutes: 12,
      summary: "区分整数、浮点数和字符，掌握二、八、十六进制换算。",
      sections: [
        ["声明与初始化", "<code>int n = 7;</code> 给定类型、名字和初值。常用基本类型包括 <code>int</code>、<code>double</code> 和 <code>char</code>。局部变量在第一次读取前应赋值。"],
        ["按位权换算", "十六进制每前进一位乘 16。<code>0x2A</code> 是 2×16+10，也就是 42。C 中以 <code>0</code> 开头的整数字面量按八进制解析，例如 <code>017</code> 为 15。"],
        ["数字字符", "字符 <code>'7'</code> 是字符编码。数字字符的编码连续，<code>'7' - '0'</code> 得数值 7。"],
      ],
      example: example([
        "#include <stdio.h>", "", "int main(void) {", "    char digit = '7';",
        '    printf("%d %d\\n", 0x2A, digit - \'0\');', "    return 0;", "}",
      ], "42 7\n"),
      quiz: quiz("<code>017</code> 在 C 源代码中表示的整数是多少？", ["17", "15", "16", "7"], 1,
        "开头的 0 表示八进制。1×8+7=15。"),
    },
    {
      id: "io", title: "输入与输出", stage: "语言入门", icon: "terminal", tone: "mint", minutes: 13,
      summary: "用 scanf 把输入读入变量，按题目要求输出。",
      sections: [
        ["格式与地址", "<code>scanf(\"%d\", &amp;n)</code> 用 <code>%d</code> 匹配整数，把结果写入 <code>n</code> 的地址。读取 <code>double</code> 要用 <code>%lf</code> 和对应变量的地址。"],
        ["处理空白与读取失败", "<code>%d</code> 会跳过开头空白。直接用 <code>%c</code> 可能读到换行，格式 <code>\" %c\"</code> 中的前导空格会先消费空白。使用 <code>scanf</code> 的返回值可以检查成功赋值的项数。"],
        ["输出与判题", "<code>printf(\"%d\\n\", n)</code> 打印一行整数。上机题按题面给出的空格、换行和词语输出。"],
      ],
      example: example([
        "#include <stdio.h>", "", "int main(void) {", "    int a, b;",
        '    if (scanf("%d%d", &a, &b) == 2) {',
        '        printf("%d\\n", a + b);', "    }", "    return 0;", "}",
      ], "7\n", "3 4\n"),
      quiz: quiz("要读入整数到 <code>int n</code>，哪个调用正确？",
        ['<code>scanf("%d", n)</code>', '<code>scanf("%c", &amp;n)</code>',
         '<code>scanf("%d", &amp;n)</code>', '<code>printf("%d", &amp;n)</code>'], 2,
        "<code>scanf</code> 需要知道变量的地址，<code>&amp;n</code> 与 <code>%d</code> 匹配。"),
    },
    {
      id: "expressions", title: "运算符与类型转换", stage: "语言入门", icon: "calculator", tone: "amber", minutes: 14,
      summary: "看清整除、取余、强制转换以及逻辑短路。",
      sections: [
        ["两个整数相除", "整数除法的结果向零取整，例如 <code>11 / 4</code> 是 2，<code>-11 / 4</code> 是 -2。整数取余满足 <code>(a / b) * b + a % b == a</code>（运算有定义时）。"],
        ["转换何时发生", "<code>(double)(n / 4)</code> 先整除再转换。<code>(double)n / 4</code> 会在除法前转为浮点数。"],
        ["逻辑短路", "<code>b != 0 &amp;&amp; a % b == 0</code> 会先检查 <code>b</code>，因此可以安全判断整除。用两个条件的逻辑与表达开区间。"],
      ],
      example: example([
        "#include <stdio.h>", "", "int main(void) {", "    int n = 11;",
        '    printf("%d %.2f\\n", n / 4, (double)n / 4);', "    return 0;", "}",
      ], "2 2.75\n"),
      quiz: quiz("<code>double d = 7 / 2;</code> 中 <code>d</code> 的值是多少？", ["3.5", "2.0", "3.0", "4.0"], 2,
        "右侧先得到整数 3，再转换为 <code>double</code>。"),
    },
    {
      id: "control", title: "分支与循环", stage: "期中重点", icon: "branch", tone: "mint", minutes: 17,
      summary: "用 if、for 和 while 描述判断与重复，能手算循环轨迹。",
      sections: [
        ["用条件划分输入", "<code>if</code> 按真假选择路径。若条件有共同边界，先单独检查等号归属。嵌套时使用花括号明确结构。"],
        ["列出初值、条件和更新", "<code>for</code> 的顺序是初始化、检查条件、执行循环体、执行更新。<code>while</code> 先检查，<code>do while</code> 至少执行一次。"],
        ["跟踪每一轮", "<code>break</code> 退出所在的最近一层循环。<code>continue</code> 跳到该层下一轮，<code>for</code> 的更新表达式仍会执行。"],
      ],
      example: example([
        "#include <stdio.h>", "", "int main(void) {", "    int sum = 0;",
        "    for (int i = 1; i <= 5; ++i) {", "        sum += i;", "    }",
        '    printf("%d\\n", sum);', "    return 0;", "}",
      ], "15\n"),
      quiz: quiz("例程把 <code>i &lt;= 5</code> 改成 <code>i &lt; 5</code> 后，<code>sum</code> 为多少？",
        ["6", "10", "15", "20"], 1, "依次累加 1、2、3、4。<code>i</code> 到 5 时条件为假。"),
    },
    {
      id: "functions", title: "函数与作用域", stage: "期中重点", icon: "layers", tone: "violet", minutes: 16,
      summary: "练函数原型、值传递、局部变量和调用返回顺序。",
      sections: [
        ["明确接口", "<code>int twice(int x);</code> 声明一个接收整数并返回整数的函数。调用之前编译器应已见到兼容的声明或定义。"],
        ["按值传递", "普通整型形参在调用时得到实参计算出的值。函数体内修改自己的形参，调用者可通过返回值接收结果。"],
        ["分析调用栈", "用于理解嵌套调用时，可把活动记录视为后进先出的栈。A 调 B、B 调 C，返回顺序是 C、B、A。"],
      ],
      example: example([
        "#include <stdio.h>", "",
        "int twice(int x) {", "    x *= 2;", "    return x;", "}", "",
        "int main(void) {", "    int a = 6;",
        '    printf("%d %d\\n", a, twice(a));', "    return 0;", "}",
      ], "6 12\n"),
      quiz: quiz("A 调用 B，B 调用 C。C 刚开始执行时，三者从栈底到栈顶按什么顺序排列？",
        ["A、C、B", "C、B、A", "A、B、C", "B、A、C"], 2, "最早调用的 A 在底部，最新进入的 C 在顶部。"),
    },
    {
      id: "digits", title: "数位与整除", stage: "真题专项", icon: "hash", tone: "blue", minutes: 18,
      summary: "用取余拆数位，练质数判断、公约数与同余枚举。",
      sections: [
        ["由低位向高位拆数", "对非负整数 <code>n</code>，用 <code>n % 10</code> 取个位，用 <code>n /= 10</code> 去掉个位。若仍需要原数，先复制到临时变量。"],
        ["试除的上界", "合数至少有一个因子不超过平方根。可在 <code>d &lt;= n / d</code> 时继续试除，避开 <code>d * d</code> 超出类型范围的风险。"],
        ["最大公约数", "用 <code>(a, b)</code> 更新为 <code>(b, a % b)</code>，直到第二项为 0。最后的第一项就是最大公约数。"],
      ],
      example: example([
        "#include <stdio.h>", "", "int digit_sum(int n) {", "    int sum = 0;",
        "    while (n > 0) {", "        sum += n % 10;", "        n /= 10;", "    }",
        "    return sum;", "}", "", "int main(void) {", "    int n;",
        '    if (scanf("%d", &n) == 1) printf("%d\\n", digit_sum(n));',
        "    return 0;", "}",
      ], "16\n", "583\n"),
      quiz: quiz("先计算 <code>302 % 10</code> 再执行 <code>302 / 10</code>，依次得到什么？",
        ["3 和 2", "2 和 30", "2 和 3", "30 和 2"], 1, "取余得到个位 2，整数除法得到 30。"),
    },
    {
      id: "stream", title: "单遍统计与最值", stage: "真题专项", icon: "list", tone: "mint", minutes: 16,
      summary: "边读边更新计数、最大值和次大值，用标量解题。",
      sections: [
        ["先确认输入终点", "已知个数时用计数循环。以 <code>0 0</code> 结束的数据要先检查结束标记，实际数据才参与统计。"],
        ["初始化兼顾负数", "求最大值时，可用第一个输入值初始化。若题面允许负数，盲用 0 作为初值会让全负数样例出错。"],
        ["分清重复和次大", "次大值是严格小于最大值的最大值。新最大值出现时，旧最大值变成候选次大值。重复最大值按题意只增加出现次数。"],
      ],
      example: example([
        "#include <stdio.h>", "", "int main(void) {", "    int n, best, x;",
        '    if (scanf("%d%d", &n, &best) != 2 || n < 1) return 0;',
        "    for (int i = 1; i < n; ++i) {", '        scanf("%d", &x);',
        "        if (x > best) best = x;", "    }", '    printf("%d\\n", best);',
        "    return 0;", "}",
      ], "-2\n", "4 -6 -2 -8 -2\n"),
      quiz: quiz("数据 <code>8 8 5 1</code> 的严格次大值是？",
        ["8", "5", "1", "不存在"], 1, "重复的 8 只对应同一个最大值，严格小于 8 的最大值是 5。"),
    },
    {
      id: "arrays", title: "数组与字符串", stage: "期末进阶", icon: "grid", tone: "violet", minutes: 20,
      summary: "掌握下标、二维数组和以空字符收尾的字符串。",
      sections: [
        ["数组下标", "<code>int a[4]</code> 含 4 个整数，合法下标是 0 到 3。常见遍历边界写成 <code>i &lt; 4</code>。"],
        ["二维数组", "<code>a[r][c]</code> 先给行下标，再给列下标。矩阵逐项计算通常用两层循环。"],
        ["字符串终止位置", "C 字符串以 <code>'\\0'</code> 结束。<code>char name[8]</code> 最多容纳 7 个可见字符及终止符。使用 <code>scanf(\"%7s\", name)</code> 可限定该输入的长度。"],
      ],
      example: example([
        "#include <stdio.h>", "", "int main(void) {", "    int a[4] = {2, 5, 1, 6};",
        "    int sum = 0;", "    for (int i = 0; i < 4; ++i) {", "        sum += a[i];",
        "    }", '    printf("%d\\n", sum);', "    return 0;", "}",
      ], "14\n"),
      quiz: quiz("<code>char s[6]</code> 作为以空字符结尾的字符串，最多放几个可见单字节字符？",
        ["4", "5", "6", "7"], 1, "要为 <code>'\\0'</code> 保留一个字符的位置。"),
    },
    {
      id: "pointers", title: "指针与结构体", stage: "期末进阶", icon: "link", tone: "amber", minutes: 22,
      summary: "理解地址、间接访问，以及结构体怎样组合多项信息。",
      sections: [
        ["保存地址", "<code>int *p = &amp;x;</code> 表示 <code>p</code> 指向 <code>x</code>。<code>*p</code> 指代被指向的整数。用指针前应确保它指向有效对象。"],
        ["在函数中改调用者的对象", "形参指针本身按值传递。函数可以通过它间接写入实参所指对象。调用时常见的写法是传 <code>&amp;x</code>。"],
        ["组织一条记录", "例如 <code>struct Record { int id; int score; };</code>。对象用 <code>r.score</code> 访问成员，指针用 <code>p-&gt;score</code>。"],
      ],
      example: example([
        "#include <stdio.h>", "", "int main(void) {", "    int value = 3;",
        "    int *p = &value;", "    *p += 4;", '    printf("%d\\n", value);',
        "    return 0;", "}",
      ], "7\n"),
      quiz: quiz("<code>int x = 3; int *p = &amp;x; *p = 9;</code> 之后，<code>x</code> 为多少？",
        ["3", "6", "9", "由地址决定"], 2, "<code>*p</code> 访问 <code>x</code> 本身，赋值 9 写到 <code>x</code> 中。"),
    },
  ];
})();

