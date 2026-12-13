/*
  文件：js/list.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-11
  说明：课程列表页逻辑：分类筛选、搜索过滤、排序、分页、视图切换、收藏与搜索历史。
*/

const zhangListState = {
  page: zhangListPage(zhangUrlParam('page', '1')),
  size: 9,
  category: zhangUrlParam('category', '').trim().slice(0, 40),
  kw: zhangUrlParam('kw', '').trim().slice(0, 40),
  sort: ['new', 'hot', 'liked', 'title'].includes(zhangUrlParam('sort', 'new')) ? zhangUrlParam('sort', 'new') : 'new',
  view: 'grid',
  categories: [],
  favorites: new Set(),
  loading: false,
  request: 0,
  pendingFavorites: new Set()
}

function zhangListPage(value) {
  const page = Number(value)
  return Number.isSafeInteger(page) && page > 0 && page <= 100000 ? page : 1
}

/* ============================================================
   1. 状态与 URL 同步
   ============================================================ */
function zhangListSyncUrl() {
  const params = new URLSearchParams()
  if (zhangListState.category) params.set('category', zhangListState.category)
  if (zhangListState.kw) params.set('kw', zhangListState.kw)
  if (zhangListState.sort !== 'new') params.set('sort', zhangListState.sort)
  if (zhangListState.page > 1) params.set('page', String(zhangListState.page))
  const query = params.toString()
  history.replaceState(null, '', 'list.html' + (query ? '?' + query : ''))
}

function zhangListActiveCategoryName() {
  if (!zhangListState.category) return '全部课程'
  const found = zhangListState.categories.find((item) => item.slug === zhangListState.category)
  return found ? found.name : '未知路线'
}

/* ============================================================
   2. 路线导航；筛选只更新当前状态，不重复请求分类接口
   ============================================================ */
async function zhangLoadCategories() {
  const status = document.getElementById('zhangCategoryStatus')
  const retry = document.getElementById('zhangRetryCategories')
  retry.hidden = true
  status.textContent = '正在加载路线…'
  try {
    const list = await zhangApi('/categories', { timeout: 12000 })
    zhangListState.categories = Array.isArray(list) ? list : []
    status.textContent = ''
  } catch (error) {
    // 失败时仍可选择已知路线，但不将未知的数量伪装成零。
    zhangListState.categories = Object.values(ZHANG_ROUTE_THEMES).map((item) => ({ slug: item.key, name: item.name }))
    status.textContent = '路线数量暂未加载，可继续搜索课程。'
    retry.hidden = false
  }
  zhangRenderCategories()
}

function zhangRenderCategories() {
  const host = document.getElementById('zhangCategoryTabs')
  const knownCounts = zhangListState.categories.every((item) => Number.isFinite(Number(item.content_count)))
  const all = [{ name: '全部课程', slug: '', content_count: knownCounts ? zhangListState.categories.reduce((sum, item) => sum + Number(item.content_count), 0) : undefined }].concat(zhangListState.categories)
  host.innerHTML = all
    .map((item) => {
      const active = item.slug === zhangListState.category
      return (
        '<button class="zhang-catalog-route ' + (active ? 'is-active' : '') + '" type="button" aria-pressed="' + active + '" data-category="' + zhangEscape(item.slug) + '">' +
        '<span>' + zhangEscape(item.name) + '</span>' +
        (Number.isFinite(Number(item.content_count)) ? '<span class="zhang-pill">' + Number(item.content_count) + '</span>' : '') +
        '</button>'
      )
    })
    .join('')
  host.querySelectorAll('[data-category]').forEach((btn) => {
    btn.addEventListener('click', () => {
      zhangListState.category = btn.dataset.category
      zhangListState.page = 1
      zhangListSyncUrl()
      zhangApplyRouteTheme()
      zhangUpdateCategorySelection()
      zhangLoadContents()
    })
  })
  zhangUpdateCategorySelection()
}

function zhangUpdateCategorySelection() {
  document.querySelectorAll('[data-category]').forEach((button) => {
    const active = button.dataset.category === zhangListState.category
    button.classList.toggle('is-active', active)
    button.setAttribute('aria-pressed', String(active))
  })
  document.getElementById('zhangRouteCurrent').textContent = zhangListActiveCategoryName()
}

