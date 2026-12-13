/*
  文件：backend/routes/admin.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-09
  说明：后台接口：仪表盘统计，以及内容、分类、用户、评论四个实体的 CRUD。全部要求管理员 token。
*/

import express from 'express'
import { randomBytes } from 'node:crypto'
import { db, zhangNowIso } from '../db.js'
import { zhangOk, zhangFail, zhangParsePagination, zhangPaginated, zhangStringValue } from '../lib/response.js'
import { zhangAdminRequired, zhangCleanUser } from '../lib/auth.js'
import { zhangHashPassword } from '../lib/password.js'
import '../../js/content-meta.js'

const { zhangValidateContentMeta } = globalThis.ZHANG_CONTENT_META

const router = express.Router()
router.use(zhangAdminRequired)

function zhangTodayMinus(days) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  date.setHours(0, 0, 0, 0)
  return date
}

function zhangLastSevenDays() {
  const days = []
  for (let offset = 6; offset >= 0; offset -= 1) {
    days.push(zhangTodayMinus(offset).toISOString().slice(0, 10))
  }
  return days
}

function zhangMapAdminContent(row) {
  if (!row) return null
  let meta = {}
  try {
    meta = row.meta_json ? JSON.parse(row.meta_json) : {}
  } catch (error) {
    meta = {}
  }
  return {
    ...row,
    id: Number(row.id),
    category_id: Number(row.category_id),
    views: Number(row.views || 0),
    likes: Number(row.likes || 0),
    status: Number(row.status || 0),
    meta
  }
}

/* ============================================================
   仪表盘
   ============================================================ */
router.get('/stats/overview', (req, res) => {
  const total = (sql, ...params) => Number(db.prepare(sql).get(...params).total || 0)
  const totals = {
    contents: total('SELECT COUNT(*) AS total FROM zhang_contents WHERE status = 1'),
    categories: total('SELECT COUNT(*) AS total FROM zhang_categories'),
    users: total('SELECT COUNT(*) AS total FROM zhang_users WHERE status = 1'),
    comments: total('SELECT COUNT(*) AS total FROM zhang_comments WHERE status = 1'),
    artworks: total('SELECT COUNT(*) AS total FROM zhang_artworks WHERE status = 1'),
    views: total('SELECT COALESCE(SUM(views), 0) AS total FROM zhang_contents')
  }

  const byCategory = db
    .prepare(
      `SELECT cat.name, cat.slug, COUNT(c.id) AS count
       FROM zhang_categories cat
       LEFT JOIN zhang_contents c ON c.category_id = cat.id AND c.status = 1
       GROUP BY cat.id ORDER BY cat.sort_order ASC`
    )
    .all()
    .map((row) => ({ name: row.name, slug: row.slug, count: Number(row.count || 0) }))

  const days = zhangLastSevenDays()
  const start = zhangTodayMinus(6).toISOString()
  const groupByDay = (sql) => {
    const map = new Map()
    db.prepare(sql).all(start).forEach((row) => map.set(row.day, Number(row.value || 0)))
    return map
  }
  const usersMap = groupByDay("SELECT substr(created_at,1,10) AS day, COUNT(*) AS value FROM zhang_users WHERE created_at >= ? GROUP BY day")
  const commentsMap = groupByDay("SELECT substr(created_at,1,10) AS day, COUNT(*) AS value FROM zhang_comments WHERE created_at >= ? GROUP BY day")
  const viewsMap = groupByDay("SELECT substr(created_at,1,10) AS day, COUNT(*) AS value FROM zhang_learning WHERE action = 'page_view' AND created_at >= ? GROUP BY day")
  const last7Days = days.map((day) => ({
    date: day,
    users: usersMap.get(day) || 0,
    comments: commentsMap.get(day) || 0,
    views: viewsMap.get(day) || 0
  }))

  const topContents = db
    .prepare(
      `SELECT c.id, c.title, c.views, cat.name AS category_name
       FROM zhang_contents c JOIN zhang_categories cat ON cat.id = c.category_id
       WHERE c.status = 1 ORDER BY c.views DESC LIMIT 5`
    )
    .all()
    .map((row) => ({ ...row, id: Number(row.id), views: Number(row.views || 0) }))

  const recentComments = db
    .prepare(
      `SELECT c.id, c.username, c.body, c.rating, c.created_at, ct.title AS content_title
       FROM zhang_comments c LEFT JOIN zhang_contents ct ON ct.id = c.content_id
       WHERE c.status = 1 ORDER BY c.created_at DESC, c.id DESC LIMIT 6`
    )
    .all()
    .map((row) => ({ ...row, id: Number(row.id), rating: Number(row.rating) }))

  zhangOk(res, { totals, byCategory, last7Days, topContents, recentComments })
})

