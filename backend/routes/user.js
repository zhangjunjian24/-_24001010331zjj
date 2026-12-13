/*
  文件：backend/routes/user.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-09
  说明：登录用户接口：评论发布、收藏、发现笔记（文字/录音）、作品、学习记录与个人汇总。
*/

import express from 'express'
import multer from 'multer'
import { randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { db, zhangNowIso } from '../db.js'
import { zhangOk, zhangFail, zhangParsePagination, zhangPaginated, zhangStringValue } from '../lib/response.js'
import { zhangAuthRequired, zhangOptionalUser } from '../lib/auth.js'

const router = express.Router()
const directory = path.dirname(fileURLToPath(import.meta.url))
const uploadRoot = process.env.ZHANG_UPLOAD_DIR || path.join(directory, '..', 'uploads')
const audioDirectory = path.join(uploadRoot, 'audio')
const artworkDirectory = path.join(uploadRoot, 'artworks')
mkdirSync(audioDirectory, { recursive: true })
mkdirSync(artworkDirectory, { recursive: true })

const AUDIO_TYPES = {
  'audio/webm': '.webm',
  'audio/ogg': '.ogg',
  'audio/mp4': '.m4a',
  'audio/mpeg': '.mp3',
  'audio/wav': '.wav',
  'audio/x-wav': '.wav'
}
const IMAGE_TYPES = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp'
}

const audioUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, callback) => callback(null, !!AUDIO_TYPES[(file.mimetype || '').split(';')[0]])
})

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 6 * 1024 * 1024 },
  fileFilter: (req, file, callback) => callback(null, !!IMAGE_TYPES[(file.mimetype || '').split(';')[0]])
})

/* ============================================================
   评论发布：作者和显示状态只由服务端确定，隐藏由现有后台管理控制。
   ============================================================ */
router.post('/comments', zhangAuthRequired, (zhangReq, zhangRes) => {
  const zhangInput = zhangReq.body || {}
  const zhangContentId = zhangInput.contentId
  const zhangBody = typeof zhangInput.body === 'string' ? zhangInput.body.trim() : ''
  const zhangRating = zhangInput.rating === undefined ? 5 : zhangInput.rating

  if (!Number.isSafeInteger(zhangContentId) || zhangContentId <= 0) {
    return zhangFail(zhangRes, 400, '请选择有效的课程')
  }
  // 验证完整输入，超长正文直接拒绝，不静默截断用户想法。
  if (zhangBody.length < 2 || zhangBody.length > 500) {
    return zhangFail(zhangRes, 400, '留言需为 2–500 字')
  }
  if (!Number.isInteger(zhangRating) || zhangRating < 1 || zhangRating > 5) {
    return zhangFail(zhangRes, 400, '评分需为 1–5 的整数')
  }
  const zhangContent = db.prepare('SELECT id FROM zhang_contents WHERE id = ? AND status = 1').get(zhangContentId)
  if (!zhangContent) return zhangFail(zhangRes, 404, '内容不存在或已下架')

  const zhangResult = db.prepare(
    'INSERT INTO zhang_comments (content_id, user_id, username, body, rating, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(
    zhangContentId, zhangReq.user.id, zhangReq.user.nickname || zhangReq.user.username,
    zhangBody, zhangRating, 1, zhangNowIso()
  )
  const zhangComment = db.prepare(
    'SELECT id, content_id, user_id, username, body, rating, status, created_at FROM zhang_comments WHERE id = ?'
  ).get(Number(zhangResult.lastInsertRowid))
  zhangOk(zhangRes, zhangComment, '留言已发布')
})

/* ============================================================
   收藏
   ============================================================ */
router.get('/favorites', zhangAuthRequired, (req, res) => {
  const rows = db
    .prepare(
      `SELECT c.id, c.category_id, c.slug, c.title, c.subtitle, c.summary, c.cover,
        c.age_range, c.theme, c.views, c.likes, c.created_at,
        cat.name AS category_name, cat.slug AS category_slug, f.created_at AS favorited_at
       FROM zhang_favorites f
       JOIN zhang_contents c ON c.id = f.content_id AND c.status = 1
       JOIN zhang_categories cat ON cat.id = c.category_id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC, f.id DESC`
    )
    .all(req.user.id)
  zhangOk(res, rows.map((row) => ({ ...row, id: Number(row.id), views: Number(row.views || 0), likes: Number(row.likes || 0) })))
})