function zhangInitRoutePanel() {
  const button = document.getElementById('zhangRouteToggle')
  const panel = document.getElementById('zhangRoutePanel')
  const narrow = window.matchMedia('(max-width: 760px)')
  const apply = () => {
    panel.hidden = narrow.matches
    button.setAttribute('aria-expanded', String(!panel.hidden))
  }
  button.addEventListener('click', () => {
    panel.hidden = !panel.hidden
    button.setAttribute('aria-expanded', String(!panel.hidden))
  })
  narrow.addEventListener('change', apply)
  apply()
  document.getElementById('zhangRetryCategories').addEventListener('click', async () => {
    await zhangLoadCategories()
    zhangLoadContents()
  })
}

/* ============================================================
   3. 搜索与历史
   ============================================================ */
function zhangRenderSearchHistory() {
  const host = document.getElementById('zhangHistory')
  if (!host) return
  const list = zhangSearchHistory()
  if (!list.length) {
    host.innerHTML = ''
    return
  }
  host.innerHTML =
    '<span>最近搜索：</span>' +
    list.map((item) => '<button type="button" data-history="' + zhangEscape(item) + '">' + zhangEscape(item) + '</button>').join('') +
    '<button type="button" data-history-clear style="border-style:solid">清空</button>'
  host.querySelectorAll('[data-history]').forEach((btn) => {
    btn.addEventListener('click', () => {
      zhangListState.kw = btn.dataset.history
      zhangListState.page = 1
      document.getElementById('zhangListKeyword').value = zhangListState.kw
      zhangListSyncUrl()
      zhangLoadContents()
    })
  })
  host.querySelector('[data-history-clear]').addEventListener('click', () => {
    zhangClearSearchHistory()
    zhangRenderSearchHistory()
  })
}

function zhangInitSearchInput() {
  const form = document.getElementById('zhangListSearch')
  const input = document.getElementById('zhangListKeyword')
  input.value = zhangListState.kw

  const apply = () => {
    const value = input.value.trim()
    zhangListState.kw = value
    zhangListState.page = 1
    if (value) zhangPushSearchHistory(value)
    zhangListSyncUrl()
    zhangRenderSearchHistory()
    zhangLoadContents()
  }

  const debounced = zhangDebounce(() => {
    if (input.value.trim() === zhangListState.kw) return
    const value = input.value.trim()
    zhangListState.kw = value
    zhangListState.page = 1
    if (value.length >= 2) zhangPushSearchHistory(value)
    zhangListSyncUrl()
    zhangRenderSearchHistory()
    zhangLoadContents()
  }, 420)

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    apply()
  })
  input.addEventListener('input', debounced)
}

/* ============================================================
   4. 收藏
   ============================================================ */
async function zhangLoadFavorites() {
  if (zhangIsLoggedIn()) {
    try {
      const list = await zhangApi('/favorites', { auth: true, timeout: 12000 })
      zhangListState.favorites = new Set((list || []).map((item) => Number(item.id || item.content_id)))
      return
    } catch (error) {
      /* 登录态失效时退回本机收藏。 */
    }
  }
  zhangListState.favorites = new Set(zhangLocalFavorites())
}

async function zhangToggleFavorite(id) {
  const number = Number(id)
  if (zhangListState.pendingFavorites.has(number)) return
  zhangListState.pendingFavorites.add(number)
  zhangUpdateFavoriteButtons()
  const on = zhangListState.favorites.has(number)
  try {
  if (zhangIsLoggedIn()) {
    try {
      if (on) await zhangApi('/favorites/' + number, { method: 'DELETE', auth: true })
      else await zhangApi('/favorites', { method: 'POST', body: { contentId: number }, auth: true })
      if (on) zhangListState.favorites.delete(number)
      else zhangListState.favorites.add(number)
      zhangToast(on ? '已取消收藏' : '已收藏到个人中心')
    } catch (error) {
      zhangToast(error.message, 'error')
    }
  } else {
    const added = zhangToggleLocalFavorite(number)
    if (added) zhangListState.favorites.add(number)
    else zhangListState.favorites.delete(number)
    zhangToast(added ? '已收藏到本机，登录后可同步到个人中心' : '已取消本机收藏', 'info')
  }
  } finally {
    zhangListState.pendingFavorites.delete(number)
    zhangUpdateFavoriteButtons()
  }
}

