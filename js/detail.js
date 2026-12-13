/*
  文件：js/detail.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-11
  说明：详情页逻辑：URL 取 id、调用详情接口、选项卡、选择反馈、任务清单、想法保存、评论、点赞与相关推荐。
*/

const zhangDetailState = {
  id: Number(zhangUrlParam('id', '0')) || 0,
  content: null,
  favorites: new Set(),
  selectedOption: -1,
  related: []
}

/* ============================================================
   1. 文本工具
   ============================================================ */
function zhangMetaText(value) {
  if (value === undefined || value === null) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'number') return String(value)
  return value.zh || value.en || ''
}

function zhangDetailActionLabel(item, routeKey) {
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
  return labels[slug] || ({ shanhaijing: '进入秘境', lunyu: '练习回应', fables: '看故事' }[routeKey] || '开始阅读')
}

function zhangProseHtml(text) {
  const paragraphs = String(text || '')
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
  if (!paragraphs.length) return '<p class="zhang-muted">这一页的内容正在整理中。</p>'
  return paragraphs.map((line) => '<p>' + zhangEscape(line) + '</p>').join('')
}

function zhangDetailMeta() {
  return zhangDetailState.content && zhangDetailState.content.meta && typeof zhangDetailState.content.meta === 'object'
    ? zhangDetailState.content.meta
    : {}
}

/* ============================================================
   2. 收藏与点赞
   ============================================================ */
async function zhangDetailLoadFavorites() {
  if (zhangIsLoggedIn()) {
    try {
      const list = await zhangApi('/favorites', { auth: true, timeout: 12000 })
      zhangDetailState.favorites = new Set((list || []).map((item) => Number(item.id)))
      return
    } catch (error) {
      /* fall through */
    }
  }
  zhangDetailState.favorites = new Set(zhangLocalFavorites())
}

async function zhangDetailToggleFavorite() {
  const button = document.getElementById('zhangDetailFav')
  if (button.disabled) return
  button.disabled = true
  try {
  const id = zhangDetailState.id
  const on = zhangDetailState.favorites.has(id)
  if (zhangIsLoggedIn()) {
    try {
      if (on) await zhangApi('/favorites/' + id, { method: 'DELETE', auth: true })
      else await zhangApi('/favorites', { method: 'POST', body: { contentId: id }, auth: true })
      if (on) zhangDetailState.favorites.delete(id)
      else zhangDetailState.favorites.add(id)
      zhangToast(on ? '已取消收藏' : '已收藏到个人中心')
    } catch (error) {
      zhangToast(error.message, 'error')
      return
    }
  } else {
    const added = zhangToggleLocalFavorite(id)
    if (added) zhangDetailState.favorites.add(id)
    else zhangDetailState.favorites.delete(id)
    zhangToast(added ? '已收藏到本机，登录后可同步' : '已取消本机收藏', 'info')
  }
  zhangDetailRenderFavorite()
  } finally {
    button.disabled = false
  }
}

function zhangDetailRenderFavorite() {
  const btn = document.getElementById('zhangDetailFav')
  if (!btn) return
  const on = zhangDetailState.favorites.has(zhangDetailState.id)
  btn.classList.toggle('is-on', on)
  btn.setAttribute('aria-pressed', String(on))
  btn.innerHTML = zhangIcon('heart') + '<span>' + (on ? '已收藏' : '收藏') + '</span>'
}

async function zhangDetailLike() {
  const key = 'zhang_liked_' + zhangDetailState.id
  try {
    if (localStorage.getItem(key) === '1') {
      zhangToast('你已经为这一页点过赞了', 'info')
      return
    }
  } catch (error) {
    /* ignore */
  }
  try {
    const data = await zhangApi('/contents/' + zhangDetailState.id + '/like', { method: 'POST' })
    zhangDetailState.content.likes = data.likes
    const btn = document.getElementById('zhangDetailLike')
    if (btn) btn.innerHTML = zhangIcon('star') + '<span>喜欢 ' + data.likes + '</span>'
    const stageCount = document.getElementById('zhangStageLikeCount')
    if (stageCount) stageCount.textContent = String(data.likes)
    const stageBar = document.getElementById('zhangStageLikeBar')
    if (stageBar) stageBar.style.width = Math.min(100, Number(data.likes) * 2) + '%'
    try {
      localStorage.setItem(key, '1')
    } catch (error) {
      /* ignore */
    }
    zhangToast('谢谢你的喜欢')
  } catch (error) {
    zhangToast(error.message, 'error')
  }
}

/* ============================================================
   3. 选项卡
   ============================================================ */
function zhangInitTabs() {
  const tabs = [...document.querySelectorAll('[data-detail-tab]')]
  tabs.forEach((tab, index) => {
    const name = tab.dataset.detailTab
    const pane = document.querySelector('[data-detail-pane="' + name + '"]')
    tab.id = 'zhangDetailTab-' + name
    tab.setAttribute('aria-controls', 'zhangDetailPane-' + name)
    tab.tabIndex = index === 0 ? 0 : -1
    pane.id = 'zhangDetailPane-' + name
    pane.setAttribute('role', 'tabpanel')
    pane.setAttribute('aria-labelledby', tab.id)
    pane.tabIndex = 0
    tab.addEventListener('click', () => {
      const name = tab.dataset.detailTab
      document.querySelectorAll('[data-detail-tab]').forEach((item) => {
        const active = item === tab
        item.classList.toggle('is-active', active)
        item.setAttribute('aria-selected', String(active))
        item.tabIndex = active ? 0 : -1
      })
      document.querySelectorAll('[data-detail-pane]').forEach((pane) => {
        pane.hidden = pane.dataset.detailPane !== name
      })
    })
    tab.addEventListener('keydown', (event) => {
      let target = index
      if (event.key === 'ArrowRight') target = (index + 1) % tabs.length
      else if (event.key === 'ArrowLeft') target = (index + tabs.length - 1) % tabs.length
      else if (event.key === 'Home') target = 0
      else if (event.key === 'End') target = tabs.length - 1
      else return
      event.preventDefault()
      tabs[target].click()
      tabs[target].focus()
    })
  })
}

/* ============================================================
   4. 选择反馈 / 任务清单 / 想法
   ============================================================ */
