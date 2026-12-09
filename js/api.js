/*
  文件：js/api.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-07
  说明：全站统一的 fetch 封装、登录态存储与通用工具函数。所有函数与全局变量使用 zhang 前缀。
*/

const ZHANG_API_BASE = '/api'
const ZHANG_TOKEN_KEY = 'zhang_token'
const ZHANG_USER_KEY = 'zhang_user'
const ZHANG_LOCAL_FAVORITES = 'zhang_local_favorites'

/* ---------- 登录态 ---------- */
function zhangGetToken() {
  try {
    return localStorage.getItem(ZHANG_TOKEN_KEY) || ''
  } catch (error) {
    return ''
  }
}

function zhangGetUser() {
  try {
    return JSON.parse(localStorage.getItem(ZHANG_USER_KEY) || 'null')
  } catch (error) {
    return null
  }
}

function zhangSaveAuth(token, user) {
  try {
    localStorage.setItem(ZHANG_TOKEN_KEY, token)
    localStorage.setItem(ZHANG_USER_KEY, JSON.stringify(user || {}))
  } catch (error) {
    /* 隐私模式下存储失败时，仍允许本次会话继续使用。 */
  }
}

function zhangClearAuth() {
  try {
    localStorage.removeItem(ZHANG_TOKEN_KEY)
    localStorage.removeItem(ZHANG_USER_KEY)
  } catch (error) {
    /* ignore */
  }
}

function zhangIsLoggedIn() {
  return !!zhangGetToken()
}

/* ---------- 查询字符串 ---------- */
function zhangQueryString(params = {}) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.append(key, value)
  })
  const text = search.toString()
  return text ? '?' + text : ''
}

function zhangUrlParam(name, fallback = '') {
  const value = new URLSearchParams(location.search).get(name)
  return value === null ? fallback : value
}

/* ---------- 统一请求 ---------- */
async function zhangApi(path, options = {}) {
  const {
    method = 'GET',
    body = null,
    params = null,
    formData = null,
    auth = false,
    raw = false,
    timeout = 25000
  } = options

  const url = ZHANG_API_BASE + path + (params ? zhangQueryString(params) : '')
  const headers = {}
  const token = zhangGetToken()
  if (token) headers.Authorization = 'Bearer ' + token
  if (auth && !token) {
    const error = new Error('请先登录后再操作')
    error.code = 401
    window.dispatchEvent(new CustomEvent('zhang:unauthorized'))
    throw error
  }

  let payload = null
  if (formData) {
    payload = formData
  } else if (body !== null && body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)
  let response
  try {
    response = await fetch(url, {
      method,
      headers,
      body: payload,
      signal: controller.signal,
      credentials: 'same-origin'
    })
  } catch (error) {
    clearTimeout(timer)
    const networkError = new Error(
      error.name === 'AbortError'
        ? '请求超时，请稍后再试'
        : '无法连接服务，请确认后端已启动（npm start）'
    )
    networkError.code = 0
    networkError.cause = error
    throw networkError
  }
  clearTimeout(timer)

  if (raw) return response

  let json = null
  try {
    json = await response.json()
  } catch (error) {
    json = null
  }

  if (!response.ok) {
    const code = (json && json.code) || response.status
    const message = (json && json.message) || '请求失败（' + response.status + '）'
    if (code === 401) {
      zhangClearAuth()
      window.dispatchEvent(new CustomEvent('zhang:unauthorized'))
    }
    const error = new Error(message)
    error.code = code
    error.status = response.status
    throw error
  }

  if (json && typeof json.code === 'number') {
    if (json.code !== 0) {
      const error = new Error(json.message || '操作未完成')
      error.code = json.code
      throw error
    }
    return json.data
  }
  return json
}

/* ---------- HTML 与格式化工具 ---------- */
function zhangEscape(value) {
  return String(value === undefined || value === null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function zhangInitial(name) {
  const text = String(name || '客').trim()
  return text.slice(0, 1).toUpperCase()
}

function zhangFmtDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0')
}

function zhangFmtDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return zhangFmtDate(value) + ' ' + String(date.getHours()).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0')
}

function zhangFromNow(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const diff = Date.now() - date.getTime()
  const minute = 60000
  const hour = 3600000
  const day = 86400000
  if (diff < minute) return '刚刚'
  if (diff < hour) return Math.floor(diff / minute) + ' 分钟前'
  if (diff < day) return Math.floor(diff / hour) + ' 小时前'
  if (diff < day * 30) return Math.floor(diff / day) + ' 天前'
  return zhangFmtDate(value)
}

