# 阶段 1 · 选题与规划说明

> 项目：童游山海：万里有回声（Shanhai Explorers: Echoes Across Mountains and Seas）
>
> 姓名：张钧健　学号：24001010331　时间：2026-12-07
>
> 课程：高级网页设计 I（52001CC0DM）· 三级项目

## 1. 选题信息

| 项目 | 内容 |
| --- | --- |
| 选题名称 | 童游山海：万里有回声 |
| 选题来源 | 自拟题目（原创），与前期四级项目「童游山海」内容保持一致 |
| 网站类型 | 儿童中华优秀传统文化沉浸式学习网站 |
| 端 | PC 端为主，使用 Flex/Grid 自适应，兼容平板与手机 |
| 后端路径 | 路径 A：真实后端 + 真实数据库（Node.js + Express + SQLite） |
| 目标用户 | 4–12 岁儿童；亲子共学家庭；小学语文/美术/德育教师 |
| 核心场景 | 课后阅读、亲子共读、校园传统文化课程、儿童创作展示 |
| 语言 | 中文为主，保留英文标题与英文副标题 |

### 1.1 选题说明

项目以中国古籍与传统文化为内容底座，围绕「读故事—做观察—写发现—画下来」设计完整学习闭环。它不是把古籍原文直接搬上网页，而是把经典原句、儿童改写、现代创编与研究解释分层呈现，帮助儿童建立「神话不是科学结论、解释需要依据」的基本判断。

### 1.2 端与响应式策略（已确认：方案 A）

- **评分端**：PC 端。指导书要求「PC 端、移动端二选一，不要求响应式」，本项目以 PC 端作为主要评分与展示端。
- **顺带适配**：全站共用一份 `css/zhangjunjian.css`，内置 `1080px`、`760px` 两个断点；平板和手机只保证「能正常浏览」，不额外制作移动端专属交互。
- **实现与验收**：响应式细节在阶段 3 的页面开发中一并完成，阶段 6 用 Chrome / Edge 的不同视口宽度验收。
- **变更条件**：如果后续要改为「移动端为主」，必须调整选端、导航、列表和画坊 Canvas 方案，并重新修改阶段 1 规划；当前不采用该方案。

网站包含七条探索路线：

1. 山海探险（《山海经》异兽与山川）
2. 四季与节日（二十四节气、传统节日）
3. 友爱故事（《论语》与现代校园情境）
4. 寓言故事屋（守株待兔、刻舟求剑、狐假虎威）
5. 有趣的汉字（《千字文》识字与自然）
6. 生活小实践（《弟子规》与现代生活行动）
7. 神石长廊（古籍、注释与研究解释）

## 2. 页面相似度路径说明

指导书要求「至少 1 个页面高精度还原参考网站，或按原创原型实现」，并在报告中说明所选路径。

**本项目选择：原创原型路径。**

- 原型文件：`docs/prototype/home.svg`、`list.svg`、`detail.svg`、`auth.svg`、`profile.svg`、`reading.svg`、`studio.svg`、`about.svg`、`admin-dashboard.svg`（共 9 张）。
- 原型说明：`docs/prototype/README.md`。
- 选择理由：项目面向儿童传统文化教育，需要统一的青绿山水视觉与儿童友好排版；直接还原某一商业网站会造成风格与内容不匹配。因此以原创线框原型为设计依据，最终页面与原型保持结构一致。
- 与最终实现的一致性：首页、列表页、详情页、个人中心、后台仪表盘均按原型的信息层级实现；原型中的模块在最终页面中一一对应，配色、字体、间距在原型说明中固定。

> 原型稿为本项目原创，使用 SVG 绘制，不包含任何外部网站截图。

## 3. 视觉与交互方向

### 3.1 视觉关键词

- 宣纸底色 `#f6f0e2`，青绿山水主色 `#1f5c4a`，朱砂强调 `#b5473a`，鎏金点缀 `#bd9336`。
- 标题使用宋体/思源宋体回退，正文使用系统无衬线字体，全部为本地/系统字体，不引入在线字体。
- 版式强调留白、细线、印章、卷轴与卡片层次。
- 图标使用项目自绘 SVG 精灵（山、叶、书、心、爪印、汉字、画板、麦克风等），不少于 3 处，全部本地。

### 3.2 交互原则

- 儿童优先：按钮大、文字清晰、反馈明确、不用深色悬停陷阱。
- 双通道：文字说明 + 图标/图形提示；重要操作有 Toast 与确认框。
- 可降级：AI 不可用时明确提示；音频/画布不可用时给出替代路径。
- 尊重系统设置：`prefers-reduced-motion` 下减少动画。

## 4. 核心功能与创新点

### 4.1 核心功能