function zhangRenderQuiz(meta) {
  const options = Array.isArray(meta.options) ? meta.options : []
  const host = document.getElementById('zhangQuiz')
  if (!host) return
  if (!options.length) {
    host.innerHTML = '<p class="zhang-muted">这一页没有选择题，可以先读故事，再写下自己的想法。</p>'
    return
  }
  const saved = (() => {
    try {
      const zhangSaved = localStorage.getItem('zhang_quiz_' + zhangDetailState.id)
      return zhangSaved === null ? -1 : Number(zhangSaved)
    } catch (error) {
      return -1
    }
  })()
  host.innerHTML = options
    .map((option, index) => {
      const text = zhangMetaText(option.text)
      const feedback = zhangMetaText(option.feedback)
      return (
        '<button class="zhang-quiz-option" type="button" data-option="' + index + '">' +
        '<span class="zhang-quiz-mark">' + String.fromCharCode(65 + index) + '</span>' +
        '<span><span class="zhang-quiz-label">' + zhangEscape(text) + '</span>' +
        '<span class="zhang-quiz-feedback" hidden>' + zhangEscape(feedback) + '</span></span>' +
        '</button>'
      )
    })
    .join('')

  const apply = (index, silent) => {
    const option = options[index]
    if (!option) return
    zhangDetailState.selectedOption = index
    host.querySelectorAll('[data-option]').forEach((btn) => {
      const i = Number(btn.dataset.option)
      btn.classList.remove('is-correct', 'is-wrong')
      const feedback = btn.querySelector('.zhang-quiz-feedback')
      feedback.hidden = true
      if (i === index) {
        btn.classList.add(option.helpful ? 'is-correct' : 'is-wrong')
        feedback.hidden = false
      }
    })
    try {
      localStorage.setItem('zhang_quiz_' + zhangDetailState.id, String(index))
    } catch (error) {
      /* ignore */
    }
    if (!silent) {
      zhangToast(option.helpful ? '这是一个尊重彼此、认真观察的选择' : '再想一想：换一种方式会更好吗？', option.helpful ? 'success' : 'info')
    }
  }

  host.querySelectorAll('[data-option]').forEach((btn) => {
    btn.addEventListener('click', () => apply(Number(btn.dataset.option), false))
  })
  if (saved >= 0 && saved < options.length) apply(saved, true)
}

function zhangRenderTasks(meta) {
  const tasks = Array.isArray(meta.tasks) ? meta.tasks : []
  const host = document.getElementById('zhangTasks')
  if (!host) return
  let saved = []
  try {
    saved = JSON.parse(localStorage.getItem('zhang_tasks_' + zhangDetailState.id) || '[]')
  } catch (error) {
    saved = []
  }
  const savedSet = new Set(saved.map(Number))
  host.innerHTML = tasks.length
    ? tasks
        .map(
          (task, index) =>
            '<label class="zhang-task ' + (savedSet.has(index) ? 'is-done' : '') + '">' +
            '<input type="checkbox" data-task="' + index + '"' + (savedSet.has(index) ? ' checked' : '') + '>' +
            '<span>' + zhangEscape(zhangMetaText(task)) + '</span></label>'
        )
        .join('')
    : '<p class="zhang-muted">这一页没有固定任务。你可以画一幅画，或写一句自己的发现。</p>'

  const updateProgress = () => {
    const checked = [...host.querySelectorAll('[data-task]')].filter((input) => input.checked)
    const checkedIndexes = new Set(checked.map((input) => Number(input.dataset.task)))
    const percent = tasks.length ? Math.round((checked.length / tasks.length) * 100) : 0
    const bar = document.getElementById('zhangTaskProgress')
    if (bar) bar.style.width = percent + '%'
    const label = document.getElementById('zhangTaskCount')
    if (label) label.textContent = checked.length + ' / ' + tasks.length
    // 同步左侧探索面板中的任务状态与进度条。
    document.querySelectorAll('[data-stage-task]').forEach((row) => {
      const done = checkedIndexes.has(Number(row.dataset.stageTask))
      row.classList.toggle('is-done', done)
      const count = row.querySelector('.zhang-stage-task-count')
      if (count) count.textContent = done ? '1/1' : '0/1'
    })
    const stageBar = document.getElementById('zhangStageTaskBar')
    if (stageBar) stageBar.style.width = percent + '%'
    const stageLabel = document.getElementById('zhangStageTaskCount')
    if (stageLabel) stageLabel.textContent = checked.length + ' / ' + tasks.length
    try {
      localStorage.setItem('zhang_tasks_' + zhangDetailState.id, JSON.stringify([...checkedIndexes]))
    } catch (error) {
      /* ignore */
    }
  }
  host.querySelectorAll('[data-task]').forEach((input) => {
    input.addEventListener('change', () => {
      input.closest('.zhang-task').classList.toggle('is-done', input.checked)
      updateProgress()
    })
  })
  updateProgress()
}

function zhangRenderReflection(meta) {
  const textarea = document.getElementById('zhangReflection')
  const prompt = document.getElementById('zhangReflectionPrompt')
  if (!textarea) return
  if (prompt) prompt.textContent = zhangMetaText(meta.reflection) || '这一页让你想到了什么？写一句就好。'
  try {
    const saved = JSON.parse(localStorage.getItem('zhang_reflections') || '{}')
    textarea.value = saved[zhangDetailState.id] || ''
  } catch (error) {
    textarea.value = ''
  }
  const save = async () => {
    const text = textarea.value.trim()
    if (text.length < 2) {
      zhangToast('写满两个字再保存吧', 'info')
      return
    }
    try {
      const saved = JSON.parse(localStorage.getItem('zhang_reflections') || '{}')
      saved[zhangDetailState.id] = text
      localStorage.setItem('zhang_reflections', JSON.stringify(saved))
      const stageNote = document.getElementById('zhangStageNoteText')
      if (stageNote) stageNote.textContent = text
    } catch (error) {
      /* ignore */
    }
    if (zhangIsLoggedIn()) {
      try {
        await zhangApi('/notes', {
          method: 'POST',
          auth: true,
          body: { text, contentId: zhangDetailState.id, title: zhangDetailState.content.title }
        })
        zhangToast('想法已保存到“发现笔记”')
      } catch (error) {
        zhangToast('已保存在本机，服务端同步失败：' + error.message, 'info')
      }
    } else {
      zhangToast('已保存在本机；登录后可同步到发现笔记', 'info')
    }
  }
  document.getElementById('zhangSaveReflection').addEventListener('click', save)
}

/* ============================================================
   5. 评论
   ============================================================ */