function zhangUpdateFavoriteButtons() {
  document.querySelectorAll('[data-fav]').forEach((btn) => {
    const id = Number(btn.dataset.fav)
    const on = zhangListState.favorites.has(id)
    btn.classList.toggle('is-on', on)
    btn.setAttribute('aria-pressed', String(on))
    btn.setAttribute('aria-label', on ? '取消收藏' : '收藏')
    btn.disabled = zhangListState.pendingFavorites.has(id)
  })
}

/* ============================================================
   5. 三条路线的专属卡片布局
   ------------------------------------------------------------
   同一路线使用统一版式，不同路线使用不同版式：
   - 山海探险：图鉴卡，满幅山林图 + 古籍式题签；
   - 友爱故事：书笺卡，竖排“友”字书脊 + 《论语》引句；
   - 寓言故事屋：戏台卡，拱形插图 + 大字号序号与印章。
   ============================================================ */
const ZHANG_ROUTE_THEMES = {
  shanhaijing: {
    key: 'shanhaijing',
    name: '山海探险',
    kicker: 'SHANHAI · 山海图鉴',
    title: '山里有神兽，<br>也有真实的风',
    subtitle: '跟着《山海经》的线索走进山林：先分清神话想象与真实观察，再画下自己的山海伙伴。',
    sealChar: '山',
    sealLabel: '山海图鉴',
    card(item, index) {
      const id = Number(item.id)
      const cover = zhangEscape(item.cover || 'images/round2/mountain-hero-ai-v1.webp')
      const title = zhangEscape(item.title)
      const pinyin = zhangEscape(item.pinyin || '')
      const classic = zhangEscape(item.classic || '')
      const no = zhangRouteNumber(index)
      return (
        '<article class="zhang-route-card zhang-route-card--shan zhang-reveal">' +
        '<a class="zhang-shan-media" href="detail.html?id=' + id + '" aria-label="阅读《' + title + '》">' +
        '<img src="' + cover + '" alt="' + title + '配图" loading="lazy" width="640" height="800">' +
        '<span class="zhang-shan-badge">' + (item.slug === 'mountain-create' ? '现代创编' : item.slug === 'bifang-forest' ? '神话 · 创编' : '神话想象') + '</span>' +
        '<span class="zhang-shan-index" aria-hidden="true">' + no + '</span>' +
        (pinyin ? '<span class="zhang-shan-pinyin">' + pinyin + '</span>' : '') +
        '<span class="zhang-shan-caption">' +
        '<h3 class="zhang-shan-title">' + title + '</h3>' +
        '<span class="zhang-shan-sub">' + zhangEscape(item.subtitle || '') + '</span>' +
        '</span></a>' +
        '<div class="zhang-shan-body">' +
        (classic ? '<p class="zhang-shan-quote">「' + classic + '」</p>' : '') +
        '<p class="zhang-shan-text">' + zhangEscape(item.summary || '') + '</p>' +
        '<div class="zhang-shan-foot">' +
        '<span class="zhang-route-stats">' + zhangIcon('eye') + ' ' + Number(item.views || 0) + zhangIcon('star') + ' ' + Number(item.likes || 0) + '</span>' +
        '<span class="zhang-route-actions">' +
        '<button class="zhang-fav-btn" type="button" data-fav="' + id + '" aria-label="收藏">' + zhangIcon('heart') + '</button>' +
        '<a class="zhang-text-link" href="detail.html?id=' + id + '">' + zhangCourseActionLabel(item, 'shanhaijing') + ' ' + zhangIcon('arrow-right') + '</a></span>' +
        '</div></div></article>'
      )
    }
  },
  lunyu: {
    key: 'lunyu',
    name: '友爱故事',
    kicker: 'LUNYU · 友爱书笺',
    title: '从一句话，<br>练习好好相处',
    subtitle: '《论语》里的句子可以先变成一个生活问题：怎样尊重朋友、欢迎新朋友、认真守约。',
    sealChar: '友',
    sealLabel: '友爱书笺',
    card(item, index) {
      const id = Number(item.id)
      const cover = zhangEscape(item.cover || 'images/7.webp')
      const title = zhangEscape(item.title)
      const pinyin = zhangEscape(item.pinyin || '')
      const classic = zhangEscape(item.classic || '')
      const no = zhangRouteNumber(index)
      return (
        '<article class="zhang-route-card zhang-route-card--lunyu zhang-reveal">' +
        '<span class="zhang-lunyu-rail" aria-hidden="true"><span class="zhang-lunyu-rail-char">友</span><span class="zhang-lunyu-rail-no">' + no + '</span></span>' +
        '<div class="zhang-lunyu-main">' +
        '<div class="zhang-lunyu-top"><span class="zhang-lunyu-kicker">论语 · 现代校园故事</span><span class="zhang-lunyu-badge">现代创编</span></div>' +
        (classic ? '<blockquote class="zhang-lunyu-quote">「' + classic + '」</blockquote>' : '') +
        '<div class="zhang-lunyu-row">' +
        '<a class="zhang-lunyu-thumb" href="detail.html?id=' + id + '" tabindex="-1" aria-hidden="true">' +
        '<img src="' + cover + '" alt="' + title + '配图" loading="lazy" width="220" height="220"></a>' +
        '<div class="zhang-lunyu-copy">' +
        '<h3 class="zhang-lunyu-title"><a href="detail.html?id=' + id + '">' + title + '</a></h3>' +
        '<p class="zhang-lunyu-sub">' + zhangEscape(item.subtitle || '') + '</p>' +
        '<p class="zhang-lunyu-text">' + zhangEscape(item.summary || '') + '</p>' +
        '</div></div>' +
        '<div class="zhang-lunyu-foot">' +
        '<span class="zhang-route-stats">' + (pinyin ? '<em class="zhang-lunyu-pinyin">' + pinyin + '</em>' : '') +
        zhangIcon('eye') + ' ' + Number(item.views || 0) + zhangIcon('star') + ' ' + Number(item.likes || 0) + '</span>' +
        '<span class="zhang-route-actions">' +
        '<button class="zhang-fav-btn" type="button" data-fav="' + id + '" aria-label="收藏">' + zhangIcon('heart') + '</button>' +
        '<a class="zhang-text-link" href="detail.html?id=' + id + '">' + zhangCourseActionLabel(item, 'lunyu') + ' ' + zhangIcon('arrow-right') + '</a></span>' +
        '</div></div></article>'
      )
    }
  },
  fables: {
    key: 'fables',
    name: '寓言故事屋',
    kicker: 'FABLES · 寓言戏台',
    title: '小故事里，<br>藏着大问题',
    subtitle: '读三个中国寓言，猜一猜接下来会发生什么，再把故事里的智慧用到新的情境。',
    sealChar: '寓',
    sealLabel: '寓言戏台',
    card(item, index) {
      const id = Number(item.id)
      const cover = zhangEscape(item.cover || 'images/26.webp')
      const title = zhangEscape(item.title)
      const pinyin = zhangEscape(item.pinyin || '')
      const classic = zhangEscape(item.classic || '')
      const no = zhangRouteNumber(index)
      return (
        '<article class="zhang-route-card zhang-route-card--fable zhang-reveal">' +
        '<span class="zhang-fable-ghost" aria-hidden="true">' + no + '</span>' +
        '<a class="zhang-fable-media" href="detail.html?id=' + id + '" tabindex="-1" aria-hidden="true">' +
        '<img src="' + cover + '" alt="' + title + '配图" loading="lazy" width="640" height="520">' +
        '<span class="zhang-fable-stamp">寓言</span></a>' +
        '<div class="zhang-fable-body">' +
        '<span class="zhang-fable-kicker">成语故事 · 现代讨论</span>' +
        '<h3 class="zhang-fable-title"><a href="detail.html?id=' + id + '">' + title + '</a></h3>' +
        (pinyin ? '<p class="zhang-fable-pinyin">' + pinyin + '</p>' : '') +
        '<p class="zhang-fable-text">' + zhangEscape(item.summary || '') + '</p>' +
        (classic ? '<p class="zhang-fable-quote">「' + classic + '」</p>' : '') +
        '<div class="zhang-fable-foot">' +
        '<span class="zhang-route-stats">' + zhangIcon('eye') + ' ' + Number(item.views || 0) + zhangIcon('star') + ' ' + Number(item.likes || 0) + '</span>' +
        '<span class="zhang-route-actions">' +
        '<button class="zhang-fav-btn" type="button" data-fav="' + id + '" aria-label="收藏">' + zhangIcon('heart') + '</button>' +
        '<a class="zhang-text-link" href="detail.html?id=' + id + '">' + zhangCourseActionLabel(item, 'fables') + ' ' + zhangIcon('arrow-right') + '</a></span>' +
        '</div></div></article>'
      )
    }
  }
}

