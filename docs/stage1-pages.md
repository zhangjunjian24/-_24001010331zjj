# 阶段 1 · 页面清单与交互规划

> 姓名：张钧健　学号：24001010331　时间：2026-12-07
>
> 对应指导书「表 1 前台页面清单」与「表 3 JavaScript 效果与动画规划」。

## 1. 前台页面清单（11 页，满足不少于 8 页）

| 序号 | 页面文件 | 页面名称 | 层级 | 必选 | 主要功能 | 主要接口 | 原型 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `index.html` | 首页 | 一级 | 必选 | 导航、首屏、推荐轮播、主题矩阵、课程推荐、阅读之书、AI 伴学、页脚、Canvas 粒子 | `/api/overview`、`/api/contents?sort=hot` | `home.svg` |
| 2 | `list.html` | 课程列表 | 二级 | 必选 | 分类筛选、关键词搜索、搜索历史、排序、网格/列表视图、分页、收藏 | `/api/categories`、`/api/contents`、`/api/favorites` | `list.svg` |
| 3 | `detail.html` | 课程详情 | 三级 | 必选 | URL `id` 取数、故事/发现/任务/讨论、选择反馈、任务清单、想法保存、评论、点赞、相关推荐 | `/api/contents/:id`、`/api/comments`、`/api/favorites`、`/api/notes` | `detail.svg` |
| 4 | `login.html` | 登录 | — | 必选 | 账号密码校验、图形验证码、token 保存、返回地址 | `/api/auth/login`、`/api/auth/captcha` | `auth.svg` |
| 5 | `register.html` | 注册 | — | 必选 | 用户名/昵称/邮箱/密码校验、密码强度、图形验证码、注册后登录 | `/api/auth/register`、`/api/auth/captcha` | `auth.svg` |
| 6 | `profile.html` | 个人中心 | — | 必选 | 用户信息、收藏、笔记、作品、学习记录图表、昵称/密码设置、退出 | `/api/auth/me`、`/api/favorites`、`/api/notes`、`/api/artworks`、`/api/learning/summary` | `profile.svg` |
| 7 | `reading.html` | 发现之书 | — | 自选 | 四卷 22 页阅读、卷/页切换、进度、标记已读、阅读档案导出 | `/api/reading/volumes`、`/api/reading/pages`、`/api/contents/:id` | `reading.svg` |
| 8 | `studio.html` | 奇幻画坊 | — | 自选 | Canvas 手绘、笔刷/橡皮/撤销、模板、AI 生成、保存作品 | `/api/artworks`、`/api/ai/image` | `studio.svg` |
| 9 | `gallery.html` | 作品画廊 | — | 自选 | 作品筛选、灯箱查看、点赞、文化来信 | `/api/artworks`、`/api/artworks/:id/like` | `list.svg` |
| 10 | `notes.html` | 发现笔记 | — | 自选 | 文字笔记、录音、检索、编辑、删除、按故事筛选 | `/api/notes` | `profile.svg` |
| 11 | `about.html` | 关于/帮助 | — | 自选 | 项目介绍、七条路线、文化来源、AI 使用边界、FAQ 手风琴、隐私说明 | 静态内容 + `/api/categories` | `about.svg` |

> 说明：`reading.html`、`studio.html`、`gallery.html`、`notes.html`、`about.html` 属于指导书允许的「其余页面自选」。后台页面单独计算，不计入前台 11 页。

## 2. 后台页面清单（6 页，单独计算）

| 序号 | 页面文件 | 页面名称 | 主要功能 | 对应实体 | 接口前缀 |
| --- | --- | --- | --- | --- | --- |
| 1 | `admin/login.html` | 后台登录 | 管理员账号密码 + 验证码，角色校验 | 用户 | `/api/auth/login` |
| 2 | `admin/dashboard.html` | 仪表盘 | 统计卡片、分类内容柱状图、近 7 天趋势、热门内容、最新评论 | 内容/用户/评论/学习记录 | `/api/admin/stats/overview` |
| 3 | `admin/contents.html` | 内容管理 | 列表、搜索、分类筛选、分页、新增、编辑、删除、上下架 | 内容 | `/api/admin/contents` |
| 4 | `admin/categories.html` | 分类管理 | 列表、搜索、新增、编辑、删除（有内容时禁止删除） | 分类 | `/api/admin/categories` |
| 5 | `admin/users.html` | 用户管理 | 列表、搜索、新增、编辑昵称/角色/状态、重置密码、删除 | 用户 | `/api/admin/users` |
| 6 | `admin/comments.html` | 评论管理 | 列表、搜索、审核状态、编辑内容、删除 | 评论 | `/api/admin/comments` |