function zhangCommentHtml(zhangItem) {
  return '<div class="zhang-comment">' +
    '<span class="zhang-avatar">' + zhangEscape(zhangInitial(zhangItem.username)) + '</span>' +
    '<div class="zhang-comment-body">' +
    '<strong>' + zhangEscape(zhangItem.username) + '</strong>' +
    '<time>' + zhangEscape(zhangFromNow(zhangItem.created_at)) + '</time>' +
    '<span class="zhang-stars" aria-label="' + Number(zhangItem.rating || 5) + ' 星">' + zhangStars(zhangItem.rating) + '</span>' +
    '<p>' + zhangEscape(zhangItem.body) + '</p>' +
    '</div></div>'
}

async function zhangLoadComments() {
  const host = document.getElementById('zhangCommentList')
  if (!host) return
  host.innerHTML = '<p class="zhang-loading"><span class="zhang-spinner"></span>正在加载讨论…</p>'
  try {
    const list = await zhangApi('/comments', { params: { contentId: zhangDetailState.id }, timeout: 12000 })
    const items = Array.isArray(list) ? list : []
    host.innerHTML = items.length
      ? items.map(zhangCommentHtml).join('')
      : '<p class="zhang-muted">还没有人留言。读完这一页，留下你的第一个想法吧。</p>'
    const count = document.getElementById('zhangCommentCount')
    if (count) count.textContent = String(items.length)
  } catch (error) {
    host.innerHTML = '<p class="zhang-muted" role="status">讨论加载失败：' + zhangEscape(error.message) + '</p>' +
      '<button class="zhang-btn zhang-btn--sm" type="button" id="zhangRetryComments">重新加载讨论</button>'
    document.getElementById('zhangRetryComments').addEventListener('click', zhangLoadComments)
  }
}

function zhangInitCommentForm() {
  const form = document.getElementById('zhangCommentForm')
  const loginHint = document.getElementById('zhangCommentLoginHint')
  if (!form) return
  if (!zhangIsLoggedIn()) {
    form.hidden = true
    if (loginHint) loginHint.hidden = false
    return
  }
  form.hidden = false
  if (loginHint) loginHint.hidden = true
  const zhangBodyInput = document.getElementById('zhangCommentBody')
  const zhangRatingInput = document.getElementById('zhangCommentRating')
  const zhangSubmit = form.querySelector('button[type="submit"]')
  const zhangStatus = document.getElementById('zhangCommentStatus')
  let zhangSubmitting = false
  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (zhangSubmitting) return
    const body = zhangBodyInput.value.trim()
    const rating = Number(zhangRatingInput.value)
    if (body.length < 2) {
      zhangToast('留言至少写两个字', 'info')
      return
    }
    if (body.length > 500) {
      zhangToast('留言最多 500 字', 'info')
      return
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      zhangToast('请选择 1–5 星评分', 'info')
      return
    }
    const zhangSubmitLabel = zhangSubmit.innerHTML
    zhangSubmitting = true
    zhangSubmit.disabled = true
    zhangBodyInput.disabled = true
    zhangRatingInput.disabled = true
    form.setAttribute('aria-busy', 'true')
    zhangSubmit.textContent = '正在发布…'
    if (zhangStatus) zhangStatus.textContent = '正在发布留言，请稍候。'
    try {
      await zhangApi('/comments', { method: 'POST', auth: true, body: { contentId: zhangDetailState.id, body, rating } })
      zhangBodyInput.value = ''
      zhangToast('留言已发布')
      if (zhangStatus) zhangStatus.textContent = '留言已发布。'
      await zhangLoadComments()
    } catch (error) {
      zhangToast(error.message, 'error')
      if (zhangStatus) zhangStatus.textContent = '发布失败：' + error.message + '。你的输入已保留，可以重试。'
    } finally {
      zhangSubmitting = false
      zhangSubmit.disabled = false
      zhangBodyInput.disabled = false
      zhangRatingInput.disabled = false
      zhangSubmit.innerHTML = zhangSubmitLabel
      form.setAttribute('aria-busy', 'false')
    }
  })
}

/* ============================================================
   6. 相关推荐
   ============================================================ */
async function zhangLoadRelated() {
  const nodeHost = document.getElementById('zhangStageHotspots')
  const cardHost = document.getElementById('zhangStageCards')
  const storyHost = document.getElementById('zhangStageStoryList')
  try {
    const data = await zhangApi('/contents', {
      params: { category: zhangDetailState.content.category_slug, size: 4, sort: 'hot' },
      timeout: 12000
    })
    const list = ((data && data.list) || []).filter((item) => Number(item.id) !== zhangDetailState.id).slice(0, 3)
    zhangDetailState.related = list

    if (nodeHost) nodeHost.innerHTML = list.map(zhangStageNodeHtml).join('')
    if (cardHost) {
      const cards = list.map(zhangStageCardHtml)
      if (cards.length < 3) cards.push(zhangStageMoreHtml())
      cardHost.innerHTML = cards.join('')
    }
    if (storyHost) {
      const readSet = zhangDetailReadUnits()
      storyHost.innerHTML = list.length
        ? list
            .slice(0, 2)
            .map((item) => {
              const read = readSet.has(String(item.slug))
              return (
                '<a class="zhang-stage-story" href="detail.html?id=' + Number(item.id) + '">' +
                '<span class="zhang-stage-story-mark">' + zhangIcon('book') + '</span>' +
                '<span class="zhang-stage-story-copy"><strong>' + zhangEscape(item.title) + '</strong>' +
                '<small>' + (read ? '已完成' : '待探索') + ' · 喜欢 ' + Number(item.likes || 0) + '</small></span>' +
                '<span class="zhang-stage-story-state">' + (read ? '已读' : '新') + '</span></a>'
              )
            })
            .join('')
        : '<p class="zhang-stage-story-empty">故事集正在整理中。</p>'
    }
  } catch (error) {
    if (nodeHost) nodeHost.innerHTML = ''
    if (cardHost) {
      cardHost.innerHTML = '<div class="zhang-stage-empty"><p role="status">同路线的故事暂时没有加载出来。</p>' +
        '<button class="zhang-btn zhang-btn--sm" type="button" id="zhangRetryRelated">重新加载故事</button></div>'
      document.getElementById('zhangRetryRelated').addEventListener('click', zhangLoadRelated)
    }
    if (storyHost) storyHost.innerHTML = '<p class="zhang-stage-story-empty">故事集暂时没有加载出来。</p>'
  }
}

/* ============================================================
   7. 页面渲染
   ============================================================ */
