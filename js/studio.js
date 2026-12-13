/*
  文件：js/studio.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-11
  说明：奇幻画坊逻辑：Canvas 手绘、笔刷/橡皮/撤销、AI 底图、保存作品与下载 PNG。
*/

const ZHANG_CANVAS_WIDTH = 900
const ZHANG_CANVAS_HEIGHT = 600

const zhangStudioState = {
  canvas: null,
  ctx: null,
  color: '#1d2a26',
  size: 6,
  erasing: false,
  drawing: false,
  lastX: 0,
  lastY: 0,
  background: '#fffdf7',
  history: [],
  historyLimit: 18
}

function zhangStudioPushHistory() {
  const { canvas, history, historyLimit } = zhangStudioState
  try {
    const snapshot = canvas.toDataURL('image/png')
    if (history[history.length - 1] === snapshot) return
    history.push(snapshot)
    if (history.length > historyLimit) history.shift()
  } catch (error) {
    /* 画布被跨域图片污染时，撤销历史不可用，但不影响继续绘画。 */
  }
}

function zhangStudioRestore(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => {
      const { ctx } = zhangStudioState
      ctx.save()
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, ZHANG_CANVAS_WIDTH, ZHANG_CANVAS_HEIGHT)
      ctx.drawImage(image, 0, 0, ZHANG_CANVAS_WIDTH, ZHANG_CANVAS_HEIGHT)
      ctx.restore()
      resolve()
    }
    image.onerror = () => reject(new Error('无法恢复画布历史'))
    image.src = dataUrl
  })
}

function zhangStudioFill(color, remember = true) {
  const { ctx } = zhangStudioState
  zhangStudioState.background = color
  ctx.save()
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = color
  ctx.fillRect(0, 0, ZHANG_CANVAS_WIDTH, ZHANG_CANVAS_HEIGHT)
  ctx.restore()
  if (remember) zhangStudioPushHistory()
}

function zhangStudioPointer(event) {
  const { canvas } = zhangStudioState
  const rect = canvas.getBoundingClientRect()
  return {
    x: ((event.clientX - rect.left) / rect.width) * ZHANG_CANVAS_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * ZHANG_CANVAS_HEIGHT
  }
}

function zhangStudioStrokeStyle() {
  const { ctx, erasing, background, color, size } = zhangStudioState
  ctx.globalCompositeOperation = 'source-over'
  ctx.strokeStyle = erasing ? background : color
  ctx.lineWidth = erasing ? Math.max(8, size * 2) : size
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
}

function zhangStudioInitCanvas() {
  const canvas = document.getElementById('zhangStudioCanvas')
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = ZHANG_CANVAS_WIDTH * dpr
  canvas.height = ZHANG_CANVAS_HEIGHT * dpr
  const ctx = canvas.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  zhangStudioState.canvas = canvas
  zhangStudioState.ctx = ctx
  zhangStudioFill('#fffdf7', false)
  zhangStudioPushHistory()

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    canvas.setPointerCapture(event.pointerId)
    zhangStudioState.drawing = true
    const point = zhangStudioPointer(event)
    zhangStudioState.lastX = point.x
    zhangStudioState.lastY = point.y
    zhangStudioStrokeStyle()
    ctx.beginPath()
    ctx.moveTo(point.x, point.y)
    ctx.lineTo(point.x + 0.01, point.y + 0.01)
    ctx.stroke()
  })

  canvas.addEventListener('pointermove', (event) => {
    if (!zhangStudioState.drawing) return
    const point = zhangStudioPointer(event)
    zhangStudioStrokeStyle()
    ctx.beginPath()
    ctx.moveTo(zhangStudioState.lastX, zhangStudioState.lastY)
    ctx.lineTo(point.x, point.y)
    ctx.stroke()
    zhangStudioState.lastX = point.x
    zhangStudioState.lastY = point.y
  })

  const finish = () => {
    if (!zhangStudioState.drawing) return
    zhangStudioState.drawing = false
    zhangStudioPushHistory()
  }
  canvas.addEventListener('pointerup', finish)
  canvas.addEventListener('pointercancel', finish)
  window.addEventListener('resize', () => {
    if (zhangStudioState.drawing) {
      zhangStudioState.drawing = false
      zhangStudioPushHistory()
    }
    const latest = zhangStudioState.history.at(-1)
    if (latest) zhangStudioRestore(latest).catch(() => {})
  })
}

