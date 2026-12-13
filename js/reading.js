/*
  文件：js/reading.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-13
  说明：五类数据驱动书页、稳定地址、账号范围记录、任务、草稿、同步与导出。
*/

const ZHANG_READING_TYPES = { scene: '场景故事', classic: '原句解读', compare: '并排比较', task: '观察任务', result: '发现成果' }
const zhangReadingState = {
  volumes: [], pages: [], currentVolume: '', index: 0, read: new Set(), notes: {}, tasks: {}, choices: {}, drafts: {},
  contentCache: new Map(), renderId: 0, scope: '', storageKey: '', currentPage: null, saving: false, storageAvailable: true
}

function zhangReadingScope() {
  const zhangUser = zhangGetUser()
  return zhangGetToken() && Number.isSafeInteger(zhangUser?.id) ? 'user-' + zhangUser.id : 'guest'
}

function zhangReadingJson(zhangKey, zhangFallback) {
  try { return JSON.parse(localStorage.getItem(zhangKey) || 'null') || zhangFallback } catch { return zhangFallback }
}

function zhangReadingStorage() {
  const zhangScope = zhangReadingScope()
  const zhangKey = 'zhang_reading_v2_' + zhangScope
  let zhangRaw = zhangReadingJson(zhangKey, {})
  // 无归属旧记录只自动归入本机访客范围，不自动归给任意登录账号；原键保留。
  if (!Object.keys(zhangRaw).length && zhangScope === 'guest') {
    zhangRaw = { read: zhangReadingJson('zhang_reading_read', []), notes: zhangReadingJson('zhang_reading_notes', {}) }
  }
  const zhangKnown = new Set(zhangReadingState.pages.map(zhangPage => zhangPage.id))
  zhangReadingState.scope = zhangScope
  zhangReadingState.storageKey = zhangKey
  zhangReadingState.read = new Set((Array.isArray(zhangRaw.read) ? zhangRaw.read : []).filter(zhangId => zhangKnown.has(zhangId)))
  for (const zhangField of ['notes', 'tasks', 'choices', 'drafts']) {
    const zhangValue = zhangRaw[zhangField]
    zhangReadingState[zhangField] = Object.fromEntries(Object.entries(zhangValue && typeof zhangValue === 'object' && !Array.isArray(zhangValue) ? zhangValue : {})
      .filter(([zhangId, zhangEntry]) => zhangKnown.has(zhangId) && (zhangField === 'notes' ? zhangEntry && typeof zhangEntry.text === 'string' : true)))
  }
  return zhangRaw.current || ''
}

function zhangReadingSaveProgress() {
  if (zhangReadingState.scope !== zhangReadingScope()) return false
  try {
    localStorage.setItem(zhangReadingState.storageKey, JSON.stringify({ version: 2, current: zhangReadingState.currentPage?.id,
      read: [...zhangReadingState.read], notes: zhangReadingState.notes, tasks: zhangReadingState.tasks,
      choices: zhangReadingState.choices, drafts: zhangReadingState.drafts, updatedAt: new Date().toISOString() }))
    zhangReadingState.storageAvailable = true
    return true
  } catch {
    zhangReadingState.storageAvailable = false
    document.getElementById('zhangReadingScope').textContent = '本机存储不可用，本次记录仅保留在当前页面内存；请导出后再关闭。'
    return false
  }
}

function zhangReadingPagesFor(zhangVolume) { return zhangReadingState.pages.filter(zhangPage => zhangPage.volume_id === zhangVolume) }
function zhangReadingText(zhangValue) { return typeof zhangValue === 'string' ? zhangValue : zhangValue?.zh || zhangValue?.en || '' }
function zhangReadingCurrent() { return zhangReadingPagesFor(zhangReadingState.currentVolume)[zhangReadingState.index] }

function zhangReadingScopeLabel() {
  const zhangGuest = zhangReadingState.scope === 'guest'
  document.getElementById('zhangReadingScope').textContent = zhangGuest
    ? '当前为本机访客记录。旧版本机记录仍保留；登录账号有独立的本机阅读档案。'
    : '当前账号：' + (zhangGetUser()?.nickname || '读者') + '。阅读进度和草稿按账号保存在本机；保存发现时可同步到账号笔记。'
  const zhangLegacy = zhangReadingJson('zhang_reading_read', []).length || Object.keys(zhangReadingJson('zhang_reading_notes', {})).length
  document.getElementById('zhangImportLegacy').hidden = zhangGuest || !zhangLegacy
}

