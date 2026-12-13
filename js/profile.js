/*
  文件：js/profile.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-11
  说明：个人中心逻辑：资料、收藏、笔记、作品、学习图表与设置。
*/

const zhangProfileState = {
  user: null,
  favorites: [],
  notes: [],
  artworks: [],
  summary: null,
  chart: null
}

/* ============================================================
   1. 用户信息
   ============================================================ */
function zhangProfileRoleLabel(role) {
  return role === 'admin' ? '管理员' : '读者'
}

function zhangProfileRenderHead() {
  const user = zhangProfileState.user
  if (!user) return
  const name = user.nickname || user.username
  document.getElementById('zhangProfileAvatar').textContent = zhangInitial(name)
  document.getElementById('zhangProfileName').textContent = name
  document.getElementById('zhangProfileMeta').textContent =
    zhangProfileRoleLabel(user.role) + ' · 加入于 ' + zhangFmtDate(user.created_at)
  document.getElementById('zhangProfileFavCount').textContent = String(zhangProfileState.favorites.length)
  document.getElementById('zhangProfileNoteCount').textContent = String(zhangProfileState.notes.length)
  document.getElementById('zhangProfileArtCount').textContent = String(zhangProfileState.artworks.length)
  const minutes = zhangProfileState.summary && zhangProfileState.summary.totals ? zhangProfileState.summary.totals.minutes : 0
  document.getElementById('zhangProfileMinutes').textContent = String(minutes)
  document.getElementById('zhangProfileNickname').value = user.nickname || ''
  document.getElementById('zhangProfileEmail').value = user.email || ''
}

function zhangProfileRenderOverview() {
  const summary = zhangProfileState.summary || {}
  const totals = summary.totals || {}
  const recent = summary.recent || []
  document.getElementById('zhangOverviewMinutes').textContent = String(totals.minutes || 0)
  document.getElementById('zhangOverviewViews').textContent = String(totals.views || 0)
  document.getElementById('zhangOverviewPages').textContent = String(summary.readingPages || totals.pages || 0)
  const continueLink = document.getElementById('zhangOverviewContinue')
  if (recent.length) {
    const item = recent[0]
    continueLink.href = item.content_id ? 'detail.html?id=' + Number(item.content_id) : 'reading.html'
    continueLink.textContent = '继续上次学习'
    document.getElementById('zhangOverviewPrompt').textContent = '上次学习：' + (item.title || item.page || '发现之书')
  }
  document.getElementById('zhangOverviewRecent').innerHTML = recent.length
    ? recent.slice(0, 4).map((item) => '<a class="zhang-side-item" href="' + (item.content_id ? 'detail.html?id=' + Number(item.content_id) : 'reading.html') + '"><span class="zhang-avatar">' + zhangIcon('book') + '</span><span><strong>' + zhangEscape(item.title || item.page || '学习记录') + '</strong><span>' + zhangEscape(zhangFmtDateTime(item.created_at)) + '</span></span></a>').join('')
    : '<p class="zhang-muted zhang-small">还没有学习记录，从课程列表开始探索吧。</p>'
  document.getElementById('zhangOverviewArtworks').innerHTML = zhangProfileState.artworks.length
    ? zhangProfileState.artworks.slice(0, 3).map((item) => '<a href="gallery.html"><img src="' + zhangEscape(item.url) + '" alt="' + zhangEscape(item.title || '我的作品') + '"></a>').join('')
    : '<p class="zhang-muted zhang-small">还没有作品，去画坊留下第一幅画。</p>'
}

/* ============================================================
   2. 收藏 / 笔记 / 作品
   ============================================================ */