const ZHANG_DETAIL_ROUTES = {
  shanhaijing: {
    kicker: '山海探险 · 山海秘境',
    badge: '山海秘境',
    watermark: '山海',
    progressTitle: '本页线索',
    taskTitle: '探索任务',
    noteTitle: '我的背包',
    railTitle: '神石长廊精选',
    railHint: '同一条路线的奇遇',
    cta: '进入秘境',
    ctaIcon: 'paw',
    progressLabels: ['读神话，找线索', '分清想象与观察', '探索任务'],
    taskIcons: ['paw', 'leaf', 'mountain']
  },
  lunyu: {
    kicker: '友爱故事 · 杏坛讲学',
    badge: '礼仪实践区',
    watermark: '仁',
    progressTitle: '共读顺序',
    taskTitle: '学习任务',
    noteTitle: '我的笔记',
    railTitle: '讲学主题',
    railHint: '从一句话开始',
    cta: '开始讲学',
    ctaIcon: 'book',
    progressLabels: ['听听角色的想法', '试一种尊重的回应', '生活实践'],
    taskIcons: ['book', 'home', 'sparkles']
  },
  fables: {
    kicker: '寓言故事屋 · 故事戏台',
    badge: '寓言戏台',
    watermark: '夜',
    progressTitle: '情节线索',
    taskTitle: '故事线索',
    noteTitle: '我的故事集',
    railTitle: '故事集',
    railHint: '同一条路线的故事',
    cta: '翻开故事',
    ctaIcon: 'book',
    progressLabels: ['读故事，看看变化', '想一想事情的原因', '带走一个行动'],
    taskIcons: ['flag', 'eye', 'star']
  }
}

function zhangDetailSavedTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem('zhang_tasks_' + zhangDetailState.id) || '[]')
    return new Set((Array.isArray(saved) ? saved : []).map(Number))
  } catch (error) {
    return new Set()
  }
}

function zhangDetailReadUnits() {
  try {
    const saved = JSON.parse(localStorage.getItem('zhang_read_units') || '[]')
    return new Set((Array.isArray(saved) ? saved : []).map(String))
  } catch (error) {
    return new Set()
  }
}

function zhangDetailReflectionText() {
  try {
    const saved = JSON.parse(localStorage.getItem('zhang_reflections') || '{}')
    return saved && typeof saved === 'object' ? String(saved[zhangDetailState.id] || '') : ''
  } catch (error) {
    return ''
  }
}

function zhangStageMeter(label, value, percent, barId, tabKey) {
  return (
    '<button class="zhang-stage-meter" type="button" data-stage-go="' + tabKey + '" aria-label="查看' + label + '">' +
    '<span class="zhang-stage-meter-label">' + label + '</span>' +
    '<b class="zhang-stage-meter-value">' + value + '</b>' +
    '<span class="zhang-stage-meter-go" aria-hidden="true">' + zhangIcon('arrow-right') + '</span>' +
    '<i class="zhang-stage-meter-bar"><em' + (barId ? ' id="' + barId + '"' : '') + ' style="width:' + percent + '%"></em></i>' +
    '</button>'
  )
}

function zhangStageTasksHtml(tasks, doneSet, icons) {
  if (!tasks.length) {
    return '<li class="zhang-stage-task is-empty"><span class="zhang-stage-task-icon">' + zhangIcon('sparkles') + '</span><span class="zhang-stage-task-text">这一页没有固定任务，可以先读故事。</span><span class="zhang-stage-task-count">—</span></li>'
  }
  return tasks
    .slice(0, 3)
    .map((task, index) => {
      const done = doneSet.has(index)
      return (
        '<li class="zhang-stage-task' + (done ? ' is-done' : '') + '" data-stage-task="' + index + '">' +
        '<span class="zhang-stage-task-icon">' + zhangIcon(icons[index % icons.length]) + '</span>' +
        '<span class="zhang-stage-task-text">' + zhangEscape(zhangMetaText(task)) + '</span>' +
        '<span class="zhang-stage-task-count">' + (done ? '1/1' : '0/1') + '</span></li>'
      )
    })
    .join('')
}

function zhangStageNoteHtml(routeKey, item, classicText, keywordChar, keywordPinyin, sourceTitle) {
  if (routeKey === 'shanhaijing') {
    const skills = String(item.skills || '').split(/[,，]/).filter(Boolean)
    const slots = [
      { focus: 'keyword', icon: 'paw', title: keywordChar || '山', sub: keywordPinyin || 'shān', label: '查看关键词' },
      { focus: 'source', icon: 'book', title: sourceTitle || '文化来源', sub: '原始资料', label: '查看文化来源' },
      { focus: 'skills', icon: 'sparkles', title: skills[0] || '观察力', sub: '能力徽章', label: '查看能力标签' }
    ]
    return (
      '<div class="zhang-stage-slots">' +
      slots
        .map(
          (slot) =>
            '<button class="zhang-stage-slot is-filled" type="button" data-stage-focus="' + slot.focus + '" title="' + slot.label + '" aria-label="' + slot.label + '">' +
            '<span class="zhang-stage-slot-icon">' + zhangIcon(slot.icon) + '</span>' +
            '<b>' + zhangEscape(slot.title) + '</b><small>' + zhangEscape(slot.sub) + '</small></button>'
        )
        .join('') +
      ('<a class="zhang-stage-slot is-empty" href="studio.html?unit=' + encodeURIComponent(item.slug || '') + '" title="去奇幻画坊收集作品" aria-label="去奇幻画坊收集作品">+</a>').repeat(3) +
      '</div>'
    )
  }
  if (routeKey === 'fables') {
    return '<div class="zhang-stage-storylist" id="zhangStageStoryList"><p class="zhang-stage-story-empty">正在整理故事集…</p></div>'
  }
  return (
    '<a class="zhang-stage-notecard" href="notes.html">' +
    '<span class="zhang-stage-notecard-mark" aria-hidden="true">“</span>' +
    '<p id="zhangStageNoteText">' + zhangEscape(zhangDetailReflectionText() || item.summary || classicText || '') + '</p>' +
    '<span class="zhang-stage-notecard-link">写一条发现笔记 ' + zhangIcon('arrow-right') + '</span>' +
    '</a>'
  )
}

function zhangStageNodeHtml(item, index) {
  return (
    '<a class="zhang-stage-node zhang-stage-node--' + (index + 1) + '" href="detail.html?id=' + Number(item.id) + '" title="' + zhangEscape(item.title) + '">' +
    '<img src="' + zhangEscape(item.cover) + '" alt="" loading="lazy">' +
    '<span>' + zhangEscape(item.title) + '</span></a>'
  )
}

