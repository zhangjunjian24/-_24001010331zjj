/*
  文件：backend/test-reading.mjs
  姓名：张钧健
  学号：24001010331
  时间：2026-12-13
  说明：阅读数据、旧表兼容迁移、幂等、导出重建和真实接口专项，不写演示库。
*/
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { zhangMigrateReading } from './lib/reading-migration.js'
import { zhangReadingContents } from '../shared/reading-content.js'
import { readingPages as zhangPageSources } from '../shared/readingBook.js'

export async function zhangTestReading(zhangBase, zhangDb, zhangRunRoot) {
  const zhangResults = []
  async function zhangCheck(zhangName, zhangWork) {
    try {
      await zhangWork()
      zhangResults.push({ name: zhangName, passed: true })
      console.log('PASS reading ' + zhangName)
    } catch (zhangError) {
      zhangResults.push({ name: zhangName, passed: false, message: zhangError.message })
      console.error('FAIL reading ' + zhangName + ': ' + zhangError.message)
    }
  }
  const zhangResponse = await fetch(zhangBase + '/api/reading/pages')
  const zhangJson = await zhangResponse.json()
  assert.equal(zhangResponse.status, 200)
  assert.equal(zhangJson.code, 0)
  const zhangPages = zhangJson.data
  await zhangCheck('17页、4卷、5类模板与稳定标识', async () => {
    assert.equal(zhangPages.length, 17)
    assert.equal(new Set(zhangPages.map(zhangPage => zhangPage.id)).size, 17)
    assert.equal(new Set(zhangPages.map(zhangPage => zhangPage.volume_id)).size, 4)
    assert.equal(new Set(zhangPages.map(zhangPage => zhangPage.content.type)).size, 5)
    assert.deepEqual(zhangPages.map(zhangPage => zhangPage.id), zhangPageSources.map(zhangPage => zhangPage.id))
    assert.deepEqual(zhangPages.map(zhangPage => zhangPage.sort_order), zhangPages.map((zhangPage, zhangIndex) => zhangIndex + 1))
    assert.ok(!zhangPages.some(zhangPage => ['forest', 'to-changes'].includes(zhangPage.id)))
    assert.equal(zhangPages.find(zhangPage => zhangPage.id === 'sources').content.image, '/images/round2/nine-tailed-fox-ai-v1.webp')
    assert.equal((await (await fetch(zhangBase + '/api/reading/pages?volume=mountains')).json()).data.length, 4)
  })
  for (const zhangPage of zhangPages) {
    await zhangCheck('专属内容与课程引用 ' + zhangPage.id, async () => {
      assert.deepEqual(zhangPage.content, zhangReadingContents[zhangPage.id])
      assert.equal(zhangPage.content.version, 1)
      assert.ok(zhangPage.content.goal && zhangPage.content.prompt && zhangPage.content.action)
      assert.ok(zhangPage.content.paragraphs.length && zhangPage.content.tasks.length)
      assert.ok(zhangPage.content.paragraphs.every(zhangText => typeof zhangText === 'string' && zhangText.length > 10))
      assert.equal(zhangPage.content_json, undefined)
      if (zhangPage.content.image) assert.ok(existsSync(path.resolve('.' + zhangPage.content.image)))
      if (zhangPage.content.type === 'compare') {
        assert.equal(zhangPage.content.columns.length, 2)
        assert.ok(zhangPage.content.choices.every(zhangChoice => typeof zhangChoice.helpful === 'boolean' && zhangChoice.feedback))
      }
      if (zhangPage.unit_id) {
        const zhangCourse = await fetch(zhangBase + '/api/contents/slug/' + encodeURIComponent(zhangPage.unit_id))
        assert.equal(zhangCourse.status, 200)
      }
    })
  }
  await zhangCheck('正文不重复，按卷筛选顺序正确', async () => {
    assert.equal(new Set(zhangPages.map(zhangPage => zhangPage.content.paragraphs.join(''))).size, 17)
    const zhangFiltered = await (await fetch(zhangBase + '/api/reading/pages?volume=voices')).json()
    assert.equal(zhangFiltered.data.length, 5)
    assert.ok(zhangFiltered.data.every(zhangPage => zhangPage.volume_id === 'voices'))
    assert.deepEqual((await (await fetch(zhangBase + '/api/reading/pages?volume=not-a-volume')).json()).data, [])
  })
  const zhangLegacyDb = new DatabaseSync(':memory:')
  try {
    // 导出可以来自升级前或升级后；删掉新列以复现旧版表，再测试真正的ALTER分支。
    zhangLegacyDb.exec(readFileSync('database/zhangjunjian.sql', 'utf8'))
    if (zhangLegacyDb.prepare('PRAGMA table_info(zhang_reading_pages)').all().some(zhangColumn => zhangColumn.name === 'content_json')) {
      zhangLegacyDb.exec('ALTER TABLE zhang_reading_pages DROP COLUMN content_json')
    }
    zhangLegacyDb.exec("INSERT INTO zhang_reading_pages (id, volume_id, title, unit_id, kind, part, sort_order) VALUES ('forest', 'mountains', 'old', 'fox-observe', 'fox', '0', 98), ('to-changes', 'mountains', 'old', '', 'transition', '', 99)")
    const zhangNotesBefore = JSON.stringify(zhangLegacyDb.prepare('SELECT * FROM zhang_notes ORDER BY id').all())
    const zhangCoursesBefore = JSON.stringify(zhangLegacyDb.prepare('SELECT * FROM zhang_contents ORDER BY id').all())
    await zhangCheck('旧表升级补内容并删除撤销页，不改课程和笔记', () => {
      zhangMigrateReading(zhangLegacyDb)
      assert.equal(zhangLegacyDb.prepare("SELECT COUNT(*) AS total FROM zhang_reading_pages WHERE content_json <> '{}'").get().total, 17)
      assert.equal(zhangLegacyDb.prepare('SELECT COUNT(*) AS total FROM zhang_reading_pages WHERE id IN (?, ?)').get('forest', 'to-changes').total, 0)
      zhangLegacyDb.prepare('UPDATE zhang_reading_pages SET content_json=? WHERE id=?').run(JSON.stringify({ ...zhangReadingContents.sources, image: '/images/round2/qingqiu-forest-ai-v1.webp' }), 'sources')
      zhangMigrateReading(zhangLegacyDb)
      assert.equal(JSON.parse(zhangLegacyDb.prepare('SELECT content_json FROM zhang_reading_pages WHERE id=?').get('sources').content_json).image, '/images/round2/nine-tailed-fox-ai-v1.webp')
      assert.equal(JSON.stringify(zhangLegacyDb.prepare('SELECT * FROM zhang_notes ORDER BY id').all()), zhangNotesBefore)
      assert.equal(JSON.stringify(zhangLegacyDb.prepare('SELECT * FROM zhang_contents ORDER BY id').all()), zhangCoursesBefore)
      assert.equal(zhangLegacyDb.prepare('PRAGMA foreign_key_check').all().length, 0)
    })
    await zhangCheck('反复迁移幂等且保留非空定制内容', () => {
      zhangLegacyDb.prepare('UPDATE zhang_reading_pages SET content_json=? WHERE id=?').run('{"custom":"existing"}', 'boat')
      const zhangBefore = JSON.stringify(zhangLegacyDb.prepare('SELECT * FROM zhang_reading_pages ORDER BY id').all())
      zhangMigrateReading(zhangLegacyDb)
      zhangMigrateReading(zhangLegacyDb)
      assert.equal(JSON.stringify(zhangLegacyDb.prepare('SELECT * FROM zhang_reading_pages ORDER BY id').all()), zhangBefore)
    })
  } finally { zhangLegacyDb.close() }
  await zhangCheck('新库重复初始化不改数据', async () => {
    const { zhangInitSchema } = await import('./db.js')
    const zhangBefore = JSON.stringify(zhangDb.prepare('SELECT * FROM zhang_reading_pages ORDER BY id').all())
    zhangInitSchema()
    zhangInitSchema()
    assert.equal(JSON.stringify(zhangDb.prepare('SELECT * FROM zhang_reading_pages ORDER BY id').all()), zhangBefore)
  })
  await zhangCheck('导出SQL可独立重建17页完整内容与外键', async () => {
    const zhangExport = path.resolve(zhangRunRoot, 'reading-export.sql')
    const zhangChild = spawn(process.execPath, ['backend/export.js'], { env: { ...process.env, ZHANG_EXPORT_PATH: zhangExport }, windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] })
    let zhangErrorText = ''
    zhangChild.stderr.on('data', zhangChunk => { zhangErrorText += zhangChunk.toString() })
    const [zhangCode] = await once(zhangChild, 'close')
    assert.equal(zhangCode, 0, zhangErrorText)
    const zhangRebuilt = new DatabaseSync(':memory:')
    try {
      zhangRebuilt.exec(readFileSync(zhangExport, 'utf8'))
      assert.equal(zhangRebuilt.prepare('SELECT COUNT(*) AS total FROM zhang_reading_pages').get().total, 17)
      assert.equal(zhangRebuilt.prepare('PRAGMA foreign_key_check').all().length, 0)
      assert.deepEqual(zhangRebuilt.prepare('SELECT content_json FROM zhang_reading_pages ORDER BY id').all(), zhangDb.prepare('SELECT content_json FROM zhang_reading_pages ORDER BY id').all())
    } finally { zhangRebuilt.close() }
  })
  writeFileSync(path.join(zhangRunRoot, 'reading-results.json'), JSON.stringify(zhangResults, null, 2), 'utf8')
  if (zhangResults.some(zhangItem => !zhangItem.passed)) throw new Error('阅读专项存在未通过项')
  console.log('Reading checks passed: ' + zhangResults.length + '/' + zhangResults.length)
}