function zhangReadingUpdateProgress() {
  const zhangTotal = zhangReadingState.pages.length
  document.getElementById('zhangReadingCount').textContent = zhangReadingState.read.size
  document.getElementById('zhangReadingTotal').textContent = zhangTotal
  const zhangProgress = document.getElementById('zhangReadingProgress')
  zhangProgress.max = Math.max(1, zhangTotal)
  zhangProgress.value = zhangReadingState.read.size
}

function zhangReadingRenderVolumes() {
  const zhangHost = document.getElementById('zhangVolumeList')
  zhangHost.innerHTML = zhangReadingState.volumes.map(zhangVolume => {
    const zhangPages = zhangReadingPagesFor(zhangVolume.id)
    return '<button class="zhang-volume-item ' + (zhangVolume.id === zhangReadingState.currentVolume ? 'is-active' : '') + '" type="button" data-volume="' + zhangEscape(zhangVolume.id) + '" aria-current="' + (zhangVolume.id === zhangReadingState.currentVolume ? 'true' : 'false') + '"><strong>' + zhangEscape(zhangVolume.title) + '</strong><span>' + zhangEscape(zhangVolume.subtitle || '') + '</span><span>已读 ' + zhangPages.filter(zhangPage => zhangReadingState.read.has(zhangPage.id)).length + ' / ' + zhangPages.length + '</span></button>'
  }).join('')
}

function zhangReadingRenderDots() {
  const zhangPages = zhangReadingPagesFor(zhangReadingState.currentVolume)
  document.getElementById('zhangPageDots').innerHTML = zhangPages.map((zhangPage, zhangIndex) => '<button class="zhang-page-dot ' + (zhangIndex === zhangReadingState.index ? 'is-active ' : '') + (zhangReadingState.read.has(zhangPage.id) ? 'is-read' : '') + '" type="button" data-page-id="' + zhangEscape(zhangPage.id) + '" aria-current="' + (zhangIndex === zhangReadingState.index ? 'page' : 'false') + '" aria-label="' + zhangEscape(zhangPage.title) + '">' + (zhangIndex + 1) + '</button>').join('')
  const zhangGlobalIndex = zhangReadingState.pages.findIndex(zhangPage => zhangPage.id === zhangReadingCurrent()?.id)
  document.getElementById('zhangPagePrev').disabled = zhangGlobalIndex <= 0
  document.getElementById('zhangPageNext').disabled = zhangGlobalIndex >= zhangReadingState.pages.length - 1
}

function zhangReadingUrl() {
  const zhangPage = zhangReadingCurrent()
  if (zhangPage) history.replaceState(null, '', 'reading.html?volume=' + encodeURIComponent(zhangPage.volume_id) + '&page=' + encodeURIComponent(zhangPage.id))
}

async function zhangReadingGo(zhangId, zhangFocus = true) {
  if (zhangReadingState.saving) return zhangToast('正在保存，请稍候再翻页', 'info')
  const zhangPage = zhangReadingState.pages.find(zhangItem => zhangItem.id === zhangId)
  if (!zhangPage) return
  zhangReadingState.currentVolume = zhangPage.volume_id
  zhangReadingState.index = zhangReadingPagesFor(zhangPage.volume_id).findIndex(zhangItem => zhangItem.id === zhangId)
  await zhangReadingRenderPage()
  if (zhangFocus) document.querySelector('#zhangBookPage h2')?.focus({ preventScroll: true })
}

async function zhangReadingFetchContent(zhangSlug) {
  if (!zhangSlug) return null
  if (zhangReadingState.contentCache.has(zhangSlug)) return zhangReadingState.contentCache.get(zhangSlug)
  const zhangContent = await zhangApi('/contents/slug/' + encodeURIComponent(zhangSlug), { timeout: 12000 })
  zhangReadingState.contentCache.set(zhangSlug, zhangContent)
  return zhangContent
}