function zhangStageCardHtml(item, index) {
  const icons = ['book', 'sparkles', 'leaf']
  return (
    '<a class="zhang-stage-card" href="detail.html?id=' + Number(item.id) + '">' +
    '<span class="zhang-stage-card-icon">' + zhangIcon(icons[index % icons.length]) + '</span>' +
    '<span class="zhang-stage-card-kicker">' + zhangEscape(item.category_name || '同一条路线') + '</span>' +
    '<strong>' + zhangEscape(item.title) + '</strong>' +
    '<p>' + zhangEscape(item.summary || '') + '</p>' +
    '<span class="zhang-stage-card-link">去探索 ' + zhangIcon('arrow-right') + '</span></a>'
  )
}

function zhangStageMoreHtml() {
  const content = zhangDetailState.content || {}
  return (
    '<a class="zhang-stage-card zhang-stage-card--more" href="list.html?category=' + encodeURIComponent(content.category_slug || '') + '">' +
    '<span class="zhang-stage-card-icon">' + zhangIcon('arrow-right') + '</span>' +
    '<span class="zhang-stage-card-kicker">继续探索</span>' +
    '<strong>查看全部' + zhangEscape(content.category_name || '路线') + '故事</strong>' +
    '<p>回到路线列表，换一个故事，或换一种发现方式。</p>' +
    '<span class="zhang-stage-card-link">返回路线 ' + zhangIcon('arrow-right') + '</span></a>'
  )
}

function zhangSpotlight(node) {
  if (!node) return
  node.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'center' })
  node.classList.remove('is-highlight')
  void node.offsetWidth
  node.classList.add('is-highlight')
  window.setTimeout(() => node.classList.remove('is-highlight'), 1800)
}

/* 窄屏先保留场景和正文入口，辅助线索按需展开；宽屏恢复路线原有结构。 */
function zhangInitDetailSidebar() {
  const side = document.querySelector('.zhang-stage-side')
  if (!side) return
  const panels = [...side.querySelectorAll('.zhang-stage-panel')]
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'zhang-stage-side-toggle'
  panels.forEach((panel, index) => { panel.id = 'zhangStagePanel-' + index })
  button.setAttribute('aria-controls', panels.map((panel) => panel.id).join(' '))
  side.prepend(button)
  const setOpen = (open) => {
    panels.forEach((panel) => { panel.hidden = !open })
    button.setAttribute('aria-expanded', String(open))
    button.textContent = (open ? '收起' : '展开') + '学习线索、任务与笔记'
  }
  const narrow = window.matchMedia('(max-width: 760px)')
  narrow.addEventListener('change', () => setOpen(!narrow.matches))
  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'))
  setOpen(!narrow.matches)
}