/* ============================================================
   内容管理
   ============================================================ */
router.get('/contents', (req, res) => {
  const { page, size, offset } = zhangParsePagination(req.query, 10, 50)
  const kw = zhangStringValue(req.query.kw, 60)
  const category = zhangStringValue(req.query.category, 40)
  const status = String(req.query.status || '')
  const conditions = ['1 = 1']
  const params = []
  if (kw) {
    conditions.push('(c.title LIKE ? OR c.subtitle LIKE ? OR c.summary LIKE ?)')
    const like = '%' + kw + '%'
    params.push(like, like, like)
  }
  if (category) {
    conditions.push('cat.slug = ?')
    params.push(category)
  }
  if (status === '0' || status === '1') {
    conditions.push('c.status = ?')
    params.push(Number(status))
  }
  const where = 'WHERE ' + conditions.join(' AND ')
  const total = db
    .prepare('SELECT COUNT(*) AS total FROM zhang_contents c JOIN zhang_categories cat ON cat.id = c.category_id ' + where)
    .get(...params).total
  const rows = db
    .prepare(
      `SELECT c.*, cat.name AS category_name, cat.slug AS category_slug
       FROM zhang_contents c JOIN zhang_categories cat ON cat.id = c.category_id
       ${where} ORDER BY c.updated_at DESC, c.id DESC LIMIT ? OFFSET ?`
    )
    .all(...params, size, offset)
  zhangOk(res, zhangPaginated(rows.map(zhangMapAdminContent), total, page, size))
})

function zhangUniqueSlug(base) {
  let slug = base
  let suffix = 1
  while (db.prepare('SELECT id FROM zhang_contents WHERE slug = ?').get(slug)) {
    slug = base + '-' + suffix
    suffix += 1
  }
  return slug
}

