/*
  文件：js/gallery.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-11
  说明：作品画廊逻辑：作品筛选、分页、灯箱、点赞，以及文化回信的本地保存。
*/

const ZHANG_ARTWORK_LIKES = 'zhang_artwork_likes'
const ZHANG_LETTERS_KEY = 'zhang_letters'

const zhangGalleryState = {
  page: 1,
  size: 12,
  kind: '',
  list: [],
  total: 0,
  pages: 1,
  active: null,
  liked: new Set(),
  previousFocus: null,
  request: 0
}

function zhangGalleryLoadLikes() {
  try {
    const list = JSON.parse(localStorage.getItem(ZHANG_ARTWORK_LIKES) || '[]')
    zhangGalleryState.liked = new Set(Array.isArray(list) ? list.map(Number) : [])
  } catch (error) {
    zhangGalleryState.liked = new Set()
  }
}

function zhangGallerySaveLikes() {
  try {
    localStorage.setItem(ZHANG_ARTWORK_LIKES, JSON.stringify([...zhangGalleryState.liked]))
  } catch (error) {
    /* ignore */
  }
}

function zhangGalleryKindLabel(kind) {
  return kind === 'aigc' ? 'AI 创作' : '手绘'
}

/* ============================================================
   1. 作品网格
   ============================================================ */
function zhangGalleryRenderPagination() {
  const host = document.getElementById('zhangGalleryPagination')
  if (zhangGalleryState.pages <= 1) {
    host.innerHTML = ''
    return
  }
  const current = zhangGalleryState.page
  const pages = zhangGalleryState.pages
  let html = '<button class="zhang-page-btn" type="button" data-page="' + (current - 1) + '"' + (current <= 1 ? ' disabled' : '') + '>上一页</button>'
  for (let index = 1; index <= pages; index += 1) {
    if (pages > 7 && index > 2 && index < pages - 1 && Math.abs(index - current) > 1) {
      if (index === 3 || index === pages - 2) html += '<span class="zhang-muted">…</span>'
      continue
    }
    html += '<button class="zhang-page-btn ' + (index === current ? 'is-active' : '') + '" type="button" data-page="' + index + '">' + index + '</button>'
  }
  html += '<button class="zhang-page-btn" type="button" data-page="' + (current + 1) + '"' + (current >= pages ? ' disabled' : '') + '>下一页</button>'
  host.innerHTML = html
  host.querySelectorAll('[data-page]').forEach((button) => {
    button.addEventListener('click', () => {
      const page = Number(button.dataset.page)
      if (page < 1 || page > pages || page === zhangGalleryState.page) return
      zhangGalleryState.page = page
      zhangGalleryLoad()
      window.scrollTo({ top: document.getElementById('zhangArtworkGrid').offsetTop - 140, behavior: 'smooth' })
    })
  })
}

function zhangGalleryCard(item) {
  const id = Number(item.id)
  const portrait = id % 4 === 0
  return (
    '<article class="zhang-art-card' + (portrait ? ' zhang-art-card--portrait' : '') + '" data-art-id="' + id + '" tabindex="0" role="button" aria-label="查看作品 ' + zhangEscape(item.title || '') + '">' +
    '<img src="' + zhangEscape(item.url || item.image_path) + '" alt="' + zhangEscape(item.title || '儿童作品') + '" loading="lazy" width="900" height="675">' +
    '<div class="zhang-art-card-copy"><strong>' + zhangEscape(item.title || '我的作品') + '</strong>' +
    '<span>' + zhangEscape(item.author || '小作者') + ' · ' + zhangGalleryKindLabel(item.kind) + '</span></div>' +
    '</article>'
  )
}

