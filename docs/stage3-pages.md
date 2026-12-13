# 阶段 3 · 前台页面开发说明

> 姓名：张钧健　学号：24001010331　时间：2026-12-09
>
> 项目：童游山海：万里有回声（三级项目）
>
> 课程：高级网页设计 I（52001CC0DM）
>
> 阶段目标：完成 8 个以上前台页面，实现不少于 6 个 JavaScript 效果与不少于 3 处动画，全部数据由阶段 2 的真实接口驱动。

## 1. 本阶段完成范围

阶段 3 交付 **9 个前台页面**（登录、注册属于阶段 4，不在本阶段提交）：

| 序号 | 页面文件 | 页面名称 | 层级 | 主要功能 | 主要接口 | 截图 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `index.html` | 首页 | 一级 | 首屏青绿山水、推荐轮播、主题矩阵、三条路线分类卡片、阅读之书、AI 伴学入口、站点统计、Canvas 粒子背景 | `/api/overview`、`/api/categories` | `docs/screenshots/index.png`、`docs/screenshots/index-routes.png` |
| 2 | `list.html` | 课程列表 | 二级 | 三类筛选、关键词搜索、搜索历史、排序、网格/列表视图、分页、收藏；进入不同路线时切换图鉴卡、书笺卡、戏台卡三套版式，并同步路线主题抬头与印章 | `/api/categories`、`/api/contents`、`/api/favorites` | `docs/screenshots/list.png` |
| 3 | `detail.html` | 课程详情 | 三级 | URL `id` 取数、故事/发现/任务/讨论四个选项卡、选择反馈、任务清单、想法草稿、点赞、收藏、评论、相关推荐；按路线切换三套不同结构的沉浸式详情版式：山海「左侧任务栏 + 秘境场景 + 底部图鉴卡」、友爱「杏坛横卷 + 三张学习卡 + 居中阅读」、寓言「全宽夜场 + 故事海报带 + 侧栏阅读」 | `/api/contents/:id`、`/api/contents/:id/like`、`/api/comments`、`/api/favorites`、`/api/notes` | `docs/screenshots/detail.png` |
| 4 | `reading.html` | 发现之书 | 自选 | 四卷 19 页阅读、卷/页切换、进度条、标记已读、发现记录、阅读档案导出（JSON） | `/api/reading/volumes`、`/api/reading/pages`、`/api/contents/slug/:slug`、`/api/notes` | `docs/screenshots/reading.png` |
| 5 | `studio.html` | 奇幻画坊 | 自选 | Canvas 手绘、颜色/笔刷/橡皮/撤销/清空、背景替换、AI 底图、下载 PNG、保存作品、我的作品 | `/api/artworks`、`/api/ai/image`（阶段 5 接入） | `docs/screenshots/studio.png` |
| 6 | `gallery.html` | 作品画廊 | 自选 | 手绘/AI 筛选、分页、灯箱大图、点赞、文化来信与回信 | `/api/artworks`、`/api/artworks/:id/like` | `docs/screenshots/gallery.png` |
| 7 | `notes.html` | 发现笔记 | 自选 | 文字笔记、麦克风录音（最长 90 秒）、关联故事、检索、编辑、删除、本地草稿 | `/api/notes`、`/api/contents` | `docs/screenshots/notes.png` |
| 8 | `about.html` | 关于/帮助 | 自选 | 项目介绍、三条路线、文化来源、AI 使用边界、隐私说明、FAQ 手风琴 | `/api/overview`、`/api/categories` | `docs/screenshots/about.png` |
| 9 | `profile.html` | 个人中心 | 必选 | 用户信息、收藏、笔记、作品、学习记录 ECharts 折线图、分类进度、昵称/密码设置、减少动画偏好 | `/api/auth/me`、`/api/favorites`、`/api/notes`、`/api/artworks`、`/api/learning/summary`、`/api/auth/profile`、`/api/auth/password` | `docs/screenshots/profile.png` |

公共结构：9 个页面均使用同一份 `css/zhangjunjian.css`，均包含 `<header>`、`<main>`、`<footer>`、viewport、文件头注释与 `data-zhang-page` 标记；`notes.html`、`profile.html` 额外使用 `data-zhang-guard="user"`，未登录访问时统一提示并跳转 `login.html?returnTo=...`。

