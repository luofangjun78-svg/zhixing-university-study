(() => {
  "use strict";

  const course = {
    id: "c-study-lab",
    title: "计算导论与程序设计",
    units: window.CLAB_COURSE.units,
    lessons: window.CLAB_LESSONS,
  };

  const sections = [
    { id: "problem", title: "问题" },
    { id: "explanation", title: "图文讲解" },
    { id: "example", title: "例题" },
    { id: "practice", title: "随堂练习" },
    { id: "finish", title: "完成课程" },
  ];

  const questions = {
    "course-start": "怎样把一句「算出合计」变成计算机能执行、也能检查的任务？",
    "language-build": "两个 C 源文件各自编译成功，为什么程序还是运行不了？",
    "first-program": "两次读入、一次乘法，怎样让结果出现在输出里？",
    types: "017 为什么是十五？程序怎样区分一个数和一个数字字符？",
    io: "怎样读进两个整数，并确认它们都已成功写入变量？",
    expressions: "为什么把 7 除以 2 的结果赋给 double，仍然可能得到 3.0？",
    control: "循环究竟执行几轮？怎样确认最后一个数有没有被加进去？",
    "program-testing": "只测了 2024 年，为什么还不能确定闰年程序是对的？",
    algorithms: "只用三种基本控制结构，怎样把阶乘写成可执行的步骤？",
    digits: "不把整数转成字符串，怎样一个一个取出它的数位？",
    stream: "一串数据只能读一遍，怎样找到最大值和严格次大值？",
    enumeration: "手上有一百元，要买正好一百只鸡，怎样找出每种可行的买法？",
    "state-machine": "只有一串 0 和 1，怎样算出两辆车间最长的完整时间间隔？",
    functions: "把变量交给函数后，函数里修改形参，调用者看到的值会变吗？",
    "prime-functions": "怎样用两个小函数筛出逆置后仍是素数的四位数？",
    recursion: "把任务交给更小的自己时，哪里应该停止？答案又怎样传回？",
    arrays: "一个数组有四个位置，为什么下标 4 已经越界？",
    "sorting-search": "找一个数之前，什么时候可以用二分查找？",
    matrices: "矩阵转置时，原来第 i 行第 j 列的元素会去哪里？",
    pointers: "函数怎样通过地址修改调用者的变量？",
    structures: "怎样把书名、价格和借阅状态放进同一条记录？",
    "computational-thinking": "过桥问题怎样变成一张图上的判断题？",
    "turing-machine": "只会读写符号和移动位置的机器，怎样完成一次减法？",
    architecture: "处理器从哪里取得下一条指令，又怎样完成一次加法？",
    "operating-systems": "一个处理器怎样轮流推进两个都还没做完的任务？",
    "computer-history": "从手算到通用计算机，哪些步骤逐渐交给了机器？",
    "system-trends": "同一应用里，哪些任务适合在端侧做，哪些适合放到云上？",
  };

  const diagrams = {
    "course-start": [
      ["输入", "两天完成的次数 12 和 8"],
      ["处理", "把两个整数相加"],
      ["输出", "一行整数 20"],
    ],
    "language-build": [
      ["源文件", "main.c 和 helper.c"],
      ["目标文件", "分别编译成 main.o 和 helper.o"],
      ["可执行文件", "链接后才能运行并输出 25"],
    ],
    "first-program": [["读入", "给 a、b 赋值"], ["计算", "求 a × b"], ["输出", "printf 写出结果"]],
    types: [["字面量", "0x2A"], ["位权", "2 × 16 + 10"], ["整数值", "42"]],
    io: [["输入流", "3 4"], ["检查读取数", "scanf 返回 2"], ["读取结果", "a 是 3，b 是 4"]],
    expressions: [["操作数", "7 与 2 都是整数"], ["先执行除法", "商为 3"], ["再赋值", "转成 3.0"]],
    control: [["初始化", "i = 1"], ["检查", "i ≤ 5 才累加"], ["更新", "i 加一，再检查"]],
    "program-testing": [["普通闰年", "2024 应通过"], ["世纪平年", "1900 应拒绝"], ["世纪闰年", "2000 应通过"]],
    algorithms: [["初始结果", "乘积为 1"], ["重复动作", "乘上 1 到 n 的每个整数"], ["终止", "遍历结束，输出乘积"]],
    digits: [["当前值", "583"], ["取余", "583 % 10 得到 3"], ["整除", "583 / 10 得到 58"]],
    stream: [["初始化", "把第一个有效值当作最大值"], ["遇到更大值", "更新最大值"], ["读完", "输出最后保留的值"]],
    enumeration: [["枚举", "确定公鸡数和母鸡数"], ["求余量", "由总数确定小鸡数"], ["检验", "核对总价和购买限制"]],
    "state-machine": [["首次遇到 1", "开始观察候选间隔"], ["连续遇到 0", "累积候选间隔"], ["再次遇到 1", "比较最长间隔，再开始下一段"]],
    functions: [["调用", "实参 6 的值复制给 x"], ["函数内", "x 变成 12"], ["返回", "返回 12，调用者原值仍是 6"]],
    "prime-functions": [["检查原数", "调用 is_prime"], ["逆置数位", "调用 reverse"], ["检查新数", "再次调用 is_prime"]],
    recursion: [["拆小问题", "参数向终止条件靠近"], ["停止", "直接求出最小情形"], ["回归", "逐层合并返回值"]],
    arrays: [["声明", "长度是 4"], ["起点", "第一个下标是 0"], ["终点", "最后一个下标是 3"]],
    "sorting-search": [["有序区间", "先比较中间元素"], ["排除半边", "根据大小关系移动边界"], ["结束", "找到目标，或区间为空"]],
    matrices: [["原位置", "第 i 行、第 j 列"], ["下标交换", "行列互换"], ["新位置", "第 j 行、第 i 列"]],
    pointers: [["取地址", "&n 得到变量地址"], ["接收地址", "用指针参数保存"], ["间接访问", "通过 *p 更新原变量"]],
    structures: [["定义记录", "确定字段名和类型"], ["创建对象", "初始化各字段"], ["访问字段", "用点运算符读取或修改"]],
    "computational-thinking": [["陆地", "抽象为顶点"], ["桥", "抽象为边"], ["路线", "判断能否恰好走过每条边"]],
    "turing-machine": [["读", "查看读写头下的符号"], ["查规则", "用当前状态和符号确定动作"], ["执行", "写入、移动并更新状态"]],
    architecture: [["取指", "从程序计数器指定的位置取指令"], ["译码", "识别运算与操作数"], ["执行", "完成操作并写回结果"]],
    "operating-systems": [["取出", "选择一个就绪任务"], ["运行", "执行到时间片结束或任务完成"], ["重新排队", "未完成且可运行时进入队尾"]],
    "computer-history": [["手动辅助", "使用算筹和算盘"], ["自动执行", "让设备承担运算步骤"], ["程序化", "更换指令可执行不同任务"]],
    "system-trends": [["端侧", "就地响应紧急事件"], ["边侧", "汇总附近设备数据"], ["云侧", "集中处理大量历史数据"]],
  };

  const lessonNotes = {
    "course-start": {
      sections: [
        ["先约定输入", "题目说「算出两天完成的总次数」，可以约定输入是两个从 0 到 100 的整数，分别代表第一天和第二天完成的次数。"],
        ["说清处理过程", "把第一天的次数和第二天的次数相加。先拿一组数据手算，得到可对照的标准答案。"],
        ["规定输出格式", "题目要求输出一行整数时，结果只包含这个整数。再拿含 0 和两个上限值的输入检查边界。"],
      ],
      transcript: "这节课从一道可以手算的题开始。两天一共完成了多少次练习？先约定输入。给出两个从零到一百的整数，分别是第一天和第二天完成的次数。接下来定处理规则，把两个数相加。比如第一天十二次，第二天八次，相加是二十。最后定输出格式，输出一行整数，整数就是二十。写程序前先手算这组结果，再加一组含零的数据和一组取最大值的数据，就能检查程序有没有漏掉合法的边界。下一课会接着看，写下来的 C 源程序怎样变成可运行的程序。",
      example: {
        title: "把两天的练习次数加起来",
        intro: "给定输入 <code>12 8</code>，题目要求输出一行整数。",
        steps: [
          "第一个整数是第一天的 12 次，第二个整数是第二天的 8 次。",
          "按规则做加法，<code>12 + 8 = 20</code>。",
          "输出 <code>20</code>，然后换行。用 <code>0 0</code> 和 <code>100 100</code> 复查，答案分别是 0 和 200。",
        ],
      },
      enhancements: [
        {
          steps: ["先把已知量和它们的取值范围写成输入约定。", "再写出程序需要交付的结果与输出格式。", "有了约定，就能选择计算方法，并用样例检查。"],
          mistakes: ["循环写法属于实现。先判断输入有几项、需要输出什么。", "", "文件名和排版不决定输入、计算与输出。", "先看数据有哪些，再判断是否需要数组。"],
        },
      ],
      extra: {
        prompt: "输入是 <code>0 7</code>，题目要求输出两天合计，只占一行。下面的哪项输出正确？",
        options: ["<code>0</code>", "<code>结果是 7</code>", "<code>7</code>", "<code>0 7</code>"],
        correct: 2,
        explanation: "把两个输入相加，得到 7，再按题目要求只输出这个整数。",
        steps: ["读取两天的次数，分别是 0 和 7。", "把两个数相加，<code>0 + 7 = 7</code>。", "输出一行 <code>7</code>。"],
        mistakes: ["第一天的 0 是合法输入。还要加上第二天的 7。", "你的计算结果是 7。输出格式要求只写整数，去掉前面的文字。", "", "你保留了输入。题目要求输出两天相加后的结果。"],
      },
    },
    "language-build": {
      sections: [
        ["源码如何表达任务", "C 源文件用变量、表达式和函数写下任务。处理器会按自己的指令集解释机器指令，构建工具负责把源码转换成目标平台需要的表示。"],
        ["编译分别发生", "在典型的 C 构建流程中，<code>main.c</code> 与 <code>helper.c</code> 可以分别生成 <code>main.o</code> 和 <code>helper.o</code>。主文件中的函数声明让编译器知道如何检查那次调用。"],
        ["链接补全调用", "主文件调用的 <code>square</code> 函数，其实现位于 <code>helper.o</code>。链接器要找到这份实现，才能生成可以运行的程序。运行阶段才真的把 5 代入并计算。"],
      ],
      transcript: "设主文件要打印五的平方，平方函数写在另一个文件里。主文件写好函数声明，编译器就能检查这次调用有没有传对参数，却还需要在后续找到真正的函数实现。分别编译两个源文件会产生两个目标文件。链接时把这两个目标文件都交给链接器，它才能把主文件里的调用对应到辅助文件里的实现。漏掉辅助文件时，两个源文件依然有可能分别编译成功，但链接会报告找不到平方函数。有了完整的可执行文件，运行时才会把五传给函数，计算出二十五并输出。",
      example: {
        title: "让主文件调用另一个文件里的平方函数",
        intro: "<code>main.c</code> 声明 <code>int square(int);</code> 并输出 <code>square(5)</code>。<code>helper.c</code> 给出实现 <code>int square(int x) { return x * x; }</code>。",
        steps: [
          "用 GCC 分别生成目标文件。执行 <code>gcc -c main.c</code> 和 <code>gcc -c helper.c</code>。",
          "执行 <code>gcc main.o helper.o -o demo</code>。主文件中待解析的函数引用找到辅助文件中的实现。",
          "运行生成的程序。函数接收 5 并返回 <code>5 × 5 = 25</code>，主函数输出 <code>25</code>。",
        ],
      },
      enhancements: [
        {
          steps: ["分别编译后，已有两个目标文件。", "主文件中的调用仍需要对应到一个函数实现。", "合并目标文件并解析函数引用发生在链接阶段。"],
          mistakes: ["编辑阶段写下源码，这里已经有了目标文件。", "预处理处理头文件与宏，这题问的是目标文件之间怎样接起来。", "", "要先成功构建程序，加载后的取指才会发生。"],
        },
        {
          steps: ["源文件中的比特按字符编码保存代码文本。", "处理器按指令集规则解释一串机器指令。", "需要转换，才能在目标机器上按预期执行。"],
          mistakes: ["", "处理器可以处理数据。关键在于这些字节采用的编码规则。", "高级语言可以用 if 等结构表达分支。", "生成并保存到文件里的指令也能被加载执行。"],
        },
      ],
      extra: {
        prompt: "两个源文件都已经生成目标文件。链接命令只有 <code>gcc main.o -o demo</code>。<code>square</code> 的实现只在 <code>helper.o</code> 中，下一步怎么做？",
        options: ["在 main.c 再写一遍函数声明", "链接时加上 <code>helper.o</code>", "直接运行 demo", "把运行结果手写到 helper.c"],
        correct: 1,
        explanation: "链接时把含有函数实现的 <code>helper.o</code> 一起交给链接器。",
        steps: ["定位 main.o 中尚待解析的 <code>square</code> 调用。", "确认定义已经编译进 <code>helper.o</code>。", "使用 <code>gcc main.o helper.o -o demo</code> 重新链接。"],
        mistakes: ["声明只能说明函数接口。这里需要把定义所在的目标文件加入链接。", "", "缺少函数实现时还生成不了可运行的程序。先让链接成功。", "25 是程序运行时计算的结果。先链接产生可执行文件，再运行验证输出。"],
      },
    },
    algorithms: {
      example: {
        title: "用迭代求 3 的阶乘",
        intro: "令乘积初值为 1，按次序乘下一个整数。循环条件用 <code>i &lt;= n</code>。",
        steps: [
          "从 <code>i = 1</code> 开始，第一次的乘积是 <code>1 × 1 = 1</code>。",
          "<code>i = 2</code> 时乘积变成 2，<code>i = 3</code> 时乘积变成 6。",
          "<code>i = 4</code> 时条件为假，输出 6。若输入为 0，循环执行零次，输出初值 1。",
        ],
      },
    },
  };

  function problemFor(lesson) {
    return questions[lesson.id] ?? lesson.summary;
  }

  function plainText(markup) {
    const template = document.createElement("template");
    template.innerHTML = markup;
    return template.content.textContent.trim().replace(/\s+/g, " ");
  }

  function transcriptFor(lesson) {
    return lessonNotes[lesson.id]?.transcript ?? lesson.sections.map(([title, body]) =>
      title + "。" + plainText(body)
    ).join("\n\n");
  }

  function checksFor(lesson) {
    const revised = window.CLAB_CHAPTER_PRACTICE[lesson.id];
    if (revised) return revised;
    const notes = lessonNotes[lesson.id];
    const checks = [lesson.quiz, ...(lesson.drills ?? [])].filter(Boolean).map((check, index) => ({
      ...check, ...notes?.enhancements?.[index],
    }));
    if (notes?.extra) checks.push(notes.extra);
    return checks;
  }

  function sectionMarkup(id, content) {
    const { title } = sections.find((section) => section.id === id);
    return '<section class="reader-section reader-' + id + '" id="' + id +
      '" data-reading-section="' + id + '" data-reading-label="' + title +
      '" aria-labelledby="' + id + '-heading"><h2 id="' + id + '-heading">' +
      title + '</h2>' + content + '</section>';
  }

  function proseMarkup(paragraphs, esc) {
    return '<div class="reader-prose">' + paragraphs.map(([title, body]) =>
      '<div><h3>' + esc(title) + '</h3><p>' + body + '</p></div>'
    ).join("") + '</div>';
  }

  function diagramMarkup(lesson, esc) {
    const stages = diagrams[lesson.id];
    if (!stages) return "";
    return '<figure class="reader-pipeline" aria-label="本节概念示意"><ol class="reader-pipeline-stages">' +
      stages.map(([title, description]) => '<li><strong>' + esc(title) + '</strong><span>' +
        esc(description) + '</span></li>').join("") + '</ol></figure>';
  }

  function voiceMarkup(lesson, esc) {
    return '<div class="reader-voice"><div class="reader-voice-controls">' +
      '<button class="button small secondary" type="button" data-course-voice-play>朗读讲解</button>' +
      '<button class="button small" type="button" data-course-voice-stop disabled>停止朗读</button>' +
      '<span class="reader-voice-status micro" data-course-voice-status role="status"></span></div>' +
      '<details class="reader-transcript"><summary>查看文字稿</summary>' +
      '<p data-course-voice-text>' + esc(transcriptFor(lesson)) + '</p></details></div>';
  }

  function caseMarkup(example, esc) {
    if (!example) return "";
    return '<div class="reader-case"><h3>' + esc(example.title) + '</h3><p>' + example.intro +
      '</p><ol>' + example.steps.map((step) => '<li>' + step + '</li>').join("") + '</ol></div>';
  }

  function practiceMarkup(lesson, renderCheck, esc) {
    const questions = checksFor(lesson);
    const profile = window.UNIVERSITY_PRACTICE_PROFILE;
    const summary = profile?.summarize(questions);
    const description = summary?.label
      ? '<p class="subtle">' + esc(summary.label) + '</p><p class="micro">' + esc(profile.explanation) + '</p>'
      : "";
    return description + questions.map((question, index) =>
      '<div class="reader-check lesson-check">' + renderCheck(question, index) + '</div>'
    ).join("");
  }

  function renderLesson(lesson, { esc, renderWorked, renderExample, renderTopics, renderCheck, renderFinish }) {
    const notes = lessonNotes[lesson.id];
    const lessonSections = notes?.sections ?? lesson.sections;
    const earlierSections = notes?.sections
      ? '<details class="reader-resources"><summary>课件讲解补充</summary>' + proseMarkup(lesson.sections, esc) + '</details>'
      : "";
    const resources = renderTopics(lesson);
    return [
      sectionMarkup("problem", '<p class="reader-question">' + esc(problemFor(lesson)) + '</p>'),
      sectionMarkup("explanation", diagramMarkup(lesson, esc) + proseMarkup(lessonSections, esc) +
        voiceMarkup(lesson, esc) + earlierSections),
      sectionMarkup("example", caseMarkup(notes?.example, esc) + renderWorked(lesson) +
        renderExample(lesson.example, lesson.id)),
      sectionMarkup("practice", practiceMarkup(lesson, renderCheck, esc)),
      sectionMarkup("finish", renderFinish(lesson) +
        (resources ? '<details class="reader-resources"><summary>查看相关知识点与课件</summary>' + resources + '</details>' : "")),
    ].join("");
  }

  window.CLAB_READER = { course, sections, problemFor, transcriptFor, checksFor, renderLesson };
})();