function zhangReadingImage(zhangContent) {
  // 插画只使用受控的本地WebP路径，页面文字由HTML渲染。
  if (!/^\/images\/[a-zA-Z0-9/-]+\.webp$/.test(zhangContent.image || '')) return ''
  return '<figure class="zhang-reader-figure"><img src="' + zhangEscape(zhangContent.image) + '" alt="' + zhangEscape(zhangContent.imageAlt || '阅读插画') + '"><figcaption>' + zhangEscape(zhangContent.label || '现代插画') + '</figcaption></figure>'
}

function zhangReadingNoteEntries() { return Object.entries(zhangReadingState.notes).filter(([, zhangNote]) => zhangNote && typeof zhangNote.text === 'string') }

function zhangReadingSummary() {
  const zhangEntries = zhangReadingNoteEntries()
  return '<section class="zhang-reader-summary"><h3>已经留下的发现</h3><p>已读 ' + zhangReadingState.read.size + ' / ' + zhangReadingState.pages.length + ' 页，保存发现 ' + zhangEntries.length + ' 条。</p>' + (zhangEntries.length ? zhangEntries.slice(-4).map(([zhangId, zhangNote]) => '<blockquote><p>' + zhangEscape(zhangNote.text) + '</p><button class="zhang-text-link" data-note-page="' + zhangEscape(zhangId) + '" type="button">' + zhangEscape(zhangNote.title || zhangId) + '</button></blockquote>').join('') : '<p>还没有保存发现。可以回到喜欢的一页，写下自己的想法。</p>') + '</section>'
}

function zhangReadingRefreshSummary() {
  const zhangSummary = document.querySelector('#zhangBookPage .zhang-reader-summary')
  if (zhangSummary) zhangSummary.outerHTML = zhangReadingSummary()
}

function zhangReadingBody(zhangPage) {
  const zhangData = zhangPage.content
  const zhangParagraphs = zhangData.paragraphs.map(zhangText => '<p>' + zhangEscape(zhangText) + '</p>').join('')
  let zhangBody = ''
  if (zhangData.type === 'scene') zhangBody = '<div class="zhang-reader-scene">' + zhangReadingImage(zhangData) + '<div class="zhang-reader-prose">' + zhangParagraphs + '</div></div>'
  if (zhangData.type === 'classic') zhangBody = '<div class="zhang-reader-classic"><blockquote>' + zhangEscape(zhangData.quote || '') + '</blockquote><p class="zhang-reader-gloss">' + zhangEscape(zhangData.gloss || '') + '</p></div><div class="zhang-reader-prose">' + zhangParagraphs + '</div>' + zhangReadingImage(zhangData)
  if (zhangData.type === 'compare') zhangBody = zhangReadingImage(zhangData) + '<div class="zhang-reader-columns">' + (zhangData.columns || []).map(zhangColumn => '<section><h3>' + zhangEscape(zhangColumn.title) + '</h3><p>' + zhangEscape(zhangColumn.text) + '</p></section>').join('') + '</div><div class="zhang-reader-prose">' + zhangParagraphs + '</div><div class="zhang-reader-choices">' + (zhangData.choices || []).map((zhangChoice, zhangIndex) => '<button class="zhang-reader-choice" type="button" data-reading-choice="' + zhangIndex + '" aria-pressed="false">' + zhangEscape(zhangChoice.text) + '</button>').join('') + '</div><p id="zhangReadingFeedback" role="status"></p>'
  if (zhangData.type === 'task') zhangBody = '<div class="zhang-reader-task-intro"><span aria-hidden="true">做一做</span><div class="zhang-reader-prose">' + zhangParagraphs + '</div></div><ol class="zhang-reader-steps">' + zhangData.tasks.map(zhangTask => '<li>' + zhangEscape(zhangTask) + '</li>').join('') + '</ol>' + (zhangData.summary ? zhangReadingSummary() : '')
  if (zhangData.type === 'result') zhangBody = '<div class="zhang-reader-result">' + zhangReadingImage(zhangData) + '<div class="zhang-reader-prose">' + zhangParagraphs + '</div></div>' + (zhangData.summary ? zhangReadingSummary() : '')
  return zhangBody
}