## 2. JavaScript 效果清单

| 编号 | 类型 | 效果 | 实现位置 | 说明 |
| --- | --- | --- | --- | --- |
| 1 | JS | 推荐轮播 | `js/index.js` `zhangInitCarousel()` | 5.6 秒自动播放，左右按钮、指示点、键盘左右键、触摸滑动；悬停或聚焦时暂停；`prefers-reduced-motion` 下不自动播放 |
| 2 | JS | 选项卡 | `js/detail.js` `zhangInitTabs()`、`js/profile.js` `zhangProfileShowTab()` | 详情页「故事/发现/任务/讨论」与个人中心分区；同步 `aria-selected`，用 `hidden` 切换面板 |
| 3 | JS | 搜索过滤 | `js/list.js` `zhangInitSearchInput()`、`js/common.js` `zhangInitSearch()` | 输入防抖 420ms + 回车提交；同步 URL 参数 `kw`；全站搜索弹窗与搜索历史 |
| 4 | JS | 滚动监听 | `js/common.js` `zhangInitScroll()` | `zhangThrottle(120ms)` 控制页头吸顶阴影与返回顶部按钮；`IntersectionObserver` 实现 `.zhang-reveal` 滚动入场 |
| 5 | JS | 本地存储 | `js/api.js`、各页面脚本 | token、用户、本机收藏、搜索历史、任务勾选、选择反馈、想法草稿、阅读进度、阅读发现、作品点赞、文化回信、列表视图、减少动画偏好 |
| 6 | JS | 表单校验 | `js/detail.js`、`js/notes.js`、`js/profile.js`、`js/reading.js` | 评论、笔记、昵称/邮箱、修改密码、阅读发现；提交前 `trim` 校验、长度限制、错误提示、按钮防重复提交 |
| 7 | JS | 模态框 / 对话框 | `js/common.js` `zhangOpenModal()`、`zhangConfirm()`；`js/gallery.js` 灯箱 | 全站搜索、删除确认、作品灯箱；支持遮罩与关闭按钮，`role="dialog"`、`aria-modal="true"` |
| 8 | JS | 分页 | `js/list.js` `zhangRenderPagination()`、`js/gallery.js` `zhangGalleryRenderPagination()` | 服务端分页；页码省略号算法；上一页/下一页；列表分页后平滑回到内容区 |
| 9 | JS | Canvas 绘画 | `js/studio.js` | 900×600 画布、Pointer 事件、画笔/橡皮、笔刷大小、颜色、撤销栈（18 步）、背景替换、清空、下载 PNG |
| 10 | JS | 录音 | `js/notes.js` `zhangNoteStartRecording()` | `MediaRecorder` + `getUserMedia`；优先 `audio/webm;codecs=opus`；90 秒上限；录音预览、重新录制、`multipart/form-data` 上传；不支持时提示改用文字 |
| 11 | 附加 | 作品点赞 | `js/gallery.js` | 调用点赞接口，localStorage 防同一浏览器重复点赞 |
| 12 | 附加 | 收藏 | `js/list.js`、`js/detail.js` | 登录后走 `/api/favorites`；未登录时存本机，登录后可同步 |
| 13 | 附加 | FAQ 手风琴 | `js/about.js` `zhangAboutAccordion()` | `aria-expanded` + `max-height` 过渡，窗口尺寸变化时重算高度 |
| 14 | 附加 | 学习记录 | `js/common.js` `zhangInitLearning()` | 页面浏览与离开时长上报 `/api/learning/records`，`pagehide` 使用 `keepalive` |
| 15 | 附加 | ECharts 图表 | `js/profile.js` `zhangProfileRenderChart()` | 本地 `js/vendor/echarts.min.js`，渲染近 7 天学习分钟折线图，数据来自 `/api/learning/summary` |

## 3. 动画清单

