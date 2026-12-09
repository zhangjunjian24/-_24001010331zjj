/*
  文件：js/index.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-07
  说明：首页交互：推荐轮播、Canvas 水墨粒子背景、课程推荐与站点统计加载。
*/

/* ============================================================
   1. 首页轮播（自动播放 + 指示点 + 左右按钮 + 键盘）
   ============================================================ */
function zhangInitCarousel() {
  const root = document.getElementById('zhangCarousel')
  if (!root) return
  const slides = [...root.querySelectorAll('.zhang-slide')]
  const dotsHost = document.getElementById('zhangCarouselDots')
  if (!slides.length || !dotsHost) return

  root.setAttribute('tabindex', '0')
  let current = 0
  let timer = null
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const dots = slides.map((slide, index) => {
    const dot = document.createElement('button')
    dot.className = 'zhang-dot' + (index === 0 ? ' is-active' : '')
    dot.type = 'button'
    dot.setAttribute('role', 'tab')
    dot.setAttribute('aria-label', '第 ' + (index + 1) + ' 张')
    dot.setAttribute('aria-selected', String(index === 0))
    dot.addEventListener('click', () => {
      go(index)
      restart()
    })
    dotsHost.appendChild(dot)
    return dot
  })

  function go(index) {
    current = (index + slides.length) % slides.length
    slides.forEach((slide, i) => {
      const active = i === current
      slide.classList.toggle('is-active', active)
      slide.setAttribute('aria-hidden', String(!active))
    })
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === current)
      dot.setAttribute('aria-selected', String(i === current))
    })
  }

  function next() {
    go(current + 1)
  }

  function prev() {
    go(current - 1)
  }

  function stop() {
    if (timer) window.clearInterval(timer)
    timer = null
  }

  function start() {
    if (reduced) return
    stop()
    timer = window.setInterval(next, 5600)
  }

  function restart() {
    stop()
    start()
  }

  document.getElementById('zhangCarouselNext').addEventListener('click', () => {
    next()
    restart()
  })
  document.getElementById('zhangCarouselPrev').addEventListener('click', () => {
    prev()
    restart()
  })
  root.addEventListener('mouseenter', stop)
  root.addEventListener('mouseleave', start)
  root.addEventListener('focusin', stop)
  root.addEventListener('focusout', start)
  root.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      next()
      restart()
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      prev()
      restart()
    }
  })

  let touchStartX = 0
  root.addEventListener('touchstart', (event) => {
    touchStartX = event.touches[0].clientX
  }, { passive: true })
  root.addEventListener('touchend', (event) => {
    const delta = event.changedTouches[0].clientX - touchStartX
    if (Math.abs(delta) > 46) {
      if (delta < 0) next()
      else prev()
      restart()
    }
  }, { passive: true })

  start()
}

/* ============================================================
   2. Canvas 水墨粒子背景（requestAnimationFrame）
   ============================================================ */
function zhangInitHeroCanvas() {
  const canvas = document.getElementById('zhangHeroCanvas')
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const colors = ['rgba(31, 92, 74,', 'rgba(189, 147, 54,', 'rgba(181, 71, 58,']
  let width = 0
  let height = 0
  let particles = []
  let frame = 0
  let running = true

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = rect.width
    height = rect.height
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
    canvas.style.width = width + 'px'
    canvas.style.height = height + 'px'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const count = Math.max(18, Math.min(48, Math.round(width / 32)))
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.4 + Math.random() * 5.4,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.08 - Math.random() * 0.22,
      a: 0.08 + Math.random() * 0.18,
      c: colors[Math.floor(Math.random() * colors.length)]
    }))
  }

  function draw() {
    ctx.clearRect(0, 0, width, height)
    particles.forEach((p) => {
      p.x += p.vx
      p.y += p.vy
      if (p.y < -12) {
        p.y = height + 10
        p.x = Math.random() * width
      }
      if (p.x < -12) p.x = width + 10
      if (p.x > width + 12) p.x = -10
      const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.4)
      gradient.addColorStop(0, p.c + (p.a + 0.12) + ')')
      gradient.addColorStop(1, p.c + '0)')
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r * 3.4, 0, Math.PI * 2)
      ctx.fill()
    })
    // 轻柔连线，像墨迹在纸上牵出的细丝。
    for (let i = 0; i < particles.length; i += 1) {
      for (let j = i + 1; j < particles.length; j += 1) {
        const a = particles[i]
        const b = particles[j]
        const dist = Math.hypot(a.x - b.x, a.y - b.y)
        if (dist < 118) {
          ctx.strokeStyle = 'rgba(31, 92, 74,' + (0.05 * (1 - dist / 118)).toFixed(3) + ')'
          ctx.lineWidth = 0.7
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.stroke()
        }
      }
    }
    if (running) frame = window.requestAnimationFrame(draw)
  }

  resize()
  window.addEventListener('resize', zhangDebounce(resize, 220))
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      running = false
      window.cancelAnimationFrame(frame)
    } else if (!reduced) {
      running = true
      draw()
    }
  })

  if (reduced) {
    draw()
    running = false
  } else {
    draw()
  }
}