1. 七条课程路线，列表、搜索、分类、分页、详情。
2. 故事、发现、任务、讨论四段式学习结构。
3. 四卷 22 页「我的发现之书」，记录阅读进度并可导出。
4. AI 小书童：结合当前故事回答儿童提问；服务端代理，密钥不下发。
5. 奇幻画坊：Canvas 手绘 + AI 图像生成 + 作品保存。
6. 作品画廊、发现笔记（文字/录音）、个人中心学习记录。
7. 登录注册、图形验证码、密码加密、token 登录态。
8. 后台管理四个实体（内容、分类、用户、评论）CRUD、搜索、分页、仪表盘。

### 4.2 创新点

- **文化分层标注**：每条内容区分「经典原句 / 儿童解释 / 现代创编 / 研究解释 / 文化来源」，避免把神话当事实。
- **发现闭环**：故事页的选择、任务、想法可以带入画坊，形成「读—想—做—画」的连续记录。
- **儿童数据最小化**：只保留学习必需信息；后台鉴权与接口 401 统一处理。
- **原创视觉系统**：不依赖 UI 框架，用原生 CSS 建立完整的纸感设计系统。

### 4.3 与前期四级项目的连续性

选题、内容与视觉延续前期「童游山海」项目：七条路线、四卷阅读、AI 伴学、画坊与成长记录均保留。本次三级项目按要求改为原生 HTML/CSS/JS + 路径 A，新增后台管理、SQLite 数据库、接口文档、数据库文档与完整的提示词记录。

## 5. 技术选型与合规对照

| 指导书要求 | 本项目做法 | 合规 |
| --- | --- | --- |
| HTML5 / CSS3 / 原生 ES6+ | 原生多页面，无框架 | 是 |
| Flex/Grid 布局 | 全站使用 Flex/Grid | 是 |
| CSS3 过渡、动画、Canvas | transition、animation、Canvas 粒子与画坊 | 是 |
| JSON + fetch 数据驱动 | 统一 `zhangApi()`，所有列表/详情/搜索走接口 | 是 |
| 不少于 5 个接口 | 20+ 个接口，含列表、详情、搜索 | 是 |
| 不少于 3 个实体 CRUD | 内容、分类、用户、评论 4 个 | 是 |
| 仪表盘图表 | ECharts，本地文件，数据来自统计接口 | 是 |
| 登录态保持 | token 存 localStorage，请求头 Bearer | 是 |
| 密码加密 / 图形验证码 | scrypt 哈希 + SVG 图形验证码，两者都做 | 是 |
| 资源本地 | 图片 WebP、SVG 图标、ECharts 本地 | 是 |
| 禁止 Vue/React/jQuery/Bootstrap/UI/CSS 框架 | 全部移除 | 是 |
| 禁止 CDN | 无任何 CDN 引用 | 是 |
| 命名前缀 / agents.md / 文件头 | `zhang` 前缀；根目录 agents.md；每个文件头含姓名/学号/时间 | 是 |
| Git 提交不少于 3 次 | 按 7 个阶段提交 7 次 | 是 |

## 6. 信息架构

```text
首页 index.html
├── 课程列表 list.html
│   └── 课程详情 detail.html?id=...
│       ├── 故事 / 发现 / 任务 / 讨论
│       ├── 收藏 / 点赞 / 分享
│       └── 相关推荐
├── 发现之书 reading.html
│   ├── 第一卷 · 走进山海
│   ├── 第二卷 · 看见变化
│   ├── 第三卷 · 听见彼此
│   └── 创作与收尾
├── 奇幻画坊 studio.html
├── 作品画廊 gallery.html
├── 发现笔记 notes.html
├── 个人中心 profile.html（收藏 / 笔记 / 作品 / 学习记录 / 设置）
├── 关于 about.html（项目介绍 / 文化来源 / FAQ / 隐私）
├── 登录 login.html
├── 注册 register.html
└── 后台 admin/
    ├── 登录 admin/login.html
    ├── 仪表盘 admin/dashboard.html
    ├── 内容管理 admin/contents.html
    ├── 分类管理 admin/categories.html
    ├── 用户管理 admin/users.html
    └── 评论管理 admin/comments.html
```

详细的页面清单、跳转关系、交互与动画规划见 `docs/stage1-pages.md`。

## 7. 数据与接口初稿

### 7.1 实体

| 实体 | 主要字段 | 关系 |
| --- | --- | --- |
| 用户 users | id、username、password_hash、nickname、email、role、status、created_at | 1 对多：收藏、笔记、作品、评论、学习记录 |
| 分类 categories | id、name、slug、description、icon、sort_order | 1 对多：内容 |
| 内容 contents | id、category_id、title、subtitle、summary、body、detail、classic、cover、meta_json、views、likes、status、created_at | 多对 1：分类；1 对多：评论、收藏 |
| 评论 comments | id、content_id、user_id、username、body、rating、status、created_at | 多对 1：内容、用户 |
| 收藏 favorites | id、user_id、content_id、created_at | 多对 1：用户、内容 |
| 笔记 notes | id、user_id、content_id、text、audio_path、created_at | 多对 1：用户、内容 |
| 作品 artworks | id、user_id、title、prompt、image_path、kind、likes、created_at | 多对 1：用户 |
| 学习记录 learning_records | id、user_id、action、page、content_id、duration_ms、created_at | 多对 1：用户、内容 |
| 阅读卷 / 页 reading_volumes / reading_pages | id、volume_id、title、unit_id、sort_order | 1 对多：页 |
| 登录令牌 tokens | token、user_id、expires_at | 多对 1：用户 |
| 验证码 captchas | id、answer、expires_at | — |

