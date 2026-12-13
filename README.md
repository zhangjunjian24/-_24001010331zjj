# 童游山海：万里有回声

> Shanhai Explorers: Echoes Across Mountains and Seas

面向 4–12 岁儿童的中华优秀传统文化沉浸式学习网站。读古书里的线索，看身边的变化，听不同的想法，再把一个发现画成属于自己的一页。

- 作者：张钧健
- 学号：24001010331
- 课程：高级网页设计 I（52001CC0DM）· 三级项目
- 学校：大连东软信息学院
- 远程仓库：
  - Gitee：<https://gitee.com/zhang-junjian051018/gaowangdazuoye24001010331zjj.git>
  - GitHub：<https://github.com/zhangjunjian24/-_24001010331zjj.git>

## 一、项目概况

童游山海以《山海经》《论语》与中国寓言为文化线索，设计了三条探索路线、四卷「发现之书」、AI 小书童伴学、奇幻画坊与作品画廊。项目把「读故事—做观察—写发现—画下来」串成完整学习闭环，强调三点：

1. **文化理解有边界**：神话是古人的想象，解释是后人的理解，证据是研究的依据；页面明确标注「神话记载」「现代创编」「文化来源」。
2. **学习发生在生活里**：每个故事都配一个可以在窗边、家里或校园完成的小任务，鼓励记录所在地的真实观察。
3. **儿童数据最小化**：只收集完成学习必需的信息，密码加密存储，管理接口需要登录与管理员角色。

## 二、核心功能

| 功能 | 说明 |
| --- | --- |
| 首页 | 原创青绿山水视觉、推荐轮播、主题矩阵、三条路线分类卡片、Canvas 水墨粒子背景 |
| 课程列表 | 三类筛选、关键词搜索、搜索历史、排序、网格/列表视图、分页、收藏 |
| 课程详情 | URL `id` 取数、故事/发现/任务/讨论四个分区、选择反馈、任务清单、想法保存、评论、相关推荐 |
| 登录 / 注册 | 正则校验、密码强度、图形验证码、token 登录态、刷新保持 |
| 个人中心 | 收藏、发现笔记、我的作品、学习记录图表、昵称/密码设置 |
| 发现之书 | 四卷17页专属内容、五类书页、任务与比较反馈、按账号区分的本机进度/草稿、发现同步与档案导出 |
| 奇幻画坊 | Canvas 手绘、笔刷/橡皮/撤销、保存作品、下载、AI 配置失败降级 |
| 作品画廊 | 作品筛选、灯箱查看、点赞、文化来信 |
| 发现笔记 | 文字笔记、录音、检索、编辑、删除 |
| AI 小书童 | 结合当前故事的儿童友好问答，服务端代理大模型，密钥不下发前端 |
| 后台管理 | 仪表盘、内容/分类/用户/评论四个实体 CRUD、搜索、分页、鉴权拦截 |

## 三、技术架构

```text
浏览器（原生 HTML5 + CSS3 + ES6+）
        │  fetch / JSON，统一 { code, message, data }
        ▼
Node.js + Express（路径 A：真实后端）
        │  node:sqlite
        ▼
SQLite 数据库（backend/data/zhangjunjian.db）
        │
        └── 服务端代理千问 qwen3.8-flash（密钥只存在 .env；绘图待接入）
```

- **前端**：HTML5 + CSS3（Flex/Grid、transition、animation、Canvas）+ 原生 JavaScript（ES6+）。不使用 Vue、React、jQuery、Bootstrap、Tailwind 或任何 UI/CSS 框架。
- **后端**：Node.js + Express，按资源拆分路由。
- **数据库**：SQLite，使用 Node.js 内置 `node:sqlite`，无需额外安装数据库服务。
- **图表**：ECharts（本地文件 `js/vendor/echarts.min.js`）。
- **图标**：项目自绘 SVG sprite（`images/icons.svg`），全部本地。
- **图片**：统一压缩为 WebP，存放于 `images/`，全部本地，不使用 CDN。

## 四、页面清单

前台 11 页（满足不少于 8 页）：

