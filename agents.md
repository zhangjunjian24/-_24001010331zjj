# 项目规则 · agents.md

> 本文件是「童游山海：万里有回声」项目的开发约定。所有页面、脚本、接口、数据库与文档都必须遵守本文件。
>
> - 姓名：张钧健
> - 学号：24001010331
> - 课程：高级网页设计 I（52001CC0DM）
> - 项目类型：三级项目 · 完整网站设计与实现
> - 时间：2026-12-07

## 1. 项目定位

- 网站名称：童游山海：万里有回声（Shanhai Explorers: Echoes Across Mountains and Seas）
- 面向对象：4–12 岁儿童、亲子共学家庭、小学教师
- 端：PC 端为主，使用 Flex/Grid 自适应，兼容平板与手机
- 后端路径：路径 A（真实后端 + 真实数据库）：Node.js + Express + SQLite
- 技术栈：HTML5、CSS3、原生 JavaScript（ES6+）、Express、SQLite（`node:sqlite`）、ECharts（本地文件）
- 禁止：Vue、React、jQuery、Bootstrap、任何 UI 组件库、任何 CSS 框架、任何 CDN 在线资源

## 2. 命名约定

### 2.1 统一前缀

本人姓氏为「张」，拼音为 `zhang`。为满足指导书「类名、变量、函数、表名以本人姓或名的拼音开头」的要求，项目统一使用 `zhang` 前缀。

| 对象 | 规则 | 示例 |
| --- | --- | --- |
| CSS 类名 / HTML id | `zhang-` + 语义化短横线命名 | `.zhang-header`、`.zhang-card`、`#zhangCourseGrid` |
| JS 全局函数 | `zhang` + 大驼峰 | `zhangApi()`、`zhangLoadContents()` |
| JS 全局变量 / 状态对象 | `zhang` + 小驼峰 | `zhangListState`、`zhangDetailState` |
| JS 常量 | `ZHANG_` + 大写短横线 | `ZHANG_API_BASE`、`ZHANG_TOKEN_KEY` |
| 数据库表 | `zhang_` + 小写下划线 | `zhang_users`、`zhang_contents` |
| 数据库字段 | 小写下划线 | `category_id`、`created_at` |
| 文件名 | 英文小写，语义化短横线；页面使用固定名 | `index.html`、`list.html`、`detail.html` |
| 图片文件 | 英文小写，语义化 | `mountain-hero-ai-v1.webp` |
| 图标 | 自绘 SVG 精灵；课程要求的主页、播放、画盘使用本人下载的本地 Iconfont 字体 | `images/icons.svg`、`images/fonts/zhang-iconfont.woff2` |

### 2.2 前端页面固定文件名

前台：`index.html`、`list.html`、`detail.html`、`login.html`、`register.html`、`profile.html`、`reading.html`、`studio.html`、`gallery.html`、`notes.html`、`about.html`。

后台：`admin/login.html`、`admin/dashboard.html`、`admin/contents.html`、`admin/categories.html`、`admin/users.html`、`admin/comments.html`。

所有文件名、目录名一律使用英文，禁止汉字文件名或目录名。

## 3. 目录约定

