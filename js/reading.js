/*
  文件：js/reading.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-07
  说明：发现之书逻辑：四卷 22 页、卷/页切换、阅读进度、标记已读、发现记录与导出。
*/

const ZHANG_READING_KEY = 'zhang_reading_read'
const ZHANG_READING_NOTES_KEY = 'zhang_reading_notes'

const zhangReadingState = {
  volumes: [],
  pages: [],
  currentVolume: zhangUrlParam('volume', ''),
  index: 0,
  read: new Set(),
  notes: {},
  contentCache: new Map(),
  renderId: 0
}

const ZHANG_READING_PROMPTS = {
  mountain: '「山」字有三座并排的山峰。你见过哪一座山？可以写下它的名字，或画一个「山」的形状。',
  'to-changes': '从山海走向四季：接下来的两则故事，会让我们练习观察身边的变化。',
  'to-voices': '从变化走向彼此：接下来的两则故事，会让我们练习倾听与回应。',
  inspiration: '选一个你最想留下的发现：可以是一句话、一个画面，或一个还想追问的问题。',
  studio: '把刚才选中的发现画成一页。可以手绘，也可以请 AI 生成一张底图。',
  reader: '画面之外，你还想对读者说什么？写一句作品说明，让它和画一起留下来。',
  'my-book': '翻一翻你标记过的书页和写下的发现，看看这本书已经长成什么样子。',
  next: '下一次好奇，想从哪里开始？从七条路线里选一个，或问小书童一个问题。'
}

const ZHANG_READING_KIND = {
  reading: '阅读',
  fox: '山林观察',
  seasons: '节气实验',
  shadow: '日影模型',
  boat: '船与剑',
  friend: '朋友故事',
  practice: '生活实践',
  transition: '过渡',
  inspiration: '选一个发现',
  studio: '画一页',
  reader: '读者留言',
  personal: '我的书',
  next: '下一次好奇'
}

function zhangReadingStorage() {
  try {
    const read = JSON.parse(localStorage.getItem(ZHANG_READING_KEY) || '[]')
    zhangReadingState.read = new Set(Array.isArray(read) ? read : [])
    const notes = JSON.parse(localStorage.getItem(ZHANG_READING_NOTES_KEY) || '{}')
    zhangReadingState.notes = notes && typeof notes === 'object' ? notes : {}
  } catch (error) {
    zhangReadingState.read = new Set()
    zhangReadingState.notes = {}
  }
}

function zhangReadingSaveProgress() {
  try {
    localStorage.setItem(ZHANG_READING_KEY, JSON.stringify([...zhangReadingState.read]))
    localStorage.setItem(ZHANG_READING_NOTES_KEY, JSON.stringify(zhangReadingState.notes))
  } catch (error) {
    /* ignore */
  }
}

function zhangReadingPagesFor(volumeId) {
  return zhangReadingState.pages.filter((page) => page.volume_id === volumeId)
}

function zhangReadingVolume(volumeId) {
  return zhangReadingState.volumes.find((volume) => volume.id === volumeId)
}

function zhangReadingText(value) {
  if (!value) return ''
  if (typeof value === 'string') return value
  return value.zh || value.en || ''
}

/* ============================================================
   1. 卷与页导航
   ============================================================ */
function zhangReadingRenderVolumes() {
  const host = document.getElementById('zhangVolumeList')
  host.innerHTML = zhangReadingState.volumes
    .map((volume) => {
      const pages = zhangReadingPagesFor(volume.id)
      const read = pages.filter((page) => zhangReadingState.read.has(page.id)).length
      const active = volume.id === zhangReadingState.currentVolume
      return (
        '<button class="zhang-volume-item ' + (active ? 'is-active' : '') + '" type="button" data-volume="' + zhangEscape(volume.id) + '">' +
        '<strong>' + zhangEscape(zhangReadingText(volume.title)) + '</strong>' +
        '<span>' + zhangEscape(zhangReadingText(volume.subtitle) || volume.title_en || '') + '</span>' +
        '<span style="display:block;margin-top:6px;font-size:11px;opacity:.7">已读 ' + read + ' / ' + pages.length + ' 页</span>' +
        '</button>'
      )
    })
    .join('')
  host.querySelectorAll('[data-volume]').forEach((button) => {
    button.addEventListener('click', () => {
      zhangReadingState.currentVolume = button.dataset.volume
      zhangReadingState.index = zhangReadingFirstUnread(button.dataset.volume)
      history.replaceState(null, '', 'reading.html?volume=' + encodeURIComponent(zhangReadingState.currentVolume))
      zhangReadingRenderVolumes()
      zhangReadingRenderPage()
    })
  })
}

