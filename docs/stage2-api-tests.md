# 阶段 2 · 接口测试记录

> 姓名：张钧健　学号：24001010331　时间：2026-12-07
>
> 测试方式：`npm run test:api`，对运行中的本地服务发起真实 HTTP 请求。
> 测试地址：`http://127.0.0.1:3003`　数据库：`backend/data/zhangjunjian.db`

## 测试汇总

| 序号 | 接口 | 方法 | 路径 | HTTP | code | 结果 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 服务健康检查 | GET | `/api/health` | 200 | 0 | 通过 |
| 2 | 站点概览 | GET | `/api/overview` | 200 | 0 | 通过 |
| 3 | 分类列表 | GET | `/api/categories` | 200 | 0 | 通过 |
| 4 | 内容分页列表 | GET | `/api/contents?page=1&size=3` | 200 | 0 | 通过 |
| 5 | 内容详情 | GET | `/api/contents/1` | 200 | 0 | 通过 |
| 6 | 关键词搜索（九尾狐） | GET | `/api/search?kw=%E4%B9%9D%E5%B0%BE%E7%8B%90` | 200 | 0 | 通过 |
| 7 | 搜索缺少关键词应返回 400 | GET | `/api/search` | 400 | 400 | 通过 |
| 8 | 评论列表 | GET | `/api/comments?contentId=1` | 200 | 0 | 通过 |
| 9 | 阅读卷列表 | GET | `/api/reading/volumes` | 200 | 0 | 通过 |
| 10 | 阅读页列表（第一卷） | GET | `/api/reading/pages?volume=mountains` | 200 | 0 | 通过 |
| 11 | 内容点赞 | POST | `/api/contents/1/like` | 200 | 0 | 通过 |
| 12 | 未登录访问收藏应返回 401 | GET | `/api/favorites` | 401 | 401 | 通过 |
| 13 | 读者登录 | POST | `/api/auth/login` | 200 | 0 | 通过 |
| 14 | 读取当前用户 | GET | `/api/auth/me` | 200 | 0 | 通过 |
| 15 | 收藏列表 | GET | `/api/favorites` | 200 | 0 | 通过 |
| 16 | 新增收藏 | POST | `/api/favorites` | 200 | 0 | 通过 |
| 17 | 取消收藏 | DELETE | `/api/favorites/2` | 200 | 0 | 通过 |
| 18 | 笔记列表 | GET | `/api/notes` | 200 | 0 | 通过 |
| 19 | 新增文字笔记 | POST | `/api/notes` | 200 | 0 | 通过 |
| 20 | 删除测试笔记 | DELETE | `/api/notes/4` | 200 | 0 | 通过 |
| 21 | 学习汇总 | GET | `/api/learning/summary` | 200 | 0 | 通过 |
| 22 | 普通用户访问后台统计应返回 403 | GET | `/api/admin/stats/overview` | 403 | 403 | 通过 |
| 23 | 管理员登录 | POST | `/api/auth/login` | 200 | 0 | 通过 |
| 24 | 管理员访问后台统计 | GET | `/api/admin/stats/overview` | 200 | 0 | 通过 |
| 25 | 后台内容列表 | GET | `/api/admin/contents?page=1&size=5` | 200 | 0 | 通过 |
| 26 | 后台用户列表 | GET | `/api/admin/users?page=1&size=5` | 200 | 0 | 通过 |
| 27 | 后台评论列表 | GET | `/api/admin/comments?page=1&size=5` | 200 | 0 | 通过 |
| 28 | 后台新增分类 | POST | `/api/admin/categories` | 200 | 0 | 通过 |
| 29 | 后台新增内容 | POST | `/api/admin/contents` | 200 | 0 | 通过 |
| 30 | 后台修改内容 | PUT | `/api/admin/contents/12` | 200 | 0 | 通过 |
| 31 | 后台删除内容 | DELETE | `/api/admin/contents/12` | 200 | 0 | 通过 |
| 32 | 后台删除测试分类 | DELETE | `/api/admin/categories/4` | 200 | 0 | 通过 |

- 通过：32
- 未通过：0
- 总计：32

## 请求与响应示例

### 1. 服务健康检查

```http
GET /api/health HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "status": "ok",
    "service": "shanhai-explorer",
    "version": "1.0.0"
  }
}
```

### 2. 站点概览