function zhangRenderDetail(item) {
  const meta = item.meta && typeof item.meta === 'object' ? item.meta : {}
  const keyword = meta.keyword || {}
  const keywordChar = zhangMetaText(keyword.text) || zhangMetaText(keyword) || ''
  const keywordPinyin = typeof keyword.pinyin === 'string' ? keyword.pinyin : zhangMetaText(keyword.pinyin)
  const keywordMeaning = zhangMetaText(keyword.meaning)
  const source = meta.source && typeof meta.source === 'object' ? meta.source : {}
  const sourceTitle = item.source_title || zhangMetaText(source.title) || ''
  const rawSourceUrl = item.source_url || source.url || ''
  const sourceUrl = /^https?:\/\//i.test(rawSourceUrl) ? rawSourceUrl : ''
  const sourceNote = zhangMetaText(source.note)
  const adapt = meta.adaptation ? '<span class="zhang-tag zhang-tag--red">现代创编</span>' : ''
  const routeKey = ['shanhaijing', 'lunyu', 'fables'].includes(item.category_slug) ? item.category_slug : 'default'
  const route = ZHANG_DETAIL_ROUTES[routeKey] || ZHANG_DETAIL_ROUTES.lunyu

  document.title = item.title + ' · 童游山海：万里有回声'
  document.body.dataset.unitId = item.slug || ''
  document.body.dataset.route = routeKey === 'default' ? '' : routeKey
  document.getElementById('zhangCrumbTitle').textContent = item.title

  const cover = zhangEscape(item.cover)
  const title = zhangEscape(item.title)
  const subtitle = zhangEscape(item.subtitle || '')
  const classicText = zhangEscape(item.classic || '')
  const tasks = Array.isArray(meta.tasks) ? meta.tasks : []
  const doneSet = zhangDetailSavedTasks()
  const doneCount = tasks.reduce((sum, task, index) => sum + (doneSet.has(index) ? 1 : 0), 0)
  const taskPct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0
  const contextNote =
    '<div class="zhang-course-context">' +
    (routeKey === 'shanhaijing' ? '<span class="zhang-tag zhang-tag--jade">神话想象</span><p>古籍中的神兽属于神话想象，不能作为现实动物或自然现象的科学结论。配图为现代插画。</p>' : '') +
    (adapt ? adapt + '<p>这一页的情境或任务为现代创编；经典原句与儿童解释请结合文化来源阅读。</p>' : '') +
    (routeKey === 'fables' ? '<p>寓言通过故事引出问题；请结合人物的行为、变化和线索，想一想自己的理由。</p>' : '') +
    (sourceTitle ? '<a class="zhang-text-link" href="#zhangSourceCard">来源：' + zhangEscape(sourceTitle) + '</a>' : '') +
    '</div>'
  const safetyText = [item.body, item.detail, ...tasks.map(zhangMetaText)].join(' ')
  const safety = /山林|森林|户外|野外|火|河|下水|水边|真实动物|观察.*自然/.test(safetyText)
    ? '<p class="zhang-course-safety">' + zhangIcon('leaf') + '<span>观察与行动提醒：户外观察请有大人陪同，远离火源、水边和野生动物；遇到危险先远离，并告知可信赖的大人。故事中的危险行为不要模仿。</span></p>'
    : ''

  const metaRow =
    '<div class="zhang-detail-meta zhang-stage-meta">' +
    '<span>' + zhangIcon('calendar') + zhangEscape(item.age_range || '4–12 岁') + '</span>' +
    '<span>' + zhangIcon('leaf') + zhangEscape(item.theme || '传统文化') + '</span>' +
    '<span>' + zhangIcon('eye') + '<span id="zhangDetailViews">' + Number(item.views || 0) + '</span> 次阅读</span>' +
    '<span>' + zhangIcon('star') + '<span id="zhangDetailLikes">' + Number(item.likes || 0) + '</span> 人喜欢</span>' +
    '</div>'
  const keywordLong = String(keywordChar).length > 1
  const keywordBlock = keywordChar
    ? '<div class="zhang-keyword" id="zhangKeywordCard">' +
      '<span class="zhang-keyword-char' + (keywordLong ? ' zhang-keyword-char--long' : '') + '">' + zhangEscape(keywordChar) + '</span>' +
      '<div><div class="zhang-keyword-pinyin">' + zhangEscape(keywordPinyin || '') + '</div>' +
      '<p class="zhang-small" style="margin-top:4px">' + zhangEscape(keywordMeaning) + '</p></div></div>'
    : ''

  const tabs =
    '<div class="zhang-detail-tabs" role="tablist" aria-label="内容分区">' +
    '<button class="zhang-detail-tab is-active" type="button" role="tab" aria-selected="true" data-detail-tab="story">故事</button>' +
    '<button class="zhang-detail-tab" type="button" role="tab" aria-selected="false" data-detail-tab="discover">发现</button>' +
    '<button class="zhang-detail-tab" type="button" role="tab" aria-selected="false" data-detail-tab="tasks">任务</button>' +
    '<button class="zhang-detail-tab" type="button" role="tab" aria-selected="false" data-detail-tab="discuss">讨论 <span class="zhang-pill" id="zhangCommentCount">0</span></button>' +
    '</div>'

  const panes =
    '<section data-detail-pane="story">' +
    contextNote +
    '<div class="zhang-prose">' + zhangProseHtml(item.body) + '</div>' +
    safety +
    keywordBlock +
    '</section>' +

    '<section data-detail-pane="discover" hidden>' +
    '<h3 class="zhang-title zhang-title--sm" style="margin-top:0">再往深处想一层</h3>' +
    '<div class="zhang-prose">' + zhangProseHtml(item.detail || item.summary) + '</div>' +
    (item.skills ? '<div class="zhang-row" id="zhangSkillTags" style="margin:16px 0">' + String(item.skills).split(/[,，]/).filter(Boolean).map((skill) => '<span class="zhang-tag zhang-tag--jade">' + zhangEscape(skill.trim()) + '</span>').join('') + '</div>' : '') +
    '<div class="zhang-hr"></div>' +
    '<h3 class="zhang-title zhang-title--sm" style="margin-top:0">想一想</h3>' +
    '<p class="zhang-prose" style="margin-bottom:14px">' + zhangEscape(zhangMetaText(meta.question) || '读到这里，你会怎样选择？') + '</p>' +
    '<div class="zhang-quiz" id="zhangQuiz"></div>' +
    '<div class="zhang-hr"></div>' +
    '<h3 class="zhang-title zhang-title--sm" style="margin-top:0">写下我的发现</h3>' +
    '<p class="zhang-help" id="zhangReflectionPrompt">这一页让你想到了什么？</p>' +
    '<label class="zhang-sr-only" for="zhangReflection">我的发现</label>' +
    '<textarea class="zhang-textarea" id="zhangReflection" aria-describedby="zhangReflectionPrompt" maxlength="600" placeholder="可以是一句话、一个疑问，或一个想画下来的画面…"></textarea>' +
    '<div class="zhang-row" style="margin-top:12px;justify-content:space-between">' +
    '<span class="zhang-help">想法会保存在本机；登录后同步到发现笔记。</span>' +
    '<button class="zhang-btn zhang-btn--sm" type="button" id="zhangSaveReflection">保存想法 ' + zhangIcon('check') + '</button>' +
    '</div></section>' +

    '<section data-detail-pane="tasks" hidden>' +
    '<h3 class="zhang-title zhang-title--sm" style="margin-top:0">带走一个小行动</h3>' +
    '<p class="zhang-prose" style="margin-bottom:14px">任务可以分几次完成，也可以选一件最适合你的做。</p>' +
    safety +
    '<div class="zhang-task-list" id="zhangTasks"></div>' +
    '<div class="zhang-row" style="justify-content:space-between;margin-top:18px">' +
    '<span class="zhang-help">完成进度 <strong id="zhangTaskCount">0 / 0</strong></span>' +
    '<a class="zhang-btn zhang-btn--soft zhang-btn--sm" href="studio.html?unit=' + encodeURIComponent(item.slug || '') + '">' + zhangIcon('palette') + '去画坊画下来</a>' +
    '</div>' +
    '<div class="zhang-progress" style="margin-top:10px"><div class="zhang-progress-bar" id="zhangTaskProgress"></div></div>' +
    '</section>' +

    '<section data-detail-pane="discuss" hidden>' +
    '<h3 class="zhang-title zhang-title--sm" style="margin-top:0">一起讨论</h3>' +
    '<div id="zhangCommentList"><p class="zhang-muted">正在加载讨论…</p></div>' +
    '<div id="zhangCommentLoginHint" hidden class="zhang-demo-hint" style="margin-top:18px">' +
    '登录后可以留言。 <a href="login.html?returnTo=' + encodeURIComponent('detail.html?id=' + item.id) + '">去登录</a>' +
    '</div>' +
    '<form id="zhangCommentForm" style="margin-top:22px">' +
    '<div class="zhang-field"><label for="zhangCommentBody">我的留言</label>' +
    '<textarea class="zhang-textarea" id="zhangCommentBody" required minlength="2" maxlength="500" aria-describedby="zhangCommentStatus" placeholder="说说你的想法，或给故事人物一句建议（2–500 字）…"></textarea></div>' +
    '<div class="zhang-row" style="justify-content:space-between">' +
    '<label for="zhangCommentRating">评分</label>' +
    '<select class="zhang-select" id="zhangCommentRating" style="width:auto" aria-label="评分">' +
    '<option value="5">★★★★★ 很喜欢</option><option value="4">★★★★☆ 不错</option>' +
    '<option value="3">★★★☆☆ 一般</option><option value="2">★★☆☆☆ 有疑问</option><option value="1">★☆☆☆☆ 不喜欢</option>' +
    '</select>' +
    '<button class="zhang-btn zhang-btn--sm" type="submit">发布留言 ' + zhangIcon('chat') + '</button>' +
    '</div><p class="zhang-help" id="zhangCommentStatus" role="status" aria-live="polite">留言发布后公开显示，管理员可隐藏不合适的留言。</p></form>' +
    '</section>'

  const sideHtml =
    '<aside class="zhang-stage-side">' +
    '<div class="zhang-stage-panel">' +
    '<h2>' + route.progressTitle + '</h2>' +
    '<p class="zhang-stage-panel-hint">从故事到行动，点击继续</p>' +
    '<button class="zhang-stage-step" type="button" data-stage-go="story"><span>01</span>' + route.progressLabels[0] + zhangIcon('arrow-right') + '</button>' +
    '<button class="zhang-stage-step" type="button" data-stage-go="discover"><span>02</span>' + route.progressLabels[1] + zhangIcon('arrow-right') + '</button>' +
    zhangStageMeter(route.progressLabels[2], '<span id="zhangStageTaskCount">' + doneCount + ' / ' + tasks.length + '</span>', taskPct, 'zhangStageTaskBar', 'tasks') +
    '</div>' +
    '<div class="zhang-stage-panel">' +
    '<h2>' + route.taskTitle + '</h2>' +
    '<ul class="zhang-stage-tasks">' + zhangStageTasksHtml(tasks, doneSet, route.taskIcons) + '</ul>' +
    '<a class="zhang-stage-panel-link" href="#zhangRead" data-stage-jump="tasks">查看全部任务 ' + zhangIcon('arrow-right') + '</a>' +
    '</div>' +
    '<div class="zhang-stage-panel">' +
    '<h2>' + route.noteTitle + '</h2>' +
    (routeKey === 'shanhaijing' ? '<p class="zhang-stage-panel-hint">点击格子查看关键词、来源与能力</p>' : '') +
    zhangStageNoteHtml(routeKey, item, classicText, keywordChar, keywordPinyin, sourceTitle) +
    '</div>' +
    '</aside>'

  const stageMain =
    '<div class="zhang-stage-main">' +
    '<img class="zhang-stage-bg" src="' + cover + '" alt="' + title + '配图" width="1600" height="1000">' +
    '<span class="zhang-stage-watermark" aria-hidden="true">' + route.watermark + '</span>' +
    '<div class="zhang-stage-veil" aria-hidden="true"></div>' +
    '<span class="zhang-stage-badge">' + route.badge + '</span>' +
    '<div class="zhang-stage-copy">' +
    '<span class="zhang-kicker">' + route.kicker + '</span>' +
    '<h1 class="zhang-stage-title">' + title + '</h1>' +
    '<p class="zhang-stage-sub">' + subtitle + '</p>' +
    (classicText ? '<p class="zhang-stage-quote">「' + classicText + '」</p>' : '') +
    metaRow +
    '</div>' +
    '<div class="zhang-stage-hotspots" id="zhangStageHotspots"></div>' +
    '<a class="zhang-stage-cta" href="#zhangRead">' + zhangIcon(route.ctaIcon) + '<span>' + zhangDetailActionLabel(item, routeKey) + '</span></a>' +
    '</div>'

  const scrollStage =
    '<section class="zhang-scroll-stage">' +
    '<div class="zhang-scroll-copy">' +
    '<span class="zhang-kicker">' + route.kicker + '</span>' +
    '<h1 class="zhang-scroll-title">' + title + '</h1>' +
    '<p class="zhang-scroll-sub">' + subtitle + '</p>' +
    (classicText ? '<blockquote class="zhang-scroll-quote">「' + classicText + '」<cite>经典原句 · 儿童解释由项目团队改写</cite></blockquote>' : '') +
    metaRow +
    '<a class="zhang-scroll-cta" href="#zhangRead">' + zhangIcon('book') + '<span>' + zhangDetailActionLabel(item, routeKey) + '</span></a>' +
    '</div>' +
    '<div class="zhang-scroll-art">' +
    '<img src="' + cover + '" alt="' + title + '配图" width="1200" height="1000">' +
    '<span class="zhang-scroll-watermark" aria-hidden="true">' + route.watermark + '</span>' +
    '<span class="zhang-scroll-badge">礼仪实践区</span>' +
    '<div class="zhang-scroll-nodes" id="zhangStageHotspots"></div>' +
    '<span class="zhang-scroll-seal" aria-hidden="true">友</span>' +
    '</div></section>'

  const rail =
    '<section class="zhang-stage-rail">' +
    '<div class="zhang-stage-rail-head">' +
    '<div><h2>' + route.railTitle + '</h2><span>' + route.railHint + '</span></div>' +
    '<a class="zhang-text-link" href="list.html?category=' + encodeURIComponent(item.category_slug || '') + '">查看全部 ' + zhangIcon('arrow-right') + '</a>' +
    '</div>' +
    '<div class="zhang-stage-cards" id="zhangStageCards">' +
    '<div class="zhang-stage-card-skeleton"></div><div class="zhang-stage-card-skeleton"></div><div class="zhang-stage-card-skeleton"></div>' +
    '</div></section>'

  const sourceCard =
    '<div class="zhang-read-card" id="zhangSourceCard">' +
    '<h3>文化来源</h3>' +
    '<div class="zhang-source">' +
    '<strong>' + zhangEscape(sourceTitle || '项目团队整理') + '</strong>' +
    (sourceNote ? '<span>' + zhangEscape(sourceNote) + '</span>' : '<span>经典原句用于文化认识，儿童解释为现代改写。</span>') +
    (sourceUrl ? '<p style="margin-top:8px"><a class="zhang-text-link" href="' + zhangEscape(sourceUrl) + '" target="_blank" rel="noopener noreferrer">查看原始资料 ' + zhangIcon('arrow-right') + '</a></p>' : '') +
    '</div>' +
    (adapt ? '<div class="zhang-row" style="margin-top:12px">' + adapt + '</div>' : '') +
    '</div>'

  const readSection =
    '<section class="zhang-read" id="zhangRead">' +
    '<div class="zhang-read-head">' +
    '<div><span class="zhang-kicker">' + route.kicker + '</span><h2 class="zhang-title zhang-title--sm">读这一页</h2></div>' +
    '<div class="zhang-read-actions">' +
    '<button class="zhang-btn zhang-btn--soft zhang-btn--sm" type="button" id="zhangDetailFav">' + zhangIcon('heart') + '<span>收藏</span></button>' +
    '<button class="zhang-btn zhang-btn--ghost zhang-btn--sm" type="button" id="zhangDetailLike">' + zhangIcon('star') + '<span>喜欢 ' + Number(item.likes || 0) + '</span></button>' +
    '<button class="zhang-icon-btn" type="button" id="zhangShareBtn" aria-label="复制链接">' + zhangIcon('upload') + '</button>' +
    '</div></div>' +
    '<div class="zhang-read-grid">' +
    '<div class="zhang-read-body">' + tabs + panes + '</div>' +
    '<aside class="zhang-read-aside">' +
    sourceCard +
    '<div class="zhang-read-card zhang-read-card--ai">' +
    '<h3>问问小书童</h3>' +
    '<p class="zhang-small">把不懂的地方交给 AI 伴学：它会结合这一页的故事回答，也会提醒你区分神话、解释与证据。</p>' +
    '<button class="zhang-btn zhang-btn--soft zhang-btn--sm" type="button" id="zhangAskAi" style="margin-top:12px;background:#e5cf96;color:#5c4310">' + zhangIcon('sparkles') + '打开小书童</button>' +
    '</div></aside></div></section>'

  const root = document.getElementById('zhangDetailRoot')
  let pageHtml = ''
  if (routeKey === 'shanhaijing') {
    pageHtml =
      '<article class="zhang-route-page zhang-route-page--shanhaijing">' +
      '<section class="zhang-stage zhang-stage--shanhaijing">' + sideHtml + stageMain + '</section>' +
      readSection +
      rail +
      '</article>'
  } else if (routeKey === 'lunyu') {
    pageHtml =
      '<article class="zhang-route-page zhang-route-page--lunyu">' +
      scrollStage +
      sideHtml +
      readSection +
      rail +
      '</article>'
  } else if (routeKey === 'fables') {
    pageHtml =
      '<article class="zhang-route-page zhang-route-page--fables">' +
      '<section class="zhang-cinema-stage">' + stageMain + '</section>' +
      '<div class="zhang-cinema-body">' + sideHtml + readSection + '</div>' +
      rail +
      '</article>'
  } else {
    pageHtml =
      '<article class="zhang-route-page">' +
      '<section class="zhang-stage">' + sideHtml + stageMain + '</section>' +
      readSection +
      rail +
      '</article>'
  }
  root.innerHTML = pageHtml
  root.setAttribute('aria-busy', 'false')
  zhangInitDetailSidebar()

  zhangDetailRenderFavorite()
  zhangRenderQuiz(meta)
  zhangRenderTasks(meta)
  zhangRenderReflection(meta)
  zhangInitTabs()
  zhangLoadComments()
  zhangInitCommentForm()
  zhangLoadRelated()

  const goStageTab = (tabKey, scroll = true) => {
    const tab = document.querySelector('[data-detail-tab="' + tabKey + '"]')
    if (tab) tab.click()
    if (scroll) {
      const read = document.getElementById('zhangRead')
      if (read) read.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' })
    }
  }
  document.querySelectorAll('[data-stage-go]').forEach((button) => {
    button.addEventListener('click', () => goStageTab(button.dataset.stageGo))
  })
  document.querySelectorAll('[data-stage-focus]').forEach((button) => {
    button.addEventListener('click', () => {
      const focus = button.dataset.stageFocus
      if (focus === 'keyword') {
        goStageTab('story', false)
        window.setTimeout(() => zhangSpotlight(document.getElementById('zhangKeywordCard')), 120)
      } else if (focus === 'source') {
        zhangSpotlight(document.getElementById('zhangSourceCard'))
      } else if (focus === 'skills') {
        goStageTab('discover', false)
        window.setTimeout(() => zhangSpotlight(document.getElementById('zhangSkillTags')), 120)
      }
    })
  })
  document.querySelectorAll('[data-stage-jump]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault()
      goStageTab(link.dataset.stageJump)
    })
  })
  document.getElementById('zhangDetailFav').addEventListener('click', zhangDetailToggleFavorite)
  document.getElementById('zhangDetailLike').addEventListener('click', zhangDetailLike)
  document.getElementById('zhangShareBtn').addEventListener('click', zhangShare)
  document.getElementById('zhangAskAi').addEventListener('click', () => {
    const fab = document.getElementById('zhangAiFab')
    if (fab) fab.click()
    const input = document.getElementById('zhangAiInput')
    if (input) {
      input.value = '请用孩子能懂的话讲一讲《' + item.title + '》，再给我一个观察任务。'
      input.focus()
    }
  })
}
async function zhangShare() {
  const url = location.href
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(url)
      zhangToast('链接已复制，可以分享给家人')
    } else {
      window.prompt('复制下面的链接分享：', url)
    }
  } catch (error) {
    window.prompt('复制下面的链接分享：', url)
  }
}