const ZHANG_ROUTE_NUMERALS = ['壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖']

function zhangRouteNumber(index) {
  return ZHANG_ROUTE_NUMERALS[index] || String(index + 1).padStart(2, '0')
}

function zhangCourseActionLabel(item, routeKey) {
  const slug = String(item.slug || '')
  const labels = {
    'mountain-create': '设计伙伴',
    'friend-boundaries': '练习回应',
    'welcome-friend': '练习欢迎',
    'learn-together': '开始合作',
    'keep-promise': '练习守约',
    shouZhuDaiTu: '看变化',
    keZhouQiuJian: '看变化',
    huJiaHuWei: '找线索'
  }
  return labels[slug] || ({ shanhaijing: '进入秘境', lunyu: '读这一页', fables: '听故事' }[routeKey] || '开始阅读')
}

function zhangCurrentRoute() {
  return ZHANG_ROUTE_THEMES[zhangListState.category] || null
}

/* 页面抬头随路线切换：标题、说明、面包屑与右侧印章都来自同一套主题。 */
function zhangApplyRouteTheme() {
  const route = zhangCurrentRoute()
  const kicker = document.getElementById('zhangPageKicker')
  const title = document.getElementById('zhangPageTitle')
  const subtitle = document.getElementById('zhangPageSubtitle')
  const crumb = document.getElementById('zhangCrumbCurrent')
  const seal = document.getElementById('zhangRouteSeal')
  if (!kicker || !title || !subtitle || !crumb || !seal) return

  document.body.dataset.route = route ? route.key : ''
  if (route) {
    kicker.textContent = route.kicker
    title.textContent = route.name
    subtitle.textContent = route.subtitle
    crumb.textContent = route.name
    seal.hidden = false
    document.getElementById('zhangRouteSealChar').textContent = route.sealChar
    document.getElementById('zhangRouteSealLabel').textContent = route.sealLabel
    document.title = route.name + ' · 童游山海：万里有回声'
  } else {
    document.body.dataset.route = ''
    kicker.textContent = 'EXPLORE · 探索路线'
    title.textContent = zhangListState.category ? zhangListActiveCategoryName() : '课程目录'
    subtitle.textContent = '按分类筛选，或输入“九尾狐”“刻舟求剑”“守株待兔”等关键词，找到适合今天的好奇。'
    crumb.textContent = zhangListState.category ? zhangListActiveCategoryName() : '全部课程'
    seal.hidden = true
    document.title = '全部课程 · 童游山海：万里有回声'
  }
}

