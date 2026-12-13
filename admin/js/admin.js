/*
  文件：admin/js/admin.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-11
  说明：后台公共脚本：管理员登录、token 与角色守卫、侧栏渲染，以及仪表盘、内容、分类、用户、评论五个页面的数据加载与 CRUD 交互。
*/

// 后台页面位于 admin/ 子目录，统一图标精灵的读取前缀。
window.ZHANG_ICON_BASE = '../images'

const ZHANG_ADMIN_NAV = [
  { id: 'dashboard', href: 'dashboard.html', icon: 'chart', label: '仪表盘' },
  { id: 'contents', href: 'contents.html', icon: 'book', label: '内容管理' },
  { id: 'categories', href: 'categories.html', icon: 'grid', label: '分类管理' },
  { id: 'users', href: 'users.html', icon: 'user', label: '用户管理' },
  { id: 'comments', href: 'comments.html', icon: 'chat', label: '评论管理' }
]

const zhangAdminState = {
  user: null,
  categories: null,
  charts: [],
  contents: { page: 1, size: 10, kw: '', category: '', status: '', list: [], total: 0, pages: 1, editing: null },
  categoryPage: { page: 1, size: 10, kw: '', list: [], total: 0, pages: 1, editing: null },
  users: { page: 1, size: 10, kw: '', role: '', list: [], total: 0, pages: 1, editing: null },
  comments: { page: 1, size: 10, kw: '', status: '', list: [], total: 0, pages: 1, editing: null }
}

/* ============================================================
   1. 通用工具
   ============================================================ */
function zhangAdminSafeReturn(value) {
  const fallback = 'dashboard.html'
  if (!value || typeof value !== 'string') return fallback
  if (/^[a-z][a-z0-9+.-]*:/i.test(value) || value.startsWith('//') || value.includes('..') || value.includes('/')) return fallback
  return /^(dashboard|contents|categories|users|comments)\.html(\?.*)?$/.test(value) ? value : fallback
}

function zhangAdminRedirect(message) {
  if (message) {
    try {
      sessionStorage.setItem('zhang_admin_notice', message)
    } catch (error) {
      /* 隐私模式下忽略 */
    }
  }
  const back = encodeURIComponent(location.pathname.split('/').pop() + location.search)
  location.replace('login.html?returnTo=' + back)
}

function zhangAdminShowNotice() {
  let notice = ''
  try {
    notice = sessionStorage.getItem('zhang_admin_notice') || ''
    if (notice) sessionStorage.removeItem('zhang_admin_notice')
  } catch (error) {
    notice = ''
  }
  if (notice) zhangToast(notice, 'error', 4200)
}

function zhangAdminStatusBadge(status, onText = '正常', offText = '停用') {
  const on = Number(status) === 1
  return '<span class="zhang-status ' + (on ? 'zhang-status--on' : 'zhang-status--off') + '">' + zhangEscape(on ? onText : offText) + '</span>'
}

function zhangAdminRoleBadge(role) {
  return role === 'admin'
    ? '<span class="zhang-tag zhang-tag--gold">管理员</span>'
    : '<span class="zhang-tag">读者</span>'
}

function zhangAdminStars(rating) {
  const value = Math.max(1, Math.min(5, Number(rating) || 5))
  return '<span class="zhang-muted zhang-small" aria-label="' + value + ' 星">' + '★'.repeat(value) + '☆'.repeat(5 - value) + '</span>'
}

function zhangAdminCut(text, length = 46) {
  const value = String(text || '')
  return value.length > length ? value.slice(0, length) + '…' : value
}

function zhangAdminCoverPath(value) {
  const cover = String(value || '').trim()
  if (!cover) return '../images/round2/mountain-hero-ai-v1.webp'
  if (cover.startsWith('/')) return cover
  if (cover.startsWith('images/')) return '../' + cover
  return cover
}

function zhangAdminLoadingRow(columns, text = '正在加载…') {
  return '<tr><td colspan="' + columns + '"><p class="zhang-loading"><span class="zhang-spinner"></span>' + zhangEscape(text) + '</p></td></tr>'
}

function zhangAdminEmptyRow(columns, title, text) {
  return '<tr><td colspan="' + columns + '"><div class="zhang-empty">' + zhangIcon('search') +
    '<h3>' + zhangEscape(title) + '</h3><p>' + zhangEscape(text) + '</p></div></td></tr>'
}

function zhangAdminErrorRow(columns, error) {
  return '<tr><td colspan="' + columns + '"><div class="zhang-empty">' + zhangIcon('cloud') +
    '<h3>加载失败</h3><p>' + zhangEscape(error.message || '请稍后再试') + '</p></div></td></tr>'
}

function zhangAdminRenderPagination(host, data, onPage) {
  if (!host) return
  const page = Number(data.page) || 1
  const pages = Math.max(1, Number(data.pages) || 1)
  if (pages <= 1) {
    host.innerHTML = ''
    return
  }
  const numbers = []
  const push = (value) => {
    if (!numbers.includes(value)) numbers.push(value)
  }
  push(1)
  for (let i = page - 1; i <= page + 1; i += 1) {
    if (i > 1 && i < pages) push(i)
  }
  push(pages)
  numbers.sort((a, b) => a - b)

  let html = '<button class="zhang-page-btn" type="button" data-page="' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + '>上一页</button>'
  let previous = 0
  numbers.forEach((number) => {
    if (previous && number - previous > 1) html += '<span class="zhang-muted">…</span>'
    html += '<button class="zhang-page-btn ' + (number === page ? 'is-active' : '') + '" type="button" data-page="' + number + '">' + number + '</button>'
    previous = number
  })
  html += '<button class="zhang-page-btn" type="button" data-page="' + (page + 1) + '"' + (page >= pages ? ' disabled' : '') + '>下一页</button>'
  host.innerHTML = html

  host.querySelectorAll('[data-page]').forEach((button) => {
    button.addEventListener('click', () => {
      const next = Number(button.dataset.page)
      if (!Number.isFinite(next) || next < 1 || next > pages || next === page) return
      onPage(next)
    })
  })
}

function zhangAdminDebounceInput(input, handler, delay = 350) {
  if (!input) return
  const debounced = zhangDebounce(handler, delay)
  input.addEventListener('input', debounced)
}

/* ============================================================
   2. 管理员登录
   ============================================================ */
