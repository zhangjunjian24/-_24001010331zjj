/*
  文件：backend/routes/auth.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-07
  说明：注册、登录、图形验证码、当前用户、退出与密码修改接口。
*/

import express from 'express'
import { db, zhangNowIso } from '../db.js'
import { zhangOk, zhangFail, zhangStringValue } from '../lib/response.js'
import { zhangHashPassword, zhangVerifyPassword } from '../lib/password.js'
import { zhangCreateToken, zhangDeleteToken, zhangAuthRequired, zhangCleanUser } from '../lib/auth.js'
import { zhangCreateCaptcha, zhangVerifyCaptcha } from '../lib/captcha.js'

const router = express.Router()
const USERNAME_PATTERN = /^[A-Za-z0-9_一-龥]{3,20}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function zhangFindUserByName(username) {
  return db.prepare('SELECT * FROM zhang_users WHERE username = ?').get(username)
}

function zhangUserWithCaptcha(body) {
  const captcha = zhangVerifyCaptcha(body.captchaId, body.captcha)
  return captcha
}

router.get('/captcha', (req, res) => {
  const captcha = zhangCreateCaptcha()
  zhangOk(res, { id: captcha.id, svg: captcha.svg, expiresAt: captcha.expiresAt })
})

router.post('/register', (req, res) => {
  const body = req.body || {}
  const username = zhangStringValue(body.username, 20)
  const nickname = zhangStringValue(body.nickname, 20)
  const email = zhangStringValue(body.email, 80)
  const password = String(body.password || '')

  if (!USERNAME_PATTERN.test(username)) return zhangFail(res, 400, '用户名需为 3–20 位字母、数字、下划线或汉字')
  if (nickname.length < 1) return zhangFail(res, 400, '请填写昵称')
  if (password.length < 6 || password.length > 32) return zhangFail(res, 400, '密码长度需为 6–32 位')
  if (email && !EMAIL_PATTERN.test(email)) return zhangFail(res, 400, '邮箱格式不正确')
  if (zhangFindUserByName(username)) return zhangFail(res, 409, '这个用户名已经被使用了')

  const captcha = zhangUserWithCaptcha(body)
  if (!captcha.valid) return zhangFail(res, 400, captcha.message)

  const result = db
    .prepare(
      'INSERT INTO zhang_users (username, password_hash, nickname, email, role, status, avatar, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    )
    .run(username, zhangHashPassword(password), nickname, email, 'user', 1, '', zhangNowIso())
  const user = db.prepare('SELECT * FROM zhang_users WHERE id = ?').get(Number(result.lastInsertRowid))
  const token = zhangCreateToken(Number(user.id))
  zhangOk(res, { token, user: zhangCleanUser(user) }, '注册成功')
})

router.post('/login', (req, res) => {
  const body = req.body || {}
  const username = zhangStringValue(body.username, 20)
  const password = String(body.password || '')

  if (!username || !password) return zhangFail(res, 400, '请输入用户名和密码')

  const captcha = zhangUserWithCaptcha(body)
  if (!captcha.valid) return zhangFail(res, 400, captcha.message)

  const user = zhangFindUserByName(username)
  if (!user || !zhangVerifyPassword(password, user.password_hash)) {
    return zhangFail(res, 401, '用户名或密码不正确')
  }
  if (Number(user.status) !== 1) return zhangFail(res, 403, '账号已停用，请联系管理员')

  const token = zhangCreateToken(Number(user.id))
  zhangOk(res, { token, user: zhangCleanUser(user) }, '登录成功')
})

router.get('/me', zhangAuthRequired, (req, res) => {
  zhangOk(res, { user: zhangCleanUser(req.user) })
})

router.post('/logout', zhangAuthRequired, (req, res) => {
  zhangDeleteToken(req.token)
  zhangOk(res, {}, '已退出登录')
})

router.put('/password', zhangAuthRequired, (req, res) => {
  const body = req.body || {}
  const oldPassword = String(body.oldPassword || '')
  const newPassword = String(body.newPassword || '')
  if (!zhangVerifyPassword(oldPassword, req.user.password_hash)) return zhangFail(res, 400, '原密码不正确')
  if (newPassword.length < 6 || newPassword.length > 32) return zhangFail(res, 400, '新密码长度需为 6–32 位')
  db.prepare('UPDATE zhang_users SET password_hash = ? WHERE id = ?').run(zhangHashPassword(newPassword), req.user.id)
  db.prepare('DELETE FROM zhang_tokens WHERE user_id = ? AND token <> ?').run(req.user.id, req.token)
  zhangOk(res, {}, '密码已修改')
})

router.put('/profile', zhangAuthRequired, (req, res) => {
  const body = req.body || {}
  const nickname = zhangStringValue(body.nickname, 20)
  const email = zhangStringValue(body.email, 80)
  if (nickname.length < 1) return zhangFail(res, 400, '请填写昵称')
  if (email && !EMAIL_PATTERN.test(email)) return zhangFail(res, 400, '邮箱格式不正确')
  db.prepare('UPDATE zhang_users SET nickname = ?, email = ? WHERE id = ?').run(nickname, email, req.user.id)
  const user = db.prepare('SELECT * FROM zhang_users WHERE id = ?').get(req.user.id)
  zhangOk(res, { user: zhangCleanUser(user) }, '资料已更新')
})

export default router