function zhangProfileRenderFavorites() {
  const host = document.getElementById('zhangProfileFavorites')
  if (!zhangProfileState.favorites.length) {
    host.innerHTML = '<div class="zhang-empty" style="grid-column:1/-1">' + zhangIcon('heart') +
      '<h3>还没有收藏</h3><p>在课程列表或详情页点一下爱心，就会出现在这里。</p>' +
      '<a class="zhang-btn zhang-btn--sm" href="list.html" style="margin-top:14px">去逛逛课程</a></div>'
    return
  }
  host.innerHTML = zhangProfileState.favorites
    .map(
      (item) =>
        '<article class="zhang-card">' +
        '<a class="zhang-card-cover" href="detail.html?id=' + Number(item.id) + '">' +
        '<img src="' + zhangEscape(item.cover) + '" alt="' + zhangEscape(item.title) + '配图" loading="lazy">' +
        '<span class="zhang-tag zhang-tag--jade">' + zhangEscape(item.category_name || '课程') + '</span></a>' +
        '<div class="zhang-card-body"><h3 class="zhang-card-title"><a href="detail.html?id=' + Number(item.id) + '">' + zhangEscape(item.title) + '</a></h3>' +
        '<p class="zhang-card-sub">' + zhangEscape(item.subtitle || '') + '</p>' +
        '<p class="zhang-card-text">' + zhangEscape(item.summary || '') + '</p>' +
        '<div class="zhang-card-foot"><span>收藏于 ' + zhangEscape(zhangFmtDate(item.favorited_at)) + '</span>' +
        '<button class="zhang-text-link" type="button" data-remove-favorite="' + Number(item.id) + '">取消收藏</button></div>' +
        '</div></article>'
    )
    .join('')
  host.querySelectorAll('[data-remove-favorite]').forEach((button) => {
    button.addEventListener('click', () => zhangProfileRemoveFavorite(Number(button.dataset.removeFavorite)))
  })
}

async function zhangProfileRemoveFavorite(id) {
  try {
    await zhangApi('/favorites/' + id, { method: 'DELETE', auth: true })
    zhangProfileState.favorites = zhangProfileState.favorites.filter((item) => Number(item.id) !== id)
    zhangProfileRenderFavorites()
    zhangProfileRenderHead()
    zhangToast('已取消收藏')
  } catch (error) {
    zhangToast(error.message, 'error')
  }
}

function zhangProfileRenderNotes() {
  const host = document.getElementById('zhangProfileNotes')
  if (!zhangProfileState.notes.length) {
    host.innerHTML = '<div class="zhang-empty">' + zhangIcon('book') + '<h3>还没有发现笔记</h3><p>读到有想法的一页，可以把发现写下来或录下来。</p><a class="zhang-btn zhang-btn--sm" href="notes.html" style="margin-top:14px">去写笔记</a></div>'
    return
  }
  host.innerHTML = zhangProfileState.notes
    .slice(0, 8)
    .map(
      (note) =>
        '<div class="zhang-note-card" data-note-id="' + Number(note.id) + '">' +
        '<span class="zhang-avatar">' + zhangIcon(note.audio_path ? 'mic' : 'book') + '</span>' +
        '<div class="zhang-note-body"><p>' + zhangEscape(note.text || '（语音笔记）') + '</p>' +
        '<div class="zhang-note-meta">' + (note.content_title ? '<span>' + zhangEscape(note.content_title) + '</span>' : '<span>未关联故事</span>') +
        '<span>' + zhangEscape(zhangFmtDateTime(note.created_at)) + '</span></div>' +
        (note.audio_path ? '<audio class="zhang-note-audio" controls preload="none" src="' + zhangEscape(note.audio_path) + '"></audio>' : '') +
        '</div>' +
        '<button class="zhang-icon-btn" type="button" data-delete-note="' + Number(note.id) + '" aria-label="删除笔记">' + zhangIcon('trash') + '</button>' +
        '</div>'
    )
    .join('')
  host.querySelectorAll('[data-delete-note]').forEach((button) => {
    button.addEventListener('click', () => zhangProfileDeleteNote(Number(button.dataset.deleteNote)))
  })
}