function zhangStudioBindTools() {
  document.querySelectorAll('[data-color]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-color]').forEach((item) => item.classList.remove('is-active'))
      button.classList.add('is-active')
      zhangStudioState.color = button.dataset.color
      zhangStudioState.erasing = false
      document.getElementById('zhangEraserMode').classList.remove('zhang-btn--soft')
      document.getElementById('zhangEraserMode').classList.add('zhang-btn--ghost')
      document.getElementById('zhangBrushMode').classList.add('zhang-btn--soft')
      document.getElementById('zhangBrushMode').classList.remove('zhang-btn--ghost')
    })
  })

  const size = document.getElementById('zhangBrushSize')
  const sizeLabel = document.getElementById('zhangBrushSizeLabel')
  size.addEventListener('input', () => {
    zhangStudioState.size = Number(size.value)
    sizeLabel.textContent = size.value
  })

  const brush = document.getElementById('zhangBrushMode')
  const eraser = document.getElementById('zhangEraserMode')
  brush.addEventListener('click', () => {
    zhangStudioState.erasing = false
    brush.classList.add('zhang-btn--soft')
    brush.classList.remove('zhang-btn--ghost')
    eraser.classList.add('zhang-btn--ghost')
    eraser.classList.remove('zhang-btn--soft')
  })
  eraser.addEventListener('click', () => {
    zhangStudioState.erasing = true
    eraser.classList.add('zhang-btn--soft')
    eraser.classList.remove('zhang-btn--ghost')
    brush.classList.add('zhang-btn--ghost')
    brush.classList.remove('zhang-btn--soft')
  })

  document.getElementById('zhangUndo').addEventListener('click', () => {
    const { history, ctx } = zhangStudioState
    if (history.length <= 1) {
      zhangToast('没有可以撤销的笔画了', 'info')
      return
    }
    history.pop()
    zhangStudioRestore(history[history.length - 1]).catch(() => zhangToast('撤销失败，请重试', 'error'))
  })

  document.getElementById('zhangClear').addEventListener('click', async () => {
    const ok = await zhangConfirm('清空画布后不能恢复，确定要清空吗？', { danger: true, okText: '清空' })
    if (!ok) return
    zhangStudioFill(zhangStudioState.background)
    zhangToast('画布已清空')
  })

  document.querySelectorAll('[data-bg]').forEach((button) => {
    button.addEventListener('click', () => {
      zhangStudioFill(button.dataset.bg)
      zhangToast('背景已替换；可以用撤销恢复', 'info')
    })
  })
}

/* ============================================================
   1. 下载与保存
   ============================================================ */
function zhangStudioDownload() {
  const { canvas } = zhangStudioState
  canvas.toBlob((blob) => {
    if (!blob) {
      zhangToast('导出失败，请重试', 'error')
      return
    }
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'shanhai-drawing.png'
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    zhangToast('作品已下载为 PNG')
  }, 'image/png')
}

async function zhangStudioSave() {
  if (!zhangIsLoggedIn()) {
    zhangToast('请先登录后保存作品', 'info')
    window.setTimeout(() => (location.href = 'login.html?returnTo=studio.html'), 800)
    return
  }
  const title = document.getElementById('zhangArtworkTitle').value.trim() || '我的山海伙伴'
  const idea = document.getElementById('zhangArtworkIdea').value.trim()
  const button = document.getElementById('zhangSaveArtwork')
  button.disabled = true
  button.textContent = '保存中…'
  zhangStudioState.canvas.toBlob(async (blob) => {
    if (!blob) {
      zhangToast('画布导出失败，请重试', 'error')
      button.disabled = false
      button.textContent = '保存作品'
      return
    }
    const form = new FormData()
    form.append('image', blob, 'drawing.png')
    form.append('title', title)
    form.append('prompt', idea)
    form.append('kind', 'handdraw')
    try {
      const data = await zhangApi('/artworks', { method: 'POST', auth: true, formData: form, timeout: 30000 })
      zhangToast('作品已保存到个人中心和画廊')
      if (data && data.url) {
        const img = new Image()
        img.src = data.url
      }
      zhangStudioLoadMyWorks()
    } catch (error) {
      zhangToast(error.message, 'error')
    } finally {
      button.disabled = false
      button.textContent = '保存作品'
    }
  }, 'image/png')
}

