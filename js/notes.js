/*
  文件：js/notes.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-11
  说明：发现笔记逻辑：文字/录音记录、搜索过滤、编辑、删除与本地草稿。
*/

const ZHANG_NOTE_DRAFT = 'zhang_note_draft'

function zhangNoteDraftKey() {
  const user = zhangGetUser()
  return ZHANG_NOTE_DRAFT + ':' + (user && (user.id || user.username) ? user.id || user.username : 'guest')
}

const zhangNotesState = {
  notes: [],
  filterKind: '',
  search: '',
  recorder: null,
  stream: null,
  chunks: [],
  blob: null,
  recording: false,
  timer: null,
  seconds: 0,
  editingId: null
  ,activeId: null
  ,dirty: false
}

function zhangNoteMarkDirty(value = true) {
  zhangNotesState.dirty = value
  const status = document.getElementById('zhangNoteSaveStatus')
  if (status) status.textContent = value ? '有未保存的修改，切换记录前请先保存。' : '当前记录已保存；文字草稿按账号保存在本机。'
}

/* ============================================================
   1. 录音
   ============================================================ */
function zhangNoteFormatTime(seconds) {
  const minute = String(Math.floor(seconds / 60)).padStart(2, '0')
  const second = String(seconds % 60).padStart(2, '0')
  return minute + ':' + second
}

function zhangNoteSetRecordingUi(recording) {
  const button = document.getElementById('zhangRecordBtn')
  const dot = document.getElementById('zhangRecDot')
  const status = document.getElementById('zhangRecStatus')
  const wave = document.getElementById('zhangRecWave')
  button.classList.toggle('zhang-btn--red', recording)
  button.innerHTML = recording
    ? zhangIcon('pause') + '停止录音'
    : zhangIcon('mic') + '开始录音'
  dot.classList.toggle('is-recording', recording)
  wave.classList.toggle('is-recording', recording)
  if (recording) status.textContent = '正在录音…'
  else if (zhangNotesState.blob) status.textContent = '录音已就绪，可以保存'
  else status.textContent = '准备就绪'
}

async function zhangNoteStartRecording() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
    zhangToast('这个浏览器不支持录音，请直接写文字笔记', 'info')
    return
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg', 'audio/mp4']
    const mimeType = types.find((type) => MediaRecorder.isTypeSupported(type)) || ''
    const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream)
    zhangNotesState.chunks = []
    zhangNotesState.stream = stream
    zhangNotesState.recorder = recorder
    zhangNotesState.recording = true
    zhangNotesState.seconds = 0
    zhangNotesState.blob = null
    zhangNotesState.timer = window.setInterval(() => {
      zhangNotesState.seconds += 1
      document.getElementById('zhangRecTimer').textContent = zhangNoteFormatTime(zhangNotesState.seconds)
      if (zhangNotesState.seconds >= 90) zhangNoteStopRecording()
    }, 1000)
    recorder.addEventListener('dataavailable', (event) => {
      if (event.data && event.data.size) zhangNotesState.chunks.push(event.data)
    })
    recorder.addEventListener('stop', () => {
      const blob = new Blob(zhangNotesState.chunks, { type: recorder.mimeType || 'audio/webm' })
      zhangNotesState.blob = blob
      const audio = document.getElementById('zhangRecAudio')
      audio.src = URL.createObjectURL(blob)
      audio.hidden = false
      if (zhangNotesState.timer) window.clearInterval(zhangNotesState.timer)
      zhangNotesState.timer = null
      zhangNotesState.recording = false
      if (zhangNotesState.stream) zhangNotesState.stream.getTracks().forEach((track) => track.stop())
      zhangNotesState.stream = null
      zhangNoteSetRecordingUi(false)
      zhangToast('录音完成，可以保存或重新录制', 'success')
    })
    recorder.start()
    zhangNoteSetRecordingUi(true)
  } catch (error) {
    zhangToast('无法使用麦克风：' + error.message, 'error')
    zhangNotesState.recording = false
    zhangNoteSetRecordingUi(false)
  }
}

function zhangNoteStopRecording() {
  if (zhangNotesState.recorder && zhangNotesState.recording) {
    zhangNotesState.recorder.stop()
  }
}

function zhangNoteResetRecorder() {
  zhangNotesState.blob = null
  zhangNotesState.chunks = []
  zhangNotesState.seconds = 0
  const audio = document.getElementById('zhangRecAudio')
  audio.hidden = true
  audio.removeAttribute('src')
  document.getElementById('zhangRecTimer').textContent = '00:00'
  zhangNoteSetRecordingUi(false)
}

/* ============================================================
   2. 保存 / 加载笔记
   ============================================================ */