后台实体覆盖前台列表与详情的主要内容：内容表包含标题、副标题、分类、封面、故事、发现、经典原句、年龄、主题、技能、来源、浏览量、点赞数、状态；分类表对应前台七条路线；用户表对应登录与个人中心；评论表对应详情页讨论区。

## 3. 页面跳转关系

```text
所有前台页面页头
├── 首页 index.html
├── 课程 list.html
├── 发现之书 reading.html
├── 奇幻画坊 studio.html
├── 作品画廊 gallery.html
├── 发现笔记 notes.html
├── 关于 about.html
└── 用户入口
    ├── 未登录 → login.html?returnTo=当前页
    └── 已登录 → profile.html

首页
├── 开始探索 → list.html
├── 翻开我的书 → reading.html
├── 轮播三卷 → reading.html?volume=mountains|changes|voices
└── 推荐课程 → detail.html?id=...

列表页
├── 分类标签 → list.html?category=...
├── 搜索 → list.html?kw=...
├── 卡片 → detail.html?id=...
└── 收藏 → 个人中心 /api/favorites

详情页
├── 任务 → studio.html?unit=...
├── 讨论 → 需登录；登录后回跳 detail.html?id=...
├── 相关推荐 → detail.html?id=...
└── 来源链接 → 外部原始资料（新窗口，rel=noopener）

个人中心
├── 收藏 → detail.html?id=...
├── 笔记 → notes.html
├── 作品 → gallery.html / studio.html
└── 设置 → 修改昵称 / 修改密码 / 退出

后台
admin/login.html → admin/dashboard.html
dashboard → contents / categories / users / comments
任一后台页未登录 → admin/login.html?returnTo=...
任一管理接口 401 → 前端统一拦截并跳转后台登录
```

## 4. 页面结构规范

每个前台页面必须满足：

1. `<head>` 含 `<meta charset="UTF-8">` 与 `<meta name="viewport" content="width=device-width, initial-scale=1.0">`。
2. 页面包含 `<header>`（页头：品牌、主导航、搜索、用户入口）、`<main>`（主体）、`<footer>`（页脚：品牌、链接、版权、作者信息）。
3. 所有页面引用同一个外部样式表 `css/zhangjunjian.css`。
4. 每个 HTML/CSS/JS 文件头部注释包含：文件路径、姓名、学号、时间、说明。
5. `body` 使用 `data-zhang-page` 标记当前页，供导航高亮；受保护页面使用 `data-zhang-guard="user"`。
6. 所有交互使用 `addEventListener`，不使用内联事件。
7. 图片必须有 `alt`、宽高属性与 `loading="lazy"`（首屏图除外）。
8. 图标按钮必须有 `aria-label`；选项卡使用 `role="tab"`/`aria-selected`。

## 5. JavaScript 效果规划（10 个，满足不少于 6 个）

| 编号 | 类型 | 效果 | 用途 | 触发方式 | 所在页面 | 关键实现 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | JS | 推荐轮播 | 首页三卷推荐自动/手动切换 | 自动 5.6s + 左右按钮 + 指示点 + 键盘 + 触摸滑动 | `index.html` | `zhangInitCarousel()`，`setInterval` + `classList` |
| 2 | JS | tab 选项卡 | 详情「故事/发现/任务/讨论」、个人中心分区切换 | 点击标签 | `detail.html`、`profile.html` | `data-detail-tab` + `hidden` 属性 |
| 3 | JS | 搜索过滤 | 课程列表关键词筛选 | 输入框 `input` 防抖 + 回车 `submit` | `list.html` | `zhangDebounce()` + `URLSearchParams` + 接口查询 |
| 4 | JS | 滚动监听 | 页头吸顶阴影、返回顶部按钮、滚动入场 | `scroll` 事件 | 全站 | `zhangThrottle()` + `IntersectionObserver` |
| 5 | JS | 本地存储 | 收藏、搜索历史、任务勾选、想法草稿、阅读进度、主题偏好 | 页面交互时读写 | 全站 | `localStorage` 封装 |
| 6 | JS | 表单校验 | 登录、注册、评论、后台表单 | `submit` 事件 + 正则 | `login.html`、`register.html`、`detail.html`、后台 | 正则 + 逐字段错误提示 + 防重复提交 |
| 7 | JS | 模态框 / 抽屉 | 全站搜索、删除确认、作品灯箱、后台编辑对话框 | 点击按钮 | 全站 | `zhangOpenModal()`、`zhangConfirm()` |
| 8 | JS | 分页 | 列表与后台表格分页 | 点击页码/上一页/下一页 | `list.html`、后台 | 服务端分页 + 页码省略号算法 |
| 9 | JS | Canvas 绘画 | 画坊手绘、笔刷、橡皮、撤销 | 鼠标/触摸 `pointerdown/move/up` | `studio.html` | Canvas 2D + 历史栈 |
| 10 | JS | AI 对话 | 小书童问答、输入中动画、快捷问题 | 点击浮窗、提交表单、快捷按钮 | 全站 | `fetch` + 消息数组 + 打字指示器 |