async function zhangProfileDeleteNote(id) {
  const ok = await zhangConfirm('删除后不能恢复，确定删除这条笔记吗？', { danger: true, okText: '删除' })
  if (!ok) return
  try {
    await zhangApi('/notes/' + id, { method: 'DELETE', auth: true })
    zhangProfileState.notes = zhangProfileState.notes.filter((item) => Number(item.id) !== id)
    zhangProfileRenderNotes()
    zhangProfileRenderHead()
    zhangToast('笔记已删除')
  } catch (error) {
    zhangToast(error.message, 'error')
  }
}

function zhangProfileRenderArtworks() {
  const host = document.getElementById('zhangProfileArtworks')
  if (!zhangProfileState.artworks.length) {
    host.innerHTML = '<div class="zhang-empty" style="grid-column:1/-1">' + zhangIcon('palette') + '<h3>还没有作品</h3><p>去画坊画一幅，保存后会出现在这里。</p><a class="zhang-btn zhang-btn--sm" href="studio.html" style="margin-top:14px">去奇幻画坊</a></div>'
    return
  }
  host.innerHTML = zhangProfileState.artworks
    .map(
      (item) =>
        '<article class="zhang-art-card" style="cursor:default">' +
        '<img src="' + zhangEscape(item.url) + '" alt="' + zhangEscape(item.title || '我的作品') + '" loading="lazy">' +
        '<div class="zhang-art-card-copy"><strong>' + zhangEscape(item.title || '我的作品') + '</strong>' +
        '<span>' + (item.kind === 'aigc' ? 'AI 创作' : '手绘') + ' · ' + Number(item.likes || 0) + ' 喜欢</span>' +
        '<button class="zhang-text-link zhang-small" type="button" data-delete-artwork="' + Number(item.id) + '" style="color:#fffdf7;margin-top:4px">删除</button>' +
        '</div></article>'
    )
    .join('')
  host.querySelectorAll('[data-delete-artwork]').forEach((button) => {
    button.addEventListener('click', () => zhangProfileDeleteArtwork(Number(button.dataset.deleteArtwork)))
  })
}

async function zhangProfileDeleteArtwork(id) {
  const ok = await zhangConfirm('删除后不能恢复，确定删除这幅作品吗？', { danger: true, okText: '删除' })
  if (!ok) return
  try {
    await zhangApi('/artworks/' + id, { method: 'DELETE', auth: true })
    zhangProfileState.artworks = zhangProfileState.artworks.filter((item) => Number(item.id) !== id)
    zhangProfileRenderArtworks()
    zhangProfileRenderHead()
    zhangToast('作品已删除')
  } catch (error) {
    zhangToast(error.message, 'error')
  }
}

/* ============================================================
   3. 学习记录与图表
   ============================================================ */
function zhangProfileRenderLearning() {
  const summary = zhangProfileState.summary
  if (!summary) return
  const totals = summary.totals || {}
  document.getElementById('zhangLearningViews').textContent = String(totals.views || 0)
  document.getElementById('zhangLearningMinutes').textContent = String(totals.minutes || 0)
  document.getElementById('zhangLearningContents').textContent = String(totals.contents || 0)
  document.getElementById('zhangLearningArtworks').textContent = String(totals.artworks || 0)

  const categories = summary.categories || []
  document.getElementById('zhangLearningCategories').innerHTML = categories.length
    ? categories
        .map((item) => {
          const percent = item.total ? Math.round((item.read / item.total) * 100) : 0
          return (
            '<div><div class="zhang-row zhang-between zhang-small" style="margin-bottom:5px"><span>' + zhangEscape(item.name) + '</span><span class="zhang-muted">' + item.read + ' / ' + item.total + '</span></div>' +
            '<div class="zhang-progress"><div class="zhang-progress-bar" style="width:' + percent + '%"></div></div></div>'
          )
        })
        .join('')
    : '<p class="zhang-muted zhang-small">还没有路线进度。读一个故事后就会出现在这里。</p>'

  const recent = summary.recent || []
  document.getElementById('zhangLearningRecent').innerHTML = recent.length
    ? recent
        .map(
          (item) =>
            '<div class="zhang-side-item"><span class="zhang-avatar">' + zhangIcon('book') + '</span>' +
            '<span><strong>' + zhangEscape(item.title || item.page) + '</strong><span>' +
            zhangEscape(zhangFmtDateTime(item.created_at)) + ' · ' + Math.round(Number(item.duration_ms || 0) / 60000) + ' 分钟</span></span></div>'
        )
        .join('')
    : '<p class="zhang-muted zhang-small">还没有学习记录。</p>'
}

