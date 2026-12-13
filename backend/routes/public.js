/*
  文件：backend/routes/public.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-09
  说明：公开接口：概览、分类、列表、详情、搜索、评论、阅读卷页与点赞。
*/

import express from 'express'
import { db } from '../db.js'
import { zhangOk, zhangFail, zhangParsePagination, zhangPaginated, zhangStringValue } from '../lib/response.js'

const router = express.Router()

const LIST_FIELDS = `
  c.id, c.category_id, c.slug, c.title, c.subtitle, c.summary, c.cover,
  c.classic, c.pinyin,
  c.age_range, c.theme, c.skills, c.views, c.likes, c.status, c.created_at, c.updated_at,
  cat.name AS category_name, cat.slug AS category_slug
`

function zhangMapMeta(raw) {
  try {
    return raw ? JSON.parse(raw) : {}
  } catch (error) {
    return {}
  }
}

function zhangMapContent(row, full = false) {
  if (!row) return null
  const item = {
    id: Number(row.id),
    category_id: Number(row.category_id),
    category_name: row.category_name || '',
    category_slug: row.category_slug || '',
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    summary: row.summary,
    classic: row.classic || '',
    pinyin: row.pinyin || '',
    cover: row.cover,
    age_range: row.age_range,
    theme: row.theme,
    skills: row.skills,
    source_title: row.source_title || '',
    source_url: row.source_url || '',
    views: Number(row.views || 0),
    likes: Number(row.likes || 0),
    status: Number(row.status || 0),
    created_at: row.created_at,
    updated_at: row.updated_at
  }
  if (full) {
    item.body = row.body || ''
    item.detail = row.detail || ''
    item.meta = zhangMapMeta(row.meta_json)
  }
  return item
}

function zhangBuildFilters(query) {
  const conditions = ['c.status = 1']
  const params = []
  const category = zhangStringValue(query.category, 40)
  const keyword = zhangStringValue(query.kw, 60)
  if (category) {
    conditions.push('cat.slug = ?')
    params.push(category)
  }
  if (keyword) {
    const like = '%' + keyword + '%'
    conditions.push('(c.title LIKE ? OR c.subtitle LIKE ? OR c.summary LIKE ? OR c.body LIKE ? OR c.classic LIKE ?)')
    params.push(like, like, like, like, like)
  }
  return { where: 'WHERE ' + conditions.join(' AND '), params, keyword }
}

function zhangOrderFor(sort) {
  switch (sort) {
    case 'hot':
      return 'c.views DESC, c.id DESC'
    case 'liked':
      return 'c.likes DESC, c.id DESC'
    case 'title':
      return 'c.title ASC, c.id ASC'
    default:
      return 'c.created_at DESC, c.id DESC'
  }
}

function zhangQueryList(query) {
  const { page, size, offset } = zhangParsePagination(query, 9, 24)
  const { where, params } = zhangBuildFilters(query)
  const totalRow = db
    .prepare(
      'SELECT COUNT(*) AS total FROM zhang_contents c JOIN zhang_categories cat ON cat.id = c.category_id ' + where
    )
    .get(...params)
  const rows = db
    .prepare(
      'SELECT ' + LIST_FIELDS + ' FROM zhang_contents c JOIN zhang_categories cat ON cat.id = c.category_id ' +
        where + ' ORDER BY ' + zhangOrderFor(query.sort) + ' LIMIT ? OFFSET ?'
    )
    .all(...params, size, offset)
  return zhangPaginated(rows.map((row) => zhangMapContent(row)), totalRow.total, page, size)
}

router.get('/health', (req, res) => {
  zhangOk(res, { status: 'ok', service: 'shanhai-explorer', version: '1.0.0' })
})

router.get('/overview', (req, res) => {
  const get = (sql) => Number(db.prepare(sql).get().total || 0)
  zhangOk(res, {
    contents: get('SELECT COUNT(*) AS total FROM zhang_contents WHERE status = 1'),
    categories: get('SELECT COUNT(*) AS total FROM zhang_categories'),
    readingPages: get('SELECT COUNT(*) AS total FROM zhang_reading_pages'),
    artworks: get('SELECT COUNT(*) AS total FROM zhang_artworks WHERE status = 1'),
    users: get('SELECT COUNT(*) AS total FROM zhang_users WHERE status = 1'),
    comments: get('SELECT COUNT(*) AS total FROM zhang_comments WHERE status = 1')
  })
})