function zhangAdminInitLogin() {
  zhangAdminShowNotice()
  const form = document.getElementById('zhangAdminLoginForm')
  if (!form) return
  let captchaId = ''
  let submitting = false

  const captchaHost = document.getElementById('zhangAdminCaptchaImg')
  const captchaInput = document.getElementById('zhangAdminCaptcha')
  const errorNode = document.getElementById('zhangAdminLoginError')

  async function loadCaptcha() {
    if (!captchaHost) return
    captchaHost.innerHTML = '<span class="zhang-loading"><span class="zhang-spinner"></span></span>'
    try {
      const data = await zhangApi('/auth/captcha', { timeout: 10000 })
      captchaId = data.id
      captchaHost.innerHTML = data.svg
      captchaHost.title = '看不清？点击换一张'
    } catch (error) {
      captchaId = ''
      captchaHost.innerHTML = '<span class="zhang-small zhang-muted" style="padding:8px;text-align:center">验证码加载失败，点击重试</span>'
    }
  }

  function showError(message) {
    if (errorNode) errorNode.textContent = message || ''
  }

  if (captchaHost) captchaHost.addEventListener('click', loadCaptcha)
  loadCaptcha()

  const fill = document.getElementById('zhangAdminFillDemo')
  if (fill) {
    fill.addEventListener('click', () => {
      document.getElementById('zhangAdminLoginName').value = 'admin'
      document.getElementById('zhangAdminLoginPassword').value = 'admin123'
      showError('')
      if (captchaInput) captchaInput.focus()
      zhangToast('已填入管理员演示账号，请输入验证码', 'info')
    })
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (submitting) return
    showError('')

    const username = document.getElementById('zhangAdminLoginName').value.trim()
    const password = document.getElementById('zhangAdminLoginPassword').value
    const captcha = captchaInput ? captchaInput.value.trim() : ''
    if (!username || !password) return showError('请输入管理员用户名和密码')
    if (!/^[A-Za-z0-9]{4}$/.test(captcha)) return showError('请输入 4 位图形验证码')
    if (!captchaId) return showError('验证码已失效，请点击图片刷新')

    submitting = true
    const button = document.getElementById('zhangAdminLoginSubmit')
    button.disabled = true
    button.textContent = '正在登录…'
    try {
      const data = await zhangApi('/auth/login', {
        method: 'POST',
        body: { username, password, captchaId, captcha },
        timeout: 15000
      })
      if (!data.user || data.user.role !== 'admin') {
        zhangClearAuth()
        showError('这个账号没有管理员权限，请使用管理员账号登录')
        zhangToast('需要管理员权限', 'error')
        if (captchaInput) captchaInput.value = ''
        captchaId = ''
        loadCaptcha()
        return
      }
      zhangSaveAuth(data.token, data.user)
      zhangToast('登录成功，正在进入后台')
      const back = zhangAdminSafeReturn(zhangUrlParam('returnTo', ''))
      window.setTimeout(() => location.replace(back), 500)
    } catch (error) {
      showError(error.message)
      zhangToast(error.message, 'error')
      if (captchaInput) captchaInput.value = ''
      captchaId = ''
      loadCaptcha()
    } finally {
      submitting = false
      button.disabled = false
      button.textContent = '登录后台'
    }
  })

  // 已登录管理员直接进入后台，避免重复登录。
  if (zhangGetToken()) {
    zhangApi('/auth/me', { timeout: 10000 })
      .then((data) => {
        if (data && data.user && data.user.role === 'admin') {
          zhangSaveAuth(zhangGetToken(), data.user)
          location.replace(zhangAdminSafeReturn(zhangUrlParam('returnTo', '')))
        }
      })
      .catch(() => {
        /* 登录态失效时停留在登录页 */
      })
  }
}

/* ============================================================
   3. 守卫与侧栏
   ============================================================ */
async function zhangAdminGuard() {
  if (!zhangGetToken()) {
    zhangAdminRedirect('请先登录管理员账号')
    return null
  }
  try {
    const data = await zhangApi('/auth/me', { timeout: 12000 })
    const user = data && data.user
    if (!user || user.role !== 'admin') {
      zhangClearAuth()
      zhangAdminRedirect('需要管理员权限，请使用管理员账号登录')
      return null
    }
    zhangSaveAuth(zhangGetToken(), user)
    zhangAdminState.user = user
    return user
  } catch (error) {
    zhangClearAuth()
    zhangAdminRedirect(error.code === 403 ? '需要管理员权限，请使用管理员账号登录' : '登录已过期，请重新登录')
    return null
  }
}

function zhangAdminRenderChrome() {
  const page = document.body.dataset.zhangAdmin || ''
  const nav = document.getElementById('zhangAdminNav')
  if (nav) {
    nav.innerHTML = ZHANG_ADMIN_NAV.map((item) =>
      '<a href="' + item.href + '"' + (item.id === page ? ' class="is-active" aria-current="page"' : '') + '>' +
      zhangIcon(item.icon) + '<span>' + zhangEscape(item.label) + '</span></a>'
    ).join('')
  }

  const host = document.getElementById('zhangAdminUser')
  if (host) {
    const user = zhangAdminState.user || zhangGetUser() || {}
    host.innerHTML =
      '<strong>' + zhangEscape(user.nickname || user.username || '管理员') + '</strong>' +
      '<div class="zhang-muted zhang-small" style="margin:2px 0 10px">' + zhangEscape(user.username || '') + ' · 管理员</div>' +
      '<div class="zhang-row" style="gap:12px;flex-wrap:wrap">' +
      '<a class="zhang-text-link" href="../index.html">查看前台</a>' +
      '<button class="zhang-text-link" type="button" id="zhangAdminLogout">退出登录</button>' +
      '</div>'
    const logout = document.getElementById('zhangAdminLogout')
    if (logout) {
      logout.addEventListener('click', async () => {
        try {
          await zhangApi('/auth/logout', { method: 'POST', auth: true })
        } catch (error) {
          /* 即使请求失败也清理本地登录态 */
        }
        zhangClearAuth()
        zhangToast('已退出后台')
        window.setTimeout(() => location.replace('login.html'), 400)
      })
    }
  }

  const date = document.getElementById('zhangAdminDate')
  if (date) {
    const now = new Date()
    date.textContent = now.getFullYear() + ' 年 ' + (now.getMonth() + 1) + ' 月 ' + now.getDate() + ' 日'
  }
}

/* ============================================================
   4. 仪表盘
   ============================================================ */
function zhangAdminDisposeCharts() {
  zhangAdminState.charts.forEach((chart) => {
    try {
      chart.dispose()
    } catch (error) {
      /* ignore */
    }
  })
  zhangAdminState.charts = []
}

function zhangAdminRenderCategoryChart(data) {
  const host = document.getElementById('zhangAdminCategoryChart')
  if (!host) return
  if (!window.echarts) {
    host.innerHTML = '<p class="zhang-muted zhang-small">图表库未加载，分类数据仍可在列表中查看。</p>'
    return
  }
  const chart = window.echarts.init(host)
  chart.setOption({
    grid: { left: 46, right: 18, top: 24, bottom: 68 },
    tooltip: { trigger: 'axis', valueFormatter: (value) => value + ' 条' },
    xAxis: {
      type: 'category',
      data: data.map((item) => item.name),
      axisLabel: { interval: 0, rotate: 32, color: '#7a8982', fontSize: 11 },
      axisLine: { lineStyle: { color: '#c9bfa8' } }
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#7a8982' },
      splitLine: { lineStyle: { color: 'rgba(29,42,38,.08)' } }
    },
    series: [{
      type: 'bar',
      data: data.map((item) => item.count),
      barMaxWidth: 34,
      itemStyle: { color: '#2f7d63', borderRadius: [6, 6, 0, 0] }
    }]
  })
  zhangAdminState.charts.push(chart)
}