function zhangReadingSource(zhangData) {
  if (!zhangData.source) return '<p class="zhang-reader-source">本页为现代导读或个人创作活动。</p>'
  const zhangSource = zhangData.source
  const zhangLink = /^https:\/\/ctext\.org\/[a-zA-Z0-9/-]+$/.test(zhangSource.url || '')
    ? '<a href="' + zhangEscape(zhangSource.url) + '" target="_blank" rel="noopener">' + zhangEscape(zhangSource.title) + '</a>' : zhangEscape(zhangSource.title)
  return '<div class="zhang-reader-source"><strong>文化来源：</strong>' + zhangLink + '<p>' + zhangEscape(zhangSource.note || '') + '</p></div>'
}

function zhangReadingActions(zhangPage, zhangCourse) {
  const zhangData = zhangPage.content
  const zhangNote = zhangReadingState.notes[zhangPage.id]
  const zhangDraft = zhangReadingState.drafts[zhangPage.id]
  const zhangChecked = Array.isArray(zhangReadingState.tasks[zhangPage.id]) ? zhangReadingState.tasks[zhangPage.id] : []
  const zhangAllowed = { 'studio.html': true, 'gallery.html': true, 'profile.html': true, 'list.html': true }
  document.getElementById('zhangReadingActions').innerHTML = '<h2>这一页的任务</h2><p>' + zhangEscape(zhangData.action) + '</p><div class="zhang-reader-checklist">' + zhangData.tasks.map((zhangTask, zhangIndex) => '<label><input type="checkbox" data-reading-task="' + zhangIndex + '"' + (zhangChecked.includes(zhangTask) ? ' checked' : '') + '><span>' + zhangEscape(zhangTask) + '</span></label>').join('') + '</div>' +
    '<label for="zhangReadingNote">' + zhangEscape(zhangData.prompt) + '</label><textarea class="zhang-textarea" id="zhangReadingNote" maxlength="600">' + zhangEscape(typeof zhangDraft === 'string' ? zhangDraft : zhangNote?.text || '') + '</textarea>' +
    '<p class="zhang-help" id="zhangReadingSaveStatus" role="status">' + (typeof zhangDraft === 'string' ? '本机草稿；尚未保存为发现。' : zhangNote?.syncedText === zhangNote?.text && zhangNote ? '已同步到账号笔记。' : '可记录2–600字；点击保存后登录账号可同步。') + '</p>' +
    '<button class="zhang-btn zhang-btn--sm" type="button" id="zhangSaveReadingNote">保存发现</button><button class="zhang-btn zhang-btn--ghost zhang-btn--sm" type="button" id="zhangMarkRead"' + (zhangReadingState.read.has(zhangPage.id) ? ' disabled' : '') + '>' + (zhangReadingState.read.has(zhangPage.id) ? '已读 ✓' : '标记已读') + '</button>' +
    '<button class="zhang-btn zhang-btn--ghost zhang-btn--sm" type="button" id="zhangAskAiReading">问小书童</button>' +
    (zhangCourse ? '<a class="zhang-text-link" href="detail.html?id=' + Number(zhangCourse.id) + '">阅读完整故事 →</a>' : '') +
    (zhangData.link && zhangAllowed[zhangData.link.page] ? '<a class="zhang-text-link" href="' + zhangData.link.page + '">' + zhangEscape(zhangData.link.label) + ' →</a>' : '')
  document.getElementById('zhangReadingNote').addEventListener('input', zhangEvent => {
    if (zhangReadingState.scope !== zhangReadingScope()) return zhangReadingCheckScope()
    zhangReadingState.drafts[zhangPage.id] = zhangEvent.target.value
    const zhangSaved = zhangReadingSaveProgress()
    document.getElementById('zhangReadingSaveStatus').textContent = zhangSaved ? '草稿已保存在当前范围的本机，尚未同步。' : '存储不可用，请导出后再关闭。'
  })
  document.querySelectorAll('[data-reading-task]').forEach(zhangInput => zhangInput.addEventListener('change', () => {
    if (zhangReadingState.scope !== zhangReadingScope()) return zhangReadingCheckScope()
    zhangReadingState.tasks[zhangPage.id] = [...document.querySelectorAll('[data-reading-task]:checked')].map(zhangItem => zhangData.tasks[Number(zhangItem.dataset.readingTask)])
    zhangReadingSaveProgress()
  }))
  document.getElementById('zhangSaveReadingNote').addEventListener('click', () => zhangReadingSaveNote(zhangPage, zhangCourse))
  document.getElementById('zhangMarkRead').addEventListener('click', () => {
    if (zhangReadingState.scope !== zhangReadingScope()) return zhangReadingCheckScope()
    zhangReadingState.read.add(zhangPage.id)
    zhangReadingSaveProgress()
    zhangReadingUpdateProgress()
    zhangReadingRefreshSummary()
    zhangReadingRenderVolumes()
    zhangReadingRenderDots()
    document.getElementById('zhangMarkRead').disabled = true
    document.getElementById('zhangMarkRead').textContent = '已读 ✓'
  })
  document.getElementById('zhangAskAiReading').addEventListener('click', () => {
    if (!document.getElementById('zhangAiPanel')?.classList.contains('is-open')) document.getElementById('zhangAiFab')?.click()
    const zhangInput = document.getElementById('zhangAiInput')
    if (zhangInput) {
      zhangInput.value = '这一页讨论「' + zhangPage.title + '」，请给我一个理解它的思考问题。'
      zhangInput.focus()
    }
  })
}

