# 工科数学分析学习网站

一个面向大学低年级的自学网站，把计算导论与程序设计、工科数学分析、线性代数和人工智能原理及应用放进同一张课程表。四门课各自保存进度，首页会把你带回最近读到的小节。

**[开始在线学习](https://luofangjun78-svg.github.io/zhixing-university-study/)** · [课程内容](#课程内容) · [学习进度](#学习进度) · [仓库目录](#仓库目录)

网站通过 GitHub Pages 发布，电脑和手机浏览器都可以直接打开，无需登录或安装软件。

## 课程内容

| 课程 | 内容与功能 | 在线入口 |
| --- | --- | --- |
| 计算导论与程序设计 | 27 个课时，含 C 程序逐步执行、在线练习、课件和讲稿 | [进入程序设计](https://luofangjun78-svg.github.io/zhixing-university-study/programming/#home) |
| 工科数学分析 | 25 个主线课时，含数列极限、[广义积分](https://luofangjun78-svg.github.io/zhixing-university-study/analysis/#lesson/handout-22)、[定积分的应用](https://luofangjun78-svg.github.io/zhixing-university-study/analysis/#lesson/handout-23)、[弧长与曲率](https://luofangjun78-svg.github.io/zhixing-university-study/analysis/#lesson/handout-24)和[常微分方程（一）](https://luofangjun78-svg.github.io/zhixing-university-study/analysis/#lesson/handout-25)。可翻阅课件原页和[第 22 讲补充笔记](https://luofangjun78-svg.github.io/zhixing-university-study/analysis/#handout/22/8)，观看交互演示、听讲稿和完成练习 | [进入数学分析](https://luofangjun78-svg.github.io/zhixing-university-study/analysis/#home) |
| 线性代数 | 以课件 01—05 为已学复习，接续正交化与二次型，并提供应用选学、原页阅读、图形实验及模拟考试 | [进入线性代数](https://luofangjun78-svg.github.io/zhixing-university-study/linear-algebra/#home) |
| 人工智能原理及应用 | 12 份[授课 PDF](https://luofangjun78-svg.github.io/zhixing-university-study/ai/#handouts)，878 页，46 课时，230 道题。可逐步比较 A* 与贪心路径、调整分类阈值、核算后验概率、移动卷积窗口、观察[自注意力](https://luofangjun78-svg.github.io/zhixing-university-study/ai/#lab/attention)和位置编码。 | [进入人工智能](https://luofangjun78-svg.github.io/zhixing-university-study/ai/#home) |

公开课件中，《绪论》第 30 页和《神经网络(1)》第 23 页已隐去联系方式。页码和授课顺序保留。

## 学习进度

第一次访问时，在首页选一门课开始。再次打开首页时，「继续学习」会显示上次学习的课程、课时和小节。每门课的完成情况和练习记录保存在当前浏览器。

换浏览器或从旧站迁入时，用「学习记录与迁移」导出、导入 JSON。请用原来学习的浏览器打开旧站导出，再到新版导入。较早的旧站版本只记录了课时或完成情况，导入后可恢复已有的记录。 [原学习站](https://zhixing-university-study.luofangjun78.chatgpt.site/)

## 仓库目录

```text
site/
├── index.html       我的课程首页
├── assets/          共享导航、课程目录、进度与样式
├── programming/    程序设计页面、运行器和课件
├── analysis/       数学分析页面、演示和课件
├── linear-algebra/  线性代数课节、练习、实验和课件原页
└── ai/              人工智能课件、课时、算法实验和练习
.github/workflows/  GitHub Pages 发布配置
courses.json        课程入口与进度格式的注册表
scripts/            本地服务、原项目同步和旧站进度导出
build.mjs           复制可部署网站的入口
```

修改页面和功能时，从 `site/` 里的对应课程进入。线性代数的课程内容、练习和实验分别放在 `lessons/`、`exercises/` 和 `labs/`。

## 更新与构建

- 推送到 `main` 后，GitHub Actions 自动发布 `site/` 到 GitHub Pages。
- 本地开发使用 Node.js 20 或更高版本。运行 `npm start` 后打开 [本地预览](http://127.0.0.1:8080/)，无需安装 npm 依赖。
- `npm run build` 将 `site/` 复制到部署目录 `dist/`。单独克隆本仓库即可构建。
- 如果维护着三个原课程项目，可以在它们与本仓库同级时运行 `npm run sync:courses`，按 [courses.json](courses.json) 同步课程和目录。此命令会替换相应课程目录的现有快照。线性代数直接维护在 `site/linear-algebra/`，同步时从该目录读取课程清单。
- 新增课程时，在 [courses.json](courses.json) 注册课程，并补充 `site/assets/` 的续学适配器及 `scripts/metadata/` 的课程目录读取模块。

## 资料来源

各课程内容沿用原项目的资料和署名。线性代数的已学内容采用《线性代数课件 01—05》，数学分析保留课件 PDF 和预览，程序设计保留课件图。KaTeX 与 JSCPP 的许可证说明随依赖一起存放在各自课程的 `vendor/` 目录。