## 6. 动画规划（6 处，满足不少于 3 处，覆盖 canvas / transition / animation）

| 编号 | 类型 | 动画 | 用途 | 触发条件 | 时长 / 缓动 | 所在页面 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Canvas | 水墨粒子背景 | 首页增加纸张与墨迹氛围，不干扰阅读 | 页面加载 + `requestAnimationFrame` | 持续，粒子 0.28px/帧 | `index.html` |
| 2 | transition | 卡片悬停反馈 | 卡片抬升、图片缓慢放大 | `hover` | 0.32s ease / 0.7s cubic-bezier | 全站卡片 |
| 3 | animation | 首页插画漂浮 + 印章呼吸 | 首屏视觉层次 | 自动循环 | 9s / 4.5s ease-in-out infinite | `index.html` |
| 4 | animation | 轮播指示点呼吸 | 提示当前幻灯片 | 自动循环 | 1.8s ease-in-out infinite | `index.html` |
| 5 | animation | 阅读页翻页进入 | 切换书页时的纸页感 | 切换页码 | 0.6s cubic-bezier(0.22,0.61,0.36,1) | `reading.html` |
| 6 | animation | 骨架屏微光 | 数据加载中的占位反馈 | 请求开始 | 1.4s linear infinite | 列表、详情、后台 |

> 所有动画在 `prefers-reduced-motion: reduce` 下自动降级为无动画或瞬时切换，不干扰使用。

## 7. 响应式策略

> 指导书不要求响应式，本项目以 **PC 端** 作为评分端（方案 A）。下列断点属于顺带适配：阶段 3 实现，阶段 6 用不同视口宽度验收；手机端只保证正常浏览，不制作移动端专属交互。

- 断点：`1080px`（平板/窄屏）、`760px`（手机）。
- 布局：所有列表使用 CSS Grid `repeat(3, 1fr)`，在 1080px 降为 2 列，760px 降为 1 列。
- 详情页、画坊、阅读页在 1080px 以下改为单列，侧栏取消 sticky。
- 导航在 760px 以下折叠为菜单按钮。
- 后台侧栏在 1080px 以下变为顶部横向导航。
- 移动端不使用 `float`，宽度使用相对单位与 Grid/Flex。

## 8. 数据实体初稿

| 实体 | 字段（初稿） | 主键 | 关联 |
| --- | --- | --- | --- |
| 用户 `zhang_users` | id, username, password_hash, nickname, email, role, status, created_at | id | 1:N 收藏/笔记/作品/评论/学习记录 |
| 分类 `zhang_categories` | id, name, slug, description, icon, sort_order | id | 1:N 内容 |
| 内容 `zhang_contents` | id, category_id, title, subtitle, summary, body, detail, classic, pinyin, cover, age_range, theme, skills, meta_json, source_title, source_url, views, likes, status, created_at, updated_at | id | N:1 分类；1:N 评论/收藏 |
| 评论 `zhang_comments` | id, content_id, user_id, username, body, rating, status, created_at | id | N:1 内容/用户 |
| 收藏 `zhang_favorites` | id, user_id, content_id, created_at | id | N:1 用户/内容；唯一约束 (user_id, content_id) |
| 笔记 `zhang_notes` | id, user_id, content_id, text, audio_path, created_at | id | N:1 用户/内容 |
| 作品 `zhang_artworks` | id, user_id, title, prompt, image_path, kind, likes, status, created_at | id | N:1 用户 |
| 学习记录 `zhang_learning` | id, user_id, action, page, content_id, duration_ms, created_at | id | N:1 用户 |
| 阅读卷 `zhang_reading_volumes` | id, title, title_en, subtitle, subtitle_en, cover, sort_order | id | 1:N 阅读页 |
| 阅读页 `zhang_reading_pages` | id, volume_id, page_title, page_title_en, unit_id, kind, sort_order | id | N:1 卷 |
| 令牌 `zhang_tokens` | token, user_id, created_at, expires_at | token | N:1 用户 |
| 验证码 `zhang_captchas` | id, answer, expires_at | id | — |