router.post('/contents', (req, res) => {
  const body = req.body || {}
  const title = zhangStringValue(body.title, 100)
  const categoryId = Number(body.category_id || body.categoryId)
  if (!title) return zhangFail(res, 400, '请填写内容标题')
  const category = db.prepare('SELECT id FROM zhang_categories WHERE id = ?').get(categoryId)
  if (!category) return zhangFail(res, 400, '请选择有效的分类')
  const slug = zhangUniqueSlug(zhangStringValue(body.slug, 60) || 'custom-' + randomBytes(4).toString('hex'))
  const zhangMetaResult = zhangValidateContentMeta(body.meta === undefined ? {} : body.meta)
  if (zhangMetaResult.error) return zhangFail(res, 400, zhangMetaResult.error)
  const meta = zhangMetaResult.meta
  const result = db
    .prepare(
      `INSERT INTO zhang_contents
       (category_id, slug, title, subtitle, summary, body, detail, classic, pinyin, cover, age_range, theme, skills, meta_json, source_title, source_url, views, likes, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      categoryId,
      slug,
      title,
      zhangStringValue(body.subtitle, 160),
      zhangStringValue(body.summary, 300),
      zhangStringValue(body.body, 6000),
      zhangStringValue(body.detail, 6000),
      zhangStringValue(body.classic, 200),
      zhangStringValue(body.pinyin, 100),
      zhangStringValue(body.cover, 200) || '/images/round2/mountain-hero-ai-v1.webp',
      zhangStringValue(body.age_range, 40),
      zhangStringValue(body.theme, 60),
      zhangStringValue(body.skills, 200),
      JSON.stringify(meta),
      zhangStringValue(body.source_title, 160),
      zhangStringValue(body.source_url, 300),
      Number(body.views) || 0,
      Number(body.likes) || 0,
      body.status === 0 || body.status === '0' ? 0 : 1,
      zhangNowIso(),
      zhangNowIso()
    )
  const row = db
    .prepare('SELECT c.*, cat.name AS category_name, cat.slug AS category_slug FROM zhang_contents c JOIN zhang_categories cat ON cat.id = c.category_id WHERE c.id = ?')
    .get(Number(result.lastInsertRowid))
  zhangOk(res, zhangMapAdminContent(row), '内容已创建')
})

router.put('/contents/:id', (req, res) => {
  const id = Number(req.params.id)
  const existing = db.prepare('SELECT * FROM zhang_contents WHERE id = ?').get(id)
  if (!existing) return zhangFail(res, 404, '内容不存在')
  const body = req.body || {}
  const categoryId = body.category_id !== undefined || body.categoryId !== undefined ? Number(body.category_id || body.categoryId) : existing.category_id
  if (!db.prepare('SELECT id FROM zhang_categories WHERE id = ?').get(categoryId)) return zhangFail(res, 400, '分类不存在')
  const zhangExistingMeta = (() => {
    try {
      return existing.meta_json ? JSON.parse(existing.meta_json) : {}
    } catch (error) {
      return {}
    }
  })()
  const zhangMetaResult = zhangValidateContentMeta(body.meta === undefined ? {} : body.meta, zhangExistingMeta)
  if (zhangMetaResult.error) return zhangFail(res, 400, zhangMetaResult.error)
  const meta = zhangMetaResult.meta
  db.prepare(
    `UPDATE zhang_contents SET
      category_id = ?, title = ?, subtitle = ?, summary = ?, body = ?, detail = ?, classic = ?, pinyin = ?, cover = ?,
      age_range = ?, theme = ?, skills = ?, meta_json = ?, source_title = ?, source_url = ?, status = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    categoryId,
    zhangStringValue(body.title, 100) || existing.title,
    body.subtitle !== undefined ? zhangStringValue(body.subtitle, 160) : existing.subtitle,
    body.summary !== undefined ? zhangStringValue(body.summary, 300) : existing.summary,
    body.body !== undefined ? zhangStringValue(body.body, 6000) : existing.body,
    body.detail !== undefined ? zhangStringValue(body.detail, 6000) : existing.detail,
    body.classic !== undefined ? zhangStringValue(body.classic, 200) : existing.classic,
    body.pinyin !== undefined ? zhangStringValue(body.pinyin, 100) : existing.pinyin,
    body.cover !== undefined ? zhangStringValue(body.cover, 200) : existing.cover,
    body.age_range !== undefined ? zhangStringValue(body.age_range, 40) : existing.age_range,
    body.theme !== undefined ? zhangStringValue(body.theme, 60) : existing.theme,
    body.skills !== undefined ? zhangStringValue(body.skills, 200) : existing.skills,
    JSON.stringify(meta),
    body.source_title !== undefined ? zhangStringValue(body.source_title, 160) : existing.source_title,
    body.source_url !== undefined ? zhangStringValue(body.source_url, 300) : existing.source_url,
    body.status !== undefined ? (Number(body.status) === 0 ? 0 : 1) : existing.status,
    zhangNowIso(),
    id
  )
  const row = db
    .prepare('SELECT c.*, cat.name AS category_name, cat.slug AS category_slug FROM zhang_contents c JOIN zhang_categories cat ON cat.id = c.category_id WHERE c.id = ?')
    .get(id)
  zhangOk(res, zhangMapAdminContent(row), '内容已更新')
})

router.delete('/contents/:id', (req, res) => {
  const id = Number(req.params.id)
  const existing = db.prepare('SELECT id FROM zhang_contents WHERE id = ?').get(id)
  if (!existing) return zhangFail(res, 404, '内容不存在')
  db.prepare('DELETE FROM zhang_contents WHERE id = ?').run(id)
  zhangOk(res, { id }, '内容已删除')
})

/* ============================================================
   分类管理
   ============================================================ */
router.get('/categories', (req, res) => {
  const { page, size, offset } = zhangParsePagination(req.query, 10, 50)
  const kw = zhangStringValue(req.query.kw, 40)
  const params = []
  let where = 'WHERE 1 = 1'
  if (kw) {
    where += ' AND (c.name LIKE ? OR c.slug LIKE ?)'
    params.push('%' + kw + '%', '%' + kw + '%')
  }
  const zhangTotal = db.prepare('SELECT COUNT(*) AS total FROM zhang_categories c ' + where).get(...params).total
  const rows = db
    .prepare(
      `SELECT c.*, COUNT(ct.id) AS content_count
       FROM zhang_categories c
       LEFT JOIN zhang_contents ct ON ct.category_id = c.id
       ${where} GROUP BY c.id ORDER BY c.sort_order ASC, c.id ASC LIMIT ? OFFSET ?`
    )
    .all(...params, size, offset)
  zhangOk(res, zhangPaginated(rows.map((row) => ({ ...row, id: Number(row.id), content_count: Number(row.content_count || 0) })), zhangTotal, page, size))
})