function zhangProfileRenderChart() {
  const host = document.getElementById('zhangLearningChart')
  const summary = zhangProfileState.summary
  if (!host || !summary) return
  if (!window.echarts) {
    host.innerHTML = '<p class="zhang-muted zhang-small">图表库未加载，学习数据仍可在上方查看。</p>'
    return
  }
  if (zhangProfileState.chart) {
    zhangProfileState.chart.resize()
    return
  }
  const days = summary.last7Days || []
  const labels = days.map((item) => item.date.slice(5))
  const values = days.map((item) => item.minutes)
  zhangProfileState.chart = window.echarts.init(host)
  zhangProfileState.chart.setOption({
    grid: { left: 40, right: 20, top: 24, bottom: 34 },
    tooltip: { trigger: 'axis', valueFormatter: (value) => value + ' 分钟' },
    xAxis: {
      type: 'category',
      data: labels,
      axisLine: { lineStyle: { color: '#c9bfa8' } },
      axisLabel: { color: '#7a8982' }
    },
    yAxis: {
      type: 'value',
      name: '分钟',
      nameTextStyle: { color: '#7a8982' },
      splitLine: { lineStyle: { color: 'rgba(29,42,38,.08)' } },
      axisLabel: { color: '#7a8982' }
    },
    series: [
      {
        type: 'line',
        smooth: true,
        symbolSize: 7,
        data: values,
        lineStyle: { color: '#2f7d63', width: 3 },
        itemStyle: { color: '#1f5c4a' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(47,125,99,.32)' },
              { offset: 1, color: 'rgba(47,125,99,.02)' }
            ]
          }
        }
      }
    ]
  })
}

/* ============================================================
   4. 设置
   ============================================================ */
function zhangProfileBindSettings() {
  document.getElementById('zhangProfileForm').addEventListener('submit', async (event) => {
    event.preventDefault()
    const nickname = document.getElementById('zhangProfileNickname').value.trim()
    const email = document.getElementById('zhangProfileEmail').value.trim()
    if (!nickname) {
      zhangToast('昵称不能为空', 'info')
      return
    }
    try {
      const data = await zhangApi('/auth/profile', { method: 'PUT', auth: true, body: { nickname, email } })
      zhangProfileState.user = data.user
      zhangSaveAuth(zhangGetToken(), data.user)
      zhangProfileRenderHead()
      zhangRenderUserChip()
      zhangToast('资料已更新')
    } catch (error) {
      zhangToast(error.message, 'error')
    }
  })

  document.getElementById('zhangPasswordForm').addEventListener('submit', async (event) => {
    event.preventDefault()
    const oldPassword = document.getElementById('zhangOldPassword').value
    const newPassword = document.getElementById('zhangNewPassword').value
    const confirm = document.getElementById('zhangConfirmPassword').value
    if (newPassword.length < 6 || newPassword.length > 32) {
      zhangToast('新密码长度需为 6–32 位', 'info')
      return
    }
    if (newPassword !== confirm) {
      zhangToast('两次输入的新密码不一致', 'info')
      return
    }
    try {
      await zhangApi('/auth/password', { method: 'PUT', auth: true, body: { oldPassword, newPassword } })
      event.target.reset()
      zhangToast('密码已修改，其他设备需要重新登录')
    } catch (error) {
      zhangToast(error.message, 'error')
    }
  })

  const reduce = document.getElementById('zhangReduceMotion')
  try {
    reduce.checked = localStorage.getItem('zhang_reduce_motion') === '1'
  } catch (error) {
    reduce.checked = false
  }
  reduce.addEventListener('change', () => {
    try {
      localStorage.setItem('zhang_reduce_motion', reduce.checked ? '1' : '0')
    } catch (error) {
      /* ignore */
    }
    document.body.classList.toggle('zhang-reduce-motion', reduce.checked)
  })

  document.getElementById('zhangClearLocal').addEventListener('click', async () => {
    const ok = await zhangConfirm('会删除本机收藏、草稿与阅读进度，不会删除服务端账号。确定吗？', { danger: true, okText: '清空' })
    if (!ok) return
    const keep = new Set(['zhang_token', 'zhang_user', 'zhang_reduce_motion'])
    const keys = []
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index)
      if (key && key.startsWith('zhang_') && !keep.has(key)) keys.push(key)
    }
    keys.forEach((key) => localStorage.removeItem(key))
    zhangToast('本机缓存已清空')
  })

  document.getElementById('zhangLogout').addEventListener('click', async () => {
    const ok = await zhangConfirm('确定要退出登录吗？', { okText: '退出' })
    if (!ok) return
    try {
      await zhangApi('/auth/logout', { method: 'POST', auth: true })
    } catch (error) {
      /* token 失效时也继续清除本机状态 */
    }
    zhangClearAuth()
    zhangToast('已退出登录')
    window.setTimeout(() => (location.href = 'index.html'), 500)
  })
}