async function zhangGalleryLoad() {
  const request = ++zhangGalleryState.request
  const host = document.getElementById('zhangArtworkGrid')
  host.setAttribute('aria-busy', 'true')
  host.innerHTML = '<div class="zhang-skeleton"></div><div class="zhang-skeleton"></div><div class="zhang-skeleton"></div><div class="zhang-skeleton"></div><div class="zhang-skeleton"></div><div class="zhang-skeleton"></div>'
  try {
    const data = await zhangApi('/artworks', {
      params: { page: zhangGalleryState.page, size: zhangGalleryState.size, kind: zhangGalleryState.kind },
      timeout: 15000
    })
    if (request !== zhangGalleryState.request) return
    zhangGalleryState.list = (data && data.list) || []
    zhangGalleryState.total = Number(data && data.total) || 0
    zhangGalleryState.pages = Math.max(1, Number(data && data.pages) || 1)
    host.innerHTML = zhangGalleryState.list.length
      ? zhangGalleryState.list.map(zhangGalleryCard).join('')
      : '<div class="zhang-empty" style="grid-column:1/-1">' + zhangIcon('palette') + '<h3>这个分类还没有作品</h3><p>去画坊画一幅，成为第一个小作者吧。</p><a class="zhang-btn zhang-btn--sm" href="studio.html" style="margin-top:14px">去奇幻画坊</a></div>'
    zhangGalleryRenderPagination()
    zhangGalleryRenderFeature()
    host.setAttribute('aria-busy', 'false')
  } catch (error) {
    if (request !== zhangGalleryState.request) return
    host.setAttribute('aria-busy', 'false')
    host.innerHTML = '<div class="zhang-empty" style="grid-column:1/-1">' + zhangIcon('cloud') + '<h3>作品加载失败</h3><p>' + zhangEscape(error.message) + '</p><button class="zhang-btn zhang-btn--sm" type="button" id="zhangGalleryRetry" style="margin-top:14px">重新加载</button></div>'
    const retry = document.getElementById('zhangGalleryRetry')
    if (retry) retry.addEventListener('click', zhangGalleryLoad)
  }
}

function zhangGalleryRenderFeature() {
  const host = document.getElementById('zhangGalleryFeature')
  const item = zhangGalleryState.list[0]
  if (!host) return
  host.innerHTML = ''
  host.innerHTML = item
    ? '<button class="zhang-gallery-feature-image" type="button" data-feature-art="' + Number(item.id) + '" aria-label="查看重点作品：' + zhangEscape(item.title || '儿童作品') + '"><img src="' + zhangEscape(item.url || item.image_path) + '" alt="' + zhangEscape(item.title || '儿童作品') + '" width="1200" height="900"></button>' +
      '<div class="zhang-gallery-feature-copy"><span class="zhang-kicker">本期作品 · ' + zhangGalleryKindLabel(item.kind) + '</span><h2>' + zhangEscape(item.title || '一幅新发现') + '</h2><p>' + zhangEscape(item.prompt || '每一幅画，都藏着一个孩子认真观察过的细节。') + '</p><span class="zhang-small">' + zhangEscape(item.author || '小作者') + '</span><button class="zhang-text-link" type="button" data-feature-art="' + Number(item.id) + '">看作品说明 ' + zhangIcon('arrow-right') + '</button></div>'
    : ''
}

/* ============================================================
   2. 灯箱与点赞
   ============================================================ */
function zhangGalleryOpen(item) {
  zhangGalleryState.previousFocus = document.activeElement
  zhangGalleryState.active = item
  document.getElementById('zhangArtworkModalTitle').textContent = item.title || '我的作品'
  const image = document.getElementById('zhangArtworkModalImage')
  image.src = item.url || item.image_path
  image.alt = (item.title || '儿童作品') + ' 大图'
  document.getElementById('zhangArtworkModalAuthor').textContent = '作者：' + (item.author || '小作者')
  document.getElementById('zhangArtworkModalDate').textContent = zhangFmtDate(item.created_at)
  document.getElementById('zhangArtworkModalPrompt').textContent = item.prompt || '这幅作品还没有创作说明。'
  document.getElementById('zhangArtworkModalKind').textContent = zhangGalleryKindLabel(item.kind)
  zhangGalleryRenderLike()
  zhangOpenModal(document.getElementById('zhangArtworkModal'))
  document.querySelector('#zhangArtworkModal [data-zhang-close]').focus()
}

function zhangGalleryRenderLike() {
  const item = zhangGalleryState.active
  if (!item) return
  const button = document.getElementById('zhangArtworkModalLike')
  const liked = zhangGalleryState.liked.has(Number(item.id))
  button.classList.toggle('is-on', liked)
  button.disabled = liked
  button.innerHTML = zhangIcon('star') + '<span>' + (liked ? '已喜欢 ' : '喜欢 ') + Number(item.likes || 0) + '</span>'
  button.setAttribute('aria-label', (liked ? '已喜欢 ' : '喜欢 ') + (item.title || '这幅作品'))
}