function zhangAdminRenderTrendChart(data) {
  const host = document.getElementById('zhangAdminTrendChart')
  if (!host) return
  if (!window.echarts) {
    host.innerHTML = '<p class="zhang-muted zhang-small">图表库未加载，趋势数据仍可在统计卡片中查看。</p>'
    return
  }
  const labels = data.map((item) => String(item.date || '').slice(5))
  const chart = window.echarts.init(host)
  chart.setOption({
    color: ['#1f5c4a', '#bd9336', '#b5473a'],
    grid: { left: 44, right: 18, top: 38, bottom: 34 },
    tooltip: { trigger: 'axis' },
    legend: { top: 0, textStyle: { color: '#7a8982', fontSize: 11 } },
    xAxis: {
      type: 'category',
      data: labels,
      axisLabel: { color: '#7a8982' },
      axisLine: { lineStyle: { color: '#c9bfa8' } }
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#7a8982' },
      splitLine: { lineStyle: { color: 'rgba(29,42,38,.08)' } }
    },
    series: [
      { name: '新增用户', type: 'line', smooth: true, symbolSize: 6, data: data.map((item) => item.users) },
      { name: '评论', type: 'line', smooth: true, symbolSize: 6, data: data.map((item) => item.comments) },
      { name: '浏览', type: 'line', smooth: true, symbolSize: 6, data: data.map((item) => item.views) }
    ]
  })
  zhangAdminState.charts.push(chart)
}

function zhangAdminRenderDashboard(data) {
  const totals = data.totals || {}
  const map = {
    zhangStatContents: totals.contents,
    zhangStatCategories: totals.categories,
    zhangStatUsers: totals.users,
    zhangStatComments: totals.comments
  }
  Object.entries(map).forEach(([id, value]) => {
    const node = document.getElementById(id)
    if (node) node.textContent = String(Number(value) || 0)
  })
  const views = document.getElementById('zhangStatViews')
  if (views) views.textContent = '累计浏览 ' + (Number(totals.views) || 0) + ' 次'

  const top = document.getElementById('zhangAdminTopContents')
  if (top) {
    const list = Array.isArray(data.topContents) ? data.topContents : []
    top.innerHTML = list.length
      ? list.map((item) =>
          '<tr><td>' + zhangEscape(item.title) + '</td><td>' + zhangEscape(item.category_name || '') +
          '</td><td>' + Number(item.views || 0) + '</td></tr>'
        ).join('')
      : '<tr><td colspan="3" class="zhang-muted">还没有内容数据</td></tr>'
  }

  const recent = document.getElementById('zhangAdminRecentComments')
  if (recent) {
    const list = Array.isArray(data.recentComments) ? data.recentComments : []
    recent.innerHTML = list.length
      ? list.map((item) =>
          '<div class="zhang-side-item"><span class="zhang-avatar">' + zhangEscape(zhangInitial(item.username)) + '</span>' +
          '<span><strong>' + zhangEscape(item.username) + ' · ' + zhangEscape(item.content_title || '未知内容') + '</strong>' +
          '<span>' + zhangEscape(zhangAdminCut(item.body, 34)) + '</span></span></div>'
        ).join('')
      : '<p class="zhang-muted zhang-small">还没有评论。</p>'
  }

  zhangAdminDisposeCharts()
  zhangAdminRenderCategoryChart(Array.isArray(data.byCategory) ? data.byCategory : [])
  zhangAdminRenderTrendChart(Array.isArray(data.last7Days) ? data.last7Days : [])
  window.addEventListener('resize', zhangDebounce(() => {
    zhangAdminState.charts.forEach((chart) => chart.resize())
  }, 200))
}

async function zhangAdminInitDashboard() {
  const host = document.getElementById('zhangAdminDashboard')
  if (!host) return
  const load = async () => {
    try {
      const data = await zhangApi('/admin/stats/overview', { auth: true, timeout: 15000 })
      zhangAdminRenderDashboard(data || {})
    } catch (error) {
      zhangToast(error.message, 'error')
      host.innerHTML = '<div class="zhang-empty">' + zhangIcon('cloud') + '<h3>统计数据加载失败</h3><p>' +
        zhangEscape(error.message) + '</p><button class="zhang-btn zhang-btn--sm" type="button" id="zhangAdminDashboardRetry" style="margin-top:14px">重新加载</button></div>'
      const retry = document.getElementById('zhangAdminDashboardRetry')
      if (retry) retry.addEventListener('click', () => location.reload())
    }
  }
  await load()
}

/* ============================================================
   5. 内容管理
   ============================================================ */
async function zhangAdminLoadCategories(force = false) {
  if (!force && Array.isArray(zhangAdminState.categories)) return zhangAdminState.categories
  // 分页列表只代表当前页；编辑器下拉需要逐页读取完整集合。
  const list = await zhangAdminLoadAllPages('/admin/categories')
  zhangAdminState.categories = list
  return zhangAdminState.categories
}

async function zhangAdminLoadAllPages(zhangPath) {
  const zhangList = []
  let zhangPage = 1
  let zhangPages = 1
  do {
    const zhangData = await zhangApi(zhangPath, { auth: true, params: { page: zhangPage, size: 50 }, timeout: 12000 })
    if (!zhangData || !Array.isArray(zhangData.list)) throw new Error('选项数据格式不正确，请重试')
    zhangList.push(...zhangData.list)
    zhangPages = Number(zhangData.pages) || 1
    zhangPage += 1
  } while (zhangPage <= zhangPages)
  return zhangList
}

function zhangAdminFillCategorySelect(select, categories, withAll = false) {
  if (!select) return
  const current = select.value
  select.innerHTML = (withAll ? '<option value="">全部分类</option>' : '') + categories
    .map((item) => '<option value="' + Number(item.id) + '">' + zhangEscape(item.name) + '</option>')
    .join('')
  if (current && [...select.options].some((option) => option.value === current)) select.value = current
}

function zhangAdminContentRow(item) {
  return '<tr>' +
    '<td><img class="zhang-thumb" src="' + zhangEscape(zhangAdminCoverPath(item.cover)) + '" alt="' + zhangEscape(item.title) + '封面" loading="lazy"></td>' +
    '<td><strong>' + zhangEscape(item.title) + '</strong><br><span class="zhang-muted zhang-small">' + zhangEscape(item.subtitle || '') + '</span></td>' +
    '<td>' + zhangEscape(item.category_name || '') + '</td>' +
    '<td>' + zhangEscape(item.age_range || '—') + '</td>' +
    '<td><span class="zhang-muted zhang-small">浏览 ' + Number(item.views || 0) + '<br>点赞 ' + Number(item.likes || 0) + '</span></td>' +
    '<td>' + zhangAdminStatusBadge(item.status, '上架', '下架') + '</td>' +
    '<td class="zhang-muted zhang-small">' + zhangEscape(zhangFmtDate(item.updated_at)) + '</td>' +
    '<td><div class="zhang-table-actions">' +
    '<button class="zhang-btn zhang-btn--sm zhang-btn--ghost" type="button" data-action="edit" data-id="' + Number(item.id) + '">编辑</button>' +
    '<button class="zhang-btn zhang-btn--sm zhang-btn--ghost" type="button" data-action="toggle" data-id="' + Number(item.id) + '">' + (Number(item.status) === 1 ? '下架' : '上架') + '</button>' +
    '<button class="zhang-btn zhang-btn--sm zhang-btn--red" type="button" data-action="delete" data-id="' + Number(item.id) + '">删除</button>' +
    '</div></td></tr>'
}

