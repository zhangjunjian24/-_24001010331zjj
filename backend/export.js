/*
  文件：backend/export.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-09
  说明：把 SQLite 表结构与测试数据导出为可重建的 SQL 文件（database/zhangjunjian.sql）。
*/

import { writeFileSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { db, dbPath } from './db.js'

const directory = path.dirname(fileURLToPath(import.meta.url))
// 允许从隔离数据库导出到指定位置，避免测试覆盖有效交付SQL。
const outputFile = process.env.ZHANG_EXPORT_PATH
  ? path.resolve(process.env.ZHANG_EXPORT_PATH)
  : path.join(directory, '..', 'database', 'zhangjunjian.sql')
const outputDirectory = path.dirname(outputFile)
const SKIP_DATA = new Set(['zhang_tokens', 'zhang_captchas'])

function quote(value) {
  if (value === null || value === undefined) return 'NULL'
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : 'NULL'
  if (typeof value === 'bigint') return String(value)
  if (typeof value === 'boolean') return value ? '1' : '0'
  return "'" + String(value).replace(/'/g, "''") + "'"
}

const tables = db
  .prepare("SELECT name, sql FROM sqlite_master WHERE type = 'table' AND name LIKE 'zhang_%' ORDER BY rowid ASC")
  .all()

const lines = []
lines.push('-- ============================================================')
lines.push('-- 文件：database/zhangjunjian.sql')
lines.push('-- 姓名：张钧健　学号：24001010331　时间：' + new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Shanghai' }))
lines.push('-- 说明：童游山海 SQLite 数据库导出文件，可按顺序导入重建。')
lines.push('-- 演示账号：admin / admin123（管理员），demo / demo123（读者）')
lines.push('-- 数据库文件：backend/data/zhangjunjian.db')
lines.push('-- ============================================================')
lines.push('')
lines.push('PRAGMA foreign_keys = OFF;')
lines.push('BEGIN TRANSACTION;')
lines.push('')

tables.forEach((table) => {
  lines.push('DROP TABLE IF EXISTS ' + table.name + ';')
  lines.push(table.sql + ';')
  lines.push('')
})

tables.forEach((table) => {
  if (SKIP_DATA.has(table.name)) return
  const columns = db.prepare('PRAGMA table_info(' + table.name + ')').all().map((column) => column.name)
  const rows = db.prepare('SELECT * FROM ' + table.name).all()
  if (!rows.length) return
  lines.push('-- ' + table.name + '：' + rows.length + ' 条测试数据')
  rows.forEach((row) => {
    const values = columns.map((column) => quote(row[column]))
    lines.push('INSERT INTO ' + table.name + ' (' + columns.join(', ') + ') VALUES (' + values.join(', ') + ');')
  })
  lines.push('')
})

lines.push('COMMIT;')
lines.push('PRAGMA foreign_keys = ON;')
lines.push('')

mkdirSync(outputDirectory, { recursive: true })
writeFileSync(outputFile, lines.join('\n'), 'utf8')
console.log('Database export written:', outputFile)
console.log('Database source:', dbPath)
console.log('Tables:', tables.map((table) => table.name).join(', '))