| 序号 | 文件 | 页面 | 层级 | 必选 | 主要功能 |
| --- | --- | --- | --- | --- | --- |
| 1 | `index.html` | 首页 | 一级 | 必选 | 导航、轮播、三条路线、Canvas、页脚 |
| 2 | `list.html` | 课程列表 | 二级 | 必选 | 分类、搜索、排序、分页、收藏 |
| 3 | `detail.html` | 课程详情 | 三级 | 必选 | URL 传参、故事/发现/任务/讨论 |
| 4 | `login.html` | 登录 | — | 必选 | 校验、验证码、token |
| 5 | `register.html` | 注册 | — | 必选 | 校验、强度、验证码 |
| 6 | `profile.html` | 个人中心 | — | 必选 | 收藏、笔记、作品、学习记录、设置 |
| 7 | `reading.html` | 发现之书 | — | 自选 | 四卷 17 页、进度、导出 |
| 8 | `studio.html` | 奇幻画坊 | — | 自选 | Canvas 绘画、AI 生成、保存 |
| 9 | `gallery.html` | 作品画廊 | — | 自选 | 筛选、灯箱、点赞 |
| 10 | `notes.html` | 发现笔记 | — | 自选 | 录音、文字、检索、删除 |
| 11 | `about.html` | 关于/帮助 | — | 自选 | 项目介绍、文化来源、FAQ、隐私 |

后台 6 页（单独计算）：`admin/login.html`、`admin/dashboard.html`、`admin/contents.html`、`admin/categories.html`、`admin/users.html`、`admin/comments.html`。

## 五、目录结构

```text
.
├── index.html / list.html / detail.html / login.html / register.html
├── profile.html / reading.html / studio.html / gallery.html / notes.html / about.html
├── admin/                     # 后台页面
├── css/zhangjunjian.css       # 全站唯一外部样式表
├── js/                        # 公共脚本、页面脚本、echarts 本地文件
├── images/                    # 本地图片与自绘 SVG 图标
├── backend/                   # Express + SQLite
├── database/                  # SQLite 数据库导出 SQL
├── shared/                    # 课程与阅读内容源（生成种子数据）
├── docs/                      # 阶段文档、接口文档、数据库文档、原型稿
├── agents.md                  # 项目规则
└── README.md
```

## 六、本地运行步骤

> 修改工作进度见根目录 `修改步骤.md`；步骤05文字已真实联调，绘图继续保留待办。步骤08—15已完成并记录于对应 `docs/step*.md` 文档。原型入口为 `docs/prototype/review.html`。

阅读页升级后正常重启服务即可自动升级旧库并同步17页内容，不需要执行重置数据命令。保留其余页ID；已删除页面的本机进度会自动忽略。阅读进度、草稿、任务和比较选择按访客/账号保存在当前浏览器；登录后点击“保存发现”才会同步到账号笔记，进度本身不跨设备同步。

> 当前已完成课程阶段 1—15 的实现与记录：前台 11 页、后台 6 页、四实体管理、阅读 17 页、三路线课程、画坊/画廊、笔记工作区和学习概览可运行；AI 绘图继续保留待真实模型配置后联调。

### 1. 环境要求

- Node.js **22 或更高**（需要内置 `node:sqlite`；本项目在 Node 26 下开发）
- npm 10+
- Chrome / Edge 浏览器

```bash
node -v
npm -v
```

### 2. 安装依赖

```bash
npm install
```

### 3. 初始化数据库与测试数据

```bash
npm run db:init
```

该命令会依据 `backend/schema.sql` 重建 SQLite 表结构，并写入分类、课程、用户、评论、收藏、笔记、作品与学习记录等测试数据。

### 4. 启动服务

```bash
npm start
```

浏览器访问：<http://localhost:3003>

后台入口：<http://localhost:3003/admin/login.html>

### 5. 接口测试与数据库导出

```bash
# 另开一个终端，确认服务已启动
npm run test:api

# 重新导出 database/zhangjunjian.sql
npm run export:db
```

修改期间建议使用隔离测试，自动创建独立数据库、上传目录、空闲端口和报告，不改动正常演示数据及旧阶段报告：

```powershell
npm.cmd run test:isolated
```

该命令测试结束自动关闭临时服务，结果保留在被忽略的 `.review-data/isolated-*`。它只验证列出的入口和接口，不等于全部浏览器交互通过。PowerShell 若阻止 `npm.ps1`，其他 npm 命令也可使用 `npm.cmd`。

### 6. 演示账号

| 角色 | 用户名 | 密码 | 说明 |
| --- | --- | --- | --- |
| 管理员 | `admin` | `admin123` | 可进入后台，管理内容/分类/用户/评论 |
| 读者 | `demo` | `demo123` | 可收藏、写笔记、保存作品 |

> 演示账号仅用于课程展示。生产环境请修改密码并关闭演示数据。

