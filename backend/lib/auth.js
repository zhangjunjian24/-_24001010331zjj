/*
  文件：backend/lib/auth.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-07
  说明：token 生成与鉴权中间件。登录态通过 Authorization: Bearer <token> 传递。
*/

import { randomBytes } from 'node:crypto'
import { db, zhangNowIso } from '../db.js'
import { zhangFail } from './response.js'

const TOKEN_DAYS = 7

export function zhangCreateToken(userId) {
  const token = randomBytes(32).toString('hex')
  const createdAt = zhangNowIso()
  const expiresAt = new Date(Date.now() + TOKEN_DAYS * 86400000).toISOString()
  db.prepare('DELETE FROM zhang_tokens WHERE expires_at < ?').run(createdAt)
  db.prepare('INSERT INTO zhang_tokens (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)').run(
    token,
    userId,
    createdAt,
    expiresAt
  )
  return token
}

export function zhangDeleteToken(token) {
  if (!token) return
  db.prepare('DELETE FROM zhang_tokens WHERE token = ?').run(token)
}

export function zhangTokenFromRequest(req) {
  const header = String(req.headers.authorization || '')
  const match = /^Bearer\s+([a-f0-9]{64})$/i.exec(header)
  return match ? match[1].toLowerCase() : ''
}

export function zhangUserFromToken(token) {
  if (!token) return null
  const row = db
    .prepare(
      'SELECT u.* FROM zhang_tokens t JOIN zhang_users u ON u.id = t.user_id WHERE t.token = ? AND t.expires_at > ?'
    )
    .get(token, zhangNowIso())
  if (!row || Number(row.status) !== 1) return null
  return row
}

export function zhangOptionalUser(req) {
  return zhangUserFromToken(zhangTokenFromRequest(req))
}

export function zhangCleanUser(row) {
  if (!row) return null
  return {
    id: Number(row.id),
    username: row.username,
    nickname: row.nickname,
    email: row.email,
    role: row.role,
    status: Number(row.status),
    avatar: row.avatar,
    created_at: row.created_at
  }
}

export function zhangAuthRequired(req, res, next) {
  const token = zhangTokenFromRequest(req)
  const user = zhangUserFromToken(token)
  if (!user) return zhangFail(res, 401, '未登录或登录已过期')
  req.user = user
  req.token = token
  next()
}

export function zhangAdminRequired(req, res, next) {
  zhangAuthRequired(req, res, () => {
    if (req.user.role !== 'admin') return zhangFail(res, 403, '需要管理员权限')
    next()
  })
}