```http
GET /api/overview HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "contents": 11,
    "categories": 3,
    "readingPages": 19,
    "artworks": 5,
    "users": 5,
    "comments": 22
  }
}
```

### 3. 分类列表

```http
GET /api/categories HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "id": 1,
      "name": "山海探险",
      "slug": "shanhaijing",
      "description": "走进中国古籍里的想象世界，观察山林，创作你的山海伙伴。",
      "icon": "paw",
      "sort_order": 1,
      "content_count": 3
    },
    {
      "id": 2,
      "name": "友爱故事",
      "slug": "lunyu",
      "description": "用《论语》里的智慧，想一想怎样尊重朋友、学习与守约。",
      "icon": "heart",
      "sort_order": 2,
      "content_count": 5
    },
    {
      "id": 3,
      "name": "寓言故事屋",
      "slug": "fables",
      "description": "读三个中国寓言，预测结果，把故事里的智慧用到新问题中。",
      "icon": "book",
      "sort_order": 3,
      "content_count": 3
    }
  ]
}
```

### 4. 内容分页列表

```http
GET /api/contents?page=1&size=3 HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      {
        "id": 1,
        "category_id": 2,
        "category_name": "友爱故事",
        "category_slug": "lunyu",
        "slug": "friend-boundaries",
        "title": "小船可以借我吗？",
        "subtitle": "May I borrow the boat?",
        "summary": "小林想借小禾还没做好的木船。小禾现在不想借。先听听两个人的想法，再尝试一种尊重彼此的回应。",
        "classic": "",
        "pinyin": "",
        "cover": "/images/round2/friendship-garden-ai-v1.webp",
        "age_range": "7–12 岁",
        "theme": "友爱故事",
        "skills": "品德修养,语言表达,社交礼仪",
        "source_title": "",
        "source_url": "",
        "views": 120,
        "likes": 8,
        "status": 1,
        "created_at": "2026-12-09T01:00:00.000Z",
        "updated_at": "2026-12-09T01:00:00.000Z"
      },
      {
        "id": 2,
        "category_id": 1,
        "category_name": "山海探险",
        "category_slug": "shanha
…（已截断）
```

### 5. 内容详情

```http
GET /api/contents/1 HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "id": 1,
    "category_id": 2,
    "category_name": "友爱故事",
    "category_slug": "lunyu",
    "slug": "friend-boundaries",
    "title": "小船可以借我吗？",
    "subtitle": "May I borrow the boat?",
    "summary": "小林想借小禾还没做好的木船。小禾现在不想借。先听听两个人的想法，再尝试一种尊重彼此的回应。",
    "classic": "己所不欲，勿施于人。",
    "pinyin": "shù",
    "cover": "/images/round2/friendship-garden-ai-v1.webp",
    "age_range": "7–12 岁",
    "theme": "友爱故事",
    "skills": "品德修养,语言表达,社交礼仪",
    "source_title": "《论语·颜渊》12.2",
    "source_url": "https://ctext.org/analects/yan-yuan/zh",
    "views": 121,
    "likes": 8,
    "status": 1,
    "created_at": "2026-12-09T01:00:00.000Z",
    "updated_at": "2026-12-09T01:00:00.000Z",
    "body": "小林想借小禾还没做好的木船。小禾现在不想借。先听听两个人的想法，再尝试一种尊重彼此的回应。",
    "detail": "古句可以启发体谅他人的思考。这是现代借物情境的延伸，不是原文中的故事。拒绝借出自己的物品可以被尊重；失望也可以好好表达。",
    "meta": {
      "keyword"
…（已截断）
```

### 6. 关键词搜索（九尾狐）

```http
GET /api/search?kw=%E4%B9%9D%E5%B0%BE%E7%8B%90 HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      {
        "id": 2,
        "category_id": 1,
        "category_name": "山海探险",
        "category_slug": "shanhaijing",
        "slug": "fox-observe",
        "title": "九尾狐 · 山林观察员",
        "subtitle": "Nine-tailed fox · A forest observer",
        "summary": "《山海经》写到青丘山有一种长着九条尾巴的狐。它是古人的神话想象。今天，你将跟着画卷里的线索，观察山林，认识这个神话形象。",
        "classic": "",
        "pinyin": "",
        "cover": "/images/3.webp",
        "age_range": "6–10 岁",
        "theme": "山海探险",
        "skills": "观察力,自然科普,想象力",
        "source_title": "",
        "source_url": "",
        "views": 157,
        "likes": 21,
        "status": 1,
        "created_at": "2026-12-08T02:00:00.000Z",
        "updated_at": "2026-12-08T02:00:00.000Z"
      }
    ],
    "total": 1,
    "page": 1,
    "size": 9,
    "pages": 1
  }
}
```