## 七、接口概览

所有接口统一返回 `{ code, message, data }`，完整文档见 `docs/24001010331-张钧健-interface.md`。

| 类别 | 方法与路径 | 说明 |
| --- | --- | --- |
| 分类 | `GET /api/categories` | 分类列表与内容数量 |
| 列表 | `GET /api/contents?page=&size=&category=&kw=&sort=` | 分页列表 |
| 详情 | `GET /api/contents/:id` | 单条详情，含故事、发现、任务 |
| 搜索 | `GET /api/search?kw=&page=&size=` | 关键词搜索 |
| 登录 | `POST /api/auth/login` | 账号密码 + 图形验证码，返回 token |
| 注册 | `POST /api/auth/register` | 校验用户名唯一性 |
| 验证码 | `GET /api/auth/captcha` | 图形验证码 SVG |
| 当前用户 | `GET /api/auth/me` | 读取登录用户 |
| 收藏 | `GET/POST/DELETE /api/favorites` | 收藏列表、新增、取消 |
| 评论 | `GET/POST /api/comments` | 评论列表与发布 |
| 笔记 | `GET/POST/DELETE /api/notes` | 发现笔记（含录音） |
| 作品 | `GET/POST/DELETE /api/artworks` | 画坊作品 |
| 学习 | `POST /api/learning/records` | 页面浏览与停留时长 |
| AI 对话 | `POST /api/ai/chat` | 小书童伴学（服务端代理大模型） |
| AI 状态 | `GET /api/ai/status` | 仅报告配置是否齐全，不验证连通性 |
| AI 绘图 | `POST /api/ai/image` | 尚未接入，明确返回 503，画坊可手绘 |
| 统计 | `GET /api/admin/stats/overview` | 仪表盘图表数据 |
| 管理 | `/api/admin/contents`、`/categories`、`/users`、`/comments` | 四个实体 CRUD |

## 八、文档

| 文档 | 路径 |
| --- | --- |
| 项目规则 | `agents.md` |
| 阶段 1 选题说明 | `docs/stage1-topic.md` |
| 阶段 1 页面清单 | `docs/stage1-pages.md` |
| 阶段 3 前台开发说明 | `docs/stage3-pages.md` |
| 阶段 4 登录注册与后台说明 | `docs/stage4-auth-admin.md` |
| 原创原型稿 | `docs/prototype/` |
| 接口文档 | `docs/24001010331-张钧健-interface.md` |
| 数据库文档 | `docs/24001010331-张钧健-database.md` |
| 接口测试记录 | `docs/stage2-api-tests.md` |
| 数据库导出 | `database/zhangjunjian.sql` |
| 提示词记录 | `docs/24001010331-张钧健-prompt.md`（阶段 5） |
| 项目报告 | `docs/24001010331-张钧健-report.docx`（阶段 7） |

## 九、阶段进度

当前阶段：**阶段 5 · 文字伴学已真实联调，绘图待接入；修改步骤 05 待本人审阅**。

| 阶段 | 状态 | 提交 |
| --- | --- | --- |
| 1 选题与规划 | 已提交 `bdfd0f8` | 第 1 次 |
| 2 数据与接口设计 | 已提交 `512ad56` | 第 2 次 |
| 3 前台页面开发 | 已提交 `5da0e7c` | 第 3 次 |
| 4 登录注册与后台管理 | 已有提交 4af2f2f，后续完善尚未提交 | 第 4 次阶段提交 |
| 5 AI 辅助开发与 LLM 调用 | 文字真实调用通过，绘图待接入 | 后续阶段提交待确认 |
| 6 测试与发布 | 未开始 | 第 6 次 |
| 7 开发过程记录与报告 | 未开始 | 第 7 次 |

## 十、资源与合规说明

- 图片、图标、字体、脚本、样式全部本地；项目不包含任何 CDN 链接。
- 不使用 Vue、React、jQuery、Bootstrap、Tailwind 或任何 UI/CSS 框架。
- 页面文字全部由 HTML + CSS 实现，不使用带文字的截图充当页面图片。
- 文化来源在详情页与「关于」页可追溯；神话、现代创编与研究解释分别标注。
- `.env`、数据库文件、上传文件不进入 Git；API Key 只在服务端读取。

## 十一、版权

© 2026 童游山海：万里有回声 · 张钧健（24001010331）。课程项目演示用途；引用的经典文本与来源已在页面与文化来源文档中标注。