router.get('/categories', (req, res) => {
  const rows = db
    .prepare(
      `SELECT c.id, c.name, c.slug, c.description, c.icon, c.sort_order,
        COUNT(ct.id) AS content_count
       FROM zhang_categories c
       LEFT JOIN zhang_contents ct ON ct.category_id = c.id AND ct.status = 1
       GROUP BY c.id
       ORDER BY c.sort_order ASC, c.id ASC`
    )
    .all()
  zhangOk(res, rows.map((row) => ({ ...row, id: Number(row.id), content_count: Number(row.content_count || 0) })))
})

router.get('/contents', (req, res) => {
  zhangOk(res, zhangQueryList(req.query))
})

router.get('/search', (req, res) => {
  const keyword = zhangStringValue(req.query.kw, 60)
  if (!keyword) return zhangFail(res, 400, '请输入搜索关键词')
  zhangOk(res, zhangQueryList({ ...req.query, kw: keyword }))
})

router.post('/contents/:id/like', (req, res) => {
  const id = Number(req.params.id)
  const row = db.prepare('SELECT id, likes FROM zhang_contents WHERE id = ? AND status = 1').get(id)
  if (!row) return zhangFail(res, 404, '内容不存在')
  db.prepare('UPDATE zhang_contents SET likes = likes + 1 WHERE id = ?').run(id)
  zhangOk(res, { id, likes: Number(row.likes || 0) + 1 })
})

router.get('/contents/slug/:slug', (req, res) => {
  const slug = zhangStringValue(req.params.slug, 80)
  const row = db
    .prepare(
      'SELECT c.*, cat.name AS category_name, cat.slug AS category_slug FROM zhang_contents c JOIN zhang_categories cat ON cat.id = c.category_id WHERE c.slug = ? AND c.status = 1'
    )
    .get(slug)
  if (!row) return zhangFail(res, 404, '内容不存在或已下架')
  zhangOk(res, zhangMapContent(row, true))
})

router.get('/contents/:id', (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isFinite(id) || id <= 0) return zhangFail(res, 400, 'id 参数不正确')
  const row = db
    .prepare(
      'SELECT c.*, cat.name AS category_name, cat.slug AS category_slug FROM zhang_contents c JOIN zhang_categories cat ON cat.id = c.category_id WHERE c.id = ?'
    )
    .get(id)
  if (!row || Number(row.status) !== 1) return zhangFail(res, 404, '内容不存在或已下架')
  db.prepare('UPDATE zhang_contents SET views = views + 1 WHERE id = ?').run(id)
  row.views = Number(row.views || 0) + 1
  zhangOk(res, zhangMapContent(row, true))
})

router.get('/comments', (req, res) => {
  const contentId = Number(req.query.contentId)
  const params = []
  let where = 'WHERE c.status = 1'
  if (Number.isFinite(contentId) && contentId > 0) {
    where += ' AND c.content_id = ?'
    params.push(contentId)
  }
  const rows = db
    .prepare(
      'SELECT c.id, c.content_id, c.user_id, c.username, c.body, c.rating, c.created_at FROM zhang_comments c ' +
        where + ' ORDER BY c.created_at DESC, c.id DESC LIMIT 80'
    )
    .all(...params)
  zhangOk(res, rows.map((row) => ({ ...row, id: Number(row.id), content_id: Number(row.content_id), rating: Number(row.rating) })))
})

router.get('/reading/volumes', (req, res) => {
  const rows = db.prepare('SELECT * FROM zhang_reading_volumes ORDER BY sort_order ASC').all()
  zhangOk(res, rows)
})

router.get('/reading/pages', (req, res) => {
  const volume = zhangStringValue(req.query.volume, 40)
  const rows = volume
    ? db.prepare('SELECT * FROM zhang_reading_pages WHERE volume_id = ? ORDER BY sort_order ASC').all(volume)
    : db.prepare('SELECT * FROM zhang_reading_pages ORDER BY sort_order ASC').all()
  zhangOk(res, rows.map(({ content_json: zhangRaw, ...zhangPage }) => {
    let zhangContent = {}
    try { zhangContent = JSON.parse(zhangRaw || '{}') } catch { /* 前端提示内容异常，支持重试。 */ }
    return { ...zhangPage, content: zhangContent }
  }))
})

export default router