async function zhangGalleryLike() {
  const item = zhangGalleryState.active
  if (!item) return
  const id = Number(item.id)
  if (zhangGalleryState.liked.has(id)) return
  try {
    const data = await zhangApi('/artworks/' + id + '/like', { method: 'POST' })
    item.likes = data.likes
    zhangGalleryState.liked.add(id)
    zhangGallerySaveLikes()
    zhangGalleryRenderLike()
    zhangToast('谢谢你的喜欢')
  } catch (error) {
    zhangToast(error.message, 'error')
  }
}

/* ============================================================
   3. 文化回信
   ============================================================ */
function zhangGalleryLetters() {
  try {
    const list = JSON.parse(localStorage.getItem(ZHANG_LETTERS_KEY) || '[]')
    return Array.isArray(list) ? list.filter((item) => item && typeof item.text === 'string') : []
  } catch (error) {
    return []
  }
}

function zhangGalleryRenderLetters() {
  const host = document.getElementById('zhangLetterList')
  const list = zhangGalleryLetters()
  host.innerHTML = list.length
    ? list
        .map(
          (item) =>
            '<div class="zhang-note-card"><span class="zhang-avatar">' + zhangIcon('chat') + '</span>' +
            '<div class="zhang-note-body"><p>' + zhangEscape(item.text) + '</p>' +
            '<div class="zhang-note-meta"><span>' + zhangEscape(zhangFmtDateTime(item.date)) + '</span></div></div></div>'
        )
        .join('')
    : '<p class="zhang-muted zhang-small">还没有回信。选一封信，写下你想说的话。</p>'
}

function zhangGallerySaveLetter() {
  const textarea = document.getElementById('zhangLetterText')
  const text = textarea.value.trim()
  if (text.length < 2) {
    zhangToast('回信至少写两个字', 'info')
    return
  }
  const list = zhangGalleryLetters()
  list.unshift({ text, date: new Date().toISOString() })
  try {
    localStorage.setItem(ZHANG_LETTERS_KEY, JSON.stringify(list.slice(0, 20)))
  } catch (error) {
    /* ignore */
  }
  textarea.value = ''
  zhangGalleryRenderLetters()
  zhangToast('回信已保存')
}

/* ============================================================
   4. 初始化
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  zhangGalleryLoadLikes()
  zhangGalleryRenderLetters()
  zhangGalleryLoad()

  document.getElementById('zhangGalleryTabs').addEventListener('click', (event) => {
    const button = event.target.closest('[data-kind]')
    if (!button) return
    document.querySelectorAll('#zhangGalleryTabs [data-kind]').forEach((item) => item.classList.remove('is-active'))
    button.classList.add('is-active')
    zhangGalleryState.kind = button.dataset.kind
    zhangGalleryState.page = 1
    zhangGalleryLoad()
  })

  document.getElementById('zhangArtworkGrid').addEventListener('click', (event) => {
    const card = event.target.closest('[data-art-id], [data-feature-art]')
    if (!card) return
    const id = card.dataset.artId || card.dataset.featureArt
    const item = zhangGalleryState.list.find((entry) => Number(entry.id) === Number(id))
    if (item) zhangGalleryOpen(item)
  })
  document.getElementById('zhangGalleryFeature').addEventListener('click', (event) => {
    const button = event.target.closest('[data-feature-art]')
    if (!button) return
    const item = zhangGalleryState.list.find((entry) => Number(entry.id) === Number(button.dataset.featureArt))
    if (item) zhangGalleryOpen(item)
  })
  document.getElementById('zhangArtworkGrid').addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    const card = event.target.closest('[data-art-id]')
    if (!card) return
    event.preventDefault()
    const item = zhangGalleryState.list.find((entry) => Number(entry.id) === Number(card.dataset.artId))
    if (item) zhangGalleryOpen(item)
  })

  document.querySelectorAll('#zhangArtworkModal [data-zhang-close]').forEach((button) => {
    button.addEventListener('click', () => zhangGalleryState.previousFocus?.focus())
  })
  document.getElementById('zhangArtworkModal').addEventListener('click', (event) => {
    if (event.target.id === 'zhangArtworkModal') zhangGalleryState.previousFocus?.focus()
  })

  document.getElementById('zhangArtworkModalLike').addEventListener('click', zhangGalleryLike)
  document.getElementById('zhangSaveLetter').addEventListener('click', zhangGallerySaveLetter)
})