### 7. 搜索缺少关键词应返回 400

```http
GET /api/search HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 400）**

```json
{
  "code": 400,
  "message": "请输入搜索关键词",
  "data": null
}
```

### 8. 评论列表

```http
GET /api/comments?contentId=1 HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "id": 1,
      "content_id": 1,
      "user_id": 2,
      "username": "小读者",
      "body": "读完这一页，我想去窗边看看真正的树叶。",
      "rating": 4,
      "created_at": "2026-12-09T03:00:00.000Z"
    },
    {
      "id": 2,
      "content_id": 1,
      "user_id": 3,
      "username": "小禾",
      "body": "原来神话里的九尾狐不是现实动物，观察的时候要保持距离。",
      "rating": 5,
      "created_at": "2026-12-08T04:00:00.000Z"
    }
  ]
}
```

### 9. 阅读卷列表

```http
GET /api/reading/volumes HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "id": "mountains",
      "title": "第一卷 · 走进山海",
      "title_en": "Volume I · Into Shanhai",
      "subtitle": "青丘九尾狐与山林观察",
      "subtitle_en": "The Qingqiu fox and forest observation",
      "cover": "/images/round2/qingqiu-forest-ai-v1.webp",
      "sort_order": 1
    },
    {
      "id": "changes",
      "title": "第二卷 · 看见变化",
      "title_en": "Volume II · Notice change",
      "subtitle": "刻舟求剑与身边的线索",
      "subtitle_en": "The boat-and-sword story and clues around us",
      "cover": "/images/storybook-refresh/boat-river-ai-v1.webp",
      "sort_order": 2
    },
    {
      "id": "voices",
      "title": "第三卷 · 听见彼此",
      "title_en": "Volume III · Hear each other",
      "subtitle": "中国故事里的体谅、选择与信任",
      "subtitle_en": "Care, choice and trust in Chinese stories",
      "cover": "/images/round2/friendship-garden-ai-v1.w
…（已截断）
```

### 10. 阅读页列表（第一卷）

```http
GET /api/reading/pages?volume=mountains HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "id": "mountain",
      "volume_id": "mountains",
      "title": "「山」字，哪里像山峰？",
      "title_en": "Which parts of 山 resemble the peaks?",
      "unit_id": "",
      "kind": "reading",
      "part": "",
      "sort_order": 1
    },
    {
      "id": "forest",
      "volume_id": "mountains",
      "title": "到青丘，找三条线索",
      "title_en": "Find three clues in Qingqiu",
      "unit_id": "fox-observe",
      "kind": "fox",
      "part": "",
      "sort_order": 2
    },
    {
      "id": "old-text",
      "volume_id": "mountains",
      "title": "古书写了九尾狐的哪些特点？",
      "title_en": "Which fox features does the text describe?",
      "unit_id": "fox-observe",
      "kind": "fox",
      "part": "1.0",
      "sort_order": 3
    },
    {
      "id": "sources",
      "volume_id": "mountains",
      "title": "哪些特点来自原句，哪些来自插画？",
      "title_en":
…（已截断）
```

### 11. 内容点赞

```http
POST /api/contents/1/like HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "id": 1,
    "likes": 9
  }
}
```

### 12. 未登录访问收藏应返回 401

```http
GET /api/favorites HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 401）**

```json
{
  "code": 401,
  "message": "未登录或登录已过期",
  "data": null
}
```

### 13. 读者登录

```http
POST /api/auth/login HTTP/1.1
Host: 127.0.0.1:3003
Content-Type: application/json

{
  "username": "demo",
  "password": "demo123",
  "captchaId": "***",
  "captcha": "***"
}
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "登录成功",
  "data": {
    "token": "***token***",
    "user": {
      "id": 2,
      "username": "demo",
      "nickname": "小读者",
      "email": "demo@example.com",
      "role": "user",
      "status": 1,
      "avatar": "",
      "created_at": "2026-12-06T00:00:00.000Z"
    }
  }
}
```

### 14. 读取当前用户

