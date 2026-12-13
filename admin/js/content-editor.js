/*
  文件：admin/js/content-editor.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-09
  说明：结构化互动表单，保留双语和扩展字段，提供选项及任务增删。
*/

let zhangMetaRowNumber = 0

function zhangEditorText(zhangOriginal, zhangValue) {
  if (zhangOriginal && typeof zhangOriginal === 'object' && !Array.isArray(zhangOriginal)) {
    return { ...zhangOriginal, zh: zhangValue }
  }
  return zhangValue
}

function zhangAddMetaRow(zhangKind, zhangOriginal) {
  const zhangHost = document.getElementById(zhangKind === 'option' ? 'zhangMetaOptions' : 'zhangMetaTasks')
  if (zhangHost.children.length >= (zhangKind === 'option' ? 6 : 12)) return zhangToast('已达到条目上限', 'info')
  const zhangId = 'zhangMetaRow' + ++zhangMetaRowNumber
  const zhangRow = document.createElement('div')
  zhangRow.className = 'zhang-meta-row'
  zhangRow.zhangOriginal = zhangOriginal
  const zhangText = ZHANG_CONTENT_META.zhangMetaTextValue(zhangKind === 'option' ? zhangOriginal?.text : zhangOriginal)
  zhangRow.innerHTML = '<div class="zhang-field"><label for="' + zhangId + 'Text">' + (zhangKind === 'option' ? '选项文字（最多 200 字）' : '任务内容（最多 500 字）') + '</label>' +
    '<textarea class="zhang-textarea" data-meta-text id="' + zhangId + 'Text" maxlength="' + (zhangKind === 'option' ? 200 : 500) + '" required>' + zhangEscape(zhangText) + '</textarea></div>' +
    (zhangKind === 'option' ? '<div class="zhang-field"><label for="' + zhangId + 'Feedback">选择后的反馈（最多 500 字）</label><textarea class="zhang-textarea" data-meta-feedback id="' + zhangId + 'Feedback" maxlength="500" required>' + zhangEscape(ZHANG_CONTENT_META.zhangMetaTextValue(zhangOriginal?.feedback)) + '</textarea></div>' +
      '<label class="zhang-check"><input type="checkbox" data-meta-helpful' + (zhangOriginal?.helpful ? ' checked' : '') + '>这是合理回应</label>' : '') +
    '<button class="zhang-btn zhang-btn--sm zhang-btn--ghost" type="button" data-meta-remove>删除此' + (zhangKind === 'option' ? '选项' : '任务') + '</button>'
  zhangHost.appendChild(zhangRow)
}

function zhangOpenMetaEditor(zhangMeta = {}) {
  const zhangEditor = document.getElementById('zhangContentMetaEditor')
  zhangEditor.zhangOriginal = zhangMeta
  for (const [zhangId, zhangValue] of Object.entries({
    zhangMetaQuestion: zhangMeta.question, zhangMetaReflection: zhangMeta.reflection,
    zhangMetaKeyword: zhangMeta.keyword?.text, zhangMetaPinyin: zhangMeta.keyword?.pinyin, zhangMetaMeaning: zhangMeta.keyword?.meaning
  })) document.getElementById(zhangId).value = ZHANG_CONTENT_META.zhangMetaTextValue(zhangValue)
  document.getElementById('zhangMetaAdaptation').checked = !!zhangMeta.adaptation
  document.getElementById('zhangMetaOptions').replaceChildren()
  document.getElementById('zhangMetaTasks').replaceChildren()
  for (const zhangOption of zhangMeta.options || []) zhangAddMetaRow('option', zhangOption)
  for (const zhangTask of zhangMeta.tasks || []) zhangAddMetaRow('task', zhangTask)
}

function zhangReadMetaEditor() {
  const zhangOriginal = document.getElementById('zhangContentMetaEditor').zhangOriginal || {}
  const zhangValue = zhangId => document.getElementById(zhangId).value.trim()
  const zhangMeta = {
    ...zhangOriginal,
    question: zhangEditorText(zhangOriginal.question, zhangValue('zhangMetaQuestion')),
    reflection: zhangEditorText(zhangOriginal.reflection, zhangValue('zhangMetaReflection')),
    adaptation: document.getElementById('zhangMetaAdaptation').checked,
    keyword: { ...zhangOriginal.keyword,
      text: zhangEditorText(zhangOriginal.keyword?.text, zhangValue('zhangMetaKeyword')),
      pinyin: zhangEditorText(zhangOriginal.keyword?.pinyin, zhangValue('zhangMetaPinyin')),
      meaning: zhangEditorText(zhangOriginal.keyword?.meaning, zhangValue('zhangMetaMeaning')) },
    options: [...document.getElementById('zhangMetaOptions').children].map(zhangRow => ({
      ...zhangRow.zhangOriginal,
      text: zhangEditorText(zhangRow.zhangOriginal?.text, zhangRow.querySelector('[data-meta-text]').value.trim()),
      feedback: zhangEditorText(zhangRow.zhangOriginal?.feedback, zhangRow.querySelector('[data-meta-feedback]').value.trim()),
      helpful: zhangRow.querySelector('[data-meta-helpful]').checked
    })),
    tasks: [...document.getElementById('zhangMetaTasks').children].map(zhangRow => zhangEditorText(zhangRow.zhangOriginal, zhangRow.querySelector('[data-meta-text]').value.trim()))
  }
  return ZHANG_CONTENT_META.zhangValidateContentMeta(zhangMeta)
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('zhangMetaAddOption').addEventListener('click', () => zhangAddMetaRow('option'))
  document.getElementById('zhangMetaAddTask').addEventListener('click', () => zhangAddMetaRow('task'))
  document.getElementById('zhangContentMetaEditor').addEventListener('click', zhangEvent => {
    const zhangRemove = zhangEvent.target.closest('[data-meta-remove]')
    if (zhangRemove) zhangRemove.closest('.zhang-meta-row').remove()
  })
})