async function zhangReadingRenderPage() {
  const zhangRender = ++zhangReadingState.renderId
  const zhangPage = zhangReadingCurrent()
  const zhangHost = document.getElementById('zhangBookPage')
  document.body.dataset.unitId = ''
  zhangHost.setAttribute('aria-busy', 'true')
  zhangHost.innerHTML = '<p class="zhang-loading">正在翻开书页…</p>'
  document.getElementById('zhangReadingActions').innerHTML = '<p>正在读取当页任务…</p>'
  if (!zhangPage) return zhangReadingError('这一卷还没有书页')
  zhangReadingState.currentPage = zhangPage
  zhangReadingUrl()
  zhangReadingSaveProgress()
  zhangReadingRenderVolumes()
  zhangReadingRenderDots()
  try {
    const zhangData = zhangPage.content
    if (!zhangData || !ZHANG_READING_TYPES[zhangData.type] || !Array.isArray(zhangData.paragraphs) || !Array.isArray(zhangData.tasks)) throw new Error('书页内容暂不可用，请重新加载')
    const zhangCourse = await zhangReadingFetchContent(zhangPage.unit_id)
    if (zhangRender !== zhangReadingState.renderId) return
    document.body.dataset.unitId = zhangCourse?.slug || ''
    zhangHost.className = 'zhang-reader-page zhang-reader-page--' + zhangData.type
    zhangHost.dataset.pageId = zhangPage.id
    zhangHost.innerHTML = '<div class="zhang-reader-page-meta"><span>' + (zhangReadingState.index + 1) + ' / ' + zhangReadingPagesFor(zhangPage.volume_id).length + ' · ' + ZHANG_READING_TYPES[zhangData.type] + '</span><span class="zhang-tag">' + zhangEscape(zhangData.label || '') + '</span></div><h2 tabindex="-1">' + zhangEscape(zhangPage.title) + '</h2><p class="zhang-reader-goal">' + zhangEscape(zhangData.goal) + '</p>' + zhangReadingBody(zhangPage) + (zhangData.safety ? '<p class="zhang-reader-safety">' + zhangEscape(zhangData.safety) + '</p>' : '') + zhangReadingSource(zhangData)
    zhangHost.setAttribute('aria-busy', 'false')
    zhangReadingActions(zhangPage, zhangCourse)
    const zhangSavedChoice = zhangReadingState.choices[zhangPage.id]
    if (typeof zhangSavedChoice === 'string') {
      const zhangIndex = (zhangData.choices || []).findIndex(zhangChoice => zhangChoice.text === zhangSavedChoice)
      if (zhangIndex >= 0) zhangReadingChoose(zhangIndex)
    }
  } catch (zhangError) {
    if (zhangRender === zhangReadingState.renderId) zhangReadingError(zhangError.message)
  }
}