```text
project/
├── index.html                 # 首页（一级）
├── list.html                  # 栏目/列表页（二级）
├── detail.html                # 内容/详情页（三级）
├── login.html                 # 登录页
├── register.html              # 注册页
├── profile.html               # 个人中心
├── reading.html               # 发现之书
├── studio.html                # 奇幻画坊
├── gallery.html               # 作品画廊
├── notes.html                 # 发现笔记
├── about.html                 # 关于/帮助
├── agents.md                  # 本文件
├── README.md                  # 项目说明
├── 24001010331-张钧健-prompt.md     # 提示词记录
├── 24001010331-张钧健-interface.md  # 接口文档
├── 24001010331-张钧健-database.md   # 数据库文档
├── 24001010331-张钧健.sql           # 数据库导出
├── 24001010331-张钧健.zip           # 源码包
├── css/
│   └── zhangjunjian.css       # 全站唯一外部样式表（姓名全拼）
├── js/
│   ├── api.js                 # 统一 fetch 封装与工具
│   ├── common.js              # 全站公共交互
│   ├── index.js / list.js / detail.js ...
│   └── vendor/echarts.min.js  # 本地 ECharts
├── images/                    # 本地图片与 icons.svg
├── shared/                    # 课程与阅读内容源（生成种子数据）
├── backend/
│   ├── server.js              # Express 入口
│   ├── db.js                  # SQLite 连接与初始化
│   ├── schema.sql             # 建表 SQL（按执行顺序）
│   ├── seed.js                # 测试数据
│   ├── routes/                # 按资源拆分路由
│   ├── middleware/            # 鉴权、响应封装
│   ├── uploads/               # 用户上传（不提交）
│   └── data/                  # SQLite 数据库（不提交）
├── docs/                      # 阶段文档与原型稿（交付文档放根目录）
└── admin/                     # 后台页面（单独计算，不计入前台 8 页）
    ├── login.html
    ├── dashboard.html
    ├── contents.html
    ├── categories.html
    ├── users.html
    └── comments.html
```

## 4. 代码风格

- 缩进：HTML/CSS/JS 统一 2 个空格。
- JS：使用单引号、无分号（项目现有风格）、`const`/`let`，避免 `var`。
- 函数：一个函数只做一件事；优先使用事件委托；所有用户输入在插入 HTML 前必须转义。
- 注释：使用中文；复杂逻辑、接口、动画参数必须写明用途。
- 文件头：每个 HTML/CSS/JS 文件头部必须包含：
  - 文件路径
  - 姓名
  - 学号
  - 时间（2026-12-07 或实际修改日期）
  - 一句话说明
- 可访问性：表单必须有 `<label>`；图标按钮必须有 `aria-label`；焦点可见；尊重 `prefers-reduced-motion`。
- 禁止内联事件（`onclick="..."`）；统一使用 `addEventListener`。

## 5. 接口约定

- 所有接口以 `/api` 开头，按资源组织，接近 RESTful。
- 统一响应结构：

```json
{ "code": 0, "message": "ok", "data": { } }
{ "code": 401, "message": "未登录", "data": null }
```

- HTTP 状态码与 `code` 保持一致；业务成功 `code = 0`。
- 鉴权：登录成功后服务端返回随机 token；前端保存在 `localStorage`，请求头使用 `Authorization: Bearer <token>`。
- 未登录访问管理接口：HTTP 401 + `code: 401`；前端统一清晰提示并跳转登录页。
- 管理接口要求 `role = admin`；普通用户访问返回 403。
- 分页接口统一返回：`{ list, total, page, size, pages }`。
- 搜索、筛选、排序通过 query 参数传递；新增/修改使用 JSON body；上传使用 `multipart/form-data`。
- 接口文档：`24001010331-张钧健-interface.md`，每个接口必须含方法、路径、参数、请求示例、响应示例。

## 6. 数据库约定

- 数据库：SQLite，使用 Node.js 内置 `node:sqlite`，数据库文件 `backend/data/zhangjunjian.db`（不提交）。
- 表名统一 `zhang_` 前缀；字段小写下划线；主键统一 `id INTEGER PRIMARY KEY AUTOINCREMENT`。
- 时间字段使用 ISO 8601 字符串（如 `2026-12-07T10:00:00.000Z`）。
- 外键必须显式声明；删除内容时应同步处理关联的收藏与评论（或使用级联逻辑）。
- 建表 SQL 必须按执行顺序写入 `backend/schema.sql`；测试数据由 `backend/seed.js` 写入。
- 数据库文档：`24001010331-张钧健-database.md`，必须能据此重建数据库并包含测试数据。
- 密码不得明文存储：使用 `crypto.scryptSync` + 随机盐，存储格式 `scrypt$salt$hash`。

