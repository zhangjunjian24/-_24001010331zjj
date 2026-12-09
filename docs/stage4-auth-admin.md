# 阶段 4 · 登录注册与后台管理说明

> 姓名：张钧健　学号：24001010331　时间：2026-12-09
>
> 项目：童游山海：万里有回声（三级项目）
>
> 阶段目标：完成前台登录/注册，以及后台 6 个页面；实现 token 登录态、管理员角色守卫、内容/分类/用户/评论四个实体 CRUD 与 ECharts 仪表盘。

## 1. 前台登录与注册

| 页面 | 文件 | 主要功能 | 接口 |
| --- | --- | --- | --- |
| 登录 | `login.html` | 用户名/密码/图形验证码校验、密码显示、记住我、演示账号填入、`returnTo` 安全回跳、登录态保存 | `GET /api/auth/captcha`、`POST /api/auth/login` |
| 注册 | `register.html` | 用户名/昵称/邮箱/密码/确认密码/验证码校验、密码强度条、隐私勾选、注册后自动登录 | `GET /api/auth/captcha`、`POST /api/auth/register` |

要点：

- 前端正则校验与后端校验双层保护；错误逐字段提示。
- 图形验证码 4 位，5 分钟有效，验证一次即失效；点击图片可刷新。
- 登录/注册成功后 token 与用户信息保存到 `localStorage`，请求头统一 `Authorization: Bearer <token>`。
- `returnTo` 只允许站内相对地址，拒绝 `http:`、`//` 与 `..`，防止开放重定向。
- 密码显示切换、密码强度条、演示账号按钮均使用 `addEventListener`，无内联事件。
- 演示账号：读者 `demo / demo123`，管理员 `admin / admin123`。

## 2. 后台页面清单

| 序号 | 文件 | 页面 | 主要功能 | 接口 |
| --- | --- | --- | --- | --- |
| 1 | `admin/login.html` | 后台登录 | 管理员账号密码 + 验证码；登录后校验 `role = admin`，非管理员清空登录态并提示 | `/api/auth/captcha`、`/api/auth/login`、`/api/auth/me` |
| 2 | `admin/dashboard.html` | 仪表盘 | 4 个统计卡片、分类内容柱状图、近 7 天趋势折线图、热门内容、最新评论 | `GET /api/admin/stats/overview` |
| 3 | `admin/contents.html` | 内容管理 | 分页、搜索、分类/状态筛选、新增、编辑、上下架、删除 | `GET/POST/PUT/DELETE /api/admin/contents`、`GET /api/admin/categories` |
| 4 | `admin/categories.html` | 分类管理 | 搜索、新增、编辑、删除；分类下有内容时显示 409 提示 | `GET/POST/PUT/DELETE /api/admin/categories` |
| 5 | `admin/users.html` | 用户管理 | 分页、搜索、角色筛选、新增、编辑昵称/邮箱/角色/状态、重置密码、删除 | `GET/POST/PUT/DELETE /api/admin/users` |
| 6 | `admin/comments.html` | 评论管理 | 分页、搜索、状态筛选、编辑内容/评分/状态、显示隐藏、删除 | `GET/PUT/DELETE /api/admin/comments` |

后台页面共用 `admin/js/admin.js` 与全站 `css/zhangjunjian.css`，侧栏导航、日期、管理员信息由脚本统一渲染。

## 3. 鉴权与守卫

```text
管理员输入账号 + 密码 + 验证码
        │
        ▼
POST /api/auth/login  → 返回 token 与 user
        │
        ├── user.role !== 'admin' → 清空 localStorage，提示无权限
        └── user.role === 'admin' → 保存 token，进入 dashboard
        │
        ▼
每个后台页面加载 admin/js/admin.js
        │
        ├── 无 token → admin/login.html?returnTo=...
        ├── GET /api/auth/me 失败 → 清理登录态并跳转
        └── role === 'admin' → 渲染侧栏并加载页面数据
        │
        ▼
所有 /api/admin/* 请求携带 Bearer token
        ├── 未登录：HTTP 401 + code 401
        └── 普通读者：HTTP 403 + code 403
```

