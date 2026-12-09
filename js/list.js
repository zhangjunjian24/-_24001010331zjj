/*
  文件：js/list.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-07
  说明：课程列表页逻辑：分类筛选、搜索过滤、排序、分页、视图切换、收藏与搜索历史。
*/

const zhangListState = {
  page: Math.max(1, Number(zhangUrlParam('page', '1')) || 1),
  size: 9,
  category: zhangUrlParam('category', ''),
  kw: zhangUrlParam('kw', ''),
  sort: zhangUrlParam('sort', 'new'),
  view: 'grid',
  categories: [],
  favorites: new Set(),
  loading: false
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
  return found ? found.name : '全部课程'
}

/* ============================================================
   2. 分类标签
   ============================================================ */
async function zhangLoadCategories() {
  const host = document.getElementById('zhangCategoryTabs')
  try {
    const list = await zhangApi('/categories', { timeout: 12000 })
    zhangListState.categories = Array.isArray(list) ? list : []
  } catch (error) {
    zhangListState.categories = []
  }
  const all = [{ name: '全部课程', slug: '', content_count: zhangListState.categories.reduce((sum, item) => sum + Number(item.content_count || 0), 0) }].concat(zhangListState.categories)
  host.innerHTML = all
    .map((item) => {
      const active = item.slug === zhangListState.category
      return (
        '<button class="zhang-tab ' + (active ? 'is-active' : '') + '" type="button" role="tab" aria-selected="' + active + '" data-category="' + zhangEscape(item.slug) + '">' +
        zhangEscape(item.name) +
        (Number(item.content_count) > 0 ? '<span class="zhang-pill">' + Number(item.content_count) + '</span>' : '') +
        '</button>'
      )
    })
    .join('')
  host.querySelectorAll('[data-category]').forEach((btn) => {
    btn.addEventListener('click', () => {
      zhangListState.category = btn.dataset.category
      zhangListState.page = 1
      zhangListSyncUrl()
      zhangLoadCategories()
      zhangLoadContents()
    })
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
  const on = zhangListState.favorites.has(number)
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
  zhangUpdateFavoriteButtons()
}

function zhangUpdateFavoriteButtons() {
  document.querySelectorAll('[data-fav]').forEach((btn) => {
    const id = Number(btn.dataset.fav)
    const on = zhangListState.favorites.has(id)
    btn.classList.toggle('is-on', on)
    btn.setAttribute('aria-pressed', String(on))
    btn.setAttribute('aria-label', on ? '取消收藏' : '收藏')
  })
}

/* ============================================================
   5. 课程卡片与列表渲染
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
    html += '<button class="zhang-page-btn ' + (number === current ? 'is-active' : '') + '" type="button" data-page="' + number + '">' + number + '</button>'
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
      const grid = document.getElementById('zhangCourseGrid')
      window.scrollTo({ top: grid.offsetTop - 140, behavior: 'smooth' })
    })
  })
}

async function zhangLoadContents() {
  if (zhangListState.loading) return
  zhangListState.loading = true
  const host = document.getElementById('zhangCourseGrid')
  const meta = document.getElementById('zhangResultMeta')
  const filter = document.getElementById('zhangActiveFilter')
  host.className = 'zhang-grid' + (zhangListState.view === 'list' ? ' zhang-list-view' : '')
  host.innerHTML = '<div class="zhang-skeleton"></div><div class="zhang-skeleton"></div><div class="zhang-skeleton"></div><div class="zhang-skeleton"></div><div class="zhang-skeleton"></div><div class="zhang-skeleton"></div>'
  meta.textContent = '正在加载课程…'
  filter.textContent = zhangListActiveCategoryName()
  document.getElementById('zhangPagination').innerHTML = ''

  try {
    const data = await zhangApi('/contents', {
      params: {
        page: zhangListState.page,
        size: zhangListState.size,
        category: zhangListState.category,
        kw: zhangListState.kw,
        sort: zhangListState.sort
      },
      timeout: 18000
    })
    const list = (data && data.list) || []
    const total = Number(data && data.total) || 0
    const pages = Math.max(1, Number(data && data.pages) || 1)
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
          zhangLoadCategories()
          zhangLoadContents()
        })
      }
      return
    }
    host.innerHTML = list.map(zhangListCard).join('')
    meta.innerHTML = '共 <strong>' + total + '</strong> 门课程 · 第 ' + zhangListState.page + ' / ' + pages + ' 页' + (zhangListState.kw ? ' · 关键词“' + zhangEscape(zhangListState.kw) + '”' : '')
    zhangUpdateFavoriteButtons()
    zhangRenderPagination(total, pages)
  } catch (error) {
    host.innerHTML =
      '<div class="zhang-empty" style="grid-column:1/-1">' + zhangIcon('cloud') +
      '<h3>课程加载失败</h3><p>' + zhangEscape(error.message) + '</p>' +
      '<button class="zhang-btn zhang-btn--sm" type="button" id="zhangRetryList" style="margin-top:16px">重新加载</button></div>'
    meta.textContent = '加载失败'
    const retry = document.getElementById('zhangRetryList')
    if (retry) retry.addEventListener('click', zhangLoadContents)
  } finally {
    zhangListState.loading = false
  }
}

/* ============================================================
   6. 视图切换与排序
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
    document.getElementById('zhangCourseGrid').className =
      'zhang-grid' + (zhangListState.view === 'list' ? ' zhang-list-view' : '')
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
   7. 初始化
   ============================================================ */
document.addEventListener('DOMContentLoaded', async () => {
  zhangInitSearchInput()
  zhangInitViewToggle()
  zhangRenderSearchHistory()
  await zhangLoadFavorites()
  await zhangLoadCategories()
  await zhangLoadContents()

  document.getElementById('zhangCourseGrid').addEventListener('click', (event) => {
    const button = event.target.closest('[data-fav]')
    if (button) {
      event.preventDefault()
      zhangToggleFavorite(button.dataset.fav)
    }
  })
})
