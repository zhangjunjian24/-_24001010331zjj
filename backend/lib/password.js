/*
  文件：backend/lib/password.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-07
  说明：密码安全存储。使用 scrypt + 随机盐，存储格式 scrypt$salt$hash，不保存明文。
*/

import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

export function zhangHashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(String(password), salt, 64).toString('hex')
  return 'scrypt$' + salt + '$' + hash
}

export function zhangVerifyPassword(password, stored) {
  const parts = String(stored || '').split('$')
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false
  const [, salt, hash] = parts
  const expected = Buffer.from(hash, 'hex')
  const actual = scryptSync(String(password), salt, 64)
  if (actual.length !== expected.length) return false
  return timingSafeEqual(actual, expected)
}