async function zhangAdminLoadContents() {
  const state = zhangAdminState.contents
  const tbody = document.getElementById('zhangContentTableBody')
  const meta = document.getElementById('zhangContentMeta')
  const host = document.getElementById('zhangContentPagination')
  if (!tbody) return
  tbody.innerHTML = zhangAdminLoadingRow(8)
  if (meta) meta.textContent = '正在加载内容…'
  try {
    const data = await zhangApi('/admin/contents', {
      auth: true,
      params: { page: state.page, size: state.size, kw: state.kw, category: state.category, status: state.status },
      timeout: 18000
    })
    state.list = (data && data.list) || []
    state.total = Number(data && data.total) || 0
    state.pages = Math.max(1, Number(data && data.pages) || 1)
    tbody.innerHTML = state.list.length
      ? state.list.map(zhangAdminContentRow).join('')
      : zhangAdminEmptyRow(8, '没有找到内容', '换一个关键词，或清空筛选条件后重试。')
    if (meta) meta.textContent = '共 ' + state.total + ' 条内容 · 第 ' + state.page + ' / ' + state.pages + ' 页'
    zhangAdminRenderPagination(host, data || { page: state.page, pages: state.pages }, (page) => {
      state.page = page
      zhangAdminLoadContents()
    })
  } catch (error) {
    tbody.innerHTML = zhangAdminErrorRow(8, error)
    if (meta) meta.textContent = '加载失败'
    if (host) host.innerHTML = ''
  }
}

function zhangAdminOpenContentModal(item) {
  const form = document.getElementById('zhangContentForm')
  if (!form) return
  zhangAdminState.contents.editing = item || null
  form.reset()
  const title = document.getElementById('zhangContentModalTitle')
  if (title) title.textContent = item ? '编辑内容 #' + item.id : '新增内容'
  const categories = zhangAdminState.categories || []
  zhangAdminFillCategorySelect(document.getElementById('zhangContentCategoryField'), categories)
  if (item) {
    document.getElementById('zhangContentTitle').value = item.title || ''
    document.getElementById('zhangContentSubtitle').value = item.subtitle || ''
    document.getElementById('zhangContentSummary').value = item.summary || ''
    document.getElementById('zhangContentCover').value = item.cover || ''
    document.getElementById('zhangContentAge').value = item.age_range || ''
    document.getElementById('zhangContentTheme').value = item.theme || ''
    document.getElementById('zhangContentSkills').value = item.skills || ''
    document.getElementById('zhangContentStatusField').value = String(Number(item.status) === 0 ? 0 : 1)
    document.getElementById('zhangContentClassic').value = item.classic || ''
    document.getElementById('zhangContentPinyin').value = item.pinyin || ''
    document.getElementById('zhangContentSourceTitle').value = item.source_title || ''
    document.getElementById('zhangContentSourceUrl').value = item.source_url || ''
    document.getElementById('zhangContentBody').value = item.body || ''
    document.getElementById('zhangContentDetail').value = item.detail || ''
    const categoryField = document.getElementById('zhangContentCategoryField')
    if (categoryField) categoryField.value = String(Number(item.category_id))
  } else {
    document.getElementById('zhangContentStatusField').value = '1'
  }
  zhangOpenMetaEditor(item && item.meta || {})
  document.getElementById('zhangContentFormStatus').textContent = ''
  const zhangPreview = document.getElementById('zhangContentPreview')
  zhangPreview.hidden = !item || Number(item.status) !== 1
  if (item) zhangPreview.href = '../detail.html?id=' + Number(item.id)
  zhangOpenModal(document.getElementById('zhangContentModal'))
}

function zhangAdminBindContents() {
  const state = zhangAdminState.contents
  const tbody = document.getElementById('zhangContentTableBody')
  const form = document.getElementById('zhangContentForm')

  zhangAdminLoadCategories().then((categories) => {
    zhangAdminFillCategorySelect(document.getElementById('zhangContentCategory'), categories, true)
  }).catch((error) => zhangToast(error.message, 'error'))

  zhangAdminDebounceInput(document.getElementById('zhangContentSearch'), () => {
    state.kw = document.getElementById('zhangContentSearch').value.trim()
    state.page = 1
    zhangAdminLoadContents()
  })

  const category = document.getElementById('zhangContentCategory')
  if (category) {
    category.addEventListener('change', () => {
      state.category = category.value
      state.page = 1
      zhangAdminLoadContents()
    })
  }
  const status = document.getElementById('zhangContentStatus')
  if (status) {
    status.addEventListener('change', () => {
      state.status = status.value
      state.page = 1
      zhangAdminLoadContents()
    })
  }
  const add = document.getElementById('zhangContentAdd')
  if (add) {
    add.addEventListener('click', async () => {
      try {
        await zhangAdminLoadCategories()
      } catch (error) {
        zhangToast(error.message, 'error')
        return
      }
      zhangAdminOpenContentModal(null)
    })
  }
  const reset = document.getElementById('zhangContentReset')
  if (reset) {
    reset.addEventListener('click', () => {
      state.kw = ''
      state.category = ''
      state.status = ''
      state.page = 1
      document.getElementById('zhangContentSearch').value = ''
      document.getElementById('zhangContentCategory').value = ''
      document.getElementById('zhangContentStatus').value = ''
      zhangAdminLoadContents()
    })
  }

  if (tbody) {
    tbody.addEventListener('click', async (event) => {
      const button = event.target.closest('[data-action]')
      if (!button) return
      const item = state.list.find((row) => Number(row.id) === Number(button.dataset.id))
      if (!item) return
      if (button.dataset.action === 'edit') {
        zhangAdminOpenContentModal(item)
        return
      }
      if (button.dataset.action === 'toggle') {
        try {
          await zhangApi('/admin/contents/' + item.id, {
            method: 'PUT',
            auth: true,
            body: { status: Number(item.status) === 1 ? 0 : 1 }
          })
          zhangToast(Number(item.status) === 1 ? '内容已下架' : '内容已上架')
          zhangAdminLoadContents()
        } catch (error) {
          zhangToast(error.message, 'error')
        }
        return
      }
      if (button.dataset.action === 'delete') {
        const ok = await zhangConfirm('删除《' + item.title + '》后，相关评论与收藏也会一并删除，确定继续吗？', {
          danger: true,
          okText: '删除'
        })
        if (!ok) return
        try {
          await zhangApi('/admin/contents/' + item.id, { method: 'DELETE', auth: true })
          zhangToast('内容已删除')
          if (state.list.length === 1 && state.page > 1) state.page -= 1
          zhangAdminLoadContents()
        } catch (error) {
          zhangToast(error.message, 'error')
        }
      }
    })
  }

  if (form) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault()
      const title = document.getElementById('zhangContentTitle').value.trim()
      const categoryId = Number(document.getElementById('zhangContentCategoryField').value)
      if (!title) return zhangToast('请填写内容标题', 'info')
      if (!categoryId) return zhangToast('请选择分类', 'info')
      const zhangMetaResult = zhangReadMetaEditor()
      if (zhangMetaResult.error) {
        document.getElementById('zhangContentFormStatus').textContent = zhangMetaResult.error
        return zhangToast(zhangMetaResult.error, 'info')
      }
      if (document.getElementById('zhangContentSave').disabled) return
      const body = {
        meta: zhangMetaResult.meta,
        category_id: categoryId,
        title,
        subtitle: document.getElementById('zhangContentSubtitle').value.trim(),
        summary: document.getElementById('zhangContentSummary').value.trim(),
        cover: document.getElementById('zhangContentCover').value.trim(),
        age_range: document.getElementById('zhangContentAge').value.trim(),
        theme: document.getElementById('zhangContentTheme').value.trim(),
        skills: document.getElementById('zhangContentSkills').value.trim(),
        status: Number(document.getElementById('zhangContentStatusField').value),
        classic: document.getElementById('zhangContentClassic').value.trim(),
        pinyin: document.getElementById('zhangContentPinyin').value.trim(),
        source_title: document.getElementById('zhangContentSourceTitle').value.trim(),
        source_url: document.getElementById('zhangContentSourceUrl').value.trim(),
        body: document.getElementById('zhangContentBody').value.trim(),
        detail: document.getElementById('zhangContentDetail').value.trim()
      }
      const editing = zhangAdminState.contents.editing
      const button = document.getElementById('zhangContentSave')
      button.disabled = true
      button.textContent = '保存中…'
      try {
        let zhangSaved
        if (editing) {
          zhangSaved = await zhangApi('/admin/contents/' + editing.id, { method: 'PUT', auth: true, body })
          zhangToast('内容已更新')
        } else {
          zhangSaved = await zhangApi('/admin/contents', { method: 'POST', auth: true, body })
          zhangToast('内容已创建')
          zhangAdminState.contents.page = 1
        }
        zhangAdminState.contents.editing = zhangSaved
        document.getElementById('zhangContentModalTitle').textContent = '编辑内容 #' + zhangSaved.id
        zhangOpenMetaEditor(zhangSaved.meta || {})
        document.getElementById('zhangContentFormStatus').textContent = '已保存。可以预览前台课程，或继续编辑。'
        const zhangPreview = document.getElementById('zhangContentPreview')
        zhangPreview.hidden = Number(zhangSaved.status) !== 1
        zhangPreview.href = '../detail.html?id=' + Number(zhangSaved.id)
        zhangAdminLoadContents()
      } catch (error) {
        zhangToast(error.message, 'error')
        document.getElementById('zhangContentFormStatus').textContent = '保存失败：' + error.message + '。输入已保留。'
      } finally {
        button.disabled = false
        button.textContent = '保存内容'
      }
    })
  }

  zhangAdminLoadContents()
}