function zhangListGridClass() {
  const route = zhangCurrentRoute()
  return (
    'zhang-grid' +
    (route ? ' zhang-route-grid zhang-route-grid--' + route.key : '') +
    (zhangListState.view === 'list' ? ' zhang-list-view' : '')
  )
}

/* ============================================================
   6. 课程卡片与列表渲染
   ============================================================ */
function zhangListCard(item) {
  const id = Number(item.id)
  const cover = zhangEscape(item.cover || 'images/round2/mountain-hero-ai-v1.webp')
  const title = zhangEscape(item.title)
  return (
    '<article class="zhang-card">' +
    '<a class="zhang-card-cover" href="detail.html?id=' + id + '">' +
    '<img src="' + cover + '" alt="' + title + '配图" loading="lazy" width="640" height="400">' +
    '<span class="zhang-tag zhang-tag--jade">' + zhangEscape(item.category_name || '课程') + '</span>' +
    '</a>' +
    '<div class="zhang-card-body">' +
    '<h3 class="zhang-card-title"><a href="detail.html?id=' + id + '">' + title + '</a></h3>' +
    '<p class="zhang-card-sub">' + zhangEscape(item.subtitle || '') + '</p>' +
    '<p class="zhang-card-text">' + zhangEscape(item.summary || '') + '</p>' +
    '<div class="zhang-card-foot">' +
    '<span class="zhang-row" style="gap:14px">' +
    '<span>' + zhangIcon('eye') + ' ' + Number(item.views || 0) + '</span>' +
    '<span>' + zhangIcon('star') + ' ' + Number(item.likes || 0) + '</span>' +
    '</span>' +
    '<span class="zhang-row" style="gap:8px">' +
    '<button class="zhang-fav-btn" type="button" data-fav="' + id + '" aria-label="收藏">' + zhangIcon('heart') + '</button>' +
    '<a class="zhang-text-link" href="detail.html?id=' + id + '">阅读 ' + zhangIcon('arrow-right') + '</a>' +
    '</span>' +
    '</div></div></article>'
  )
}