function zhangReadingChoose(zhangIndex) {
  if (zhangReadingState.scope !== zhangReadingScope()) return zhangReadingCheckScope()
  const zhangPage = zhangReadingCurrent()
  const zhangChoice = zhangPage?.content.choices?.[zhangIndex]
  if (!zhangChoice) return
  document.querySelectorAll('[data-reading-choice]').forEach(zhangButton => zhangButton.setAttribute('aria-pressed', String(Number(zhangButton.dataset.readingChoice) === zhangIndex)))
  document.getElementById('zhangReadingFeedback').textContent = (zhangChoice.helpful ? '可以这样想：' : '再想一想：') + zhangChoice.feedback
  zhangReadingState.choices[zhangPage.id] = zhangChoice.text
  zhangReadingSaveProgress()
}

async function zhangReadingSaveNote(zhangPage, zhangCourse) {
  if (zhangReadingState.saving) return
  if (zhangReadingState.scope !== zhangReadingScope()) return zhangReadingCheckScope()
  const zhangText = document.getElementById('zhangReadingNote').value.trim()
  if (zhangText.length < 2 || zhangText.length > 600) return zhangToast('发现需为2–600字', 'info')
  const zhangScope = zhangReadingState.scope
  const zhangOld = zhangReadingState.notes[zhangPage.id] || {}
  const zhangNote = { ...zhangOld, text: zhangText, title: zhangPage.title, date: new Date().toISOString(), contentId: zhangCourse ? Number(zhangCourse.id) : null }
  zhangReadingState.notes[zhangPage.id] = zhangNote
  delete zhangReadingState.drafts[zhangPage.id]
  const zhangLocal = zhangReadingSaveProgress()
  zhangReadingRenderNotes()
  zhangReadingRefreshSummary()
  const zhangStatus = document.getElementById('zhangReadingSaveStatus')
  if (zhangScope === 'guest') {
    zhangStatus.textContent = zhangLocal ? '已保存为本机访客发现；登录后的账号档案独立。' : '仅保留在当前页面，请导出。'
    return
  }
  zhangReadingState.saving = true
  document.getElementById('zhangSaveReadingNote').disabled = true
  document.getElementById('zhangReadingNote').disabled = true
  try {
    if (zhangOld.syncedText !== zhangText) {
      if (zhangOld.remoteId) {
        try { await zhangApi('/notes/' + zhangOld.remoteId, { method: 'PUT', auth: true, body: { text: zhangText } }) }
        catch (zhangError) {
          if (zhangError.code !== 404) throw zhangError
          zhangNote.remoteId = null
        }
      }
      if (!zhangNote.remoteId) {
        const zhangSaved = await zhangApi('/notes', { method: 'POST', auth: true, body: { text: zhangText, contentId: zhangNote.contentId } })
        zhangNote.remoteId = Number(zhangSaved.id)
      }
      zhangNote.syncedText = zhangText
    }
    if (zhangScope === zhangReadingScope()) {
      zhangReadingSaveProgress()
      zhangStatus.textContent = '已保存发现，并同步到当前账号笔记。'
    }
  } catch (zhangError) {
    if (zhangScope === zhangReadingScope()) zhangStatus.textContent = (zhangLocal ? '已保存在本机；' : '本机存储不可用；') + '同步失败：' + zhangError.message + '。可再次保存重试。'
  } finally {
    zhangReadingState.saving = false
    if (zhangScope === zhangReadingScope()) {
      document.getElementById('zhangSaveReadingNote').disabled = false
      document.getElementById('zhangReadingNote').disabled = false
    }
    else zhangReadingCheckScope()
  }
}

function zhangReadingRenderNotes() {
  document.getElementById('zhangReadingNotes').innerHTML = zhangReadingNoteEntries().sort((zhangA, zhangB) => String(zhangB[1].date).localeCompare(String(zhangA[1].date))).map(([zhangId, zhangNote]) => '<div class="zhang-note-card"><div class="zhang-note-body"><p>' + zhangEscape(zhangNote.text) + '</p><span class="zhang-small">' + zhangEscape(zhangNote.title || zhangId) + ' · ' + zhangEscape(zhangFmtDateTime(zhangNote.date)) + '</span></div><button class="zhang-text-link" type="button" data-note-page="' + zhangEscape(zhangId) + '">回到这一页</button></div>').join('') || '<p>还没有保存发现。草稿不会自动同步到账号。</p>'
}