/* ============================================================
   6. 分类管理
   ============================================================ */
function zhangAdminCategoryRow(item) {
  return '<tr>' +
    '<td><strong>' + zhangEscape(item.name) + '</strong><br><span class="zhang-muted zhang-small">' + zhangEscape(item.description || '') + '</span></td>' +
    '<td><code class="zhang-small">' + zhangEscape(item.slug) + '</code></td>' +
    '<td><span class="zhang-row" style="gap:8px">' + zhangIcon(item.icon || 'book') + '<span class="zhang-small zhang-muted">' + zhangEscape(item.icon || 'book') + '</span></span></td>' +
    '<td>' + Number(item.sort_order || 0) + '</td>' +
    '<td>' + Number(item.content_count || 0) + '</td>' +
    '<td><div class="zhang-table-actions">' +
    '<button class="zhang-btn zhang-btn--sm zhang-btn--ghost" type="button" data-action="edit" data-id="' + Number(item.id) + '">编辑</button>' +
    '<button class="zhang-btn zhang-btn--sm zhang-btn--red" type="button" data-action="delete" data-id="' + Number(item.id) + '">删除</button>' +
    '</div></td></tr>'
}

async function zhangAdminLoadCategoryPage() {
  const state = zhangAdminState.categoryPage
  const tbody = document.getElementById('zhangCategoryTableBody')
  const meta = document.getElementById('zhangCategoryMeta')
  const zhangHost = document.getElementById('zhangCategoryPagination')
  if (!tbody) return
  const zhangRequestId = state.zhangRequestId = (state.zhangRequestId || 0) + 1
  tbody.innerHTML = zhangAdminLoadingRow(6)
  if (zhangHost) zhangHost.innerHTML = ''
  try {
    const zhangData = await zhangApi('/admin/categories', {
      auth: true, params: { page: state.page, size: state.size, kw: state.kw }, timeout: 15000
    })
    if (zhangRequestId !== state.zhangRequestId) return
    state.total = Number(zhangData.total) || 0
    state.pages = Math.max(1, Number(zhangData.pages) || 1)
    if (state.page > state.pages) {
      state.page = state.pages
      return zhangAdminLoadCategoryPage()
    }
    state.list = zhangData.list || []
    tbody.innerHTML = state.list.length
      ? state.list.map(zhangAdminCategoryRow).join('')
      : zhangAdminEmptyRow(6, '没有找到分类', '换一个关键词，或新增一个分类。')
    if (meta) meta.textContent = '共 ' + state.total + ' 个分类 · 第 ' + state.page + ' / ' + state.pages + ' 页'
    zhangAdminRenderPagination(zhangHost, zhangData, (zhangPage) => {
      state.page = zhangPage
      zhangAdminLoadCategoryPage()
    })
  } catch (error) {
    if (zhangRequestId !== state.zhangRequestId) return
    state.list = []
    tbody.innerHTML = zhangAdminErrorRow(6, error) + '<tr><td colspan="6"><button class="zhang-btn zhang-btn--sm" type="button" data-category-retry>重新加载</button></td></tr>'
    if (meta) meta.textContent = '加载失败'
  }
}

function zhangAdminOpenCategoryModal(item) {
  const form = document.getElementById('zhangCategoryForm')
  if (!form) return
  zhangAdminState.categoryPage.editing = item || null
  form.reset()
  const title = document.getElementById('zhangCategoryModalTitle')
  if (title) title.textContent = item ? '编辑分类' : '新增分类'
  if (item) {
    document.getElementById('zhangCategoryName').value = item.name || ''
    document.getElementById('zhangCategorySlug').value = item.slug || ''
    document.getElementById('zhangCategoryDescription').value = item.description || ''
    document.getElementById('zhangCategoryIcon').value = item.icon || 'book'
    document.getElementById('zhangCategorySort').value = String(Number(item.sort_order) || 0)
  }
  zhangOpenModal(document.getElementById('zhangCategoryModal'))
}