- 服务端 `zhangAdminRequired` 中间件统一拦截，前端守卫只负责体验，安全边界在服务端。
- `zhangApi()` 遇到 401 会清理本地 token 并派发 `zhang:unauthorized`；后台脚本监听后跳转登录页。
- 后台登录页对已登录管理员自动跳转，避免重复登录。
- 退出登录调用 `POST /api/auth/logout` 删除服务端 token，并清理本地登录态。
- 修改密码后服务端删除其他设备的 token，当前 token 保留。

## 4. 四个实体 CRUD

| 实体 | 列表能力 | 新增 | 编辑 | 删除 | 约束 |
| --- | --- | --- | --- | --- | --- |
| 内容 | 分页、关键词、分类、状态 | 标题、分类、副标题、封面、适龄、主题、能力、摘要、经典原句、来源、正文、解释 | 同新增，保留未提交的 meta | 级联删除评论与收藏 | 标题与分类必填；slug 自动生成且唯一 |
| 分类 | 搜索、内容数量 | 名称、slug、简介、图标、排序 | 同新增 | 有内容时返回 409 | slug 仅小写字母/数字/短横线且唯一 |
| 用户 | 分页、关键词、角色 | 用户名、密码、昵称、邮箱、角色、状态 | 昵称、邮箱、角色、状态、密码（留空不改） | 级联删除个人数据 | 不能删除/停用/降级当前登录管理员 |
| 评论 | 分页、关键词、状态 | 前台发布 | 内容、评分、状态 | 直接删除 | 评分限制 1–5，内容最长 500 字 |

所有写操作成功后刷新当前列表；删除最后一条时会自动回到上一页。

## 5. JavaScript 效果与交互

| 效果 | 位置 | 说明 |
| --- | --- | --- |
| 图形验证码 | `js/auth.js`、`admin/js/admin.js` | 获取 SVG、点击刷新、提交失败自动换一张 |
| 表单校验 | 登录、注册、后台四个表单 | 正则、长度、必填、密码一致性、按钮防重复提交 |
| 密码强度 | `js/auth.js` | 根据长度、字母、数字、符号计算 5 级强度条 |
| 搜索防抖 | 后台四个列表页 | `zhangDebounce` 350ms，输入即筛选 |
| 分页 | 内容、用户、评论 | 服务端分页，页码省略号算法 |
| 模态框 | 内容/分类/用户/评论编辑 | 共用 `.zhang-modal`，支持遮罩、Esc、关闭按钮 |
| 二次确认 | 所有删除操作 | `zhangConfirm()` 返回 Promise |
| 状态切换 | 内容上下架、评论显示隐藏 | 直接调用 PUT，无需打开编辑框 |
| 实时反馈 | 全站 | `zhangToast()` 成功/失败提示 |
| 列表骨架/加载 | 后台表格 | 加载行 + 旋转指示器；空状态与错误状态分离 |
| ECharts 图表 | `admin/dashboard.html` | 本地 `js/vendor/echarts.min.js`，柱状图 + 折线图，窗口缩放自适应 |

## 6. 接口使用清单

| 接口 | 方法 | 使用页面 |
| --- | --- | --- |
| `/api/auth/captcha` | GET | 前台登录、注册、后台登录 |
| `/api/auth/login` | POST | 前台登录、后台登录 |
| `/api/auth/register` | POST | 前台注册 |
| `/api/auth/me` | GET | 后台守卫、登录页自动跳转 |
| `/api/auth/logout` | POST | 后台退出登录 |
| `/api/admin/stats/overview` | GET | 仪表盘 |
| `/api/admin/contents` | GET / POST | 内容列表、新增 |
| `/api/admin/contents/:id` | PUT / DELETE | 内容编辑、上下架、删除 |
| `/api/admin/categories` | GET / POST | 分类列表、新增、内容表单下拉 |
| `/api/admin/categories/:id` | PUT / DELETE | 分类编辑、删除 |
| `/api/admin/users` | GET / POST | 用户列表、新增 |
| `/api/admin/users/:id` | PUT / DELETE | 用户编辑、重置密码、删除 |
| `/api/admin/comments` | GET | 评论列表 |
| `/api/admin/comments/:id` | PUT / DELETE | 评论编辑、隐藏/恢复、删除 |