function zhangReadingFirstUnread(volumeId) {
  const pages = zhangReadingPagesFor(volumeId)
  const index = pages.findIndex((page) => !zhangReadingState.read.has(page.id))
  return index >= 0 ? index : 0
}

function zhangReadingUpdateProgress() {
  const total = zhangReadingState.pages.length
  const read = zhangReadingState.read.size
  const percent = total ? Math.round((read / total) * 100) : 0
  document.getElementById('zhangReadingCount').textContent = String(read)
  document.getElementById('zhangReadingTotal').textContent = String(total)
  document.getElementById('zhangReadingProgress').style.width = percent + '%'
}

function zhangReadingRenderDots() {
  const pages = zhangReadingPagesFor(zhangReadingState.currentVolume)
  const host = document.getElementById('zhangPageDots')
  host.innerHTML = pages
    .map((page, index) => {
      const active = index === zhangReadingState.index
      const read = zhangReadingState.read.has(page.id)
      return (
        '<button class="zhang-page-dot ' + (active ? 'is-active ' : '') + (read ? 'is-read' : '') +
        '" type="button" data-page-index="' + index + '" aria-label="第 ' + (index + 1) + ' 页">' + (index + 1) + '</button>'
      )
    })
    .join('')
  host.querySelectorAll('[data-page-index]').forEach((button) => {
    button.addEventListener('click', () => {
      zhangReadingState.index = Number(button.dataset.pageIndex)
      zhangReadingRenderPage()
    })
  })
}

/* ============================================================
   2. 单页渲染
   ============================================================ */
async function zhangReadingFetchContent(slug) {
  if (!slug) return null
  if (zhangReadingState.contentCache.has(slug)) return zhangReadingState.contentCache.get(slug)
  try {
    const data = await zhangApi('/contents/slug/' + encodeURIComponent(slug), { timeout: 12000 })
    zhangReadingState.contentCache.set(slug, data)
    return data
  } catch (error) {
    zhangReadingState.contentCache.set(slug, null)
    return null
  }
}

function zhangReadingRerunAnimation() {
  const book = document.getElementById('zhangBookPage')
  book.style.animation = 'none'
  void book.offsetWidth
  book.style.animation = ''
}

