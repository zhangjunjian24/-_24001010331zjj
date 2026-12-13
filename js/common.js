/*
  文件：js/common.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-11
  说明：全站公共交互：导航高亮、吸顶滚动、返回顶部、Toast、模态框、搜索框、AI 小书童与学习行为记录。
*/

const ZHANG_AI_STORE = 'zhang_ai_messages'

/* ============================================================
   1. Toast 轻提示
   ============================================================ */
function zhangToast(message, type = 'success', duration = 3200) {
  let stack = document.querySelector('.zhang-toast-stack')
  if (!stack) {
    stack = document.createElement('div')
    stack.className = 'zhang-toast-stack'
    stack.setAttribute('role', 'status')
    stack.setAttribute('aria-live', 'polite')
    document.body.appendChild(stack)
  }
  const icons = { success: 'check', error: 'close', info: 'sparkles' }
  const node = document.createElement('div')
  node.className = 'zhang-toast zhang-toast--' + type
  node.innerHTML = zhangIcon(icons[type] || 'check') + '<span>' + zhangEscape(message) + '</span>'
  stack.appendChild(node)
  window.setTimeout(() => {
    node.classList.add('is-out')
    window.setTimeout(() => node.remove(), 320)
  }, duration)
}

/* ============================================================
   2. 模态框与确认框
   ============================================================ */
function zhangOpenModal(node) {
  if (!node) return
  node.zhangReturnFocus = document.activeElement
  node.classList.add('is-open')
  document.body.style.overflow = 'hidden'
  const focusable = node.querySelector('input, textarea, select, button')
  if (focusable) window.setTimeout(() => focusable.focus(), 60)
}

function zhangCloseModal(node) {
  if (!node) return
  node.classList.remove('is-open')
  if (!document.querySelector('.zhang-modal.is-open')) document.body.style.overflow = ''
  if (node.zhangReturnFocus && node.zhangReturnFocus.isConnected) node.zhangReturnFocus.focus()
}

function zhangConfirm(message, options = {}) {
  return new Promise((resolve) => {
    const modal = document.createElement('div')
    modal.className = 'zhang-modal is-open'
    modal.innerHTML =
      '<div class="zhang-modal-card" role="dialog" aria-modal="true">' +
      '<div class="zhang-modal-head"><h2>' + zhangEscape(options.title || '请确认') + '</h2>' +
      '<button class="zhang-icon-btn" type="button" data-cancel aria-label="关闭">' + zhangIcon('close') + '</button></div>' +
      '<div class="zhang-modal-body"><p>' + zhangEscape(message) + '</p></div>' +
      '<div class="zhang-modal-foot">' +
      '<button class="zhang-btn zhang-btn--ghost" type="button" data-cancel>' + zhangEscape(options.cancelText || '取消') + '</button>' +
      '<button class="zhang-btn ' + (options.danger ? 'zhang-btn--red' : '') + '" type="button" data-ok>' + zhangEscape(options.okText || '确定') + '</button>' +
      '</div></div>'
    document.body.appendChild(modal)
    document.body.style.overflow = 'hidden'
    const finish = (value) => {
      modal.remove()
      document.body.style.overflow = ''
      resolve(value)
    }
    modal.querySelectorAll('[data-cancel]').forEach((btn) => btn.addEventListener('click', () => finish(false)))
    modal.querySelector('[data-ok]').addEventListener('click', () => finish(true))
    modal.addEventListener('click', (event) => {
      if (event.target === modal) finish(false)
    })
  })
}

function zhangInitModals() {
  document.querySelectorAll('.zhang-modal').forEach((modal) => {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) zhangCloseModal(modal)
    })
    modal.querySelectorAll('[data-zhang-close]').forEach((btn) => {
      btn.addEventListener('click', () => zhangCloseModal(modal))
    })
  })
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return
    const open = [...document.querySelectorAll('.zhang-modal.is-open')].pop()
    if (open) zhangCloseModal(open)
  })
}

/* ============================================================
   3. 站点头部 / 导航 / 用户信息
   ============================================================ */