## 9. 接口初稿

| 序号 | 类别 | 方法 | 路径 | 参数 | 返回 |
| --- | --- | --- | --- | --- | --- |
| 1 | 概览 | GET | `/api/overview` | — | 课程数、分类数、阅读页数、作品数 |
| 2 | 分类 | GET | `/api/categories` | — | 分类数组（含 content_count） |
| 3 | 列表 | GET | `/api/contents` | page, size, category, kw, sort | `{ list, total, page, size, pages }` |
| 4 | 详情 | GET | `/api/contents/:id` | id | 单条完整内容（含 meta） |
| 5 | 搜索 | GET | `/api/search` | kw, page, size | 分页结果 |
| 6 | 点赞 | POST | `/api/contents/:id/like` | id | 最新点赞数 |
| 7 | 验证码 | GET | `/api/auth/captcha` | — | `{ id, svg }` |
| 8 | 登录 | POST | `/api/auth/login` | username, password, captchaId, captcha | `{ token, user }` |
| 9 | 注册 | POST | `/api/auth/register` | username, nickname, email, password, captchaId, captcha | `{ token, user }` |
| 10 | 当前用户 | GET | `/api/auth/me` | Bearer | `{ user }` |
| 11 | 退出 | POST | `/api/auth/logout` | Bearer | `{}` |
| 12 | 收藏列表 | GET | `/api/favorites` | Bearer | 内容数组 |
| 13 | 收藏新增 | POST | `/api/favorites` | contentId | `{}` |
| 14 | 收藏取消 | DELETE | `/api/favorites/:id` | id | `{}` |
| 15 | 评论列表 | GET | `/api/comments` | contentId | 评论数组 |
| 16 | 评论发布 | POST | `/api/comments` | contentId, body, rating | 新评论 |
| 17 | 笔记列表 | GET | `/api/notes` | Bearer | 笔记数组 |
| 18 | 笔记新增 | POST | `/api/notes` | text, contentId, audio | 新笔记 |
| 19 | 笔记删除 | DELETE | `/api/notes/:id` | id | `{}` |
| 20 | 作品列表 | GET | `/api/artworks` | page, size, kind, mine | 分页作品 |
| 21 | 作品新增 | POST | `/api/artworks` | image, title, prompt, kind | 新作品 |
| 22 | 作品点赞 | POST | `/api/artworks/:id/like` | id | 最新点赞数 |
| 23 | 学习记录 | POST | `/api/learning/records` | action, page, duration_ms | `{}` |
| 24 | 学习汇总 | GET | `/api/learning/summary` | Bearer | 近 7 天与分类统计 |
| 25 | AI 对话 | POST | `/api/ai/chat` | messages, unitId, page | `{ reply, mode, sources }` |
| 26 | AI 绘图 | POST | `/api/ai/image` | prompt | `{ url }` |
| 27 | 阅读卷 | GET | `/api/reading/volumes` | — | 卷数组 |
| 28 | 阅读页 | GET | `/api/reading/pages` | volume | 页数组 |
| 29 | 后台统计 | GET | `/api/admin/stats/overview` | Bearer admin | 统计对象 |
| 30 | 内容管理 | GET/POST/PUT/DELETE | `/api/admin/contents` | 分页/字段 | CRUD |
| 31 | 分类管理 | GET/POST/PUT/DELETE | `/api/admin/categories` | 分页/字段 | CRUD |
| 32 | 用户管理 | GET/POST/PUT/DELETE | `/api/admin/users` | 分页/字段 | CRUD |
| 33 | 评论管理 | GET/POST/PUT/DELETE | `/api/admin/comments` | 分页/字段 | CRUD |

> 最终实现以阶段 2 的接口文档为准；所有接口统一 `{ code, message, data }`。

## 10. 原型与相似度说明

- 本项目选择「原创原型」路径，原型稿位于 `docs/prototype/`。
- 原型与最终页面一一对应：首页、列表、详情、登录、注册、个人中心、阅读、画坊、画廊、笔记、关于、后台仪表盘。
- 视觉规范在 `docs/prototype/README.md` 中固定，最终实现按此执行。
- 原型稿为原创 SVG 线框，不包含任何外部网站截图。

## 11. 页面验收清单

| 检查项 | 首页 | 列表 | 详情 | 登录 | 注册 | 个人 | 阅读 | 画坊 | 画廊 | 笔记 | 关于 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 页头 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 主体 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 页脚 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| viewport | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 同一 CSS | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 文件头注释 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 接口驱动 | ✓ | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | ✓ | ✓ | 部分 |
| 无 CDN | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