router.post('/categories', (req, res) => {
  const body = req.body || {}
  const name = zhangStringValue(body.name, 40)
  const slug = zhangStringValue(body.slug, 40)
  if (!name || !slug) return zhangFail(res, 400, '请填写分类名称与 slug')
  if (!/^[a-z0-9-]{2,40}$/.test(slug)) return zhangFail(res, 400, 'slug 只能使用小写字母、数字和短横线')
  if (db.prepare('SELECT id FROM zhang_categories WHERE slug = ?').get(slug)) return zhangFail(res, 409, 'slug 已存在')
  const result = db
    .prepare('INSERT INTO zhang_categories (name, slug, description, icon, sort_order) VALUES (?, ?, ?, ?, ?)')
    .run(name, slug, zhangStringValue(body.description, 200), zhangStringValue(body.icon, 30) || 'book', Number(body.sort_order) || 0)
  const row = db.prepare('SELECT * FROM zhang_categories WHERE id = ?').get(Number(result.lastInsertRowid))
  zhangOk(res, { ...row, id: Number(row.id), content_count: 0 }, '分类已创建')
})

router.put('/categories/:id', (req, res) => {
  const id = Number(req.params.id)
  const existing = db.prepare('SELECT * FROM zhang_categories WHERE id = ?').get(id)
  if (!existing) return zhangFail(res, 404, '分类不存在')
  const body = req.body || {}
  const slug = body.slug !== undefined ? zhangStringValue(body.slug, 40) : existing.slug
  if (!/^[a-z0-9-]{2,40}$/.test(slug)) return zhangFail(res, 400, 'slug 只能使用小写字母、数字和短横线')
  const duplicate = db.prepare('SELECT id FROM zhang_categories WHERE slug = ? AND id <> ?').get(slug, id)
  if (duplicate) return zhangFail(res, 409, 'slug 已存在')
  db.prepare('UPDATE zhang_categories SET name = ?, slug = ?, description = ?, icon = ?, sort_order = ? WHERE id = ?').run(
    zhangStringValue(body.name, 40) || existing.name,
    slug,
    body.description !== undefined ? zhangStringValue(body.description, 200) : existing.description,
    body.icon !== undefined ? zhangStringValue(body.icon, 30) : existing.icon,
    body.sort_order !== undefined ? Number(body.sort_order) || 0 : existing.sort_order,
    id
  )
  const row = db.prepare('SELECT * FROM zhang_categories WHERE id = ?').get(id)
  const count = db.prepare('SELECT COUNT(*) AS total FROM zhang_contents WHERE category_id = ?').get(id).total
  zhangOk(res, { ...row, id: Number(row.id), content_count: Number(count || 0) }, '分类已更新')
})

router.delete('/categories/:id', (req, res) => {
  const id = Number(req.params.id)
  const existing = db.prepare('SELECT id FROM zhang_categories WHERE id = ?').get(id)
  if (!existing) return zhangFail(res, 404, '分类不存在')
  const count = Number(db.prepare('SELECT COUNT(*) AS total FROM zhang_contents WHERE category_id = ?').get(id).total || 0)
  if (count > 0) return zhangFail(res, 409, '该分类下还有 ' + count + ' 条内容，请先移动或删除内容')
  db.prepare('DELETE FROM zhang_categories WHERE id = ?').run(id)
  zhangOk(res, { id }, '分类已删除')
})

/* ============================================================
   用户管理
   ============================================================ */
function zhangMapUser(row) {
  return { ...zhangCleanUser(row), note_count: Number(row.note_count || 0), artwork_count: Number(row.artwork_count || 0) }
}

router.get('/users', (req, res) => {
  const { page, size, offset } = zhangParsePagination(req.query, 10, 50)
  const kw = zhangStringValue(req.query.kw, 40)
  const role = String(req.query.role || '')
  const conditions = ['1 = 1']
  const params = []
  if (kw) {
    conditions.push('(u.username LIKE ? OR u.nickname LIKE ? OR u.email LIKE ?)')
    const like = '%' + kw + '%'
    params.push(like, like, like)
  }
  if (role === 'user' || role === 'admin') {
    conditions.push('u.role = ?')
    params.push(role)
  }
  const where = 'WHERE ' + conditions.join(' AND ')
  const total = db.prepare('SELECT COUNT(*) AS total FROM zhang_users u ' + where).get(...params).total
  const rows = db
    .prepare(
      `SELECT u.*,
        (SELECT COUNT(*) FROM zhang_notes n WHERE n.user_id = u.id) AS note_count,
        (SELECT COUNT(*) FROM zhang_artworks a WHERE a.user_id = u.id) AS artwork_count
       FROM zhang_users u ${where} ORDER BY u.created_at DESC, u.id DESC LIMIT ? OFFSET ?`
    )
    .all(...params, size, offset)
  zhangOk(res, zhangPaginated(rows.map(zhangMapUser), total, page, size))
})