/* ============================================================
   2. AI 底图
   ============================================================ */
function zhangStudioDrawImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => {
      const { ctx } = zhangStudioState
      ctx.save()
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = '#fffdf7'
      ctx.fillRect(0, 0, ZHANG_CANVAS_WIDTH, ZHANG_CANVAS_HEIGHT)
      const scale = Math.max(ZHANG_CANVAS_WIDTH / image.width, ZHANG_CANVAS_HEIGHT / image.height)
      const width = image.width * scale
      const height = image.height * scale
      ctx.drawImage(image, (ZHANG_CANVAS_WIDTH - width) / 2, (ZHANG_CANVAS_HEIGHT - height) / 2, width, height)
      ctx.restore()
      zhangStudioPushHistory()
      resolve()
    }
    image.onerror = () => reject(new Error('图片加载失败'))
    image.src = url
  })
}

async function zhangStudioGenerate() {
  const prompt = document.getElementById('zhangAiPrompt').value.trim()
  const status = document.getElementById('zhangAiStatus')
  const button = document.getElementById('zhangGenerateImage')
  if (!prompt) {
    zhangToast('先描述一下你想画的伙伴或场景', 'info')
    return
  }
  button.disabled = true
  status.textContent = '正在生成，请稍等 10–30 秒…'
  try {
    const data = await zhangApi('/ai/image', {
      method: 'POST',
      body: { prompt },
      timeout: 90000
    })
    const url = data && (data.url || data.image_path)
    if (!url) throw new Error('没有返回图片地址')
    await zhangStudioDrawImage(url)
    status.textContent = '底图已生成，可以继续画了。'
    zhangToast('AI 底图已生成')
  } catch (error) {
    status.textContent = 'AI 绘图暂不可用：' + error.message + '。可以重试，也可以先手绘。'
    button.disabled = false
    button.textContent = '重试生成'
    zhangToast('AI 绘图暂不可用，仍可手绘', 'info')
  } finally {
    button.disabled = false
  }
}

/* ============================================================
   3. 我的作品
   ============================================================ */
async function zhangStudioLoadMyWorks() {
  const host = document.getElementById('zhangMyArtworks')
  if (!zhangIsLoggedIn()) {
    host.innerHTML = '<p class="zhang-muted zhang-small">登录后可以保存并查看自己的作品。<a href="login.html?returnTo=studio.html">去登录</a></p>'
    return
  }
  host.innerHTML = '<p class="zhang-loading"><span class="zhang-spinner"></span>正在加载…</p>'
  try {
    const data = await zhangApi('/artworks', { params: { mine: 1, size: 4 }, auth: true, timeout: 12000 })
    const list = (data && data.list) || []
    host.innerHTML = list.length
      ? list
          .map(
            (item) =>
              '<a class="zhang-side-item" href="profile.html?tab=artworks">' +
              '<img src="' + zhangEscape(item.url) + '" alt="" loading="lazy">' +
              '<span><strong>' + zhangEscape(item.title || '我的作品') + '</strong><span>' +
              (item.kind === 'aigc' ? 'AI 创作' : '手绘') + ' · ' + Number(item.likes || 0) + ' 喜欢</span></span></a>'
          )
          .join('')
      : '<p class="zhang-muted zhang-small">还没有保存的作品，画好之后点“保存到画廊”。</p>'
  } catch (error) {
    host.innerHTML = '<p class="zhang-muted zhang-small" role="status">作品加载失败：' + zhangEscape(error.message) + '</p>' +
      '<button class="zhang-btn zhang-btn--ghost zhang-btn--sm" id="zhangRetryMyArtworks" type="button">重新加载作品</button>'
    document.getElementById('zhangRetryMyArtworks').addEventListener('click', zhangStudioLoadMyWorks)
  }
}

/* ============================================================
   4. 初始化
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  zhangStudioInitCanvas()
  zhangStudioBindTools()
  document.getElementById('zhangDownloadArtwork').addEventListener('click', zhangStudioDownload)
  document.getElementById('zhangSaveArtwork').addEventListener('click', zhangStudioSave)
  document.getElementById('zhangGenerateImage').addEventListener('click', zhangStudioGenerate)
  zhangStudioLoadMyWorks()
})
