/*
  文件：backend/test-comments.mjs
  姓名：张钧健
  学号：24001010331
  时间：2026-12-09
  说明：在隔离服务器验证评论权限、校验、作者身份、持久化和后台隐藏，不输出令牌。
*/

import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import path from 'node:path'

export async function zhangTestComments(zhangBase, zhangDb, zhangRunRoot) {
  const zhangResults = []
  const zhangCommentIds = []
  let zhangCourseId
  let zhangAdminToken

  async function zhangRequest(zhangMethod, zhangPath, zhangToken, zhangBody) {
    const zhangResponse = await fetch(zhangBase + zhangPath, {
      method: zhangMethod,
      headers: { 'Content-Type': 'application/json', ...(zhangToken ? { Authorization: 'Bearer ' + zhangToken } : {}) },
      body: zhangBody === undefined ? undefined : JSON.stringify(zhangBody),
      signal: AbortSignal.timeout(10000)
    })
    return { status: zhangResponse.status, json: await zhangResponse.json() }
  }

  async function zhangCheck(zhangName, zhangWork) {
    try {
      await zhangWork()
      zhangResults.push({ name: zhangName, passed: true })
      console.log('PASS comments ' + zhangName)
    } catch (zhangError) {
      zhangResults.push({ name: zhangName, passed: false, message: zhangError.message })
      console.error('FAIL comments ' + zhangName)
    }
  }

  async function zhangLogin(zhangUsername, zhangPassword) {
    const zhangCaptcha = await zhangRequest('GET', '/api/auth/captcha')
    const zhangId = zhangCaptcha.json.data.id
    const zhangAnswer = zhangDb.prepare('SELECT answer FROM zhang_captchas WHERE id = ?').get(zhangId).answer
    const zhangResponse = await zhangRequest('POST', '/api/auth/login', '', {
      username: zhangUsername, password: zhangPassword, captchaId: zhangId, captcha: zhangAnswer
    })
    assert.equal(zhangResponse.status, 200)
    return zhangResponse.json.data
  }

  function zhangExpect(zhangResponse, zhangStatus) {
    assert.equal(zhangResponse.status, zhangStatus)
    assert.equal(zhangResponse.json.code, zhangStatus === 200 ? 0 : zhangStatus)
    if (zhangStatus !== 200) assert.equal(zhangResponse.json.data, null)
  }

  try {
    const zhangReader = await zhangLogin('demo', 'demo123')
    const zhangAdmin = await zhangLogin('admin', 'admin123')
    zhangAdminToken = zhangAdmin.token
    const zhangCourse = zhangDb.prepare('SELECT id, category_id FROM zhang_contents WHERE status = 1 ORDER BY id LIMIT 1').get()
    const zhangValid = { contentId: zhangCourse.id, body: '评论接口验证', rating: 4 }

    await zhangCheck('未登录拒绝发布', async () => zhangExpect(await zhangRequest('POST', '/api/comments', '', zhangValid), 401))
    await zhangCheck('无效令牌拒绝发布', async () => zhangExpect(await zhangRequest('POST', '/api/comments', '0'.repeat(64), zhangValid), 401))
    const zhangInvalid = [
      ['空白正文', { body: '   ' }], ['一个字正文', { body: '字' }],
      ['超长正文', { body: '字'.repeat(501) }], ['非文本正文', { body: { text: '错误类型' } }],
      ['缺少正文', { body: undefined }], ['零课程ID', { contentId: 0 }],
      ['小数课程ID', { contentId: 1.5 }], ['字符串课程ID', { contentId: String(zhangCourse.id) }],
      ['布尔课程ID', { contentId: true }], ['评分过低', { rating: 0 }],
      ['评分过高', { rating: 6 }], ['评分小数', { rating: 3.5 }],
      ['字符串评分', { rating: '5' }], ['空评分', { rating: null }], ['布尔评分', { rating: true }]
    ]
    for (const [zhangName, zhangPatch] of zhangInvalid) {
      await zhangCheck(zhangName + '返回400且未写入', async () => {
        const zhangBefore = zhangDb.prepare('SELECT COUNT(*) AS total FROM zhang_comments').get().total
        zhangExpect(await zhangRequest('POST', '/api/comments', zhangReader.token, { ...zhangValid, ...zhangPatch }), 400)
        assert.equal(zhangDb.prepare('SELECT COUNT(*) AS total FROM zhang_comments').get().total, zhangBefore)
      })
    }
    await zhangCheck('不存在的课程返回404', async () => {
      zhangExpect(await zhangRequest('POST', '/api/comments', zhangReader.token, { ...zhangValid, contentId: 2147483647 }), 404)
    })
    const zhangCreated = await zhangRequest('POST', '/api/admin/contents', zhangAdmin.token, {
      title: '评论测试临时课程', category_id: zhangCourse.category_id, status: 0
    })
    zhangExpect(zhangCreated, 200)
    zhangCourseId = zhangCreated.json.data.id
    await zhangCheck('下架课程拒绝发布', async () => {
      zhangExpect(await zhangRequest('POST', '/api/comments', zhangReader.token, { ...zhangValid, contentId: zhangCourseId }), 404)
    })

    let zhangPublished
    await zhangCheck('发布、去除首尾空白且禁止伪造作者/状态', async () => {
      const zhangResponse = await zhangRequest('POST', '/api/comments', zhangReader.token, {
        ...zhangValid, body: '  评论接口验证  ', user_id: zhangAdmin.user.id, username: '伪造管理员', status: 0
      })
      zhangExpect(zhangResponse, 200)
      zhangPublished = zhangResponse.json.data
      zhangCommentIds.push(zhangPublished.id)
      assert.equal(zhangPublished.user_id, zhangReader.user.id)
      assert.equal(zhangPublished.username, zhangReader.user.nickname || zhangReader.user.username)
      assert.equal(zhangPublished.body, zhangValid.body)
      assert.equal(zhangPublished.rating, 4)
      assert.equal(zhangPublished.status, 1)
      assert.ok(Number.isFinite(Date.parse(zhangPublished.created_at)))
      assert.deepEqual({ ...zhangDb.prepare('SELECT body, rating, user_id, status FROM zhang_comments WHERE id = ?').get(zhangPublished.id) },
        { body: zhangValid.body, rating: 4, user_id: zhangReader.user.id, status: 1 })
    })
    await zhangCheck('重新读取后前台和后台均可查', async () => {
      assert.ok(zhangPublished)
      const zhangPublic = await zhangRequest('GET', '/api/comments?contentId=' + zhangCourse.id)
      zhangExpect(zhangPublic, 200)
      assert.ok(zhangPublic.json.data.some(zhangItem => zhangItem.id === zhangPublished.id && zhangItem.body === zhangValid.body))
      const zhangList = await zhangRequest('GET', '/api/admin/comments?kw=' + encodeURIComponent(zhangValid.body), zhangAdmin.token)
      zhangExpect(zhangList, 200)
      assert.ok(zhangList.json.data.list.some(zhangItem => zhangItem.id === zhangPublished.id))
    })
    await zhangCheck('后台隐藏后前台不显示，恢复后再显示', async () => {
      assert.ok(zhangPublished)
      zhangExpect(await zhangRequest('PUT', '/api/admin/comments/' + zhangPublished.id, zhangAdmin.token, { status: 0 }), 200)
      const zhangHidden = await zhangRequest('GET', '/api/comments?contentId=' + zhangCourse.id)
      assert.ok(!zhangHidden.json.data.some(zhangItem => zhangItem.id === zhangPublished.id))
      zhangExpect(await zhangRequest('PUT', '/api/admin/comments/' + zhangPublished.id, zhangAdmin.token, { status: 1 }), 200)
      const zhangRestored = await zhangRequest('GET', '/api/comments?contentId=' + zhangCourse.id)
      assert.ok(zhangRestored.json.data.some(zhangItem => zhangItem.id === zhangPublished.id))
    })
    for (const zhangLength of [2, 500]) {
      await zhangCheck(zhangLength + '字边界及默认评分', async () => {
        const zhangResponse = await zhangRequest('POST', '/api/comments', zhangReader.token, { contentId: zhangCourse.id, body: '字'.repeat(zhangLength) })
        zhangExpect(zhangResponse, 200)
        zhangCommentIds.push(zhangResponse.json.data.id)
        assert.equal(zhangResponse.json.data.body.length, zhangLength)
        assert.equal(zhangResponse.json.data.rating, 5)
      })
    }
    await zhangCheck('HTML及SQL形状的正文原样保存且不影响表', async () => {
      const zhangText = '<img src=x onerror=alert(1)><script>alert(1)</script>' + String.fromCharCode(39) + ' ; DROP TABLE zhang_comments; --'
      const zhangResponse = await zhangRequest('POST', '/api/comments', zhangReader.token, { ...zhangValid, body: zhangText })
      zhangExpect(zhangResponse, 200)
      zhangCommentIds.push(zhangResponse.json.data.id)
      const zhangRead = await zhangRequest('GET', '/api/comments?contentId=' + zhangCourse.id)
      assert.equal(zhangRead.json.data.find(zhangItem => zhangItem.id === zhangResponse.json.data.id).body, zhangText)
      assert.ok(zhangDb.prepare('SELECT COUNT(*) AS total FROM zhang_comments').get().total > 0)
    })
  } finally {
    for (const zhangId of zhangCommentIds) {
      zhangExpect(await zhangRequest('DELETE', '/api/admin/comments/' + zhangId, zhangAdminToken), 200)
    }
    if (zhangCourseId) zhangExpect(await zhangRequest('DELETE', '/api/admin/contents/' + zhangCourseId, zhangAdminToken), 200)
    writeFileSync(path.join(zhangRunRoot, 'comment-results.json'), JSON.stringify(zhangResults, null, 2), 'utf8')
  }
  const zhangFailures = zhangResults.filter(zhangItem => !zhangItem.passed)
  if (zhangFailures.length) throw new Error('评论专项检查未通过：' + zhangFailures.map(zhangItem => zhangItem.name).join('、'))
  console.log('Comment checks passed: ' + zhangResults.length + '/' + zhangResults.length)
}
