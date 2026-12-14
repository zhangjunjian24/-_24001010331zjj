# 童游山海：万里有回声

> Shanhai Explorers: Echoes Across Mountains and Seas

面向 4–12 岁儿童、亲子家庭与小学教师的中华传统文化探索学习网站。项目作者：张钧健，学号：24001010331；课程：高级网页设计 I（52001CC0DM）。

## 项目概况

网站以《山海经》《论语》和中国寓言为文化线索，提供三条学习路线、课程阅读、发现之书、奇幻画坊、作品画廊、发现笔记、AI 小书童与管理后台。神话想象、古籍来源与现代创编在内容中区分标注。

## 技术架构

- 前端：原生 HTML5、CSS3、JavaScript（ES6+），使用 Flex/Grid、Canvas 和 Web API；不使用 Vue、React、jQuery、Bootstrap、Tailwind、UI 组件库或 CDN。
- 后端：Node.js 22+、Express，按认证、公开内容、用户和管理资源拆分路由。
- 数据库：Node.js 内置 `node:sqlite` 与 SQLite；默认数据库位于 `backend/data/zhangjunjian.db`，首次启动时自动建立结构并写入演示数据。
- 图表、图标、图片与字体：均从项目本地文件加载；ECharts 使用本地 `js/vendor/echarts.min.js`。
- AI：小书童接口由后端代理 OpenAI 兼容服务。密钥只存于本地 `.env`；未配置时页面显示降级提示。AI 绘图目前未接入真实图像模型。

## 本地运行

环境要求：Node.js 22 或更高版本、npm。Windows PowerShell 若执行策略阻止 `npm`，请将命令写作 `npm.cmd`。

```powershell
npm install
Copy-Item .env.example .env
npm.cmd start
```

服务启动后打开：

- 网站首页：<http://localhost:3003>
- 管理员登录：<http://localhost:3003/admin/login.html>

数据库在首次启动时自动初始化；如需重新生成干净的演示数据，可运行 `npm.cmd run db:init`。该命令会重建数据库中的项目表并替换数据，请勿用于保留了需要保留数据的数据库。

可选地，在 `.env` 中填写 AI 服务提供方的密钥、接口地址与模型名以启用小书童；不配置时，网站其他功能仍可运行。不要提交 `.env` 或任何真实密钥。

演示账号：`admin / admin123`（管理员）、`demo / demo123`（读者）。登录还需输入页面显示的图形验证码。

## 页面与功能

前台页面：`index.html`、`list.html`、`detail.html`、`login.html`、`register.html`、`profile.html`、`reading.html`（4 卷、17 页）、`studio.html`、`gallery.html`、`notes.html`、`about.html`。

管理后台：`admin/login.html`、`admin/dashboard.html`、`admin/contents.html`、`admin/categories.html`、`admin/users.html`、`admin/comments.html`。

首页提供手机扫码入口。手机和电脑连接同一局域网时，可扫描页面下方二维码访问；能否访问还取决于电脑防火墙和网络隔离设置。

## 测试与数据库导出

使用独立临时数据库运行完整项目检查，不更改演示数据库：

```powershell
npm.cmd run test:isolated
```

重新导出包含建表语句与种子测试数据的 SQL：

```powershell
npm.cmd run export:db
```

输出：`24001010331-张钧健.sql`。接口方法、路径、参数与示例见 `24001010331-张钧健-interface.md`；表结构、关系与测试数据说明见 `24001010331-张钧健-database.md`。

## 提交材料

- 源码包：`24001010331-张钧健.zip`，包含前后端源码和本地静态资源，不含依赖目录、密钥文件与本机数据库。
- 项目说明与约定：根目录 `README.md`、`agents.md`。
- AI 提示词记录：`24001010331-张钧健-prompt.md`。
- 接口文档：`24001010331-张钧健-interface.md`。
- 数据库文档与 SQL 导出：`24001010331-张钧健-database.md`、`24001010331-张钧健.sql`。
- 项目公开仓库：
  - Gitee：<https://gitee.com/zhang-junjian051018/gaowangdazuoye24001010331zjj.git>
  - GitHub：<https://github.com/zhangjunjian24/-_24001010331zjj.git>

项目报告：`24001010331-张钧健.docx`，PDF版本：`24001010331-张钧健.pdf`；演示视频：`24001010331-张钧健.mp4`。以当前提交文件为准。源码运行副本 `app/` 仅供本机使用，不重复提交；源码统一以根目录 ZIP 交付。


## Netlify部署

现有站点：<https://deft-fenglisu-36280b.netlify.app>。源码包新增`netlify.toml`、云函数、运行适配和数据库迁移；具体步骤见包内`docs/netlify-deployment.md`。本地继续使用Express＋SQLite；线上由Functions运行相同业务接口，托管数据库原子保存SQLite快照，Blobs保存上传文件。密钥只配置在后端运行环境，单次在线文件上传限制4MB；AI绘图尚未接入，文字伴学依赖有效服务配置。2026-12-14已发布正式站点并验证健康、课程概览、17页阅读、演示账号登录、会话、后台权限及真实小书童调用；AI绘图仍未接入。


## 资源库图标

主页、播放、画盘已改为本人提供的Iconfont下载包（项目5261042）中的原始字体，分别使用e600、e889、e602。字体本地保存在`images/fonts/zhang-resource-iconfont.*`，原始映射JSON与来源说明`docs/iconfont-source.md`一并放入源码ZIP；其余图标保留。源码ZIP已包含该资源库图标版本；报告截图由本人按最终页面更新。
