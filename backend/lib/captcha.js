/*
  文件：backend/lib/captcha.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-07
  说明：图形验证码。服务端生成 SVG 与答案，答案存库、5 分钟有效、一次性使用。
*/

import { randomBytes, randomInt } from 'node:crypto'
import { db, zhangNowIso } from '../db.js'

const CHARACTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const COLORS = ['#1f5c4a', '#b5473a', '#bd9336', '#1d2a26']

function randomAnswer() {
  let text = ''
  for (let index = 0; index < 4; index += 1) {
    text += CHARACTERS[randomInt(0, CHARACTERS.length)]
  }
  return text
}

function randomColor() {
  return COLORS[randomInt(0, COLORS.length)]
}

function noiseLines() {
  let markup = ''
  for (let index = 0; index < 6; index += 1) {
    const x1 = randomInt(0, 132)
    const y1 = randomInt(0, 46)
    const x2 = randomInt(0, 132)
    const y2 = randomInt(0, 46)
    markup +=
      '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 +
      '" stroke="' + randomColor() + '" stroke-width="1" opacity="0.28"/>'
  }
  for (let index = 0; index < 18; index += 1) {
    markup +=
      '<circle cx="' + randomInt(0, 132) + '" cy="' + randomInt(0, 46) +
      '" r="' + (1 + randomInt(0, 2)) + '" fill="' + randomColor() + '" opacity="0.22"/>'
  }
  return markup
}

export function zhangCreateCaptcha() {
  const answer = randomAnswer()
  const id = randomBytes(12).toString('hex')
  const expiresAt = new Date(Date.now() + 5 * 60000).toISOString()
  db.prepare('DELETE FROM zhang_captchas WHERE expires_at < ?').run(zhangNowIso())
  db.prepare('INSERT INTO zhang_captchas (id, answer, expires_at) VALUES (?, ?, ?)').run(id, answer, expiresAt)

  let glyphs = ''
  for (let index = 0; index < answer.length; index += 1) {
    const x = 16 + index * 28
    const y = 31 + randomInt(-3, 4)
    const rotate = randomInt(-18, 19)
    glyphs +=
      '<text x="' + x + '" y="' + y + '" fill="' + randomColor() +
      '" font-family="Consolas, monospace" font-size="25" font-weight="700" ' +
      'transform="rotate(' + rotate + ' ' + x + ' ' + y + ')">' + answer[index] + '</text>'
  }

  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="132" height="46" viewBox="0 0 132 46" role="img" aria-label="图形验证码">' +
    '<rect width="132" height="46" rx="8" fill="#fffdf7"/>' +
    noiseLines() + glyphs +
    '</svg>'

  return { id, svg, expiresAt }
}

export function zhangVerifyCaptcha(id, answer) {
  const captchaId = String(id || '').trim()
  const input = String(answer || '').trim()
  if (!captchaId || !input) return { valid: false, message: '请输入图形验证码' }
  const row = db.prepare('SELECT * FROM zhang_captchas WHERE id = ?').get(captchaId)
  if (row) db.prepare('DELETE FROM zhang_captchas WHERE id = ?').run(captchaId)
  if (!row) return { valid: false, message: '验证码已失效，请刷新' }
  if (String(row.expires_at) < zhangNowIso()) return { valid: false, message: '验证码已过期，请刷新' }
  if (String(row.answer).toUpperCase() !== input.toUpperCase()) {
    return { valid: false, message: '验证码不正确' }
  }
  return { valid: true }
}