function zhangDebounce(fn, delay = 300) {
  let timer = null
  return function debounced(...args) {
    clearTimeout(timer)
    timer = setTimeout(() => fn.apply(this, args), delay)
  }
}

function zhangThrottle(fn, delay = 200) {
  let last = 0
  return function throttled(...args) {
    const now = Date.now()
    if (now - last >= delay) {
      last = now
      fn.apply(this, args)
    }
  }
}

function zhangIcon(name, extraClass = '') {
  // 后台页面位于 admin/ 子目录，通过 ZHANG_ICON_BASE 指定图标精灵的相对前缀。
  const base = window.ZHANG_ICON_BASE || 'images'
  return '<svg class="zhang-icon ' + extraClass + '" aria-hidden="true"><use href="' + base + '/icons.svg#icon-' + name + '"></use></svg>'
}

function zhangIconPath(name, prefix = 'images', extraClass = '') {
  return '<svg class="zhang-icon ' + extraClass + '" aria-hidden="true"><use href="' + prefix + '/icons.svg#icon-' + name + '"></use></svg>'
}

function zhangStars(rating) {
  const count = Math.max(0, Math.min(5, Number(rating) || 0))
  return '★★★★★'.slice(0, count) + '☆☆☆☆☆'.slice(0, 5 - count)
}

/* ---------- 本地收藏（未登录时） ---------- */
function zhangLocalFavorites() {
  try {
    const list = JSON.parse(localStorage.getItem(ZHANG_LOCAL_FAVORITES) || '[]')
    return Array.isArray(list) ? list.map(Number).filter(Number.isFinite) : []
  } catch (error) {
    return []
  }
}

function zhangSetLocalFavorites(list) {
  try {
    localStorage.setItem(ZHANG_LOCAL_FAVORITES, JSON.stringify([...new Set(list.map(Number))]))
  } catch (error) {
    /* ignore */
  }
}

function zhangToggleLocalFavorite(id) {
  const number = Number(id)
  const list = zhangLocalFavorites()
  const index = list.indexOf(number)
  if (index >= 0) list.splice(index, 1)
  else list.push(number)
  zhangSetLocalFavorites(list)
  return index < 0
}

/* ---------- 搜索历史 ---------- */
const ZHANG_SEARCH_HISTORY = 'zhang_search_history'

function zhangSearchHistory() {
  try {
    const list = JSON.parse(localStorage.getItem(ZHANG_SEARCH_HISTORY) || '[]')
    return Array.isArray(list) ? list.filter((item) => typeof item === 'string').slice(0, 8) : []
  } catch (error) {
    return []
  }
}

function zhangPushSearchHistory(keyword) {
  const text = String(keyword || '').trim()
  if (!text) return
  const list = zhangSearchHistory().filter((item) => item !== text)
  list.unshift(text)
  try {
    localStorage.setItem(ZHANG_SEARCH_HISTORY, JSON.stringify(list.slice(0, 8)))
  } catch (error) {
    /* ignore */
  }
}

function zhangClearSearchHistory() {
  try {
    localStorage.removeItem(ZHANG_SEARCH_HISTORY)
  } catch (error) {
    /* ignore */
  }
}

/* ---------- 当前年份 ---------- */
function zhangFillYear() {
  document.querySelectorAll('[data-zhang-year]').forEach((node) => {
    node.textContent = String(new Date().getFullYear())
  })
}

window.zhangApi = zhangApi
window.zhangGetToken = zhangGetToken
window.zhangGetUser = zhangGetUser
window.zhangSaveAuth = zhangSaveAuth
window.zhangClearAuth = zhangClearAuth
window.zhangIsLoggedIn = zhangIsLoggedIn
window.zhangUrlParam = zhangUrlParam
window.zhangQueryString = zhangQueryString
window.zhangEscape = zhangEscape
window.zhangInitial = zhangInitial
window.zhangFmtDate = zhangFmtDate
window.zhangFmtDateTime = zhangFmtDateTime
window.zhangFromNow = zhangFromNow
window.zhangDebounce = zhangDebounce
window.zhangThrottle = zhangThrottle
window.zhangIcon = zhangIcon
window.zhangIconPath = zhangIconPath
window.zhangStars = zhangStars
window.zhangLocalFavorites = zhangLocalFavorites
window.zhangSetLocalFavorites = zhangSetLocalFavorites
window.zhangToggleLocalFavorite = zhangToggleLocalFavorite
window.zhangSearchHistory = zhangSearchHistory
window.zhangPushSearchHistory = zhangPushSearchHistory
window.zhangClearSearchHistory = zhangClearSearchHistory
window.zhangFillYear = zhangFillYear