```http
GET /api/auth/me HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "user": {
      "id": 2,
      "username": "demo",
      "nickname": "小读者",
      "email": "demo@example.com",
      "role": "user",
      "status": 1,
      "avatar": "",
      "created_at": "2026-12-06T00:00:00.000Z"
    }
  }
}
```

### 15. 收藏列表

```http
GET /api/favorites HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "id": 1,
      "category_id": 2,
      "slug": "friend-boundaries",
      "title": "小船可以借我吗？",
      "subtitle": "May I borrow the boat?",
      "summary": "小林想借小禾还没做好的木船。小禾现在不想借。先听听两个人的想法，再尝试一种尊重彼此的回应。",
      "cover": "/images/round2/friendship-garden-ai-v1.webp",
      "age_range": "7–12 岁",
      "theme": "友爱故事",
      "views": 121,
      "likes": 9,
      "created_at": "2026-12-09T01:00:00.000Z",
      "category_name": "友爱故事",
      "category_slug": "lunyu",
      "favorited_at": "2026-12-09T07:00:00.000Z"
    },
    {
      "id": 3,
      "category_id": 1,
      "slug": "bifang-forest",
      "title": "毕方 · 山林守护者",
      "subtitle": "Bifang · A forest guardian",
      "summary": "古籍里的毕方是一种像鹤、只有一只脚的神话鸟。本平台把它创编为山林守护者：它想请你帮忙，让山里的树木和动物安心生活。",
      "cover": "/images/4.webp",
      "age_range": "6–10 岁",
      "theme": "山海探险",

…（已截断）
```

### 16. 新增收藏

```http
POST /api/favorites HTTP/1.1
Host: 127.0.0.1:3003
Content-Type: application/json

{
  "contentId": 2
}
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "已收藏",
  "data": {
    "contentId": 2
  }
}
```

### 17. 取消收藏

```http
DELETE /api/favorites/2 HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "已取消收藏",
  "data": {
    "contentId": 2
  }
}
```

### 18. 笔记列表

```http
GET /api/notes HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "id": 1,
      "user_id": 2,
      "content_id": 1,
      "text": "我想把九尾狐画成一只安静观察森林的小狐狸，而不是会抓小动物的狐狸。",
      "audio_path": "",
      "created_at": "2026-12-09T08:00:00.000Z",
      "content_title": "小船可以借我吗？",
      "url": ""
    },
    {
      "id": 2,
      "user_id": 2,
      "content_id": 2,
      "text": "立春这天，我在窗边找到一片新叶子，颜色比冬天浅。",
      "audio_path": "",
      "created_at": "2026-12-08T08:00:00.000Z",
      "content_title": "九尾狐 · 山林观察员",
      "url": ""
    },
    {
      "id": 3,
      "user_id": 2,
      "content_id": 3,
      "text": "“己所不欲，勿施于人”可以用于借东西：先问一问朋友愿不愿意。",
      "audio_path": "",
      "created_at": "2026-12-07T08:00:00.000Z",
      "content_title": "毕方 · 山林守护者",
      "url": ""
    }
  ]
}
```

### 19. 新增文字笔记

```http
POST /api/notes HTTP/1.1
Host: 127.0.0.1:3003
Content-Type: application/json

{
  "text": "阶段 2 接口测试笔记",
  "contentId": 1
}
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "笔记已保存",
  "data": {
    "id": 4,
    "user_id": 2,
    "content_id": 1,
    "text": "阶段 2 接口测试笔记",
    "audio_path": "",
    "created_at": "2026-12-09T06:29:31.510Z",
    "url": ""
  }
}
```

### 20. 删除测试笔记

```http
DELETE /api/notes/4 HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "笔记已删除",
  "data": {
    "id": 4
  }
}
```

### 21. 学习汇总

```http
GET /api/learning/summary HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "last7Days": [
      {
        "date": "2026-12-03",
        "views": 1,
        "minutes": 3
      },
      {
        "date": "2026-12-04",
        "views": 1,
        "minutes": 3
      },
      {
        "date": "2026-12-05",
        "views": 1,
        "minutes": 3
      },
      {
        "date": "2026-12-06",
        "views": 1,
        "minutes": 2
      },
      {
        "date": "2026-12-07",
        "views": 1,
        "minutes": 2
      },
      {
        "date": "2026-12-08",
        "views": 1,
        "minutes": 2
      },
      {
        "date": "2026-12-09",
        "views": 1,
        "minutes": 2
      }
    ],
    "totals": {
      "views": 7,
      "minutes": 17,
      "contents": 1,
      "favorites": 4,
      "notes": 3,
      "artworks": 5
    },
    "categories": [
      {
        "name": "山海探险",
        "slug": "s
…（已截断）
```