router.post('/favorites', zhangAuthRequired, (req, res) => {
  const contentId = Number(req.body && req.body.contentId)
  if (!Number.isFinite(contentId) || contentId <= 0) return zhangFail(res, 400, 'contentId 参数不正确')
  const content = db.prepare('SELECT id FROM zhang_contents WHERE id = ? AND status = 1').get(contentId)
  if (!content) return zhangFail(res, 404, '内容不存在')
  db.prepare('INSERT OR IGNORE INTO zhang_favorites (user_id, content_id, created_at) VALUES (?, ?, ?)').run(
    req.user.id,
    contentId,
    zhangNowIso()
  )
  zhangOk(res, { contentId }, '已收藏')
})

router.delete('/favorites/:contentId', zhangAuthRequired, (req, res) => {
  const contentId = Number(req.params.contentId)
  db.prepare('DELETE FROM zhang_favorites WHERE user_id = ? AND content_id = ?').run(req.user.id, contentId)
  zhangOk(res, { contentId }, '已取消收藏')
})

/* ============================================================
   发现笔记
   ============================================================ */
function zhangNoteRow(row) {
  return {
    ...row,
    id: Number(row.id),
    content_id: row.content_id === null ? null : Number(row.content_id),
    url: row.audio_path || ''
  }
}

router.get('/notes', zhangAuthRequired, (req, res) => {
  const rows = db
    .prepare(
      `SELECT n.id, n.user_id, n.content_id, n.text, n.audio_path, n.created_at,
        c.title AS content_title
       FROM zhang_notes n
       LEFT JOIN zhang_contents c ON c.id = n.content_id
       WHERE n.user_id = ?
       ORDER BY n.created_at DESC, n.id DESC`
    )
    .all(req.user.id)
  zhangOk(res, rows.map(zhangNoteRow))
})