async function zhangNoteSave() {
  const text = document.getElementById('zhangNoteText').value.trim()
  const contentId = Number(document.getElementById('zhangNoteContent').value) || null
  if (!text && !zhangNotesState.blob) {
    zhangToast('请写下或录下一段想法', 'info')
    return
  }
  const button = document.getElementById('zhangSaveNote')
  button.disabled = true
  button.textContent = '保存中…'
  try {
    if (zhangNotesState.blob) {
      const form = new FormData()
      form.append('audio', zhangNotesState.blob, 'note.webm')
      form.append('text', text)
      if (contentId) form.append('contentId', String(contentId))
      await zhangApi('/notes', { method: 'POST', auth: true, formData: form, timeout: 30000 })
    } else {
      await zhangApi('/notes', { method: 'POST', auth: true, body: { text, contentId } })
    }
    document.getElementById('zhangNoteText').value = ''
    try {
    localStorage.removeItem(zhangNoteDraftKey())
    } catch (error) {
      /* ignore */
    }
    zhangNoteResetRecorder()
    zhangNoteMarkDirty(false)
    zhangToast('笔记已保存')
    await zhangNoteLoad()
  } catch (error) {
    zhangToast(error.message, 'error')
  } finally {
    button.disabled = false
    button.textContent = '保存笔记'
  }
}

async function zhangNoteLoad() {
  const host = document.getElementById('zhangNoteList')
  host.innerHTML = '<p class="zhang-loading"><span class="zhang-spinner"></span>正在加载笔记…</p>'
  try {
    const data = await zhangApi('/notes', { auth: true, timeout: 15000 })
    zhangNotesState.notes = Array.isArray(data) ? data : []
    zhangNoteRender()
  } catch (error) {
    host.innerHTML = '<div class="zhang-empty">' + zhangIcon('cloud') + '<h3>笔记加载失败</h3><p>' + zhangEscape(error.message) + '</p><button class="zhang-btn zhang-btn--sm" type="button" id="zhangNotesRetry" style="margin-top:14px">重新加载</button></div>'
    const retry = document.getElementById('zhangNotesRetry')
    if (retry) retry.addEventListener('click', zhangNoteLoad)
  }
}

function zhangNoteRender() {
  const host = document.getElementById('zhangNoteList')
  const keyword = zhangNotesState.search.trim().toLowerCase()
  const list = zhangNotesState.notes.filter((note) => {
    if (zhangNotesState.filterKind === 'audio' && !note.audio_path) return false
    if (zhangNotesState.filterKind === 'text' && note.audio_path) return false
    const dateFilter = document.getElementById('zhangNoteDate')?.value || ''
    if (dateFilter && String(note.created_at || '').slice(0, 10) !== dateFilter) return false
    if (!keyword) return true
    return (
      String(note.text || '').toLowerCase().includes(keyword) ||
      String(note.content_title || '').toLowerCase().includes(keyword)
    )
  })
  document.getElementById('zhangNoteCount').textContent = '共 ' + zhangNotesState.notes.length + ' 条 · 显示 ' + list.length + ' 条'
  if (!list.length) {
    host.innerHTML = '<div class="zhang-empty">' + zhangIcon('mic') + '<h3>' + (zhangNotesState.notes.length ? '没有匹配的笔记' : '还没有笔记') + '</h3><p>' + (zhangNotesState.notes.length ? '换一个关键词试试。' : '写下或录下第一个发现吧。') + '</p></div>'
    return
  }
  host.innerHTML = list
    .map((note) => {
      const audio = note.audio_path
        ? '<audio class="zhang-note-audio" controls preload="none" src="' + zhangEscape(note.audio_path) + '"></audio>'
        : ''
      return (
        '<div class="zhang-note-card" data-note-id="' + Number(note.id) + '">' +
        '<span class="zhang-avatar">' + zhangIcon(note.audio_path ? 'mic' : 'book') + '</span>' +
        '<div class="zhang-note-body">' +
        '<p>' + zhangEscape(note.text || '（语音笔记）') + '</p>' +
        '<div class="zhang-note-meta">' +
        (note.content_title ? '<span>' + zhangEscape(note.content_title) + '</span>' : '<span>未关联故事</span>') +
        '<span>' + zhangEscape(zhangFmtDateTime(note.created_at)) + '</span>' +
        '</div>' + audio +
        '</div>' +
        '<div class="zhang-row" style="gap:4px;align-items:flex-start">' +
        '<button class="zhang-icon-btn" type="button" data-note-edit="' + Number(note.id) + '" aria-label="编辑笔记">' + zhangIcon('edit') + '</button>' +
        '<button class="zhang-icon-btn" type="button" data-note-delete="' + Number(note.id) + '" aria-label="删除笔记">' + zhangIcon('trash') + '</button>' +
        '</div></div>'
      )
    })
    .join('')

  host.querySelectorAll('[data-note-edit]').forEach((button) => {
    button.addEventListener('click', () => zhangNoteOpenEdit(Number(button.dataset.noteEdit)))
  })
  host.querySelectorAll('[data-note-delete]').forEach((button) => {
    button.addEventListener('click', () => zhangNoteDelete(Number(button.dataset.noteDelete)))
  })
  host.querySelectorAll('[data-note-id]').forEach((card) => {
    card.addEventListener('click', (event) => {
      if (!event.target.closest('button, audio')) zhangNoteSelect(Number(card.dataset.noteId))
    })
  })
}