function zhangAdminBindCategories() {
  const state = zhangAdminState.categoryPage
  const tbody = document.getElementById('zhangCategoryTableBody')
  const form = document.getElementById('zhangCategoryForm')

  zhangAdminDebounceInput(document.getElementById('zhangCategorySearch'), () => {
    state.kw = document.getElementById('zhangCategorySearch').value.trim()
    state.page = 1
    zhangAdminLoadCategoryPage()
  })

  const add = document.getElementById('zhangCategoryAdd')
  if (add) add.addEventListener('click', () => zhangAdminOpenCategoryModal(null))

  if (tbody) {
    tbody.addEventListener('click', async (event) => {
      if (event.target.closest('[data-category-retry]')) {
        zhangAdminLoadCategoryPage()
        return
      }
      const button = event.target.closest('[data-action]')
      if (!button) return
      const item = state.list.find((row) => Number(row.id) === Number(button.dataset.id))
      if (!item) return
      if (button.dataset.action === 'edit') {
        zhangAdminOpenCategoryModal(item)
        return
      }
      if (button.dataset.action === 'delete') {
        const ok = await zhangConfirm('确定删除分类「' + item.name + '」吗？分类下有内容时不能删除。', {
          danger: true,
          okText: '删除'
        })
        if (!ok) return
        try {
          await zhangApi('/admin/categories/' + item.id, { method: 'DELETE', auth: true })
          zhangAdminState.categories = null
          if (state.list.length === 1 && state.page > 1) state.page -= 1
          zhangToast('分类已删除')
          zhangAdminLoadCategoryPage()
        } catch (error) {
          zhangToast(error.message, 'error', 4200)
        }
      }
    })
  }

  if (form) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault()
      const body = {
        name: document.getElementById('zhangCategoryName').value.trim(),
        slug: document.getElementById('zhangCategorySlug').value.trim(),
        description: document.getElementById('zhangCategoryDescription').value.trim(),
        icon: document.getElementById('zhangCategoryIcon').value,
        sort_order: Number(document.getElementById('zhangCategorySort').value) || 0
      }
      if (!body.name || !body.slug) return zhangToast('请填写分类名称与 slug', 'info')
      if (!/^[a-z0-9-]{2,40}$/.test(body.slug)) return zhangToast('slug 只能使用小写字母、数字和短横线', 'info')
      const editing = state.editing
      const button = document.getElementById('zhangCategorySave')
      button.disabled = true
      button.textContent = '保存中…'
      try {
        if (editing) {
          await zhangApi('/admin/categories/' + editing.id, { method: 'PUT', auth: true, body })
          zhangToast('分类已更新')
        } else {
          await zhangApi('/admin/categories', { method: 'POST', auth: true, body })
          zhangToast('分类已创建')
        }
        zhangCloseModal(document.getElementById('zhangCategoryModal'))
        zhangAdminState.categories = null
        zhangAdminLoadCategoryPage()
      } catch (error) {
        zhangToast(error.message, 'error')
      } finally {
        button.disabled = false
        button.textContent = '保存分类'
      }
    })
  }

  zhangAdminLoadCategoryPage()
}

/* ============================================================
   7. 用户管理
   ============================================================ */
function zhangAdminUserRow(item) {
  return '<tr>' +
    '<td><strong>' + zhangEscape(item.username) + '</strong></td>' +
    '<td>' + zhangEscape(item.nickname || '') + '</td>' +
    '<td class="zhang-muted zhang-small">' + zhangEscape(item.email || '—') + '</td>' +
    '<td>' + zhangAdminRoleBadge(item.role) + '</td>' +
    '<td>' + zhangAdminStatusBadge(item.status, '正常', '停用') + '</td>' +
    '<td class="zhang-muted zhang-small">笔记 ' + Number(item.note_count || 0) + '<br>作品 ' + Number(item.artwork_count || 0) + '</td>' +
    '<td class="zhang-muted zhang-small">' + zhangEscape(zhangFmtDate(item.created_at)) + '</td>' +
    '<td><div class="zhang-table-actions">' +
    '<button class="zhang-btn zhang-btn--sm zhang-btn--ghost" type="button" data-action="edit" data-id="' + Number(item.id) + '">编辑</button>' +
    '<button class="zhang-btn zhang-btn--sm zhang-btn--red" type="button" data-action="delete" data-id="' + Number(item.id) + '">删除</button>' +
    '</div></td></tr>'
}

async function zhangAdminLoadUsers() {
  const state = zhangAdminState.users
  const tbody = document.getElementById('zhangUserTableBody')
  const meta = document.getElementById('zhangUserMeta')
  const host = document.getElementById('zhangUserPagination')
  if (!tbody) return
  tbody.innerHTML = zhangAdminLoadingRow(8)
  try {
    const data = await zhangApi('/admin/users', {
      auth: true,
      params: { page: state.page, size: state.size, kw: state.kw, role: state.role },
      timeout: 15000
    })
    state.list = (data && data.list) || []
    state.total = Number(data && data.total) || 0
    state.pages = Math.max(1, Number(data && data.pages) || 1)
    tbody.innerHTML = state.list.length
      ? state.list.map(zhangAdminUserRow).join('')
      : zhangAdminEmptyRow(8, '没有找到用户', '换一个关键词，或调整角色筛选。')
    if (meta) meta.textContent = '共 ' + state.total + ' 位用户 · 第 ' + state.page + ' / ' + state.pages + ' 页'
    zhangAdminRenderPagination(host, data || { page: state.page, pages: state.pages }, (page) => {
      state.page = page
      zhangAdminLoadUsers()
    })
  } catch (error) {
    tbody.innerHTML = zhangAdminErrorRow(8, error)
    if (meta) meta.textContent = '加载失败'
    if (host) host.innerHTML = ''
  }
}

function zhangAdminOpenUserModal(item) {
  const form = document.getElementById('zhangUserForm')
  if (!form) return
  zhangAdminState.users.editing = item || null
  form.reset()
  const title = document.getElementById('zhangUserModalTitle')
  const username = document.getElementById('zhangUserUsername')
  const password = document.getElementById('zhangUserPassword')
  const passwordHelp = document.getElementById('zhangUserPasswordHelp')
  if (title) title.textContent = item ? '编辑用户' : '新增用户'
  username.disabled = !!item
  password.required = !item
  if (passwordHelp) passwordHelp.textContent = item ? '留空表示不修改密码；填写则重置为 6–32 位新密码。' : '至少 6 位字符。'
  if (item) {
    username.value = item.username || ''
    document.getElementById('zhangUserNickname').value = item.nickname || ''
    document.getElementById('zhangUserEmail').value = item.email || ''
    document.getElementById('zhangUserRole').value = item.role || 'user'
    document.getElementById('zhangUserStatus').value = String(Number(item.status) === 0 ? 0 : 1)
  } else {
    username.disabled = false
    document.getElementById('zhangUserRole').value = 'user'
    document.getElementById('zhangUserStatus').value = '1'
  }
  zhangOpenModal(document.getElementById('zhangUserModal'))
}