router.post('/notes', zhangAuthRequired, audioUpload.single('audio'), async (req, res) => {
  const text = zhangStringValue(req.body && req.body.text, 2000)
  const contentIdRaw = Number(req.body && req.body.contentId)
  const contentId = Number.isFinite(contentIdRaw) && contentIdRaw > 0 ? contentIdRaw : null
  let audioPath = ''

  if (req.file) {
    const extension = AUDIO_TYPES[(req.file.mimetype || '').split(';')[0]]
    if (!extension) return zhangFail(res, 400, '不支持这种音频格式')
    const filename = randomUUID() + extension
    await writeFile(path.join(audioDirectory, filename), req.file.buffer)
    audioPath = '/uploads/audio/' + filename
  }
  if (!text && !audioPath) return zhangFail(res, 400, '请写下或录下一段想法')
  if (contentId) {
    const content = db.prepare('SELECT id FROM zhang_contents WHERE id = ?').get(contentId)
    if (!content) return zhangFail(res, 404, '关联的内容不存在')
  }

  const result = db
    .prepare('INSERT INTO zhang_notes (user_id, content_id, text, audio_path, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(req.user.id, contentId, text, audioPath, zhangNowIso())
  const row = db.prepare('SELECT * FROM zhang_notes WHERE id = ?').get(Number(result.lastInsertRowid))
  zhangOk(res, zhangNoteRow(row), '笔记已保存')
})

router.put('/notes/:id', zhangAuthRequired, (req, res) => {
  const id = Number(req.params.id)
  const text = zhangStringValue(req.body && req.body.text, 2000)
  if (!text) return zhangFail(res, 400, '请填写笔记内容')
  const result = db.prepare('UPDATE zhang_notes SET text = ? WHERE id = ? AND user_id = ?').run(text, id, req.user.id)
  if (!result.changes) return zhangFail(res, 404, '笔记不存在')
  zhangOk(res, { id, text }, '笔记已更新')
})

router.delete('/notes/:id', zhangAuthRequired, (req, res) => {
  const id = Number(req.params.id)
  const result = db.prepare('DELETE FROM zhang_notes WHERE id = ? AND user_id = ?').run(id, req.user.id)
  if (!result.changes) return zhangFail(res, 404, '笔记不存在')
  zhangOk(res, { id }, '笔记已删除')
})

/* ============================================================
   儿童作品
   ============================================================ */
function zhangArtworkRow(row) {
  return {
    ...row,
    id: Number(row.id),
    likes: Number(row.likes || 0),
    url: row.image_path,
    author: row.nickname || row.username || '小作者'
  }
}

router.get('/artworks', (req, res) => {
  const { page, size, offset } = zhangParsePagination(req.query, 12, 24)
  const kind = zhangStringValue(req.query.kind, 20)
  const mine = String(req.query.mine || '') === '1'
  const viewer = zhangOptionalUser(req)
  if (mine && !viewer) return zhangFail(res, 401, '请先登录后查看我的作品')

  const conditions = ['a.status = 1']
  const params = []
  if (kind === 'handdraw' || kind === 'aigc') {
    conditions.push('a.kind = ?')
    params.push(kind)
  }
  if (mine) {
    conditions.push('a.user_id = ?')
    params.push(viewer.id)
  }
  const where = 'WHERE ' + conditions.join(' AND ')
  const total = db.prepare('SELECT COUNT(*) AS total FROM zhang_artworks a ' + where).get(...params).total
  const rows = db
    .prepare(
      `SELECT a.*, u.username, u.nickname FROM zhang_artworks a
       JOIN zhang_users u ON u.id = a.user_id
       ${where}
       ORDER BY a.created_at DESC, a.id DESC
       LIMIT ? OFFSET ?`
    )
    .all(...params, size, offset)
  zhangOk(res, zhangPaginated(rows.map(zhangArtworkRow), total, page, size))
})

router.post('/artworks', zhangAuthRequired, imageUpload.single('image'), async (req, res) => {
  if (!req.file) return zhangFail(res, 400, '请提供作品图片')
  const extension = IMAGE_TYPES[(req.file.mimetype || '').split(';')[0]]
  const filename = randomUUID() + extension
  await writeFile(path.join(artworkDirectory, filename), req.file.buffer)
  const imagePath = '/uploads/artworks/' + filename
  const title = zhangStringValue(req.body && req.body.title, 60) || '我的作品'
  const prompt = zhangStringValue(req.body && req.body.prompt, 500)
  const kind = req.body && req.body.kind === 'aigc' ? 'aigc' : 'handdraw'
  const result = db
    .prepare(
      'INSERT INTO zhang_artworks (user_id, title, prompt, image_path, kind, likes, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    )
    .run(req.user.id, title, prompt, imagePath, kind, 0, 1, zhangNowIso())
  const row = db
    .prepare('SELECT a.*, u.username, u.nickname FROM zhang_artworks a JOIN zhang_users u ON u.id = a.user_id WHERE a.id = ?')
    .get(Number(result.lastInsertRowid))
  zhangOk(res, zhangArtworkRow(row), '作品已保存')
})

router.post('/artworks/:id/like', (req, res) => {
  const id = Number(req.params.id)
  const row = db.prepare('SELECT id, likes FROM zhang_artworks WHERE id = ? AND status = 1').get(id)
  if (!row) return zhangFail(res, 404, '作品不存在')
  db.prepare('UPDATE zhang_artworks SET likes = likes + 1 WHERE id = ?').run(id)
  zhangOk(res, { id, likes: Number(row.likes || 0) + 1 })
})

router.delete('/artworks/:id', zhangAuthRequired, (req, res) => {
  const id = Number(req.params.id)
  const row = db.prepare('SELECT id, user_id FROM zhang_artworks WHERE id = ?').get(id)
  if (!row) return zhangFail(res, 404, '作品不存在')
  if (Number(row.user_id) !== Number(req.user.id) && req.user.role !== 'admin') {
    return zhangFail(res, 403, '只能删除自己的作品')
  }
  db.prepare('DELETE FROM zhang_artworks WHERE id = ?').run(id)
  zhangOk(res, { id }, '作品已删除')
})

/* ============================================================
   学习记录
   ============================================================ */
router.post('/learning/records', (req, res) => {
  const body = req.body || {}
  const action = String(body.action || '')
  if (!['page_view', 'page_leave'].includes(action)) return zhangFail(res, 400, '无效的学习记录类型')
  const page = zhangStringValue(body.page, 120)
  const title = zhangStringValue(body.title, 120)
  const contentIdRaw = Number(body.contentId)
  const contentId = Number.isFinite(contentIdRaw) && contentIdRaw > 0 ? contentIdRaw : null
  const duration = Math.max(0, Math.min(86400000, Number(body.duration_ms) || 0))
  const viewer = zhangOptionalUser(req)
  db.prepare(
    'INSERT INTO zhang_learning (user_id, action, page, title, content_id, duration_ms, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(viewer ? viewer.id : null, action, page, title, contentId, Math.round(duration), zhangNowIso())
  zhangOk(res, { recorded: true })
})

function zhangLastSevenDays() {
  const days = []
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date()
    date.setDate(date.getDate() - offset)
    days.push(date.toISOString().slice(0, 10))
  }
  return days
}

router.get('/learning/summary', zhangAuthRequired, (req, res) => {
  const days = zhangLastSevenDays()
  const start = new Date()
  start.setDate(start.getDate() - 6)
  start.setHours(0, 0, 0, 0)
  const rows = db
    .prepare(
      `SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS views, SUM(duration_ms) AS duration
       FROM zhang_learning WHERE user_id = ? AND created_at >= ? GROUP BY day`
    )
    .all(req.user.id, start.toISOString())
  const byDay = new Map(rows.map((row) => [row.day, row]))
  const last7Days = days.map((day) => {
    const row = byDay.get(day)
    return { date: day, views: Number(row ? row.views : 0), minutes: Math.round(Number(row ? row.duration : 0) / 60000) }
  })

  const totals = db
    .prepare(
      `SELECT COUNT(*) AS views,
        COALESCE(SUM(duration_ms), 0) AS duration,
        COUNT(DISTINCT CASE WHEN content_id IS NOT NULL THEN content_id END) AS contents
       FROM zhang_learning WHERE user_id = ?`
    )
    .get(req.user.id)
  const favorites = db.prepare('SELECT COUNT(*) AS total FROM zhang_favorites WHERE user_id = ?').get(req.user.id).total
  const notes = db.prepare('SELECT COUNT(*) AS total FROM zhang_notes WHERE user_id = ?').get(req.user.id).total
  const artworks = db.prepare('SELECT COUNT(*) AS total FROM zhang_artworks WHERE user_id = ? AND status = 1').get(req.user.id).total

  const categories = db
    .prepare(
      `SELECT cat.name, cat.slug,
        COUNT(DISTINCT l.content_id) AS read_count,
        (SELECT COUNT(*) FROM zhang_contents c2 WHERE c2.category_id = cat.id AND c2.status = 1) AS total
       FROM zhang_learning l
       JOIN zhang_contents c ON c.id = l.content_id
       JOIN zhang_categories cat ON cat.id = c.category_id
       WHERE l.user_id = ?
       GROUP BY cat.id
       ORDER BY read_count DESC`
    )
    .all(req.user.id)

  const recent = db
    .prepare(
      `SELECT id, action, page, title, content_id, duration_ms, created_at
       FROM zhang_learning WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 10`
    )
    .all(req.user.id)

  zhangOk(res, {
    last7Days,
    totals: {
      views: Number(totals.views || 0),
      minutes: Math.round(Number(totals.duration || 0) / 60000),
      contents: Number(totals.contents || 0),
      favorites: Number(favorites || 0),
      notes: Number(notes || 0),
      artworks: Number(artworks || 0)
    },
    categories: categories.map((row) => ({
      name: row.name,
      slug: row.slug,
      read: Number(row.read_count || 0),
      total: Number(row.total || 0)
    })),
    recent: recent.map((row) => ({ ...row, id: Number(row.id), content_id: row.content_id === null ? null : Number(row.content_id) }))
  })
})

router.get('/profile/summary', zhangAuthRequired, (req, res) => {
  const count = (table, column = 'user_id') =>
    Number(db.prepare('SELECT COUNT(*) AS total FROM ' + table + ' WHERE ' + column + ' = ?').get(req.user.id).total || 0)
  zhangOk(res, {
    favorites: count('zhang_favorites'),
    notes: count('zhang_notes'),
    artworks: count('zhang_artworks'),
    learning: count('zhang_learning')
  })
})

export default router