function zhangRenderUserChip() {
  const chip = document.getElementById('zhangUserChip')
  if (!chip) return
  const user = zhangGetUser()
  const token = zhangGetToken()
  if (token && user) {
    const name = user.nickname || user.username || '读者'
    chip.href = 'profile.html'
    chip.innerHTML = '<span class="zhang-avatar">' + zhangEscape(zhangInitial(name)) + '</span><span class="zhang-user-name">' + zhangEscape(name) + '</span>'
    chip.title = '进入个人中心'
  } else {
    chip.href = 'login.html?returnTo=' + encodeURIComponent(location.pathname + location.search)
    chip.innerHTML = zhangIcon('user') + '<span class="zhang-user-name">登录</span>'
    chip.title = '登录 / 注册'
  }
}

async function zhangRefreshUser() {
  if (!zhangGetToken()) return
  try {
    const data = await zhangApi('/auth/me')
    if (data && data.user) {
      zhangSaveAuth(zhangGetToken(), data.user)
      zhangRenderUserChip()
    }
  } catch (error) {
    if (error.code === 401) zhangRenderUserChip()
  }
}

function zhangMarkNav() {
  const page = document.body.dataset.zhangPage || ''
  document.querySelectorAll('.zhang-nav a').forEach((link) => {
    if (link.dataset.nav === page) link.classList.add('is-active')
    else link.classList.remove('is-active')
  })
}

function zhangInitMenu() {
  const button = document.getElementById('zhangMenuBtn')
  const nav = document.getElementById('zhangNav')
  if (!button || !nav) return
  const close = () => {
    nav.classList.remove('is-open')
    button.setAttribute('aria-expanded', 'false')
  }
  button.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open')
    nav.classList.toggle('is-open', open)
    button.setAttribute('aria-expanded', String(open))
  })
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', close))
  window.addEventListener('resize', () => {
    if (window.innerWidth > 760) close()
  })
}

/* ============================================================
   4. 滚动：吸顶阴影 / 返回顶部 / 入场动画
   ============================================================ */
function zhangInitScroll() {
  const header = document.getElementById('zhangHeader')
  let backtop = document.querySelector('.zhang-backtop')
  if (!backtop) {
    backtop = document.createElement('button')
    backtop.className = 'zhang-backtop'
    backtop.type = 'button'
    backtop.setAttribute('aria-label', '返回顶部')
    backtop.innerHTML = zhangIcon('arrow-left', 'zhang-backtop-icon')
    document.body.appendChild(backtop)
  }
  backtop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }))

  const onScroll = zhangThrottle(() => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8)
    backtop.classList.toggle('is-visible', window.scrollY > 420)
  }, 120)
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  const items = document.querySelectorAll('.zhang-reveal')
  if (!items.length) return
  if (!('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('is-in'))
    return
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in')
          observer.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  )
  items.forEach((item) => observer.observe(item))
}

/* ============================================================
   5. 全站搜索弹窗
   ============================================================ */