function zhangRenderDetailError(message, retry = false) {
  document.getElementById('zhangDetailRoot').setAttribute('aria-busy', 'false')
  document.title = (retry ? '课程加载失败' : '课程暂不可用') + ' · 童游山海'
  document.getElementById('zhangCrumbTitle').textContent = retry ? '加载失败' : '课程暂不可用'
  document.getElementById('zhangDetailRoot').innerHTML =
    '<div class="zhang-empty" style="margin-top:30px">' + zhangIcon('book') +
    '<h1 class="zhang-title zhang-title--sm">' + (retry ? '课程加载失败' : '没有找到这一页') + '</h1><p role="status">' + zhangEscape(message) + '</p>' +
    (retry ? '<button class="zhang-btn zhang-btn--sm" id="zhangRetryDetail" type="button">重新加载</button>' : '') +
    '<div class="zhang-row" style="justify-content:center;margin-top:18px">' +
    '<a class="zhang-btn zhang-btn--sm" href="list.html">回到课程列表</a>' +
    '<a class="zhang-btn zhang-btn--ghost zhang-btn--sm" href="index.html">回到首页</a>' +
    '</div></div>'
  const retryButton = document.getElementById('zhangRetryDetail')
  if (retryButton) retryButton.addEventListener('click', () => location.reload())
}