async function zhangReadingRenderPage() {
  const renderId = ++zhangReadingState.renderId
  const pages = zhangReadingPagesFor(zhangReadingState.currentVolume)
  const volume = zhangReadingVolume(zhangReadingState.currentVolume)
  const host = document.getElementById('zhangBookPage')
  if (!pages.length || !volume) {
    host.innerHTML = '<div class="zhang-empty">' + zhangIcon('book') + '<h3>这一卷还没有书页</h3><p>请先运行 npm run db:init 初始化阅读数据。</p></div>'
    return
  }
  if (zhangReadingState.index < 0) zhangReadingState.index = 0
  if (zhangReadingState.index >= pages.length) zhangReadingState.index = pages.length - 1
  const page = pages[zhangReadingState.index]
  const content = await zhangReadingFetchContent(page.unit_id)
  if (renderId !== zhangReadingState.renderId) return
  const read = zhangReadingState.read.has(page.id)
  const saved = zhangReadingState.notes[page.id]
  const kind = ZHANG_READING_KIND[page.kind] || '阅读'

  host.innerHTML =
    '<div class="zhang-row zhang-between" style="align-items:flex-start">' +
    '<span class="zhang-book-page-no">' + zhangEscape(zhangReadingText(volume.title)) + ' · 第 ' + (zhangReadingState.index + 1) + ' 页 / ' + pages.length + '</span>' +
    '<span class="zhang-tag zhang-tag--gold">' + zhangEscape(kind) + '</span>' +
    '</div>' +
    '<h2 class="zhang-book-page-title">' + zhangEscape(zhangReadingText(page.title)) + '</h2>' +
    '<p class="zhang-muted zhang-small">' + zhangEscape(page.title_en || '') + '</p>' +
    '<div class="zhang-hr"></div>' +
    (content
      ? (content.classic ? '<blockquote class="zhang-classic">“' + zhangEscape(content.classic) + '”</blockquote>' : '') +
        '<p class="zhang-prose">' + zhangEscape(content.summary || content.body || '') + '</p>' +
        '<div class="zhang-row" style="margin-top:18px">' +
        '<a class="zhang-btn zhang-btn--soft zhang-btn--sm" href="detail.html?id=' + Number(content.id) + '">去读完整故事 ' + zhangIcon('arrow-right') + '</a>' +
        '<span class="zhang-tag">' + zhangEscape(content.category_name || '') + '</span>' +
        '</div>'
      : '<p class="zhang-prose">' + zhangEscape(ZHANG_READING_PROMPTS[page.id] || zhangReadingText(volume.subtitle) || '这一页邀请你停下来，想一想刚才读到的东西。') + '</p>' +
        '<p class="zhang-help">这一页没有绑定具体故事，可以结合你自己的观察来记录。</p>') +
    '<div class="zhang-hr"></div>' +
    '<h3 class="zhang-title zhang-title--sm" style="margin-top:0">留下我的发现</h3>' +
    '<p class="zhang-help">写一句、画一个符号，或记下一个还想追问的问题。</p>' +
    '<textarea class="zhang-textarea" id="zhangReadingNote" maxlength="600" placeholder="这一页让你想到了什么？">' + zhangEscape(saved ? saved.text : '') + '</textarea>' +
    '<div class="zhang-row" style="justify-content:space-between;margin-top:14px">' +
    '<div class="zhang-row" style="gap:8px">' +
    '<button class="zhang-btn zhang-btn--sm" type="button" id="zhangSaveReadingNote">' + zhangIcon('check') + '保存发现</button>' +
    '<button class="zhang-btn zhang-btn--ghost zhang-btn--sm" type="button" id="zhangMarkRead" ' + (read ? 'disabled' : '') + '>' +
    (read ? '已读 ✓' : '标记已读') + '</button>' +
    '</div>' +
    '<button class="zhang-btn zhang-btn--ghost zhang-btn--sm" type="button" id="zhangAskAiReading">' + zhangIcon('sparkles') + '问小书童</button>' +
    '</div>'

  document.getElementById('zhangSaveReadingNote').addEventListener('click', () => zhangReadingSaveNote(page, content))
  document.getElementById('zhangMarkRead').addEventListener('click', () => zhangReadingMarkRead(page))
  document.getElementById('zhangAskAiReading').addEventListener('click', () => {
    const fab = document.getElementById('zhangAiFab')
    if (fab) fab.click()
    const input = document.getElementById('zhangAiInput')
    if (input) {
      input.value = '请用孩子能懂的话讲一讲“' + zhangReadingText(page.title) + '”，再给我一个观察任务。'
      input.focus()
    }
  })

  document.getElementById('zhangPagePrev').disabled = zhangReadingState.index <= 0
  document.getElementById('zhangPageNext').disabled = zhangReadingState.index >= pages.length - 1
  zhangReadingRenderDots()
  zhangReadingUpdateProgress()
  zhangReadingRerunAnimation()
}

/* ============================================================
   3. 保存发现 / 标记已读
   ============================================================ */
async function zhangReadingSaveNote(page, content) {
  const textarea = document.getElementById('zhangReadingNote')
  const text = textarea.value.trim()
  if (text.length < 2) {
    zhangToast('写满两个字再保存吧', 'info')
    return
  }
  zhangReadingState.notes[page.id] = {
    text,
    title: zhangReadingText(page.title),
    date: new Date().toISOString(),
    contentId: content ? Number(content.id) : null
  }
  zhangReadingSaveProgress()
  zhangReadingRenderNotes()
  if (zhangIsLoggedIn()) {
    try {
      await zhangApi('/notes', {
        method: 'POST',
        auth: true,
        body: { text, contentId: content ? Number(content.id) : null }
      })
      zhangToast('发现已保存，并同步到发现笔记')
    } catch (error) {
      zhangToast('已保存在本机，服务端同步失败：' + error.message, 'info')
    }
  } else {
    zhangToast('已保存在本机；登录后可同步到发现笔记', 'info')
  }
}

function zhangReadingMarkRead(page) {
  zhangReadingState.read.add(page.id)
  zhangReadingSaveProgress()
  zhangReadingRenderDots()
  zhangReadingUpdateProgress()
  zhangReadingRenderVolumes()
  document.getElementById('zhangMarkRead').disabled = true
  document.getElementById('zhangMarkRead').textContent = '已读 ✓'
  zhangToast('这一页已标记为已读')
}

