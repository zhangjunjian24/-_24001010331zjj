/*
  文件：backend/test-api.mjs
  姓名：张钧健
  学号：24001010331
  时间：2026-12-09
  说明：真实请求主要接口并生成阶段 2 接口测试记录。运行前先启动 npm start。
*/

import { DatabaseSync } from 'node:sqlite'
import { writeFileSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { dbPath } from './db.js'

const directory = path.dirname(fileURLToPath(import.meta.url))
const rootDirectory = path.join(directory, '..')
const BASE = process.env.TEST_BASE || 'http://127.0.0.1:3003'
const db = new DatabaseSync(dbPath)
const results = []
let failures = 0

function sanitize(value) {
  if (typeof value === 'string') {
    return value.replace(/[a-f0-9]{64}/gi, '***token***')
  }
  if (Array.isArray(value)) return value.map(sanitize)
  if (value && typeof value === 'object') {
    const copy = {}
    Object.entries(value).forEach(([key, item]) => {
      copy[key] = key.toLowerCase().includes('token') ? '***token***' : sanitize(item)
    })
    return copy
  }
  return value
}

function summarize(value, limit = 900) {
  const text = JSON.stringify(sanitize(value), null, 2)
  return text.length > limit ? text.slice(0, limit) + '\n…（已截断）' : text
}

async function request(method, pathname, options = {}) {
  const headers = {}
  if (options.token) headers.Authorization = 'Bearer ' + options.token
  if (options.body !== undefined) headers['Content-Type'] = 'application/json'
  const response = await fetch(BASE + pathname, {
    method,
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  })
  let json = null
  try {
    json = await response.json()
  } catch (error) {
    json = null
  }
  return { status: response.status, json }
}

function record(name, method, pathname, requestBody, response, expectedCode = 0) {
  const code = response.json ? response.json.code : null
  const passed = response.status === (expectedCode === 0 ? 200 : expectedCode) && code === expectedCode
  if (!passed) failures += 1
  results.push({ name, method, pathname, requestBody, response, expectedCode, passed })
  const flag = passed ? 'PASS' : 'FAIL'
  console.log(flag, method, pathname, '=>', response.status, code)
  return passed
}

async function login(username, password) {
  const captcha = await request('GET', '/api/auth/captcha')
  if (!captcha.json || captcha.json.code !== 0) throw new Error('验证码接口不可用，请确认服务已启动')
  const id = captcha.json.data.id
  const row = db.prepare('SELECT answer FROM zhang_captchas WHERE id = ?').get(id)
  if (!row) throw new Error('验证码答案未写入数据库')
  const response = await request('POST', '/api/auth/login', {
    body: { username, password, captchaId: id, captcha: row.answer }
  })
  if (!response.json || response.json.code !== 0) {
    throw new Error('登录失败：' + JSON.stringify(response.json))
  }
  return { token: response.json.data.token, response }
}

async function main() {
  console.log('API test base:', BASE)
  const health = await request('GET', '/api/health')
  record('服务健康检查', 'GET', '/api/health', null, health)
  if (!health.json || health.json.code !== 0) {
    console.error('服务未启动：请先运行 npm start')
    process.exit(1)
  }

  record('站点概览', 'GET', '/api/overview', null, await request('GET', '/api/overview'))
  record('分类列表', 'GET', '/api/categories', null, await request('GET', '/api/categories'))
  record('内容分页列表', 'GET', '/api/contents?page=1&size=3', null, await request('GET', '/api/contents?page=1&size=3'))
  record('内容详情', 'GET', '/api/contents/1', null, await request('GET', '/api/contents/1'))
  record('关键词搜索（九尾狐）', 'GET', '/api/search?kw=' + encodeURIComponent('九尾狐'), null, await request('GET', '/api/search?kw=' + encodeURIComponent('九尾狐')))
  record('搜索缺少关键词应返回 400', 'GET', '/api/search', null, await request('GET', '/api/search'), 400)
  record('评论列表', 'GET', '/api/comments?contentId=1', null, await request('GET', '/api/comments?contentId=1'))
  record('阅读卷列表', 'GET', '/api/reading/volumes', null, await request('GET', '/api/reading/volumes'))
  record('阅读页列表（第一卷）', 'GET', '/api/reading/pages?volume=mountains', null, await request('GET', '/api/reading/pages?volume=mountains'))
  record('内容点赞', 'POST', '/api/contents/1/like', null, await request('POST', '/api/contents/1/like'))

  record('未登录访问收藏应返回 401', 'GET', '/api/favorites', null, await request('GET', '/api/favorites'), 401)

  const demoLogin = await login('demo', 'demo123')
  const demoToken = demoLogin.token
  record('读者登录', 'POST', '/api/auth/login', { username: 'demo', password: 'demo123', captchaId: '***', captcha: '***' }, demoLogin.response)
  record('读取当前用户', 'GET', '/api/auth/me', null, await request('GET', '/api/auth/me', { token: demoToken }))
  record('收藏列表', 'GET', '/api/favorites', null, await request('GET', '/api/favorites', { token: demoToken }))
  record('新增收藏', 'POST', '/api/favorites', { contentId: 2 }, await request('POST', '/api/favorites', { token: demoToken, body: { contentId: 2 } }))
  record('取消收藏', 'DELETE', '/api/favorites/2', null, await request('DELETE', '/api/favorites/2', { token: demoToken }))
  record('笔记列表', 'GET', '/api/notes', null, await request('GET', '/api/notes', { token: demoToken }))
  const note = await request('POST', '/api/notes', { token: demoToken, body: { text: '阶段 2 接口测试笔记', contentId: 1 } })
  record('新增文字笔记', 'POST', '/api/notes', { text: '阶段 2 接口测试笔记', contentId: 1 }, note)
  if (note.json && note.json.code === 0) {
    record('删除测试笔记', 'DELETE', '/api/notes/' + note.json.data.id, null, await request('DELETE', '/api/notes/' + note.json.data.id, { token: demoToken }))
  }
  record('学习汇总', 'GET', '/api/learning/summary', null, await request('GET', '/api/learning/summary', { token: demoToken }))
  record('普通用户访问后台统计应返回 403', 'GET', '/api/admin/stats/overview', null, await request('GET', '/api/admin/stats/overview', { token: demoToken }), 403)

  const adminLogin = await login('admin', 'admin123')
  const adminToken = adminLogin.token
  record('管理员登录', 'POST', '/api/auth/login', { username: 'admin', password: 'admin123', captchaId: '***', captcha: '***' }, adminLogin.response)
  record('管理员访问后台统计', 'GET', '/api/admin/stats/overview', null, await request('GET', '/api/admin/stats/overview', { token: adminToken }))
  record('后台内容列表', 'GET', '/api/admin/contents?page=1&size=5', null, await request('GET', '/api/admin/contents?page=1&size=5', { token: adminToken }))
  record('后台用户列表', 'GET', '/api/admin/users?page=1&size=5', null, await request('GET', '/api/admin/users?page=1&size=5', { token: adminToken }))
  record('后台评论列表', 'GET', '/api/admin/comments?page=1&size=5', null, await request('GET', '/api/admin/comments?page=1&size=5', { token: adminToken }))

  const category = await request('POST', '/api/admin/categories', {
    token: adminToken,
    body: { name: '接口测试分类', slug: 'test-stage2', description: '阶段 2 测试临时分类', icon: 'book', sort_order: 99 }
  })
  record('后台新增分类', 'POST', '/api/admin/categories', { name: '接口测试分类', slug: 'test-stage2' }, category)
  if (category.json && category.json.code === 0) {
    const categoryId = category.json.data.id
    const content = await request('POST', '/api/admin/contents', {
      token: adminToken,
      body: { category_id: categoryId, title: '接口测试内容', summary: '用于验证后台 CRUD', body: '测试正文', status: 1 }
    })
    record('后台新增内容', 'POST', '/api/admin/contents', { title: '接口测试内容', category_id: categoryId }, content)
    if (content.json && content.json.code === 0) {
      const contentId = content.json.data.id
      record(
        '后台修改内容',
        'PUT',
        '/api/admin/contents/' + contentId,
        { title: '接口测试内容（已更新）' },
        await request('PUT', '/api/admin/contents/' + contentId, { token: adminToken, body: { title: '接口测试内容（已更新）' } })
      )
      record('后台删除内容', 'DELETE', '/api/admin/contents/' + contentId, null, await request('DELETE', '/api/admin/contents/' + contentId, { token: adminToken }))
    }
    record('后台删除测试分类', 'DELETE', '/api/admin/categories/' + categoryId, null, await request('DELETE', '/api/admin/categories/' + categoryId, { token: adminToken }))
  }

  const lines = []
  lines.push('# 阶段 2 · 接口测试记录')
  lines.push('')
  lines.push('> 姓名：张钧健　学号：24001010331　时间：' + new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Shanghai' }))
  lines.push('>')
  lines.push('> 测试方式：`npm run test:api`，对运行中的本地服务发起真实 HTTP 请求。')
  lines.push('> 测试地址：`' + BASE + '`　数据库：`' + path.relative(rootDirectory, dbPath).replaceAll('\\', '/') + '`')
  lines.push('')
  lines.push('## 测试汇总')
  lines.push('')
  lines.push('| 序号 | 接口 | 方法 | 路径 | HTTP | code | 结果 |')
  lines.push('| --- | --- | --- | --- | --- | --- | --- |')
  results.forEach((item, index) => {
    lines.push(
      '| ' + (index + 1) + ' | ' + item.name + ' | ' + item.method + ' | `' + item.pathname + '` | ' +
        item.response.status + ' | ' + (item.response.json ? item.response.json.code : '—') + ' | ' +
        (item.passed ? '通过' : '未通过') + ' |'
    )
  })
  lines.push('')
  lines.push('- 通过：' + results.filter((item) => item.passed).length)
  lines.push('- 未通过：' + failures)
  lines.push('- 总计：' + results.length)
  lines.push('')

  lines.push('## 请求与响应示例')
  lines.push('')
  results.forEach((item, index) => {
    lines.push('### ' + (index + 1) + '. ' + item.name)
    lines.push('')
    lines.push('```http')
    lines.push(item.method + ' ' + item.pathname + ' HTTP/1.1')
    lines.push('Host: 127.0.0.1:3003')
    if (item.requestBody) {
      lines.push('Content-Type: application/json')
      lines.push('')
      lines.push(JSON.stringify(item.requestBody, null, 2))
    }
    lines.push('```')
    lines.push('')
    lines.push('**响应（HTTP ' + item.response.status + '）**')
    lines.push('')
    lines.push('```json')
    lines.push(summarize(item.response.json))
    lines.push('```')
    lines.push('')
  })

  lines.push('## 说明')
  lines.push('')
  lines.push('- 所有接口统一返回 `{ code, message, data }`。')
  lines.push('- 受保护接口使用 `Authorization: Bearer <token>`；未登录返回 401，非管理员访问后台返回 403。')
  lines.push('- token 与验证码答案在记录中已脱敏。')
  lines.push('- 测试会创建临时分类/内容/笔记并随后删除，不污染种子数据。')
  lines.push('')

  // 隔离测试指定独立报告位置，直接运行时保留原有阶段报告行为。
  const output = process.env.ZHANG_TEST_REPORT
    ? path.resolve(process.env.ZHANG_TEST_REPORT)
    : path.join(rootDirectory, 'docs', 'stage2-api-tests.md')
  mkdirSync(path.dirname(output), { recursive: true })
  writeFileSync(output, lines.join('\n'), 'utf8')
  console.log('Report written:', output)
  console.log('Passed:', results.filter((item) => item.passed).length, '/', results.length)
  if (failures > 0) process.exit(1)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