router.post('/users', (req, res) => {
  const body = req.body || {}
  const username = zhangStringValue(body.username, 20)
  const password = String(body.password || '')
  const nickname = zhangStringValue(body.nickname, 20) || username
  const role = body.role === 'admin' ? 'admin' : 'user'
  if (!/^[A-Za-z0-9_一-龥]{3,20}$/.test(username)) return zhangFail(res, 400, '用户名需为 3–20 位字母、数字、下划线或汉字')
  if (password.length < 6 || password.length > 32) return zhangFail(res, 400, '密码长度需为 6–32 位')
  if (db.prepare('SELECT id FROM zhang_users WHERE username = ?').get(username)) return zhangFail(res, 409, '用户名已存在')
  const result = db
    .prepare('INSERT INTO zhang_users (username, password_hash, nickname, email, role, status, avatar, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .run(username, zhangHashPassword(password), nickname, zhangStringValue(body.email, 80), role, Number(body.status) === 0 ? 0 : 1, '', zhangNowIso())
  const row = db.prepare('SELECT * FROM zhang_users WHERE id = ?').get(Number(result.lastInsertRowid))
  zhangOk(res, zhangMapUser(row), '用户已创建')
})

router.put('/users/:id', (req, res) => {
  const id = Number(req.params.id)
  const existing = db.prepare('SELECT * FROM zhang_users WHERE id = ?').get(id)
  if (!existing) return zhangFail(res, 404, '用户不存在')
  const body = req.body || {}
  const role = body.role === 'admin' ? 'admin' : (body.role === 'user' ? 'user' : existing.role)
  const status = body.status !== undefined ? (Number(body.status) === 0 ? 0 : 1) : existing.status
  if (id === Number(req.user.id) && (role !== 'admin' || status !== 1)) {
    return zhangFail(res, 400, '不能停用或降级当前登录的管理员账号')
  }
  const password = body.password ? String(body.password) : ''
  if (password && (password.length < 6 || password.length > 32)) return zhangFail(res, 400, '新密码长度需为 6–32 位')
  db.prepare('UPDATE zhang_users SET nickname = ?, email = ?, role = ?, status = ?, password_hash = ? WHERE id = ?').run(
    body.nickname !== undefined ? zhangStringValue(body.nickname, 20) : existing.nickname,
    body.email !== undefined ? zhangStringValue(body.email, 80) : existing.email,
    role,
    status,
    password ? zhangHashPassword(password) : existing.password_hash,
    id
  )
  const row = db.prepare('SELECT * FROM zhang_users WHERE id = ?').get(id)
  zhangOk(res, zhangMapUser(row), '用户已更新')
})

router.delete('/users/:id', (req, res) => {
  const id = Number(req.params.id)
  if (id === Number(req.user.id)) return zhangFail(res, 400, '不能删除当前登录的账号')
  const existing = db.prepare('SELECT id FROM zhang_users WHERE id = ?').get(id)
  if (!existing) return zhangFail(res, 404, '用户不存在')
  db.prepare('DELETE FROM zhang_users WHERE id = ?').run(id)
  zhangOk(res, { id }, '用户已删除')
})

/* ============================================================
   评论管理
   ============================================================ */
router.get('/comments', (req, res) => {
  const { page, size, offset } = zhangParsePagination(req.query, 10, 50)
  const kw = zhangStringValue(req.query.kw, 60)
  const status = String(req.query.status || '')
  const conditions = ['1 = 1']
  const params = []
  if (kw) {
    conditions.push('(c.body LIKE ? OR c.username LIKE ?)')
    params.push('%' + kw + '%', '%' + kw + '%')
  }
  if (status === '0' || status === '1') {
    conditions.push('c.status = ?')
    params.push(Number(status))
  }
  const where = 'WHERE ' + conditions.join(' AND ')
  const total = db.prepare('SELECT COUNT(*) AS total FROM zhang_comments c ' + where).get(...params).total
  const rows = db
    .prepare(
      `SELECT c.*, ct.title AS content_title FROM zhang_comments c
       LEFT JOIN zhang_contents ct ON ct.id = c.content_id
       ${where} ORDER BY c.created_at DESC, c.id DESC LIMIT ? OFFSET ?`
    )
    .all(...params, size, offset)
  zhangOk(res, zhangPaginated(rows.map((row) => ({ ...row, id: Number(row.id), content_id: Number(row.content_id), rating: Number(row.rating), status: Number(row.status) })), total, page, size))
})

// 新增与编辑共享正文、评分和状态校验，部分更新沿用原字段。
function zhangAdminCommentInput(zhangInput, zhangExisting = {}) {
  const zhangBody = zhangInput.body === undefined ? zhangExisting.body : zhangInput.body
  const zhangRating = zhangInput.rating === undefined ? (zhangExisting.rating ?? 5) : zhangInput.rating
  const zhangStatus = zhangInput.status === undefined ? (zhangExisting.status ?? 1) : zhangInput.status
  if (typeof zhangBody !== 'string' || zhangBody.trim().length < 2 || zhangBody.trim().length > 500) return { error: '评论需为 2–500 字' }
  if (!Number.isInteger(zhangRating) || zhangRating < 1 || zhangRating > 5) return { error: '评分需为 1–5 的整数' }
  if (zhangStatus !== 0 && zhangStatus !== 1) return { error: '状态需为数字 0 或 1' }
  return { body: zhangBody.trim(), rating: zhangRating, status: zhangStatus }
}

router.post('/comments', (zhangReq, zhangRes) => {
  const zhangInput = zhangReq.body || {}
  if (!Number.isSafeInteger(zhangInput.contentId) || zhangInput.contentId <= 0 ||
      !Number.isSafeInteger(zhangInput.userId) || zhangInput.userId <= 0) {
    return zhangFail(zhangRes, 400, '请选择有效的课程和用户')
  }
  const zhangFields = zhangAdminCommentInput(zhangInput)
  if (zhangFields.error) return zhangFail(zhangRes, 400, zhangFields.error)
  const zhangContent = db.prepare('SELECT id FROM zhang_contents WHERE id = ?').get(zhangInput.contentId)
  if (!zhangContent) return zhangFail(zhangRes, 404, '关联的课程不存在')
  const zhangUser = db.prepare('SELECT id, nickname, username FROM zhang_users WHERE id = ? AND status = 1').get(zhangInput.userId)
  if (!zhangUser) return zhangFail(zhangRes, 404, '关联的用户不存在或已停用')
  const zhangResult = db.prepare(
    'INSERT INTO zhang_comments (content_id, user_id, username, body, rating, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(zhangContent.id, zhangUser.id, zhangUser.nickname || zhangUser.username, zhangFields.body, zhangFields.rating, zhangFields.status, zhangNowIso())
  const zhangRow = db.prepare('SELECT * FROM zhang_comments WHERE id = ?').get(Number(zhangResult.lastInsertRowid))
  zhangOk(zhangRes, zhangRow, '评论已创建')
})

router.put('/comments/:id', (req, res) => {
  const id = Number(req.params.id)
  const existing = db.prepare('SELECT * FROM zhang_comments WHERE id = ?').get(id)
  if (!existing) return zhangFail(res, 404, '评论不存在')
  const body = req.body || {}
  const zhangFields = zhangAdminCommentInput(body, existing)
  if (zhangFields.error) return zhangFail(res, 400, zhangFields.error)
  db.prepare('UPDATE zhang_comments SET body = ?, rating = ?, status = ? WHERE id = ?').run(
    zhangFields.body,
    zhangFields.rating,
    zhangFields.status,
    id
  )
  const row = db.prepare('SELECT * FROM zhang_comments WHERE id = ?').get(id)
  zhangOk(res, { ...row, id: Number(row.id), content_id: Number(row.content_id), rating: Number(row.rating), status: Number(row.status) }, '评论已更新')
})

router.delete('/comments/:id', (req, res) => {
  const id = Number(req.params.id)
  const existing = db.prepare('SELECT id FROM zhang_comments WHERE id = ?').get(id)
  if (!existing) return zhangFail(res, 404, '评论不存在')
  db.prepare('DELETE FROM zhang_comments WHERE id = ?').run(id)
  zhangOk(res, { id }, '评论已删除')
})

export default router