### 7.2 接口初稿（不少于 5 个，全部为统一响应）

| 类别 | 方法 | 路径 | 说明 |
| --- | --- | --- | --- |
| 列表 | GET | `/api/contents?page=1&size=9&category=&kw=&sort=` | 分页列表，返回 total 与 list |
| 详情 | GET | `/api/contents/:id` | 按 id 返回故事、发现、任务与来源 |
| 搜索 | GET | `/api/search?kw=&page=1&size=9` | 关键词过滤并分页 |
| 分类 | GET | `/api/categories` | 分类与内容数量 |
| 登录 | POST | `/api/auth/login` | 账号密码 + 验证码，返回 token |
| 注册 | POST | `/api/auth/register` | 用户名唯一性校验 |
| 验证码 | GET | `/api/auth/captcha` | SVG 图形验证码 |
| 当前用户 | GET | `/api/auth/me` | 读取登录用户 |
| 收藏 | GET / POST / DELETE | `/api/favorites` | 收藏列表、新增、取消 |
| 评论 | GET / POST | `/api/comments` | 评论列表与发布 |
| 笔记 | GET / POST / DELETE | `/api/notes` | 发现笔记 |
| 作品 | GET / POST / DELETE | `/api/artworks` | 画坊作品 |
| 学习 | POST | `/api/learning/records` | 浏览与停留时长 |
| AI | POST | `/api/ai/chat` | 小书童问答 |
| AI | POST | `/api/ai/image` | 画坊图像生成 |
| 统计 | GET | `/api/admin/stats/overview` | 仪表盘数据 |
| 管理 | GET / POST / PUT / DELETE | `/api/admin/contents`、`/categories`、`/users`、`/comments` | 四个实体 CRUD |

## 8. 开发计划

| 阶段 | 内容 | 计划产出 | 预计时间 |
| --- | --- | --- | --- |
| 1 | 选题与规划 | 选题说明、页面清单、原型稿、agents.md、README.md | 2026-12-07 |
| 2 | 数据与接口设计 | 实体、schema.sql、seed、接口文档、数据库文档、接口测试 | 2026-12-08 |
| 3 | 前台页面开发 | 11 个前台页面、6 个 JS 效果、3 处动画 | 2026-12-09 ~ 12-11 |
| 4 | 登录注册与后台管理 | 登录注册、4 个实体 CRUD、仪表盘、鉴权 | 2026-12-12 ~ 12-14 |
| 5 | AI 辅助开发与 LLM 调用 | 提示词记录 ≥10 条、AI 伴学与 AI 绘图真实调用 | 2026-12-15 |
| 6 | 测试与发布 | 自查、兼容性测试、Gitee 发布 | 2026-12-16 |
| 7 | 开发过程记录与报告 | 演示视频、项目报告、成果物清单 | 2026-12-17 |

## 9. 风险与对策

| 风险 | 影响 | 对策 |
| --- | --- | --- |
| 大模型额度或网络不可用 | AI 伴学/绘图失败 | 服务端明确降级提示；保留故事、参考资料与手绘路径；密钥不下发 |
| 图片体积过大 | 源码包超过 50 MB | 全部转为 WebP，最大边 1600px，当前约 7.4 MB |
| 后台鉴权遗漏 | 未登录可访问管理接口 | 统一后端中间件校验 token + role；前端统一 401 拦截 |
| 内容文化边界不清 | 把神话当科学结论 | 每条内容标注神话/解释/创编/来源；详情页固定「文化来源」卡片 |
| 录音/画布浏览器差异 | 部分浏览器不支持 | 能力检测 + 明确提示 + 文字/上传替代路径 |
| 一次性提交 | Git 评分扣分 | 严格按 7 个阶段提交，粒度与功能对应 |

## 10. 阶段 1 产出与自查

- [x] 选题说明（本文件）
- [x] 前台页面清单（`docs/stage1-pages.md`）
- [x] 后台页面清单（`docs/stage1-pages.md`）
- [x] 原创原型稿（`docs/prototype/`，9 张 SVG）
- [x] 项目规则 `agents.md`
- [x] 项目说明 `README.md`
- [x] 技术栈符合「禁止 Vue / Tailwind / CDN」
- [x] 页面数量 ≥ 8（实际 11 页前台 + 6 页后台）
- [x] 命名约定与文件头规范已确定
- [x] 后端路径 A、PC 端已确定

> 阶段 1 完成后提交第 1 次 Git commit 并推送到 Gitee；阶段 2 从实体与接口设计开始。
