/*
  文件：backend/lib/response.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-07
  说明：统一响应结构 { code, message, data } 与分页参数解析。
*/

export function zhangOk(res, data = {}, message = 'ok') {
  return res.json({ code: 0, message, data })
}

export function zhangFail(res, code, message) {
  const status = Number(code) >= 400 && Number(code) <= 599 ? Number(code) : 400
  return res.status(status).json({ code, message, data: null })
}

export function zhangParsePagination(query, defaultSize = 9, maxSize = 24) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1)
  const size = Math.min(maxSize, Math.max(1, Number.parseInt(query.size, 10) || defaultSize))
  return { page, size, offset: (page - 1) * size }
}

export function zhangPaginated(list, total, page, size) {
  return {
    list,
    total: Number(total) || 0,
    page,
    size,
    pages: Math.max(1, Math.ceil((Number(total) || 0) / size))
  }
}

export function zhangStringValue(value, maxLength = 500) {
  if (value === undefined || value === null) return ''
  return String(value).trim().slice(0, maxLength)
}

export function zhangNumberValue(value, fallback = 0) {
  const number = Number(value)
  return Number.isFinite(number) ? number : fallback
}