/* ============================================================
   8. 初始化
   ============================================================ */
document.addEventListener('DOMContentLoaded', async () => {
  const rawId = zhangUrlParam('id', '')
  if (!/^\d+$/.test(rawId) || !Number.isSafeInteger(zhangDetailState.id) || zhangDetailState.id < 1) {
    zhangRenderDetailError(rawId ? '课程 id 无效，请从课程列表重新选择。' : '地址中缺少课程 id，请从课程列表选择一个故事。')
    return
  }
  try {
    const [item] = await Promise.all([
      zhangApi('/contents/' + zhangDetailState.id, { timeout: 15000 }),
      zhangDetailLoadFavorites()
    ])
    zhangDetailState.content = item
    zhangRenderDetail(item)
    try {
      const read = JSON.parse(localStorage.getItem('zhang_read_units') || '[]')
      if (item.slug && !read.includes(item.slug)) {
        read.push(item.slug)
        localStorage.setItem('zhang_read_units', JSON.stringify(read))
      }
    } catch (error) {
      /* ignore */
    }
  } catch (error) {
    const unavailable = error.code === 404 || error.code === 400
    zhangRenderDetailError(unavailable ? '这门课程不存在，或已下架、删除。可以返回列表选择其他故事。' : error.message, !unavailable)
  }
})