function zhangReadingRenderNotes() {
  const host = document.getElementById('zhangReadingNotes')
  const entries = Object.entries(zhangReadingState.notes)
    .filter(([, note]) => note && typeof note.text === 'string')
    .sort((a, b) => String(b[1].date || '').localeCompare(String(a[1].date || '')))
  if (!entries.length) {
    host.innerHTML = '<p class="zhang-muted zhang-small">还没有记录。读到有想法的一页，就在下面写一句吧。</p>'
    return
  }
  host.innerHTML = entries
    .map(([pageId, note]) => {
      return (
        '<div class="zhang-note-card">' +
        '<span class="zhang-avatar">' + zhangIcon('book') + '</span>' +
        '<div class="zhang-note-body"><p>' + zhangEscape(note.text) + '</p>' +
        '<div class="zhang-note-meta"><span>' + zhangEscape(note.title || pageId) + '</span><span>' + zhangEscape(zhangFmtDateTime(note.date)) + '</span></div></div>' +
        '<button class="zhang-text-link" type="button" data-note-page="' + zhangEscape(pageId) + '">回到这一页</button>' +
        '</div>'
      )
    })
    .join('')
  host.querySelectorAll('[data-note-page]').forEach((button) => {
    button.addEventListener('click', () => {
      const page = zhangReadingState.pages.find((item) => item.id === button.dataset.notePage)
      if (!page) return
      zhangReadingState.currentVolume = page.volume_id
      const pages = zhangReadingPagesFor(page.volume_id)
      zhangReadingState.index = Math.max(0, pages.findIndex((item) => item.id === page.id))
      history.replaceState(null, '', 'reading.html?volume=' + encodeURIComponent(page.volume_id))
      zhangReadingRenderVolumes()
      zhangReadingRenderPage()
      window.scrollTo({ top: document.getElementById('zhangBookPage').offsetTop - 120, behavior: 'smooth' })
    })
  })
}

/* ============================================================
   4. 导出与打印
   ============================================================ */
function zhangReadingExport() {
  const data = {
    exportedAt: new Date().toISOString(),
    reader: zhangGetUser() ? zhangGetUser().nickname : '本机读者',
    readPages: [...zhangReadingState.read],
    notes: zhangReadingState.notes,
    volumes: zhangReadingState.volumes.map((volume) => ({
      id: volume.id,
      title: zhangReadingText(volume.title),
      read: zhangReadingPagesFor(volume.id).filter((page) => zhangReadingState.read.has(page.id)).length,
      total: zhangReadingPagesFor(volume.id).length
    }))
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'shanhai-reading-notes.json'
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
  zhangToast('阅读档案已导出')
}

/* ============================================================
   5. 初始化
   ============================================================ */
document.addEventListener('DOMContentLoaded', async () => {
  zhangReadingStorage()
  try {
    const [volumes, pages] = await Promise.all([
      zhangApi('/reading/volumes', { timeout: 12000 }),
      zhangApi('/reading/pages', { timeout: 12000 })
    ])
    zhangReadingState.volumes = Array.isArray(volumes) ? volumes : []
    zhangReadingState.pages = Array.isArray(pages) ? pages : []
    if (!zhangReadingState.volumes.some((volume) => volume.id === zhangReadingState.currentVolume)) {
      zhangReadingState.currentVolume = zhangReadingState.volumes[0] ? zhangReadingState.volumes[0].id : 'mountains'
    }
    zhangReadingState.index = zhangReadingFirstUnread(zhangReadingState.currentVolume)
    zhangReadingRenderVolumes()
    zhangReadingRenderNotes()
    await zhangReadingRenderPage()
    zhangReadingUpdateProgress()
  } catch (error) {
    document.getElementById('zhangBookPage').innerHTML =
      '<div class="zhang-empty">' + zhangIcon('cloud') + '<h3>阅读数据加载失败</h3><p>' + zhangEscape(error.message) + '</p>' +
      '<button class="zhang-btn zhang-btn--sm" type="button" id="zhangReadingRetry" style="margin-top:14px">重新加载</button></div>'
    const retry = document.getElementById('zhangReadingRetry')
    if (retry) retry.addEventListener('click', () => location.reload())
  }

  document.getElementById('zhangPagePrev').addEventListener('click', () => {
    if (zhangReadingState.index > 0) {
      zhangReadingState.index -= 1
      zhangReadingRenderPage()
    }
  })
  document.getElementById('zhangPageNext').addEventListener('click', () => {
    const pages = zhangReadingPagesFor(zhangReadingState.currentVolume)
    if (zhangReadingState.index < pages.length - 1) {
      zhangReadingState.index += 1
      zhangReadingRenderPage()
    } else {
      zhangToast('已经是这一卷的最后一页了', 'info')
    }
  })
  document.getElementById('zhangExportReading').addEventListener('click', zhangReadingExport)
  document.getElementById('zhangPrintReading').addEventListener('click', () => window.print())

  document.addEventListener('keydown', (event) => {
    const tag = (event.target && event.target.tagName) || ''
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
    if (event.key === 'ArrowLeft') document.getElementById('zhangPagePrev').click()
    if (event.key === 'ArrowRight') document.getElementById('zhangPageNext').click()
  })
})