| 编号 | 类型 | 动画 | 实现 | 时长 / 缓动 | 所在页面 |
| --- | --- | --- | --- | --- | --- |
| 1 | Canvas | 水墨粒子背景 | `js/index.js` `zhangInitHeroCanvas()`，`requestAnimationFrame` | 持续；粒子速度 0.28px/帧，邻近粒子连线 | 首页 |
| 2 | transition | 卡片悬停抬升与封面缓慢放大 | `.zhang-card`、`.zhang-card-cover img`、`.zhang-route-card--shan/.--lunyu/.--fable` | 0.32–0.35s ease / 0.6–0.8s cubic-bezier(0.22, 0.61, 0.36, 1) | 全站卡片、三条路线课程卡 |
| 3 | animation | 首屏插画漂浮、印章呼吸、云线移动 | `zhangHeroFloat`、`zhangStamp`、`zhangCloud` | 9s / 4.5s / 16s，ease-in-out 或 linear infinite | 首页 |
| 4 | animation | 轮播指示点呼吸 | `zhangDotPulse` | 1.8s ease-in-out infinite | 首页 |
| 5 | animation | 阅读翻页进入 | `zhangPageIn` + `zhangReadingRerunAnimation()` | 0.6s cubic-bezier(0.22, 0.61, 0.36, 1) | 发现之书 |
| 6 | animation | 骨架屏微光 | `.zhang-skeleton` + `zhangShimmer` | 1.4s linear infinite | 首页、列表、详情、阅读、画廊、笔记、个人中心 |
| 7 | transition | 滚动入场 | `.zhang-reveal` + `IntersectionObserver` | 0.7s ease，位移 18px | 全站 |
| 8 | animation | AI 打字指示、录音波形、模态框、Toast | `zhangTyping`、`zhangWave`、`zhangModalIn`、`zhangToastIn` | 1.2s / 1.1s / 0.32s / 0.32s | 全站、笔记、AI 浮窗 |
| 9 | 降级 | 减少动画 | `prefers-reduced-motion: reduce` 与个人中心「减少动画」开关 | 动画关闭为瞬时切换 | 全站 |

## 4. 接口使用清单

| 接口 | 使用页面 | 说明 |
| --- | --- | --- |
| `GET /api/health` | — | 服务健康检查，供自查脚本使用 |
| `GET /api/overview` | 首页、关于 | 课程、分类、阅读页、作品数量 |
| `GET /api/categories` | 首页、列表、关于 | 三条路线、代表图与内容数量 |
| `GET /api/contents` | 列表、详情、笔记 | 分页、分类、关键词、排序 |
| `GET /api/contents/:id` | 详情 | 按 URL `id` 取完整内容，含 `meta` |
| `POST /api/contents/:id/like` | 详情 | 点赞 +1 |
| `GET /api/contents/slug/:slug` | 发现之书 | 阶段 3 新增：按 slug 取书页关联故事 |
| `GET /api/comments` | 详情 | 按内容读取评论 |
| `POST /api/comments` | 详情 | 登录后发布评论 |
| `GET /api/favorites` | 列表、详情、个人中心 | 读取当前用户收藏 |
| `POST /api/favorites` | 列表、详情 | 新增收藏 |
| `DELETE /api/favorites/:contentId` | 列表、详情、个人中心 | 取消收藏 |
| `GET /api/notes` | 发现之书、笔记、个人中心 | 读取发现笔记 |
| `POST /api/notes` | 详情、发现之书、笔记 | 新增文字或录音笔记 |
| `PUT /api/notes/:id` | 笔记 | 编辑笔记 |
| `DELETE /api/notes/:id` | 笔记、个人中心 | 删除笔记 |
| `GET /api/artworks` | 画坊、画廊、个人中心 | 作品分页、筛选、`mine=1` |
| `POST /api/artworks` | 画坊 | 保存 PNG 作品 |
| `POST /api/artworks/:id/like` | 画廊 | 作品点赞 |
| `DELETE /api/artworks/:id` | 个人中心 | 删除自己的作品 |
| `POST /api/learning/records` | 全站 | 浏览与离开时长 |
| `GET /api/learning/summary` | 个人中心 | 近 7 天、分类进度、最近记录 |
| `GET /api/auth/me` | 全站用户入口、个人中心 | 刷新登录用户 |
| `PUT /api/auth/profile` | 个人中心 | 修改昵称与邮箱 |
| `PUT /api/auth/password` | 个人中心 | 修改密码 |
| `POST /api/auth/logout` | 个人中心 | 退出登录 |
| `GET /api/reading/volumes` | 发现之书 | 四卷 |
| `GET /api/reading/pages` | 发现之书 | 19 页 |
| `POST /api/ai/chat` | 全站 AI 浮窗 | 阶段 3 已接好前端交互；真实模型代理在阶段 5 实现，当前失败时显示降级提示 |
| `POST /api/ai/image` | 画坊 | 阶段 3 已接好前端交互；真实绘图接口在阶段 5 实现，当前失败时提示「仍可手绘」 |

