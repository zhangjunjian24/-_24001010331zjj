/*
  文件：backend/db.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-09
  说明：SQLite 连接、建表与重置。使用 Node.js 内置 node:sqlite，路径 A 真实数据库。
*/

import { DatabaseSync } from 'node:sqlite'
import { readFileSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import { zhangMigrateReading } from './lib/reading-migration.js'

const directory = path.dirname(fileURLToPath(import.meta.url))
const rootDirectory = path.join(directory, '..')

dotenv.config({ path: path.join(rootDirectory, '.env'), quiet: true })

export const schemaPath = path.join(directory, 'schema.sql')
export const dbPath =
  process.env.ZHANG_DB_PATH && process.env.ZHANG_DB_PATH.trim()
    ? path.resolve(process.env.ZHANG_DB_PATH)
    : path.join(directory, 'data', 'zhangjunjian.db')

mkdirSync(path.dirname(dbPath), { recursive: true })

export const db = new DatabaseSync(dbPath)

db.exec('PRAGMA foreign_keys = ON')
try {
  db.exec('PRAGMA journal_mode = WAL')
} catch (error) {
  // 部分文件系统不支持 WAL，退回默认日志模式即可。
}

export function zhangInitSchema() {
  const sql = readFileSync(schemaPath, 'utf8')
  db.exec(sql)
  zhangMigrateReading(db)
}

const TABLES = [
  'zhang_captchas',
  'zhang_tokens',
  'zhang_reading_pages',
  'zhang_reading_volumes',
  'zhang_learning',
  'zhang_artworks',
  'zhang_notes',
  'zhang_favorites',
  'zhang_comments',
  'zhang_contents',
  'zhang_categories',
  'zhang_users'
]

export function zhangDropAllTables() {
  db.exec('PRAGMA foreign_keys = OFF')
  for (const table of TABLES) db.exec('DROP TABLE IF EXISTS ' + table)
  db.exec('PRAGMA foreign_keys = ON')
}

export function zhangResetSchema() {
  zhangDropAllTables()
  zhangInitSchema()
}

export function zhangTableCount(table) {
  const row = db.prepare('SELECT COUNT(*) AS total FROM ' + table).get()
  return Number(row ? row.total : 0)
}

export function zhangHasSeedData() {
  try {
    return zhangTableCount('zhang_contents') > 0
  } catch (error) {
    return false
  }
}

export function zhangNowIso() {
  return new Date().toISOString()
}

export function zhangIsoDaysAgo(days, hour = 10) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  date.setHours(hour, 0, 0, 0)
  return date.toISOString()
}