function zhangAdminBindUsers() {
  const state = zhangAdminState.users
  const tbody = document.getElementById('zhangUserTableBody')
  const form = document.getElementById('zhangUserForm')

  zhangAdminDebounceInput(document.getElementById('zhangUserSearch'), () => {
    state.kw = document.getElementById('zhangUserSearch').value.trim()
    state.page = 1
    zhangAdminLoadUsers()
  })

  const role = document.getElementById('zhangUserRoleFilter')
  if (role) {
    role.addEventListener('change', () => {
      state.role = role.value
      state.page = 1
      zhangAdminLoadUsers()
    })
  }
  const add = document.getElementById('zhangUserAdd')
  if (add) add.addEventListener('click', () => zhangAdminOpenUserModal(null))

  if (tbody) {
    tbody.addEventListener('click', async (event) => {
      const button = event.target.closest('[data-action]')
      if (!button) return
      const item = state.list.find((row) => Number(row.id) === Number(button.dataset.id))
      if (!item) return
      if (button.dataset.action === 'edit') {
        zhangAdminOpenUserModal(item)
        return
      }
      if (button.dataset.action === 'delete') {
        const ok = await zhangConfirm('删除用户「' + item.username + '」后，其收藏、笔记、作品与评论也会删除，确定继续吗？', {
          danger: true,
          okText: '删除'
        })
        if (!ok) return
        try {
          await zhangApi('/admin/users/' + item.id, { method: 'DELETE', auth: true })
          zhangToast('用户已删除')
          if (state.list.length === 1 && state.page > 1) state.page -= 1
          zhangAdminLoadUsers()
        } catch (error) {
          zhangToast(error.message, 'error', 4200)
        }
      }
    })
  }

  if (form) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault()
      const editing = state.editing
      const username = document.getElementById('zhangUserUsername').value.trim()
      const password = document.getElementById('zhangUserPassword').value
      const body = {
        nickname: document.getElementById('zhangUserNickname').value.trim(),
        email: document.getElementById('zhangUserEmail').value.trim(),
        role: document.getElementById('zhangUserRole').value,
        status: Number(document.getElementById('zhangUserStatus').value)
      }
      if (!editing && !/^[A-Za-z0-9_一-龥]{3,20}$/.test(username)) return zhangToast('用户名需为 3–20 位字母、数字、下划线或汉字', 'info')
      if (!body.nickname) return zhangToast('请填写昵称', 'info')
      if (!editing && (password.length < 6 || password.length > 32)) return zhangToast('密码长度需为 6–32 位', 'info')
      if (editing && password && (password.length < 6 || password.length > 32)) return zhangToast('新密码长度需为 6–32 位', 'info')
      if (!editing) body.username = username
      if (password) body.password = password

      const button = document.getElementById('zhangUserSave')
      button.disabled = true
      button.textContent = '保存中…'
      try {
        if (editing) {
          await zhangApi('/admin/users/' + editing.id, { method: 'PUT', auth: true, body })
          zhangToast('用户已更新')
        } else {
          await zhangApi('/admin/users', { method: 'POST', auth: true, body })
          zhangToast('用户已创建')
          state.page = 1
        }
        zhangCloseModal(document.getElementById('zhangUserModal'))
        zhangAdminLoadUsers()
      } catch (error) {
        zhangToast(error.message, 'error', 4200)
      } finally {
        button.disabled = false
        button.textContent = '保存用户'
      }
    })
  }

  zhangAdminLoadUsers()
}

/* ============================================================
   8. 评论管理
   ============================================================ */
function zhangAdminCommentRow(item) {
  return '<tr>' +
    '<td class="zhang-muted zhang-small">#' + Number(item.id) + '</td>' +
    '<td>' + zhangEscape(item.content_title || ('内容 #' + item.content_id)) + '</td>' +
    '<td>' + zhangEscape(item.username || '匿名') + '</td>' +
    '<td>' + zhangEscape(zhangAdminCut(item.body, 40)) + '</td>' +
    '<td>' + zhangAdminStars(item.rating) + '</td>' +
    '<td>' + zhangAdminStatusBadge(item.status, '显示', '隐藏') + '</td>' +
    '<td class="zhang-muted zhang-small">' + zhangEscape(zhangFmtDate(item.created_at)) + '</td>' +
    '<td><div class="zhang-table-actions">' +
    '<button class="zhang-btn zhang-btn--sm zhang-btn--ghost" type="button" data-action="edit" data-id="' + Number(item.id) + '">编辑</button>' +
    '<button class="zhang-btn zhang-btn--sm zhang-btn--ghost" type="button" data-action="toggle" data-id="' + Number(item.id) + '">' + (Number(item.status) === 1 ? '隐藏' : '恢复') + '</button>' +
    '<button class="zhang-btn zhang-btn--sm zhang-btn--red" type="button" data-action="delete" data-id="' + Number(item.id) + '">删除</button>' +
    '</div></td></tr>'
}

async function zhangAdminLoadComments() {
  const state = zhangAdminState.comments
  const tbody = document.getElementById('zhangCommentTableBody')
  const meta = document.getElementById('zhangCommentMeta')
  const host = document.getElementById('zhangCommentPagination')
  if (!tbody) return
  const zhangRequestId = state.zhangRequestId = (state.zhangRequestId || 0) + 1
  tbody.innerHTML = zhangAdminLoadingRow(8)
  try {
    const data = await zhangApi('/admin/comments', {
      auth: true,
      params: { page: state.page, size: state.size, kw: state.kw, status: state.status },
      timeout: 15000
    })
    if (zhangRequestId !== state.zhangRequestId) return
    state.list = (data && data.list) || []
    state.total = Number(data && data.total) || 0
    state.pages = Math.max(1, Number(data && data.pages) || 1)
    if (state.page > state.pages) {
      state.page = state.pages
      return zhangAdminLoadComments()
    }
    tbody.innerHTML = state.list.length
      ? state.list.map(zhangAdminCommentRow).join('')
      : zhangAdminEmptyRow(8, '没有找到评论', '换一个关键词，或调整状态筛选。')
    if (meta) meta.textContent = '共 ' + state.total + ' 条评论 · 第 ' + state.page + ' / ' + state.pages + ' 页'
    zhangAdminRenderPagination(host, data || { page: state.page, pages: state.pages }, (page) => {
      state.page = page
      zhangAdminLoadComments()
    })
  } catch (error) {
    if (zhangRequestId !== state.zhangRequestId) return
    tbody.innerHTML = zhangAdminErrorRow(8, error)
    if (meta) meta.textContent = '加载失败'
    if (host) host.innerHTML = ''
  }
}

