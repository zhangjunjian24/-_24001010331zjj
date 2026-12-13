/*
  文件：backend/test-isolated.mjs
  姓名：张钧健
  学号：24001010331
  时间：2026-12-09
  说明：在独立数据库、上传目录和空闲端口运行现有接口测试，并记录页面入口基线。
*/

import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { once } from 'node:events'

const ZHANG_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ZHANG_REVIEW_ROOT = path.join(ZHANG_ROOT, '.review-data')
mkdirSync(ZHANG_REVIEW_ROOT, { recursive: true })
const zhangRunRoot = mkdtempSync(path.join(ZHANG_REVIEW_ROOT, 'isolated-'))

// 必须在动态加载服务器前设置，dotenv 默认不覆盖这些明确指定的值。
process.env.ZHANG_DB_PATH = path.join(zhangRunRoot, 'test.db')
process.env.ZHANG_UPLOAD_DIR = path.join(zhangRunRoot, 'uploads')
process.env.ZHANG_TEST_REPORT = path.join(zhangRunRoot, 'api-results.md')

let zhangServer
let zhangDatabase
const zhangChecks = []

async function zhangCheck(zhangBase, zhangPath, zhangStatus = 200, zhangText = '') {
  const zhangResponse = await fetch(zhangBase + zhangPath, { signal: AbortSignal.timeout(10000) })
  const zhangBody = await zhangResponse.text()
  const zhangPassed = zhangResponse.status === zhangStatus && (!zhangText || zhangBody.includes(zhangText))
  zhangChecks.push({ path: zhangPath, expected: zhangStatus, actual: zhangResponse.status, passed: zhangPassed })
  console.log((zhangPassed ? 'PASS' : 'FAIL') + ' baseline ' + zhangPath + ' => ' + zhangResponse.status)
}

async function zhangRunLegacyTests() {
  const zhangChild = spawn(process.execPath, [path.join(ZHANG_ROOT, 'backend', 'test-api.mjs')], {
    cwd: ZHANG_ROOT,
    env: process.env,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true
  })
  let zhangLog = ''
  let zhangTimedOut = false
  const zhangCapture = (zhangStream, zhangDestination) => {
    zhangStream.on('data', (zhangChunk) => {
      zhangLog += zhangChunk.toString()
      zhangDestination.write(zhangChunk)
    })
  }
  zhangCapture(zhangChild.stdout, process.stdout)
  zhangCapture(zhangChild.stderr, process.stderr)
  // 超时只终止本次测试子进程；finally 仍关闭本次服务。
  const zhangTimer = setTimeout(() => {
    zhangTimedOut = true
    zhangChild.kill()
  }, 60000)
  try {
    const [zhangCode] = await once(zhangChild, 'close')
    if (zhangTimedOut || zhangCode !== 0) throw new Error('接口测试失败或超时，请检查独立测试日志')
  } finally {
    clearTimeout(zhangTimer)
    writeFileSync(path.join(zhangRunRoot, 'api-console.log'), zhangLog, 'utf8')
  }
}

async function zhangMain() {
  try {
    const { app: zhangApp } = await import('./server.js')
    const { db: zhangDb } = await import('./db.js')
    zhangDatabase = zhangDb
    zhangServer = zhangApp.listen(0, '127.0.0.1')
    await once(zhangServer, 'listening')
    const zhangBase = 'http://127.0.0.1:' + zhangServer.address().port
    process.env.TEST_BASE = zhangBase
    console.log('Isolated test directory: ' + zhangRunRoot)
    console.log('Isolated server: ' + zhangBase)

    const zhangPages = [
      'index.html', 'list.html', 'detail.html', 'login.html', 'register.html', 'profile.html',
      'reading.html', 'studio.html', 'gallery.html', 'notes.html', 'about.html',
      'admin/login.html', 'admin/dashboard.html', 'admin/contents.html',
      'admin/categories.html', 'admin/users.html', 'admin/comments.html'
    ]
    for (const zhangPage of zhangPages) await zhangCheck(zhangBase, '/' + zhangPage, 200, '<main')
    for (const zhangSlug of ['fox-observe', 'friend-boundaries', 'keZhouQiuJian']) {
      await zhangCheck(zhangBase, '/api/contents/slug/' + zhangSlug, 200, '"code":0')
    }
    await zhangCheck(zhangBase, '/api/admin/stats/overview', 401, '"code":401')
    await zhangRunLegacyTests()
    const { zhangTestComments } = await import('./test-comments.mjs')
    await zhangTestComments(zhangBase, zhangDb, zhangRunRoot)
    const { zhangTestManagement } = await import('./test-management.mjs')
    await zhangTestManagement(zhangBase, zhangDb, zhangRunRoot)
    const { zhangTestContentMeta } = await import('./test-content-meta.mjs')
    await zhangTestContentMeta(zhangBase, zhangDb, zhangRunRoot)
    const { zhangTestAi } = await import('./test-ai.mjs')
    await zhangTestAi(zhangRunRoot)
    const { zhangTestReading } = await import('./test-reading.mjs')
    await zhangTestReading(zhangBase, zhangDb, zhangRunRoot)
    if (zhangChecks.some((zhangCheckItem) => !zhangCheckItem.passed)) throw new Error('页面或路线入口检查失败')
  } finally {
    if (zhangServer) {
      zhangServer.closeAllConnections()
      await new Promise((zhangResolve) => zhangServer.close(zhangResolve))
    }
    if (zhangDatabase) zhangDatabase.close()
    writeFileSync(path.join(zhangRunRoot, 'entry-results.json'), JSON.stringify(zhangChecks, null, 2), 'utf8')
    console.log('Test artifacts retained: ' + zhangRunRoot)
  }
}

zhangMain().catch((zhangError) => {
  console.error(zhangError.message)
  process.exitCode = 1
})