function zhangInitSearch() {
  const trigger = document.getElementById('zhangSearchBtn')
  if (!trigger) return
  let modal = document.getElementById('zhangSearchModal')
  if (!modal) {
    modal = document.createElement('div')
    modal.className = 'zhang-modal'
    modal.id = 'zhangSearchModal'
    modal.innerHTML =
      '<div class="zhang-modal-card" role="dialog" aria-modal="true" aria-label="全站搜索">' +
      '<div class="zhang-modal-head"><h2>全站搜索</h2>' +
      '<button class="zhang-icon-btn" type="button" data-zhang-close aria-label="关闭">' + zhangIcon('close') + '</button></div>' +
      '<div class="zhang-modal-body">' +
      '<form id="zhangSearchForm">' +
      '<div class="zhang-input-wrap">' + zhangIcon('search') +
      '<input class="zhang-input" id="zhangSearchInput" name="kw" maxlength="40" placeholder="搜索故事、成语或寓言…" autocomplete="off">' +
      '</div>' +
      '<div class="zhang-history" id="zhangSearchHistory" style="margin-top:14px"></div>' +
      '<div class="zhang-row" style="justify-content:flex-end;margin-top:8px">' +
      '<button class="zhang-btn" type="submit">开始搜索 ' + zhangIcon('arrow-right') + '</button>' +
      '</div></form></div></div>'
    document.body.appendChild(modal)
    modal.addEventListener('click', (event) => {
      if (event.target === modal) zhangCloseModal(modal)
    })
    modal.querySelectorAll('[data-zhang-close]').forEach((btn) => {
      btn.addEventListener('click', () => zhangCloseModal(modal))
    })
    const renderHistory = () => {
      const host = document.getElementById('zhangSearchHistory')
      const list = zhangSearchHistory()
      host.innerHTML = list.length
        ? '<span>最近搜索：</span>' + list.map((item) => '<button type="button" data-kw="' + zhangEscape(item) + '">' + zhangEscape(item) + '</button>').join('')
        : ''
      host.querySelectorAll('[data-kw]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.getElementById('zhangSearchInput').value = btn.dataset.kw
          submit()
        })
      })
    }
    const submit = () => {
      const kw = document.getElementById('zhangSearchInput').value.trim()
      if (!kw) {
        zhangToast('请输入要搜索的内容', 'info')
        return
      }
      zhangPushSearchHistory(kw)
      location.href = 'list.html?kw=' + encodeURIComponent(kw)
    }
    modal.querySelector('#zhangSearchForm').addEventListener('submit', (event) => {
      event.preventDefault()
      submit()
    })
    modal.addEventListener('zhang:open-search', renderHistory)
  }
  trigger.addEventListener('click', () => {
    modal.dispatchEvent(new CustomEvent('zhang:open-search'))
    zhangOpenModal(modal)
  })
}

/* ============================================================
   6. AI 小书童
   ============================================================ */
function zhangAiMessages() {
  try {
    const list = JSON.parse(sessionStorage.getItem(ZHANG_AI_STORE) || '[]')
    return Array.isArray(list) ? list.filter((item) => item && ['user', 'assistant'].includes(item.role) && typeof item.content === 'string' && item.content.length <= 2000).slice(-20) : []
  } catch (error) {
    return []
  }
}

function zhangAiSave(messages) {
  try {
    sessionStorage.setItem(ZHANG_AI_STORE, JSON.stringify(messages.slice(-20)))
  } catch (error) {
    /* ignore */
  }
}