function zhangRenderPagination(total, pages) {
  const host = document.getElementById('zhangPagination')
  if (!host) return
  if (pages <= 1) {
    host.innerHTML = ''
    return
  }
  const current = zhangListState.page
  const numbers = []
  const push = (value) => {
    if (!numbers.includes(value)) numbers.push(value)
  }
  push(1)
  for (let i = current - 1; i <= current + 1; i += 1) {
    if (i > 1 && i < pages) push(i)
  }
  push(pages)
  numbers.sort((a, b) => a - b)

  let html = '<button class="zhang-page-btn" type="button" data-page="' + (current - 1) + '"' + (current <= 1 ? ' disabled' : '') + '>上一页</button>'
  let previous = 0
  numbers.forEach((number) => {
    if (previous && number - previous > 1) html += '<span class="zhang-muted">…</span>'
    html += '<button class="zhang-page-btn ' + (number === current ? 'is-active' : '') + '" type="button"' + (number === current ? ' aria-current="page"' : '') + ' data-page="' + number + '">' + number + '</button>'
    previous = number
  })
  html += '<button class="zhang-page-btn" type="button" data-page="' + (current + 1) + '"' + (current >= pages ? ' disabled' : '') + '>下一页</button>'
  host.innerHTML = html

  host.querySelectorAll('[data-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const page = Number(btn.dataset.page)
      if (!Number.isFinite(page) || page < 1 || page > pages || page === zhangListState.page) return
      zhangListState.page = page
      zhangListSyncUrl()
      zhangLoadContents()
      const results = document.querySelector('.zhang-catalog-results')
      const header = document.getElementById('zhangHeader')
      window.scrollTo({ top: Math.max(0, window.scrollY + results.getBoundingClientRect().top - header.offsetHeight - 16), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
    })
  })
}