/* ============================================================
   3. 站点统计
   ============================================================ */
async function zhangLoadOverview() {
  try {
    const data = await zhangApi('/overview', { timeout: 12000 })
    const map = {
      zhangStatContents: data.contents,
      zhangStatCategories: data.categories,
      zhangStatPages: data.readingPages,
      zhangStatArtworks: data.artworks
    }
    Object.entries(map).forEach(([id, value]) => {
      const node = document.getElementById(id)
      if (node && Number.isFinite(Number(value))) node.textContent = String(value)
    })
  } catch (error) {
    /* 统计失败不影响首页使用，保留静态占位数字。 */
  }
}

/* ============================================================
   4. 推荐课程
   ============================================================ */
function zhangCourseCard(item) {
  const cover = zhangEscape(item.cover || 'images/round2/mountain-hero-ai-v1.webp')
  const title = zhangEscape(item.title)
  return (
    '<article class="zhang-card zhang-reveal">' +
    '<a class="zhang-card-cover" href="detail.html?id=' + Number(item.id) + '">' +
    '<img src="' + cover + '" alt="' + title + '配图" loading="lazy" width="640" height="400">' +
    '<span class="zhang-tag zhang-tag--jade">' + zhangEscape(item.category_name || '课程') + '</span>' +
    '</a>' +
    '<div class="zhang-card-body">' +
    '<h3 class="zhang-card-title"><a href="detail.html?id=' + Number(item.id) + '">' + title + '</a></h3>' +
    '<p class="zhang-card-sub">' + zhangEscape(item.subtitle || '') + '</p>' +
    '<p class="zhang-card-text">' + zhangEscape(item.summary || '') + '</p>' +
    '<div class="zhang-card-foot">' +
    '<span class="zhang-row" style="gap:14px">' +
    '<span>' + zhangIcon('eye') + ' ' + Number(item.views || 0) + '</span>' +
    '<span>' + zhangIcon('star') + ' ' + Number(item.likes || 0) + '</span>' +
    '</span>' +
    '<a class="zhang-text-link" href="detail.html?id=' + Number(item.id) + '">开始阅读 ' + zhangIcon('arrow-right') + '</a>' +
    '</div></div></article>'
  )
}

async function zhangLoadRecommend() {
  const host = document.getElementById('zhangRecommend')
  if (!host) return
  try {
    const data = await zhangApi('/contents', { params: { page: 1, size: 6, sort: 'hot' }, timeout: 15000 })
    const list = (data && data.list) || []
    host.innerHTML = list.length
      ? list.map(zhangCourseCard).join('')
      : '<div class="zhang-empty" style="grid-column:1/-1">' + zhangIcon('book') + '<h3>课程正在准备中</h3><p>请先运行 npm run db:init 初始化数据。</p></div>'
    host.querySelectorAll('.zhang-reveal').forEach((node) => node.classList.add('is-in'))
  } catch (error) {
    host.innerHTML = '<div class="zhang-empty" style="grid-column:1/-1">' + zhangIcon('cloud') +
      '<h3>暂时无法加载课程</h3><p>' + zhangEscape(error.message) + '</p>' +
      '<a class="zhang-btn zhang-btn--sm" href="list.html" style="margin-top:14px">直接进入课程列表</a></div>'
  }
}

/* ============================================================
   5. 初始化
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  zhangInitCarousel()
  zhangInitHeroCanvas()
  zhangLoadOverview()
  zhangLoadRecommend()
})