## 7. 截图索引

截图由 Edge 无头模式真实渲染，尺寸 1440 宽，均位于 `docs/screenshots/`：

| 文件 | 页面 | 尺寸 | 说明 |
| --- | --- | --- | --- |
| `login.png` | 前台登录 | 1440×1100 | 插画、表单、验证码、演示账号 |
| `register.png` | 前台注册 | 1440×1300 | 注册字段、密码强度、隐私勾选 |
| `admin-login.png` | 后台登录 | 1440×1000 | 管理员登录卡片与验证码 |
| `admin-dashboard.png` | 仪表盘 | 1440×1300 | 统计卡片、两张图表、热门内容与最新评论 |
| `admin-contents.png` | 内容管理 | 1440×1300 | 搜索筛选、内容表格、分页 |
| `admin-categories.png` | 分类管理 | 1440×1100 | 五条路线、图标、内容数量与操作 |
| `admin-users.png` | 用户管理 | 1440×1300 | 用户列表、角色与状态 |
| `admin-comments.png` | 评论管理 | 1440×1300 | 评论列表、评分、状态与分页 |

## 8. 自查结果

### 8.1 页面与资源

- `login.html`、`register.html`、`admin/login.html`、`admin/dashboard.html`、`admin/contents.html`、`admin/categories.html`、`admin/users.html`、`admin/comments.html`、`js/auth.js`、`admin/js/admin.js` 均返回 HTTP 200。
- 后台 6 页均包含文件头注释、viewport、同一 CSS、`data-zhang-admin` 标记；后台页面设置 `data-ai="off"`，不加载前台 AI 浮窗。
- 后台页面 ID 无重复；侧栏导航、管理员信息与日期由公共脚本渲染，五个内容页结构一致。
- 图标统一使用 `images/icons.svg`；后台通过 `window.ZHANG_ICON_BASE = '../images'` 修正子目录相对路径。

### 8.2 鉴权与接口

- 未登录访问后台统计接口：HTTP **401**。
- 普通读者 token 访问后台统计接口：HTTP **403**。
- 管理员登录后：统计接口 200；内容、分类、用户、评论列表 200。
- 实测管理员 CRUD：新增分类 → 新增内容 → 修改内容 → 新增用户 → 修改用户 → 修改评论 → 删除内容 → 删除分类 → 删除用户，全部返回 `code: 0`；清理后内容总数回到 42。
- 后台登录页对非管理员账号会清空本地 token 并提示，不会把读者账号当作管理员。

### 8.3 代码与合规

- `admin/js/admin.js`、`js/auth.js`、`js/api.js`、`js/common.js` 均通过 `node --check`。
- 无 Vue、React、jQuery、Bootstrap、Tailwind 或 UI/CSS 框架；无 CDN；无内联事件。
- 表单均有 `<label>`；图标按钮有 `aria-label`；后台导航当前页使用 `aria-current="page"`。
- 密码只以 `scrypt$salt$hash` 形式存库；前端不接触 API Key；`.env`、数据库与上传目录不提交。

### 8.4 后续阶段

- 阶段 5 实现 `/api/ai/chat` 与 `/api/ai/image` 的服务端大模型代理，并形成至少 10 条提示词记录。
- 阶段 6 对照指导书 20 项评分自查、跨视口兼容性测试与发布。
- 阶段 7 整理项目报告、演示视频与最终成果物清单。