function zhangReadingError(zhangMessage) {
  document.body.dataset.unitId = ''
  const zhangHost = document.getElementById('zhangBookPage')
  zhangHost.setAttribute('aria-busy', 'false')
  zhangHost.innerHTML = '<div class="zhang-empty"><h2>这一页暂时未能打开</h2><p>' + zhangEscape(zhangMessage) + '</p><button class="zhang-btn" type="button" data-reading-retry>重新加载</button></div>'
  document.getElementById('zhangReadingActions').innerHTML = '<p>记录仍保留；成功加载书页后可以继续编辑。</p>'
}

function zhangReadingExport() {
  if (zhangReadingState.scope !== zhangReadingScope()) return zhangReadingCheckScope()
  const zhangData = { version: 2, exportedAt: new Date().toISOString(), scope: zhangReadingState.scope, reader: zhangReadingState.scope === 'guest' ? '本机访客' : zhangGetUser()?.nickname,
    current: zhangReadingCurrent()?.id, readPages: [...zhangReadingState.read], notes: zhangReadingState.notes, drafts: zhangReadingState.drafts, tasks: zhangReadingState.tasks, choices: zhangReadingState.choices }
  const zhangUrl = URL.createObjectURL(new Blob([JSON.stringify(zhangData, null, 2)], { type: 'application/json;charset=utf-8' }))
  const zhangLink = document.createElement('a')
  zhangLink.href = zhangUrl
  zhangLink.download = 'shanhai-reading-notes.json'
  zhangLink.click()
  setTimeout(() => URL.revokeObjectURL(zhangUrl), 1000)
  return zhangData
}

async function zhangReadingImportLegacy() {
  if (zhangReadingState.saving) return zhangToast('正在保存，请稍候再导入', 'info')
  const zhangScope = zhangReadingState.scope
  if (zhangScope === 'guest' || zhangScope !== zhangReadingScope()) return
  if (!await zhangConfirm('旧版本机记录未区分账号，可能属于其他使用者。确认将它们复制到本账号的本机阅读档案吗？原记录不删除，也不会自动上传。')) return
  if (zhangScope !== zhangReadingScope()) return zhangReadingCheckScope()
  const zhangKnown = new Set(zhangReadingState.pages.map(zhangPage => zhangPage.id))
  const zhangRead = zhangReadingJson('zhang_reading_read', [])
  if (Array.isArray(zhangRead)) for (const zhangId of zhangRead) if (zhangKnown.has(zhangId)) zhangReadingState.read.add(zhangId)
  for (const [zhangId, zhangNote] of Object.entries(zhangReadingJson('zhang_reading_notes', {}))) {
    if (zhangKnown.has(zhangId) && zhangNote && typeof zhangNote.text === 'string' && !zhangReadingState.notes[zhangId]) {
      const { remoteId: zhangUnusedId, syncedText: zhangUnusedSync, ...zhangLegacy } = zhangNote
      zhangReadingState.notes[zhangId] = zhangLegacy
    }
  }
  zhangReadingSaveProgress()
  zhangReadingUpdateProgress()
  zhangReadingRenderNotes()
  await zhangReadingRenderPage()
  zhangToast('旧记录已复制；原有记录保留，未自动上传')
}

function zhangReadingCheckScope() {
  if (!zhangReadingState.pages.length || zhangReadingState.saving || zhangReadingState.scope === zhangReadingScope()) return
  zhangReadingStorage()
  zhangReadingScopeLabel()
  zhangReadingUpdateProgress()
  zhangReadingRenderNotes()
  zhangReadingRenderPage()
}

