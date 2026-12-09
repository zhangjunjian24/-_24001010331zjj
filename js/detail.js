/*
  文件：js/detail.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-07
  说明：详情页逻辑：URL 取 id、调用详情接口、选项卡、选择反馈、任务清单、想法保存、评论、点赞与相关推荐。
*/

const zhangDetailState = {
  id: Number(zhangUrlParam('id', '0')) || 0,
  content: null,
  favorites: new Set(),
  selectedOption: -1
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
  document.querySelectorAll('[data-detail-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const name = tab.dataset.detailTab
      document.querySelectorAll('[data-detail-tab]').forEach((item) => {
        const active = item === tab
        item.classList.toggle('is-active', active)
        item.setAttribute('aria-selected', String(active))
      })
      document.querySelectorAll('[data-detail-pane]').forEach((pane) => {
        pane.hidden = pane.dataset.detailPane !== name
      })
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
      return Number(localStorage.getItem('zhang_quiz_' + zhangDetailState.id))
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
    const bar = document.getElementById('zhangTaskProgress')
    if (bar) bar.style.width = tasks.length ? Math.round((checked.length / tasks.length) * 100) + '%' : '0%'
    const label = document.getElementById('zhangTaskCount')
    if (label) label.textContent = checked.length + ' / ' + tasks.length
    try {
      localStorage.setItem('zhang_tasks_' + zhangDetailState.id, JSON.stringify(checked.map((input) => Number(input.dataset.task))))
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
async function zhangLoadComments() {
  const host = document.getElementById('zhangCommentList')
  if (!host) return
  host.innerHTML = '<p class="zhang-loading"><span class="zhang-spinner"></span>正在加载讨论…</p>'
  try {
    const list = await zhangApi('/comments', { params: { contentId: zhangDetailState.id }, timeout: 12000 })
    const items = Array.isArray(list) ? list : []
    host.innerHTML = items.length
      ? items
          .map(
            (item) =>
              '<div class="zhang-comment">' +
              '<span class="zhang-avatar">' + zhangEscape(zhangInitial(item.username)) + '</span>' +
              '<div class="zhang-comment-body">' +
              '<strong>' + zhangEscape(item.username) + '</strong>' +
              '<time>' + zhangEscape(zhangFromNow(item.created_at)) + '</time>' +
              '<span class="zhang-stars" aria-label="' + Number(item.rating || 5) + ' 星">' + zhangStars(item.rating) + '</span>' +
              '<p>' + zhangEscape(item.body) + '</p>' +
              '</div></div>'
          )
          .join('')
      : '<p class="zhang-muted">还没有人留言。读完这一页，留下你的第一个想法吧。</p>'
    const count = document.getElementById('zhangCommentCount')
    if (count) count.textContent = String(items.length)
  } catch (error) {
    host.innerHTML = '<p class="zhang-muted">讨论加载失败：' + zhangEscape(error.message) + '</p>'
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
  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const body = document.getElementById('zhangCommentBody').value.trim()
    const rating = Number(document.getElementById('zhangCommentRating').value) || 5
    if (body.length < 2) {
      zhangToast('留言至少写两个字', 'info')
      return
    }
    if (body.length > 500) {
      zhangToast('留言最多 500 字', 'info')
      return
    }
    const submit = form.querySelector('button[type="submit"]')
    submit.disabled = true
    try {
      await zhangApi('/comments', { method: 'POST', auth: true, body: { contentId: zhangDetailState.id, body, rating } })
      document.getElementById('zhangCommentBody').value = ''
      zhangToast('留言已发布')
      await zhangLoadComments()
    } catch (error) {
      zhangToast(error.message, 'error')
    } finally {
      submit.disabled = false
    }
  })
}

/* ============================================================
   6. 相关推荐
   ============================================================ */
async function zhangLoadRelated() {
  const host = document.getElementById('zhangRelated')
  if (!host) return
  try {
    const data = await zhangApi('/contents', {
      params: { category: zhangDetailState.content.category_slug, size: 4, sort: 'hot' },
      timeout: 12000
    })
    const list = ((data && data.list) || []).filter((item) => Number(item.id) !== zhangDetailState.id).slice(0, 3)
    host.innerHTML = list.length
      ? list
          .map(
            (item) =>
              '<a class="zhang-side-item" href="detail.html?id=' + Number(item.id) + '">' +
              '<img src="' + zhangEscape(item.cover) + '" alt="" loading="lazy">' +
              '<span><strong>' + zhangEscape(item.title) + '</strong><span>' + zhangEscape(item.category_name || '') + '</span></span></a>'
          )
          .join('')
      : '<p class="zhang-muted zhang-small">这一路线暂时没有更多故事。</p>'
  } catch (error) {
    host.innerHTML = '<p class="zhang-muted zhang-small">相关推荐加载失败。</p>'
  }
}

/* ============================================================
   7. 页面渲染
   ============================================================ */
function zhangRenderDetail(item) {
  const meta = item.meta && typeof item.meta === 'object' ? item.meta : {}
  const keyword = meta.keyword || {}
  const keywordChar = zhangMetaText(keyword) || ''
  const keywordPinyin = typeof keyword.pinyin === 'string' ? keyword.pinyin : zhangMetaText(keyword.pinyin)
  const keywordMeaning = zhangMetaText(keyword.meaning)
  const source = meta.source && typeof meta.source === 'object' ? meta.source : {}
  const sourceTitle = item.source_title || source.title || ''
  const sourceUrl = item.source_url || source.url || ''
  const sourceNote = zhangMetaText(source.note)
  const adapt = meta.adaptation ? '<span class="zhang-tag zhang-tag--red">现代创编</span>' : ''

  document.title = item.title + ' · 童游山海：万里有回声'
  document.body.dataset.unitId = item.slug || ''
  document.getElementById('zhangCrumbTitle').textContent = item.title

  const root = document.getElementById('zhangDetailRoot')
  root.innerHTML =
    '<article class="zhang-detail-layout" style="margin-top:20px">' +
    '<div>' +
    '<div class="zhang-detail-hero">' +
    '<img src="' + zhangEscape(item.cover) + '" alt="' + zhangEscape(item.title) + '配图" width="1600" height="700">' +
    '<div class="zhang-detail-hero-copy">' +
    '<span class="zhang-kicker">' + zhangEscape(item.category_name || '课程') + '</span>' +
    '<h1 class="zhang-detail-title">' + zhangEscape(item.title) + '</h1>' +
    '<p class="zhang-detail-sub">' + zhangEscape(item.subtitle || '') + '</p>' +
    '<div class="zhang-detail-meta">' +
    '<span>' + zhangIcon('calendar') + zhangEscape(item.age_range || '4–12 岁') + '</span>' +
    '<span>' + zhangIcon('leaf') + zhangEscape(item.theme || '传统文化') + '</span>' +
    '<span>' + zhangIcon('eye') + '<span id="zhangDetailViews">' + Number(item.views || 0) + '</span> 次阅读</span>' +
    '<span>' + zhangIcon('star') + '<span id="zhangDetailLikes">' + Number(item.likes || 0) + '</span> 人喜欢</span>' +
    '</div></div></div>' +

    '<div class="zhang-detail-body">' +
    '<div class="zhang-detail-tabs" role="tablist" aria-label="内容分区">' +
    '<button class="zhang-detail-tab is-active" type="button" role="tab" aria-selected="true" data-detail-tab="story">故事</button>' +
    '<button class="zhang-detail-tab" type="button" role="tab" aria-selected="false" data-detail-tab="discover">发现</button>' +
    '<button class="zhang-detail-tab" type="button" role="tab" aria-selected="false" data-detail-tab="tasks">任务</button>' +
    '<button class="zhang-detail-tab" type="button" role="tab" aria-selected="false" data-detail-tab="discuss">讨论 <span class="zhang-pill" id="zhangCommentCount">0</span></button>' +
    '</div>' +

    '<section data-detail-pane="story">' +
    (item.classic ? '<blockquote class="zhang-classic">“' + zhangEscape(item.classic) + '”<cite>经典原句 · 儿童解释由项目团队改写</cite></blockquote>' : '') +
    '<div class="zhang-prose">' + zhangProseHtml(item.body) + '</div>' +
    (keywordChar
      ? '<div class="zhang-keyword">' +
        '<span class="zhang-keyword-char">' + zhangEscape(keywordChar) + '</span>' +
        '<div><div class="zhang-keyword-pinyin">' + zhangEscape(keywordPinyin || '') + '</div>' +
        '<p class="zhang-small" style="margin-top:4px">' + zhangEscape(keywordMeaning) + '</p></div></div>'
      : '') +
    '</section>' +

    '<section data-detail-pane="discover" hidden>' +
    '<h3 class="zhang-title zhang-title--sm" style="margin-top:0">再往深处想一层</h3>' +
    '<div class="zhang-prose">' + zhangProseHtml(item.detail || item.summary) + '</div>' +
    (item.skills ? '<div class="zhang-row" style="margin:16px 0">' + String(item.skills).split(/[,，]/).filter(Boolean).map((skill) => '<span class="zhang-tag zhang-tag--jade">' + zhangEscape(skill.trim()) + '</span>').join('') + '</div>' : '') +
    '<div class="zhang-hr"></div>' +
    '<h3 class="zhang-title zhang-title--sm" style="margin-top:0">想一想</h3>' +
    '<p class="zhang-prose" style="margin-bottom:14px">' + zhangEscape(zhangMetaText(meta.question) || '读到这里，你会怎样选择？') + '</p>' +
    '<div class="zhang-quiz" id="zhangQuiz"></div>' +
    '<div class="zhang-hr"></div>' +
    '<h3 class="zhang-title zhang-title--sm" style="margin-top:0">写下我的发现</h3>' +
    '<p class="zhang-help" id="zhangReflectionPrompt">这一页让你想到了什么？</p>' +
    '<textarea class="zhang-textarea" id="zhangReflection" maxlength="600" placeholder="可以是一句话、一个疑问，或一个想画下来的画面…"></textarea>' +
    '<div class="zhang-row" style="margin-top:12px;justify-content:space-between">' +
    '<span class="zhang-help">想法会保存在本机；登录后同步到发现笔记。</span>' +
    '<button class="zhang-btn zhang-btn--sm" type="button" id="zhangSaveReflection">保存想法 ' + zhangIcon('check') + '</button>' +
    '</div></section>' +

    '<section data-detail-pane="tasks" hidden>' +
    '<h3 class="zhang-title zhang-title--sm" style="margin-top:0">带走一个小行动</h3>' +
    '<p class="zhang-prose" style="margin-bottom:14px">任务可以分几次完成，也可以选一件最适合你的做。</p>' +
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
    '<textarea class="zhang-textarea" id="zhangCommentBody" maxlength="500" placeholder="说说你的想法，或给故事人物一句建议…"></textarea></div>' +
    '<div class="zhang-row" style="justify-content:space-between">' +
    '<select class="zhang-select" id="zhangCommentRating" style="width:auto" aria-label="评分">' +
    '<option value="5">★★★★★ 很喜欢</option><option value="4">★★★★☆ 不错</option>' +
    '<option value="3">★★★☆☆ 一般</option><option value="2">★★☆☆☆ 有疑问</option><option value="1">★☆☆☆☆ 不喜欢</option>' +
    '</select>' +
    '<button class="zhang-btn zhang-btn--sm" type="submit">发布留言 ' + zhangIcon('chat') + '</button>' +
    '</div></form>' +
    '</section>' +
    '</div></div>' +

    '<aside class="zhang-aside">' +
    '<div class="zhang-side-card">' +
    '<h3>留住这一页</h3>' +
    '<div class="zhang-row" style="gap:8px">' +
    '<button class="zhang-btn zhang-btn--soft zhang-btn--sm" type="button" id="zhangDetailFav">' + zhangIcon('heart') + '<span>收藏</span></button>' +
    '<button class="zhang-btn zhang-btn--ghost zhang-btn--sm" type="button" id="zhangDetailLike">' + zhangIcon('star') + '<span>喜欢 ' + Number(item.likes || 0) + '</span></button>' +
    '<button class="zhang-icon-btn" type="button" id="zhangShareBtn" aria-label="复制链接">' + zhangIcon('upload') + '</button>' +
    '</div>' +
    '<p class="zhang-help" style="margin-top:12px">收藏会出现在个人中心；喜欢会累计到课程热度。</p>' +
    '</div>' +

    '<div class="zhang-side-card">' +
    '<h3>文化来源</h3>' +
    '<div class="zhang-source">' +
    '<strong>' + zhangEscape(sourceTitle || '项目团队整理') + '</strong>' +
    (sourceNote ? '<span>' + zhangEscape(sourceNote) + '</span>' : '<span>经典原句用于文化认识，儿童解释为现代改写。</span>') +
    (sourceUrl ? '<p style="margin-top:8px"><a class="zhang-text-link" href="' + zhangEscape(sourceUrl) + '" target="_blank" rel="noopener noreferrer">查看原始资料 ' + zhangIcon('arrow-right') + '</a></p>' : '') +
    '</div>' +
    (adapt ? '<div class="zhang-row" style="margin-top:12px">' + adapt + '</div>' : '') +
    '</div>' +

    '<div class="zhang-side-card">' +
    '<h3>同一条路线</h3>' +
    '<div class="zhang-side-list" id="zhangRelated"><p class="zhang-muted zhang-small">正在加载…</p></div>' +
    '</div>' +

    '<div class="zhang-side-card" style="background:linear-gradient(145deg,#1f5c4a,#173a2f);color:#fffdf7">' +
    '<h3 style="color:#fffdf7">问问小书童</h3>' +
    '<p class="zhang-small" style="color:rgba(255,253,247,.75);line-height:1.8">把不懂的地方交给 AI 伴学：它会结合这一页的故事回答，也会提醒你区分神话、解释与证据。</p>' +
    '<button class="zhang-btn zhang-btn--soft zhang-btn--sm" type="button" id="zhangAskAi" style="margin-top:12px;background:#e5cf96;color:#5c4310">' + zhangIcon('sparkles') + '打开小书童</button>' +
    '</div>' +
    '</aside></article>'

  zhangDetailRenderFavorite()
  zhangRenderQuiz(meta)
  zhangRenderTasks(meta)
  zhangRenderReflection(meta)
  zhangInitTabs()
  zhangLoadComments()
  zhangInitCommentForm()
  zhangLoadRelated()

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

function zhangRenderDetailError(message) {
  document.getElementById('zhangDetailRoot').innerHTML =
    '<div class="zhang-empty" style="margin-top:30px">' + zhangIcon('book') +
    '<h3>没有找到这一页</h3><p>' + zhangEscape(message) + '</p>' +
    '<div class="zhang-row" style="justify-content:center;margin-top:18px">' +
    '<a class="zhang-btn zhang-btn--sm" href="list.html">回到课程列表</a>' +
    '<a class="zhang-btn zhang-btn--ghost zhang-btn--sm" href="index.html">回到首页</a>' +
    '</div></div>'
}

/* ============================================================
   8. 初始化
   ============================================================ */
document.addEventListener('DOMContentLoaded', async () => {
  if (!zhangDetailState.id) {
    zhangRenderDetailError('地址中缺少课程 id。详情页应通过 detail.html?id=数字 访问。')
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
    zhangRenderDetailError(error.message)
  }
})