async function zhangNoteSelect(id) {
  if (zhangNotesState.dirty && !(await zhangConfirm('当前记录还有未保存内容，确定切换吗？', { okText: '切换' }))) return
  const note = zhangNotesState.notes.find((item) => Number(item.id) === id)
  if (!note) return
  zhangNotesState.activeId = id
  document.getElementById('zhangNoteEditorTitle').textContent = '编辑记录'
  document.getElementById('zhangNoteText').value = note.text || ''
  document.getElementById('zhangNoteContent').value = note.content_id ? String(note.content_id) : ''
  zhangNoteResetRecorder()
  zhangNoteMarkDirty(false)
  document.querySelectorAll('[data-note-id]').forEach((item) => item.classList.toggle('is-active', Number(item.dataset.noteId) === id))
}

/* ============================================================
   3. 编辑与删除
   ============================================================ */
function zhangNoteOpenEdit(id) {
  const note = zhangNotesState.notes.find((item) => Number(item.id) === id)
  if (!note) return
  zhangNotesState.editingId = id
  document.getElementById('zhangNoteEditText').value = note.text || ''
  zhangOpenModal(document.getElementById('zhangNoteEditModal'))
}

async function zhangNoteSaveEdit() {
  const id = zhangNotesState.editingId
  const text = document.getElementById('zhangNoteEditText').value.trim()
  if (!id) return
  if (text.length < 1) {
    zhangToast('笔记内容不能为空', 'info')
    return
  }
  try {
    await zhangApi('/notes/' + id, { method: 'PUT', auth: true, body: { text } })
    zhangCloseModal(document.getElementById('zhangNoteEditModal'))
    zhangToast('笔记已更新')
    await zhangNoteLoad()
  } catch (error) {
    zhangToast(error.message, 'error')
  }
}

async function zhangNoteDelete(id) {
  const ok = await zhangConfirm('删除后不能恢复，确定要删除这条笔记吗？', { danger: true, okText: '删除' })
  if (!ok) return
  try {
    await zhangApi('/notes/' + id, { method: 'DELETE', auth: true })
    zhangToast('笔记已删除')
    await zhangNoteLoad()
  } catch (error) {
    zhangToast(error.message, 'error')
  }
}

/* ============================================================
   4. 关联故事选项
   ============================================================ */
async function zhangNoteLoadContentOptions() {
  const select = document.getElementById('zhangNoteContent')
  try {
    const data = await zhangApi('/contents', { params: { page: 1, size: 24, sort: 'new' }, timeout: 12000 })
    const list = (data && data.list) || []
    select.innerHTML =
      '<option value="">不关联具体故事</option>' +
      list.map((item) => '<option value="' + Number(item.id) + '">' + zhangEscape(item.title) + '</option>').join('')
  } catch (error) {
    select.innerHTML = '<option value="">不关联具体故事</option>'
  }
}

/* ============================================================
   5. 初始化
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  if (!zhangIsLoggedIn()) {
    location.href = 'login.html?returnTo=' + encodeURIComponent('notes.html')
    return
  }
  try {
    const draft = localStorage.getItem(zhangNoteDraftKey())
    if (draft) document.getElementById('zhangNoteText').value = draft
  } catch (error) {
    /* ignore */
  }

  document.getElementById('zhangNoteText').addEventListener('input', (event) => {
    try {
      localStorage.setItem(zhangNoteDraftKey(), event.target.value)
      zhangNoteMarkDirty(true)
    } catch (error) {
      /* ignore */
    }
  })
  document.getElementById('zhangRecordBtn').addEventListener('click', () => {
    if (zhangNotesState.recording) zhangNoteStopRecording()
    else zhangNoteStartRecording()
  })
  document.getElementById('zhangSaveNote').addEventListener('click', zhangNoteSave)
  document.getElementById('zhangNoteEditSave').addEventListener('click', zhangNoteSaveEdit)
  document.getElementById('zhangNewNote').addEventListener('click', async () => {
    if (zhangNotesState.dirty && !(await zhangConfirm('当前记录还有未保存内容，确定新建吗？', { okText: '新建' }))) return
    zhangNotesState.activeId = null
    document.getElementById('zhangNoteEditorTitle').textContent = '新建记录'
    document.getElementById('zhangNoteText').value = ''
    document.getElementById('zhangNoteContent').value = ''
    zhangNoteResetRecorder()
    zhangNoteMarkDirty(false)
  })

  const search = document.getElementById('zhangNoteSearch')
  search.addEventListener('input', zhangDebounce(() => {
    zhangNotesState.search = search.value
    zhangNoteRender()
  }, 220))
  document.getElementById('zhangNoteDate').addEventListener('change', zhangNoteRender)

  document.getElementById('zhangNoteTabs').addEventListener('click', (event) => {
    const button = event.target.closest('[data-kind]')
    if (!button) return
    document.querySelectorAll('#zhangNoteTabs [data-kind]').forEach((item) => item.classList.remove('is-active'))
    button.classList.add('is-active')
    zhangNotesState.filterKind = button.dataset.kind
    zhangNoteRender()
  })

  zhangNoteSetRecordingUi(false)
  zhangNoteLoadContentOptions()
  zhangNoteLoad()
})