async function zhangLoadContents() {
  // 只允许最后发出的请求渲染；连续筛选不被 loading 锁丢弃，也不回写旧结果。
  const request = ++zhangListState.request
  const query = { page: zhangListState.page, size: zhangListState.size, category: zhangListState.category, kw: zhangListState.kw, sort: zhangListState.sort }
  zhangListState.loading = true
  const host = document.getElementById('zhangCourseGrid')
  const meta = document.getElementById('zhangResultMeta')
  const filter = document.getElementById('zhangActiveFilter')
  const route = zhangCurrentRoute()
  zhangApplyRouteTheme()
  host.className = zhangListGridClass()
  host.setAttribute('aria-busy', 'true')
  host.innerHTML = '<div class="zhang-skeleton"></div><div class="zhang-skeleton"></div><div class="zhang-skeleton"></div><div class="zhang-skeleton"></div><div class="zhang-skeleton"></div><div class="zhang-skeleton"></div>'
  meta.textContent = '正在加载课程…'
  filter.textContent = zhangListActiveCategoryName()
  document.getElementById('zhangPagination').innerHTML = ''

  try {
    const data = await zhangApi('/contents', {
      params: query,
      timeout: 18000
    })
    if (request !== zhangListState.request) return
    const list = (data && data.list) || []
    const total = Number(data && data.total) || 0
    const pages = Math.max(1, Number(data && data.pages) || 1)
    if (query.page > pages) {
      zhangListState.page = pages
      zhangListSyncUrl()
      return zhangLoadContents()
    }
    if (!list.length) {
      host.innerHTML =
        '<div class="zhang-empty" style="grid-column:1/-1">' + zhangIcon('search') +
        '<h3>没有找到匹配的课程</h3>' +
        '<p>换一个关键词试试，或清空筛选条件。</p>' +
        '<button class="zhang-btn zhang-btn--sm" type="button" id="zhangResetFilter" style="margin-top:16px">清空筛选</button></div>'
      meta.textContent = '共 0 门课程'
      const reset = document.getElementById('zhangResetFilter')
      if (reset) {
        reset.addEventListener('click', () => {
          zhangListState.category = ''
          zhangListState.kw = ''
          zhangListState.page = 1
          document.getElementById('zhangListKeyword').value = ''
          zhangListSyncUrl()
          zhangUpdateCategorySelection()
          zhangLoadContents()
        })
      }
      return
    }
    host.innerHTML = list
      .map((item, index) => (route ? route.card(item, index) : zhangListCard(item)))
      .join('')
    // 卡片是接口返回后动态插入的，主动触发入场状态，避免停留在透明度 0。
    host.querySelectorAll('.zhang-reveal').forEach((node) => node.classList.add('is-in'))
    meta.innerHTML = '共 <strong>' + total + '</strong> 门课程 · 第 ' + zhangListState.page + ' / ' + pages + ' 页' + (zhangListState.kw ? ' · 关键词“' + zhangEscape(zhangListState.kw) + '”' : '')
    zhangUpdateFavoriteButtons()
    zhangRenderPagination(total, pages)
  } catch (error) {
    if (request !== zhangListState.request) return
    host.innerHTML =
      '<div class="zhang-empty" style="grid-column:1/-1">' + zhangIcon('cloud') +
      '<h3>课程加载失败</h3><p>' + zhangEscape(error.message) + '</p>' +
      '<button class="zhang-btn zhang-btn--sm" type="button" id="zhangRetryList" style="margin-top:16px">重新加载</button></div>'
    meta.textContent = '加载失败'
    const retry = document.getElementById('zhangRetryList')
    if (retry) retry.addEventListener('click', zhangLoadContents)
  } finally {
    if (request === zhangListState.request) {
      zhangListState.loading = false
      host.setAttribute('aria-busy', 'false')
    }
  }
}

/* ============================================================
   7. 视图切换与排序
   ============================================================ */
function zhangInitViewToggle() {
  try {
    zhangListState.view = localStorage.getItem('zhang_list_view') === 'list' ? 'list' : 'grid'
  } catch (error) {
    zhangListState.view = 'grid'
  }
  const gridBtn = document.getElementById('zhangViewGrid')
  const listBtn = document.getElementById('zhangViewList')
  const apply = () => {
    gridBtn.classList.toggle('is-active', zhangListState.view === 'grid')
    listBtn.classList.toggle('is-active', zhangListState.view === 'list')
    gridBtn.setAttribute('aria-pressed', String(zhangListState.view === 'grid'))
    listBtn.setAttribute('aria-pressed', String(zhangListState.view === 'list'))
    document.getElementById('zhangCourseGrid').className = zhangListGridClass()
    try {
      localStorage.setItem('zhang_list_view', zhangListState.view)
    } catch (error) {
      /* ignore */
    }
  }
  gridBtn.addEventListener('click', () => {
    zhangListState.view = 'grid'
    apply()
  })
  listBtn.addEventListener('click', () => {
    zhangListState.view = 'list'
    apply()
  })
  apply()

  const sort = document.getElementById('zhangSort')
  sort.value = zhangListState.sort
  sort.addEventListener('change', () => {
    zhangListState.sort = sort.value
    zhangListState.page = 1
    zhangListSyncUrl()
    zhangLoadContents()
  })
}

/* ============================================================
   8. 初始化
   ============================================================ */
document.addEventListener('DOMContentLoaded', async () => {
  zhangListSyncUrl()
  zhangInitRoutePanel()
  zhangApplyRouteTheme()
  zhangInitSearchInput()
  zhangInitViewToggle()
  zhangRenderSearchHistory()
  document.getElementById('zhangCourseGrid').addEventListener('click', (event) => {
    const button = event.target.closest('[data-fav]')
    if (button) {
      event.preventDefault()
      zhangToggleFavorite(button.dataset.fav)
    }
  })
  await Promise.all([zhangLoadFavorites(), zhangLoadCategories()])
  await zhangLoadContents()
})