## 7. 资源约定

- 图片、图标、字体、脚本、样式全部放在本项目目录，禁止任何 CDN 在线引入。
- 主页、播放、画盘使用用户从Iconfont资源库下载的项目5261042原始字体，保存在 `images/fonts/zhang-resource-iconfont.woff2`（另有woff、ttf回退），映射 `&#xe600;`（主页）、`&#xe889;`（播放）、`&#xe602;`（画盘）。原始编码记录为 `images/fonts/zhang-resource-iconfont.json`，来源说明见源码内 `docs/iconfont-source.md`。其余图标可继续使用自绘SVG精灵和旧字体，所有图标本地加载，不依赖CDN。
- 图片统一压缩为 WebP 并放入 `images/`，保持源码包小于 50 MB。
- 不使用带文字的截图充当页面图片；页面文字一律由 HTML + CSS 实现。
- 允许的第三方库：ECharts（本地 `js/vendor/echarts.min.js`）。
- 禁止的库：Vue、React、jQuery、Bootstrap、Tailwind、任何 UI 组件库与 CSS 框架。

## 8. AI 使用约定

- 每次使用 AI 编程工具后，必须把提示词、使用模型、时间、产出与修改记录追加到 `24001010331-张钧健-prompt.md`，总条数不少于 10 条。
- AI 生成的代码必须逐行验证：能运行、符合命名约定、无 CDN、无密钥泄漏。
- 不在任何前端文件、Git 提交中出现 API Key；密钥只放在被 `.gitignore` 忽略的 `.env` 中，由后端读取。
- AI 功能必须真实调用大模型；若网络或额度不可用，必须有明确的降级提示，不能伪装成真实调用。

## 9. Git 约定

- 提交信息使用 Conventional Commits 前缀：`feat:`、`fix:`、`docs:`、`style:`、`refactor:`、`chore:`、`test:`。
- 按实验阶段提交，每个阶段一次提交，提交粒度与功能对应；禁止一次性 push 全部内容。
- 不提交 `node_modules/`、`.env`、数据库二进制、上传文件、本地测试产物。
- 提交前执行自查：页面可打开、接口可用、无 CDN、无 Vue/Tailwind、文件头完整。
- 远程仓库（每次阶段提交同时推送）：
  - Gitee：`https://gitee.com/zhang-junjian051018/gaowangdazuoye24001010331zjj.git`
  - GitHub：`https://github.com/zhangjunjian24/-_24001010331zjj.git`

## 10. 儿童保护与内容边界

- 只收集完成学习所必需的信息（用户名、昵称、可选邮箱、密码哈希）。
- 不提供陌生人社交、私信与公开个人联系方式。
- 神话内容必须标注「神话想象」；现代创编必须标注「现代创编」，不把神话当作科学结论。
- 涉及户外观察、火、水等内容时，必须提示「远离危险、告知可信赖的大人」。
- 所有文化来源在详情页与「关于」页可追溯。

## 11. 阶段执行约定

严格按照指导书阶段 1–7 推进，每个阶段完成并经本人检查确认后，提交一次 Git commit 并推送到 Gitee，共 7 次提交。

| 阶段 | 内容 | 主要产出 |
| --- | --- | --- |
| 1 | 选题与规划 | 选题说明、页面清单、原型稿、agents.md、README.md |
| 2 | 数据与接口设计 | 实体设计、SQLite 建表、接口文档、数据库文档、接口测试 |
| 3 | 前台页面开发 | 8+ 前台页面、6 个 JS 效果、3 处动画 |
| 4 | 登录注册与后台管理 | 登录注册、鉴权、4 个实体 CRUD、仪表盘 |
| 5 | AI 辅助开发与 LLM 调用 | 提示词记录、AI 伴学/绘图真实调用 |
| 6 | 测试与发布 | 自查、兼容性测试、Gitee 发布 |
| 7 | 记录与报告 | 源码、文档、演示视频、项目报告 |