async function zhangReadingLoad() {
  const zhangPrevious = zhangReadingCurrent()?.id
  try {
    const [zhangVolumes, zhangPages] = await Promise.all([zhangApi('/reading/volumes'), zhangApi('/reading/pages')])
    if (!Array.isArray(zhangVolumes) || !Array.isArray(zhangPages) || !zhangVolumes.length || !zhangPages.length) throw new Error('阅读目录为空')
    zhangReadingState.volumes = zhangVolumes
    zhangReadingState.pages = zhangPages
    const zhangSaved = zhangReadingStorage()
    const zhangParams = new URLSearchParams(location.search)
    const zhangRequested = zhangParams.get('page') || zhangPrevious || (zhangParams.has('volume') ? '' : zhangSaved)
    let zhangPage = zhangPages.find(zhangItem => zhangItem.id === zhangRequested)
    if (!zhangPage) {
      const zhangVolume = zhangParams.get('volume')
      const zhangCandidates = zhangPages.filter(zhangItem => !zhangVolume || zhangItem.volume_id === zhangVolume)
      zhangPage = zhangCandidates.find(zhangItem => !zhangReadingState.read.has(zhangItem.id)) || zhangCandidates[0] || zhangPages[0]
    }
    zhangReadingScopeLabel()
    zhangReadingUpdateProgress()
    zhangReadingRenderNotes()
    zhangReadingState.contentCache.clear()
    await zhangReadingGo(zhangPage.id, false)
  } catch (zhangError) { zhangReadingError(zhangError.message) }
}

document.addEventListener('DOMContentLoaded', async () => {
  document.getElementById('zhangVolumeList').addEventListener('click', zhangEvent => {
    const zhangButton = zhangEvent.target.closest('[data-volume]')
    if (!zhangButton) return
    const zhangPages = zhangReadingPagesFor(zhangButton.dataset.volume)
    zhangReadingGo((zhangPages.find(zhangPage => !zhangReadingState.read.has(zhangPage.id)) || zhangPages[0])?.id)
  })
  document.getElementById('zhangPageDots').addEventListener('click', zhangEvent => {
    const zhangButton = zhangEvent.target.closest('[data-page-id]')
    if (zhangButton) zhangReadingGo(zhangButton.dataset.pageId)
  })
  const zhangStep = zhangDirection => {
    const zhangIndex = zhangReadingState.pages.findIndex(zhangPage => zhangPage.id === zhangReadingCurrent()?.id)
    const zhangNext = zhangReadingState.pages[zhangIndex + zhangDirection]
    if (zhangNext) zhangReadingGo(zhangNext.id)
  }
  document.getElementById('zhangPagePrev').addEventListener('click', () => zhangStep(-1))
  document.getElementById('zhangPageNext').addEventListener('click', () => zhangStep(1))
  document.getElementById('zhangExportReading').addEventListener('click', zhangReadingExport)
  document.getElementById('zhangPrintReading').addEventListener('click', () => window.print())
  document.getElementById('zhangImportLegacy').addEventListener('click', zhangReadingImportLegacy)
  document.getElementById('zhangDirectoryToggle').addEventListener('click', zhangEvent => {
    const zhangButton = zhangEvent.currentTarget
    const zhangOpen = zhangButton.getAttribute('aria-expanded') !== 'true'
    zhangButton.setAttribute('aria-expanded', String(zhangOpen))
    document.getElementById('zhangVolumeList').hidden = !zhangOpen
  })
  document.querySelector('.zhang-reader-shell').addEventListener('click', zhangEvent => {
    const zhangNote = zhangEvent.target.closest('[data-note-page]')
    const zhangChoice = zhangEvent.target.closest('[data-reading-choice]')
    if (zhangNote) zhangReadingGo(zhangNote.dataset.notePage)
    if (zhangChoice) zhangReadingChoose(Number(zhangChoice.dataset.readingChoice))
    if (zhangEvent.target.closest('[data-reading-retry]')) zhangReadingLoad()
  })
  document.addEventListener('keydown', zhangEvent => {
    if (zhangEvent.defaultPrevented || zhangEvent.altKey || zhangEvent.ctrlKey || zhangEvent.metaKey || zhangEvent.target.closest('input,textarea,select,button,a,[contenteditable="true"]') || document.querySelector('.zhang-modal.is-open, .zhang-ai-panel.is-open')) return
    if (zhangEvent.key === 'ArrowLeft' || zhangEvent.key === 'ArrowRight') {
      zhangEvent.preventDefault()
      zhangStep(zhangEvent.key === 'ArrowLeft' ? -1 : 1)
    }
  })
  window.addEventListener('storage', zhangReadingCheckScope)
  window.addEventListener('zhang:unauthorized', () => queueMicrotask(zhangReadingCheckScope))
  window.addEventListener('focus', zhangReadingCheckScope)
  await zhangReadingLoad()
})