function zhangInitAiBuddy() {
  if (document.body.dataset.ai === 'off') return
  if (document.getElementById('zhangAiFab')) return

  const fab = document.createElement('button')
  fab.className = 'zhang-ai-fab'
  fab.id = 'zhangAiFab'
  fab.type = 'button'
  fab.setAttribute('aria-label', '打开小书童 AI 伴学')
  fab.setAttribute('aria-expanded', 'false')
  fab.innerHTML = zhangIcon('chat')

  const panel = document.createElement('section')
  panel.className = 'zhang-ai-panel'
  panel.id = 'zhangAiPanel'
  panel.setAttribute('aria-label', '小书童 AI 伴学')
  panel.innerHTML =
    '<div class="zhang-ai-head">' +
    '<span class="zhang-avatar" style="background:#e5cf96;color:#5c4310">童</span>' +
    '<div><strong>小书童</strong><span>AI 伴学 · 讲解 / 提问 / 观察任务</span></div>' +
    '<button type="button" id="zhangAiClose" aria-label="关闭对话">' + zhangIcon('close') + '</button>' +
    '</div>' +
    '<div class="zhang-ai-quick" id="zhangAiQuick">' +
    '<button type="button" data-prompt="这个故事讲了什么？用孩子能懂的话讲一讲。">讲讲这个故事</button>' +
    '<button type="button" data-prompt="给我一个可以在窗边完成的观察任务。">给我一个观察任务</button>' +
    '<button type="button" data-prompt="这个故事里哪一个词最值得记住？为什么？">记一个文化词</button>' +
    '</div>' +
    '<div class="zhang-ai-log" id="zhangAiLog" role="log" aria-live="polite"></div>' +
    '<p class="zhang-help" id="zhangAiNotice" role="status">回答由 AI 生成，请结合文化来源和可信赖的大人一起判断。</p>' +
    '<form class="zhang-ai-form" id="zhangAiForm">' +
    '<label for="zhangAiInput" hidden>向小书童提问</label>' +
    '<input id="zhangAiInput" maxlength="500" placeholder="问问小书童…" autocomplete="off" aria-label="输入问题">' +
    '<button type="submit" id="zhangAiSend" aria-label="发送">' + zhangIcon('arrow-right') + '</button>' +
    '</form>'

  document.body.append(fab, panel)

  const log = panel.querySelector('#zhangAiLog')
  const input = panel.querySelector('#zhangAiInput')
  const sendBtn = panel.querySelector('#zhangAiSend')
  let messages = zhangAiMessages()
  let zhangContext = ''
  try {
    zhangContext = sessionStorage.getItem('zhang_ai_context') || ''
  } catch { messages = [] }
  let busy = false

  const bubble = (role, text) => {
    const node = document.createElement('div')
    node.className = 'zhang-bubble ' + (role === 'user' ? 'zhang-bubble--user' : 'zhang-bubble--ai')
    node.innerHTML =
      (role === 'assistant' ? '<span class="zhang-bubble-label">小书童</span>' : '') +
      zhangEscape(text).replace(/\n/g, '<br>')
    log.appendChild(node)
    log.scrollTop = log.scrollHeight
    return node
  }

  const render = () => {
    // 课程由异步详情请求设置；显示面板时再比较上下文，避免刷新时提前清空历史。
    const zhangCurrentUnit = document.body.dataset.unitId || ''
    if (zhangContext !== zhangCurrentUnit) {
      messages = []
      zhangContext = zhangCurrentUnit
    }
    log.innerHTML = ''
    if (!messages.length) {
      bubble('assistant', '你好，我是小书童。读故事时遇到不明白的地方，可以问我；也可以让我给你一个观察任务。')
    } else {
      messages.forEach((item) => bubble(item.role, item.content))
    }
  }

  const setBusy = (value) => {
    busy = value
    sendBtn.disabled = value
    input.disabled = value
    panel.setAttribute('aria-busy', String(value))
  }

  const send = async (text) => {
    const content = String(text || '').trim()
    if (!content || busy) return
    if (content.length > 500) return zhangToast('问题最多 500 字', 'info')
    const zhangUnit = document.body.dataset.unitId || ''
    if (zhangContext !== zhangUnit) {
      messages = []
      zhangContext = zhangUnit
    }
    // 仅成功轮次进入历史；失败保留输入，重试不重复积累用户消息或错误提示。
    let zhangHistory = messages.slice(-8)
    while (zhangHistory.reduce((zhangSum, zhangItem) => zhangSum + zhangItem.content.length, content.length) > 8000) zhangHistory = zhangHistory.slice(2)
    const zhangPendingMessages = [...zhangHistory, { role: 'user', content }]
    render()
    bubble('user', content)
    panel.querySelector('#zhangAiNotice').textContent = '正在请小书童结合当前内容回答…'
    input.value = ''
    setBusy(true)

    const typing = document.createElement('div')
    typing.className = 'zhang-bubble zhang-bubble--ai'
    typing.innerHTML = '<span class="zhang-bubble-label">小书童</span><span class="zhang-typing"><span></span><span></span><span></span></span>'
    log.appendChild(typing)
    log.scrollTop = log.scrollHeight

    try {
      const data = await zhangApi('/ai/chat', {
        method: 'POST',
        body: {
          messages: zhangPendingMessages,
          unitId: document.body.dataset.unitId || '',
          page: location.pathname
        },
        timeout: 35000
      })
      typing.remove()
      if (!data || typeof data.reply !== 'string' || !data.reply.trim()) throw new Error('小书童没有返回有效回答，请重试')
      const reply = data.reply
      messages = [...zhangPendingMessages, { role: 'assistant', content: reply }]
      zhangAiSave(messages)
      try { sessionStorage.setItem('zhang_ai_context', zhangUnit) } catch { /* 存储不可用仍保留本次回答。 */ }
      render()
      panel.querySelector('#zhangAiNotice').textContent = '回答由 AI 生成，请结合文化来源和可信赖的大人一起判断。'
    } catch (error) {
      typing.remove()
      const fallback = error.code === 0
        ? '现在连接不到服务。你仍然可以阅读这个故事，稍后再来找我。'
        : error.message || '小书童暂时离开了，请稍后再试。'
      panel.querySelector('#zhangAiNotice').textContent = '未完成回答：' + fallback + '。问题已保留，可再次发送。'
      input.value = content
    } finally {
      setBusy(false)
      input.focus()
    }
  }

  panel.querySelector('#zhangAiForm').addEventListener('submit', (event) => {
    event.preventDefault()
    send(input.value)
  })
  panel.querySelectorAll('[data-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => send(btn.dataset.prompt))
  })
  panel.querySelector('#zhangAiClose').addEventListener('click', () => {
    panel.classList.remove('is-open')
    fab.setAttribute('aria-expanded', 'false')
    fab.focus()
  })
  fab.addEventListener('click', () => {
    const open = !panel.classList.contains('is-open')
    panel.classList.toggle('is-open', open)
    fab.setAttribute('aria-expanded', String(open))
    if (open) {
      render()
      window.setTimeout(() => input.focus(), 120)
    }
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && panel.classList.contains('is-open')) {
      panel.classList.remove('is-open')
      fab.setAttribute('aria-expanded', 'false')
    }
  })
}