/* ============================================================
   5. 标签切换
   ============================================================ */
function zhangProfileShowTab(name) {
  document.querySelectorAll('[data-profile-tab]').forEach((tab) => {
    const active = tab.dataset.profileTab === name
    tab.classList.toggle('is-active', active)
    tab.setAttribute('aria-selected', String(active))
  })
  document.querySelectorAll('[data-profile-pane]').forEach((pane) => {
    pane.hidden = pane.dataset.profilePane !== name
  })
  if (name === 'learning') {
    window.setTimeout(zhangProfileRenderChart, 60)
  }
}

/* ============================================================
   6. 初始化
   ============================================================ */
document.addEventListener('DOMContentLoaded', async () => {
  if (!zhangIsLoggedIn()) {
    location.href = 'login.html?returnTo=' + encodeURIComponent('profile.html')
    return
  }
  document.querySelectorAll('[data-profile-tab]').forEach((tab) => {
    tab.addEventListener('click', () => zhangProfileShowTab(tab.dataset.profileTab))
  })
  zhangProfileBindSettings()

  try {
    const [me, favorites, notes, artworks, summary] = await Promise.all([
      zhangApi('/auth/me', { timeout: 12000 }),
      zhangApi('/favorites', { auth: true, timeout: 12000 }),
      zhangApi('/notes', { auth: true, timeout: 12000 }),
      zhangApi('/artworks', { auth: true, params: { mine: 1, size: 12 }, timeout: 12000 }),
      zhangApi('/learning/summary', { auth: true, timeout: 12000 })
    ])
    zhangProfileState.user = me.user
    zhangProfileState.favorites = Array.isArray(favorites) ? favorites : []
    zhangProfileState.notes = Array.isArray(notes) ? notes : []
    zhangProfileState.artworks = (artworks && artworks.list) || []
    zhangProfileState.summary = summary
    zhangSaveAuth(zhangGetToken(), me.user)
    zhangProfileRenderHead()
    zhangProfileRenderFavorites()
    zhangProfileRenderNotes()
    zhangProfileRenderArtworks()
    zhangProfileRenderLearning()
    zhangProfileRenderOverview()
    const initialTab = zhangUrlParam('tab', 'overview')
    if (['overview', 'favorites', 'notes', 'artworks', 'learning', 'settings'].includes(initialTab)) {
      zhangProfileShowTab(initialTab)
    }
  } catch (error) {
    zhangToast('个人数据加载失败：' + error.message, 'error')
  }

  window.addEventListener('resize', zhangDebounce(() => {
    if (zhangProfileState.chart) zhangProfileState.chart.resize()
  }, 200))
})