## 5. 后端配套改动

阶段 3 期间后端有两处小改动，随本阶段一起提交：

1. **新增 `GET /api/contents/slug/:slug`**（`backend/routes/public.js`）：发现之书的页面通过 `unit_id`（内容 slug）关联具体故事，用 slug 比 id 更稳定。
2. **修复上传 MIME 带参数问题**（`backend/routes/user.js`）：浏览器录音会产生 `audio/webm;codecs=opus` 这类带参数的 MIME，先按 `;` 截取主类型再匹配，避免合法录音被拒绝。

## 6. 截图索引

截图由 Edge 无头模式实际渲染页面后生成，尺寸 1440 宽，均位于 `docs/screenshots/`：

| 文件 | 页面 | 尺寸 | 说明 |
| --- | --- | --- | --- |
| `index.png` | 首页 | 1440×1200 | 首屏山水、印章、统计数字与推荐区 |
| `index-routes.png` | 首页 · 三条路线 | 1440×1100 | 三张路线分类卡片与代表图（寓言路线含圆形人物小图） |
| `list.png` | 课程列表 | 1440×1400 | 分类、搜索、排序、卡片网格与分页 |
| `detail.png` | 课程详情 | 1440×1500 | 故事、选项卡、选择反馈、任务与讨论 |
| `reading.png` | 发现之书 | 1440×1200 | 四卷目录、书页、进度与发现记录 |
| `studio.png` | 奇幻画坊 | 1440×1100 | 画布、画笔工具、AI 底图与作品保存 |
| `gallery.png` | 作品画廊 | 1440×1300 | 筛选、作品卡片、灯箱入口 |
| `notes.png` | 发现笔记 | 1440×1300 | 文字/录音表单、故事关联与笔记列表 |
| `about.png` | 关于/帮助 | 1440×1400 | 项目介绍、三条路线、文化来源与 FAQ |
| `profile.png` | 个人中心 | 1440×1500 | 用户信息、收藏、作品、学习图表与设置 |

## 7. 自查结果

### 7.1 页面与资源

- 9 个页面、`css/zhangjunjian.css`、11 个页面脚本、`js/vendor/echarts.min.js`、`images/icons.svg` 均返回 HTTP 200。
- 9 个页面均包含 `viewport`、`<header>`、`<main>`、`<footer>`，并引用同一份外部样式表。
- 所有页面均包含文件头注释（文件路径、姓名、学号、时间、说明）。
- 页面内 `id` 无重复；页面与脚本引用的图片均存在（`shanhai-drawing.png`、`drawing.png` 是下载/上传文件名，不是静态资源）。

### 7.2 代码与合规

- 所有 JS 通过 `node --check`，包括 `js/*.js` 与两处后端改动。
- 未发现 CDN 引用；无 Vue、React、jQuery、Bootstrap、Tailwind 或 UI/CSS 框架。
- 未发现内联事件；交互统一使用 `addEventListener`。
- 表单均有 `<label>`，图标按钮有 `aria-label`，选项卡与轮播有 `aria-selected` / `aria-label`。
- 动画在 `prefers-reduced-motion: reduce` 下降级；个人中心可手动开启「减少动画」。

### 7.3 浏览器实际渲染

- 使用 Edge 无头模式逐页渲染并截图，页面无空白、无脚本报错、无资源 404。
- 数据来自真实接口；断网或接口失败时，列表、详情、阅读、画廊、笔记均显示错误说明与「重新加载」按钮。
- AI 接口在阶段 3 尚未实现，浮窗与画坊会明确提示「暂不可用」，不伪装成真实调用。

### 7.4 尚未包含（后续阶段）

- `login.html`、`register.html`、`js/auth.js` 与后台 6 页属于阶段 4，本地已存在但不随阶段 3 提交。
- `/api/ai/chat`、`/api/ai/image` 的真实大模型代理与提示词记录属于阶段 5。
- 兼容性复测、20 项评分自查与发布属于阶段 6；项目报告与演示视频属于阶段 7。