/* ============================================================
   7. 学习行为记录（页面浏览 / 停留时长）
   ============================================================ */
function zhangInitLearning() {
  const started = Date.now()
  const page = location.pathname.split('/').pop() || 'index.html'
  const title = document.title.replace(' · 童游山海：万里有回声', '')

  const sendView = () => {
    zhangApi('/learning/records', {
      method: 'POST',
      body: { action: 'page_view', page, title },
      timeout: 8000
    }).catch(() => {})
  }
  if (document.readyState === 'complete') window.setTimeout(sendView, 600)
  else window.addEventListener('load', () => window.setTimeout(sendView, 600))

  const sendLeave = () => {
    const duration = Math.min(Date.now() - started, 86400000)
    const payload = JSON.stringify({ action: 'page_leave', page, title, duration_ms: Math.round(duration) })
    try {
      const token = zhangGetToken()
      fetch('/api/learning/records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
        body: payload,
        keepalive: true
      }).catch(() => {})
    } catch (error) {
      /* ignore */
    }
  }
  window.addEventListener('pagehide', sendLeave, { once: true })
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') sendLeave()
  })
}

/* ============================================================
   8. 登录过期统一处理
   ============================================================ */
function zhangInitAuthGuard() {
  window.addEventListener('zhang:unauthorized', () => {
    zhangRenderUserChip()
    const guard = document.body.dataset.zhangGuard || ''
    if (guard === 'user') {
      const back = encodeURIComponent(location.pathname.split('/').pop() + location.search)
      zhangToast('请先登录后再继续', 'error')
      window.setTimeout(() => (location.href = 'login.html?returnTo=' + back), 700)
    }
  })
}

/* ============================================================
   9. 初始化
   ============================================================ */
function zhangInitPreferences() {
  try {
    if (localStorage.getItem('zhang_reduce_motion') === '1') document.body.classList.add('zhang-reduce-motion')
  } catch (error) {
    /* ignore */
  }
}

function zhangInitCommon() {
  zhangInitPreferences()
  zhangMarkNav()
  zhangRenderUserChip()
  zhangRefreshUser()
  zhangInitMenu()
  zhangInitScroll()
  zhangInitModals()
  zhangInitSearch()
  zhangInitAiBuddy()
  zhangInitAuthGuard()
  zhangInitLearning()
  zhangFillYear()
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', zhangInitCommon)
else zhangInitCommon()

window.zhangToast = zhangToast
window.zhangOpenModal = zhangOpenModal
window.zhangCloseModal = zhangCloseModal
window.zhangConfirm = zhangConfirm
window.zhangRenderUserChip = zhangRenderUserChip