async function zhangAdminOpenCommentModal(item) {
  const form = document.getElementById('zhangCommentForm')
  if (!form) return
  const zhangOpenId = zhangAdminState.comments.zhangOpenId = (zhangAdminState.comments.zhangOpenId || 0) + 1
  zhangAdminState.comments.editing = item || null
  form.reset()
  const zhangStatus = document.getElementById('zhangCommentFormStatus')
  const zhangCourse = document.getElementById('zhangCommentContentId')
  const zhangUser = document.getElementById('zhangCommentUserId')
  const zhangSave = document.getElementById('zhangCommentSave')
  document.getElementById('zhangCommentRelations').hidden = !!item
  zhangCourse.disabled = !!item
  zhangUser.disabled = !!item
  zhangStatus.textContent = ''
  document.getElementById('zhangCommentModalTitle').textContent = item ? '编辑评论 #' + item.id : '新增评论'
  document.getElementById('zhangCommentInfo').textContent = item
    ? item.username + ' · ' + (item.content_title || ('内容 #' + item.content_id))
    : '选择真实课程与用户，作者昵称由服务端读取。'
  document.getElementById('zhangCommentBody').value = item ? item.body || '' : ''
  document.getElementById('zhangCommentRating').value = String(item ? Number(item.rating) || 5 : 5)
  document.getElementById('zhangCommentStatus').value = String(item && Number(item.status) === 0 ? 0 : 1)
  zhangSave.disabled = false
  zhangOpenModal(document.getElementById('zhangCommentModal'))
  if (item) return
  zhangSave.disabled = true
  zhangCourse.innerHTML = '<option value="">正在加载课程…</option>'
  zhangUser.innerHTML = '<option value="">正在加载用户…</option>'
  zhangStatus.textContent = '正在加载可选课程和用户…'
  try {
    const [zhangCourses, zhangUsers] = await Promise.all([
      zhangAdminLoadAllPages('/admin/contents'), zhangAdminLoadAllPages('/admin/users')
    ])
    if (zhangOpenId !== zhangAdminState.comments.zhangOpenId) return
    const zhangActiveUsers = zhangUsers.filter(zhangItem => Number(zhangItem.status) === 1)
    zhangCourse.innerHTML = '<option value="">请选择课程</option>' + zhangCourses.map(zhangItem =>
      '<option value="' + Number(zhangItem.id) + '">' + zhangEscape(zhangItem.title) + (Number(zhangItem.status) === 0 ? '（已下架）' : '') + '</option>').join('')
    zhangUser.innerHTML = '<option value="">请选择用户</option>' + zhangActiveUsers.map(zhangItem =>
      '<option value="' + Number(zhangItem.id) + '">' + zhangEscape(zhangItem.nickname || zhangItem.username) + '（' + zhangEscape(zhangItem.username) + '）</option>').join('')
    zhangSave.disabled = !zhangCourses.length || !zhangActiveUsers.length
    zhangStatus.textContent = zhangSave.disabled ? '请先创建课程和未停用用户，再新增评论。' : '课程和用户已加载。'
  } catch (zhangError) {
    if (zhangOpenId !== zhangAdminState.comments.zhangOpenId) return
    zhangStatus.textContent = '选项加载失败：' + zhangError.message + '。请关闭后重新点击新增评论。'
  }
}

function zhangAdminBindComments() {
  const state = zhangAdminState.comments
  const tbody = document.getElementById('zhangCommentTableBody')
  const form = document.getElementById('zhangCommentForm')
  const zhangAdd = document.getElementById('zhangCommentAdd')
  if (zhangAdd) zhangAdd.addEventListener('click', () => zhangAdminOpenCommentModal(null))
  let zhangSaving = false

  zhangAdminDebounceInput(document.getElementById('zhangCommentSearch'), () => {
    state.kw = document.getElementById('zhangCommentSearch').value.trim()
    state.page = 1
    zhangAdminLoadComments()
  })

  const status = document.getElementById('zhangCommentStatusFilter')
  if (status) {
    status.addEventListener('change', () => {
      state.status = status.value
      state.page = 1
      zhangAdminLoadComments()
    })
  }

  if (tbody) {
    tbody.addEventListener('click', async (event) => {
      const button = event.target.closest('[data-action]')
      if (!button) return
      const item = state.list.find((row) => Number(row.id) === Number(button.dataset.id))
      if (!item) return
      if (button.dataset.action === 'edit') {
        zhangAdminOpenCommentModal(item)
        return
      }
      if (button.dataset.action === 'toggle') {
        try {
          await zhangApi('/admin/comments/' + item.id, {
            method: 'PUT',
            auth: true,
            body: { status: Number(item.status) === 1 ? 0 : 1 }
          })
          zhangToast(Number(item.status) === 1 ? '评论已隐藏' : '评论已恢复')
          zhangAdminLoadComments()
        } catch (error) {
          zhangToast(error.message, 'error')
        }
        return
      }
      if (button.dataset.action === 'delete') {
        const ok = await zhangConfirm('确定删除这条评论吗？删除后不能恢复。', { danger: true, okText: '删除' })
        if (!ok) return
        try {
          await zhangApi('/admin/comments/' + item.id, { method: 'DELETE', auth: true })
          zhangToast('评论已删除')
          if (state.list.length === 1 && state.page > 1) state.page -= 1
          zhangAdminLoadComments()
        } catch (error) {
          zhangToast(error.message, 'error')
        }
      }
    })
  }

  if (form) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault()
      const editing = state.editing
      if (zhangSaving || document.getElementById('zhangCommentSave').disabled) return
      const body = {
        body: document.getElementById('zhangCommentBody').value.trim(),
        rating: Number(document.getElementById('zhangCommentRating').value),
        status: Number(document.getElementById('zhangCommentStatus').value)
      }
      if (body.body.length < 2 || body.body.length > 500) return zhangToast('评论需为 2–500 字', 'info')
      if (!editing) {
        body.contentId = Number(document.getElementById('zhangCommentContentId').value)
        body.userId = Number(document.getElementById('zhangCommentUserId').value)
        if (!body.contentId || !body.userId) return zhangToast('请选择课程和用户', 'info')
      }
      const button = document.getElementById('zhangCommentSave')
      const zhangFormStatus = document.getElementById('zhangCommentFormStatus')
      zhangSaving = true
      button.disabled = true
      button.textContent = '保存中…'
      try {
        await zhangApi('/admin/comments' + (editing ? '/' + editing.id : ''), { method: editing ? 'PUT' : 'POST', auth: true, body })
        zhangToast(editing ? '评论已更新' : '评论已创建')
        zhangCloseModal(document.getElementById('zhangCommentModal'))
        if (!editing) {
          state.page = 1
          state.kw = ''
          state.status = ''
          document.getElementById('zhangCommentSearch').value = ''
          document.getElementById('zhangCommentStatusFilter').value = ''
        }
        zhangAdminLoadComments()
      } catch (error) {
        zhangToast(error.message, 'error')
        zhangFormStatus.textContent = '保存失败：' + error.message + '。输入已保留，可以重试。'
      } finally {
        zhangSaving = false
        button.disabled = false
        button.textContent = '保存评论'
      }
    })
  }

  zhangAdminLoadComments()
}

/* ============================================================
   9. 初始化
   ============================================================ */
window.addEventListener('zhang:unauthorized', () => {
  if (document.body.dataset.zhangAdmin && document.body.dataset.zhangAdmin !== 'login') {
    zhangAdminRedirect('登录已过期，请重新登录')
  }
})

document.addEventListener('DOMContentLoaded', async () => {
  const page = document.body.dataset.zhangAdmin || ''
  if (page === 'login') {
    zhangAdminInitLogin()
    return
  }
  const user = await zhangAdminGuard()
  if (!user) return
  zhangAdminRenderChrome()

  if (page === 'dashboard') zhangAdminInitDashboard()
  if (page === 'contents') zhangAdminBindContents()
  if (page === 'categories') zhangAdminBindCategories()
  if (page === 'users') zhangAdminBindUsers()
  if (page === 'comments') zhangAdminBindComments()
})
