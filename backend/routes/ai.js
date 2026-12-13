/*
  文件：backend/routes/ai.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-09
  说明：真实文字伴学代理、服务状态和绘图未接入提示；不将密钥下发前端。
*/

import express from 'express'
import { db } from '../db.js'
import { zhangFail, zhangOk } from '../lib/response.js'
import { zhangAiError, zhangCallAi, zhangReadAiConfig, zhangValidateAiMessages } from '../lib/ai-chat.js'

export function zhangCreateAiRouter(zhangOptions = {}) {
  const zhangRouter = express.Router()
  const zhangReadConfig = zhangOptions.zhangReadConfig || zhangReadAiConfig
  const zhangBuckets = new Map()
  let zhangActive = 0
  zhangRouter.use((zhangReq, zhangRes, zhangNext) => {
    zhangRes.set('Cache-Control', 'no-store')
    zhangNext()
  })
  zhangRouter.get('/status', (zhangReq, zhangRes) => {
    const zhangConfig = zhangReadConfig()
    zhangOk(zhangRes, { chatConfigured: !!(zhangConfig.key && zhangConfig.baseUrl && zhangConfig.model), imageConfigured: false })
  })
  zhangRouter.post('/image', (zhangReq, zhangRes) => zhangFail(zhangRes, 503, '绘图模型尚未接入，当前可以继续手绘、保存和下载作品'))
  zhangRouter.post('/chat', async (zhangReq, zhangRes) => {
    let zhangAcquired = false
    try {
      const zhangMessages = zhangValidateAiMessages(zhangReq.body)
      const zhangUnit = (zhangReq.body.unitId || '').trim()
      let zhangCourse = null
      if (zhangUnit) {
        const zhangRow = db.prepare('SELECT title, body, detail, classic, source_title, source_url, meta_json FROM zhang_contents WHERE slug = ? AND status = 1').get(zhangUnit)
        if (!zhangRow) throw zhangAiError(404, '当前课程不存在或已下架，请重新选择课程')
        let zhangMeta = {}
        try { zhangMeta = JSON.parse(zhangRow.meta_json) } catch { /* 损坏的扩展信息不影响可靠正文。 */ }
        zhangCourse = { title: zhangRow.title, body: zhangRow.body.slice(0, 1800), detail: zhangRow.detail.slice(0, 1000), classic: zhangRow.classic.slice(0, 300),
          source: zhangRow.source_title, sourceUrl: zhangRow.source_url, adaptation: !!zhangMeta?.adaptation }
      }
      const zhangConfig = zhangReadConfig()
      if (!zhangConfig.key || !zhangConfig.baseUrl || !zhangConfig.model) throw zhangAiError(503, '小书童尚未配置完整，仍可继续阅读和记录发现')
      const zhangNow = Date.now()
      for (const [zhangIp, zhangBucket] of zhangBuckets) if (zhangBucket.until <= zhangNow) zhangBuckets.delete(zhangIp)
      const zhangIp = zhangReq.ip
      let zhangBucket = zhangBuckets.get(zhangIp)
      if (!zhangBucket) {
        if (zhangBuckets.size >= 1000) throw zhangAiError(429, '小书童现在较忙，请一分钟后再试')
        zhangBucket = { until: zhangNow + 60000, count: 0 }
        zhangBuckets.set(zhangIp, zhangBucket)
      }
      if (zhangBucket.count >= (zhangOptions.zhangMaxRequests || 12) || zhangActive >= (zhangOptions.zhangConcurrency || 2)) {
        zhangRes.set('Retry-After', '60')
        throw zhangAiError(429, '提问较频繁或小书童正在忙，请稍后再试')
      }
      zhangBucket.count += 1
      zhangActive += 1
      zhangAcquired = true
      const zhangData = await zhangCallAi(zhangConfig, zhangMessages, zhangCourse, zhangOptions)
      zhangOk(zhangRes, { ...zhangData, unitId: zhangUnit })
    } catch (zhangError) {
      // 上游原始错误可能含凭据，不写日志、不透传；401仅留给站内登录鉴权。
      zhangFail(zhangRes, zhangError.zhangStatus || 503, zhangError.zhangStatus ? zhangError.message : '小书童暂不可用，请稍后再试')
    } finally {
      if (zhangAcquired) zhangActive -= 1
    }
  })
  return zhangRouter
}

export default zhangCreateAiRouter()