### 22. 普通用户访问后台统计应返回 403

```http
GET /api/admin/stats/overview HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 403）**

```json
{
  "code": 403,
  "message": "需要管理员权限",
  "data": null
}
```

### 23. 管理员登录

```http
POST /api/auth/login HTTP/1.1
Host: 127.0.0.1:3003
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123",
  "captchaId": "***",
  "captcha": "***"
}
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "登录成功",
  "data": {
    "token": "***token***",
    "user": {
      "id": 1,
      "username": "admin",
      "nickname": "山长",
      "email": "admin@example.com",
      "role": "admin",
      "status": 1,
      "avatar": "",
      "created_at": "2026-12-09T00:00:00.000Z"
    }
  }
}
```

### 24. 管理员访问后台统计

```http
GET /api/admin/stats/overview HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "totals": {
      "contents": 11,
      "categories": 3,
      "users": 5,
      "comments": 22,
      "artworks": 5,
      "views": 3356
    },
    "byCategory": [
      {
        "name": "山海探险",
        "slug": "shanhaijing",
        "count": 3
      },
      {
        "name": "友爱故事",
        "slug": "lunyu",
        "count": 5
      },
      {
        "name": "寓言故事屋",
        "slug": "fables",
        "count": 3
      }
    ],
    "last7Days": [
      {
        "date": "2026-12-02",
        "users": 0,
        "comments": 0,
        "views": 0
      },
      {
        "date": "2026-12-03",
        "users": 0,
        "comments": 2,
        "views": 3
      },
      {
        "date": "2026-12-04",
        "users": 1,
        "comments": 2,
        "views": 3
      },
      {
        "date": "2026-12-05",
        "users": 0,
        "com
…（已截断）
```

### 25. 后台内容列表

```http
GET /api/admin/contents?page=1&size=5 HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      {
        "id": 1,
        "category_id": 2,
        "slug": "friend-boundaries",
        "title": "小船可以借我吗？",
        "subtitle": "May I borrow the boat?",
        "summary": "小林想借小禾还没做好的木船。小禾现在不想借。先听听两个人的想法，再尝试一种尊重彼此的回应。",
        "body": "小林想借小禾还没做好的木船。小禾现在不想借。先听听两个人的想法，再尝试一种尊重彼此的回应。",
        "detail": "古句可以启发体谅他人的思考。这是现代借物情境的延伸，不是原文中的故事。拒绝借出自己的物品可以被尊重；失望也可以好好表达。",
        "classic": "己所不欲，勿施于人。",
        "pinyin": "shù",
        "cover": "/images/round2/friendship-garden-ai-v1.webp",
        "age_range": "7–12 岁",
        "theme": "友爱故事",
        "skills": "品德修养,语言表达,社交礼仪",
        "meta_json": "{\"keyword\":{\"text\":\"恕\",\"pinyin\":\"shù\",\"meaning\":{\"zh\":\"试着从对方的处境想一想。\",\"en\":\"Try to consider the other person’s situation.\"}},\"question\":{\"zh\":\"你怎样既说出自己的想法，又尊重朋友？\",\"en\":\"How can you express yourself
…（已截断）
```

### 26. 后台用户列表

```http
GET /api/admin/users?page=1&size=5 HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      {
        "id": 1,
        "username": "admin",
        "nickname": "山长",
        "email": "admin@example.com",
        "role": "admin",
        "status": 1,
        "avatar": "",
        "created_at": "2026-12-09T00:00:00.000Z",
        "note_count": 0,
        "artwork_count": 0
      },
      {
        "id": 2,
        "username": "demo",
        "nickname": "小读者",
        "email": "demo@example.com",
        "role": "user",
        "status": 1,
        "avatar": "",
        "created_at": "2026-12-06T00:00:00.000Z",
        "note_count": 3,
        "artwork_count": 5
      },
      {
        "id": 3,
        "username": "xiaohe",
        "nickname": "小禾",
        "email": "",
        "role": "user",
        "status": 1,
        "avatar": "",
        "created_at": "2026-12-04T00:00:00.000Z",
        "note_count": 0,

…（已截断）
```

### 27. 后台评论列表

```http
GET /api/admin/comments?page=1&size=5 HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      {
        "id": 14,
        "content_id": 7,
        "user_id": 4,
        "username": "林老师",
        "body": "小书童讲得很清楚，我还想问一个关于这个故事的问题。",
        "rating": 5,
        "status": 1,
        "created_at": "2026-12-09T04:00:00.000Z",
        "content_title": "每个人有长处 · 互相学习"
      },
      {
        "id": 15,
        "content_id": 8,
        "user_id": 4,
        "username": "林老师",
        "body": "这个任务可以在家里完成，我打算和家人一起做。",
        "rating": 5,
        "status": 1,
        "created_at": "2026-12-09T03:00:00.000Z",
        "content_title": "答应的事情 · 诚实守约"
      },
      {
        "id": 1,
        "content_id": 1,
        "user_id": 2,
        "username": "小读者",
        "body": "读完这一页，我想去窗边看看真正的树叶。",
        "rating": 4,
        "status": 1,
        "created_at": "2026-12-09T03:00:00.000Z",
        "content_title": "小船可以借我吗？"

…（已截断）
```

### 28. 后台新增分类

```http
POST /api/admin/categories HTTP/1.1
Host: 127.0.0.1:3003
Content-Type: application/json

{
  "name": "接口测试分类",
  "slug": "test-stage2"
}
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "分类已创建",
  "data": {
    "id": 4,
    "name": "接口测试分类",
    "slug": "test-stage2",
    "description": "阶段 2 测试临时分类",
    "icon": "book",
    "sort_order": 99,
    "content_count": 0
  }
}
```

### 29. 后台新增内容

```http
POST /api/admin/contents HTTP/1.1
Host: 127.0.0.1:3003
Content-Type: application/json

{
  "title": "接口测试内容",
  "category_id": 4
}
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "内容已创建",
  "data": {
    "id": 12,
    "category_id": 4,
    "slug": "custom-3fa13fdf",
    "title": "接口测试内容",
    "subtitle": "",
    "summary": "用于验证后台 CRUD",
    "body": "测试正文",
    "detail": "",
    "classic": "",
    "pinyin": "",
    "cover": "/images/round2/mountain-hero-ai-v1.webp",
    "age_range": "",
    "theme": "",
    "skills": "",
    "meta_json": "{}",
    "source_title": "",
    "source_url": "",
    "views": 0,
    "likes": 0,
    "status": 1,
    "created_at": "2026-12-09T06:29:31.760Z",
    "updated_at": "2026-12-09T06:29:31.760Z",
    "category_name": "接口测试分类",
    "category_slug": "test-stage2",
    "meta": {}
  }
}
```

### 30. 后台修改内容

```http
PUT /api/admin/contents/12 HTTP/1.1
Host: 127.0.0.1:3003
Content-Type: application/json

{
  "title": "接口测试内容（已更新）"
}
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "内容已更新",
  "data": {
    "id": 12,
    "category_id": 4,
    "slug": "custom-3fa13fdf",
    "title": "接口测试内容（已更新）",
    "subtitle": "",
    "summary": "用于验证后台 CRUD",
    "body": "测试正文",
    "detail": "",
    "classic": "",
    "pinyin": "",
    "cover": "/images/round2/mountain-hero-ai-v1.webp",
    "age_range": "",
    "theme": "",
    "skills": "",
    "meta_json": "{}",
    "source_title": "",
    "source_url": "",
    "views": 0,
    "likes": 0,
    "status": 1,
    "created_at": "2026-12-09T06:29:31.760Z",
    "updated_at": "2026-12-09T06:29:31.774Z",
    "category_name": "接口测试分类",
    "category_slug": "test-stage2",
    "meta": {}
  }
}
```

### 31. 后台删除内容

```http
DELETE /api/admin/contents/12 HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "内容已删除",
  "data": {
    "id": 12
  }
}
```

### 32. 后台删除测试分类

```http
DELETE /api/admin/categories/4 HTTP/1.1
Host: 127.0.0.1:3003
```

**响应（HTTP 200）**

```json
{
  "code": 0,
  "message": "分类已删除",
  "data": {
    "id": 4
  }
}
```

## 说明

- 所有接口统一返回 `{ code, message, data }`。
- 受保护接口使用 `Authorization: Bearer <token>`；未登录返回 401，非管理员访问后台返回 403。
- token 与验证码答案在记录中已脱敏。
- 测试会创建临时分类/内容/笔记并随后删除，不污染种子数据。
