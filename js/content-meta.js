/*
  文件：js/content-meta.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-09
  说明：前后台共用课程互动数据校验，兼容旧双语字段和未编辑的扩展字段。
*/

function zhangMetaObject(zhangValue) {
  return !!zhangValue && typeof zhangValue === 'object' && !Array.isArray(zhangValue)
}

function zhangMergeMeta(zhangOriginal, zhangPatch) {
  return Object.fromEntries([...new Set([...Object.keys(zhangOriginal), ...Object.keys(zhangPatch)])].map(zhangKey => {
    const zhangValue = Object.hasOwn(zhangPatch, zhangKey) ? zhangPatch[zhangKey] : zhangOriginal[zhangKey]
    return [zhangKey, zhangMetaObject(zhangOriginal[zhangKey]) && zhangMetaObject(zhangValue)
      ? zhangMergeMeta(zhangOriginal[zhangKey], zhangValue) : zhangValue]
  }))
}

function zhangMetaTextValue(zhangValue) {
  return typeof zhangValue === 'string' ? zhangValue : (zhangValue && (zhangValue.zh || zhangValue.en)) || ''
}

function zhangValidateContentMeta(zhangPatch, zhangOriginal = {}) {
  if (!zhangMetaObject(zhangPatch)) return { error: '互动信息必须是对象' }
  const zhangMeta = zhangMergeMeta(zhangMetaObject(zhangOriginal) ? zhangOriginal : {}, zhangPatch)
  if (JSON.stringify(zhangMeta).length > 65536) return { error: '互动信息总长度不能超过 65536' }
  const zhangErrors = []
  function zhangCheckText(zhangValue, zhangLimit, zhangLabel, zhangRequired = false) {
    if (zhangValue === undefined || zhangValue === null) {
      if (zhangRequired) zhangErrors.push(zhangLabel + '不能为空')
      return
    }
    const zhangTexts = typeof zhangValue === 'string' ? [zhangValue]
      : zhangMetaObject(zhangValue) && ('zh' in zhangValue || 'en' in zhangValue)
        ? [zhangValue.zh, zhangValue.en].filter(zhangItem => zhangItem !== undefined) : null
    if (!zhangTexts || zhangTexts.some(zhangItem => typeof zhangItem !== 'string' || zhangItem.length > zhangLimit)) {
      zhangErrors.push(zhangLabel + '须为文字或双语文字，最多 ' + zhangLimit + ' 字')
    } else if (zhangRequired && !zhangTexts.some(zhangItem => zhangItem.trim())) zhangErrors.push(zhangLabel + '不能为空')
  }
  zhangCheckText(zhangMeta.question, 300, '互动问题')
  zhangCheckText(zhangMeta.reflection, 500, '反思问题')
  if (zhangMeta.keyword !== undefined && zhangMeta.keyword !== null) {
    if (!zhangMetaObject(zhangMeta.keyword)) zhangErrors.push('关键词必须是对象')
    else {
      zhangCheckText(zhangMeta.keyword.text, 60, '关键词')
      zhangCheckText(zhangMeta.keyword.pinyin, 100, '关键词拼音')
      zhangCheckText(zhangMeta.keyword.meaning, 500, '关键词解释')
    }
  }
  if (zhangMeta.options !== undefined) {
    if (!Array.isArray(zhangMeta.options) || zhangMeta.options.length > 6) zhangErrors.push('选项须为数组，最多 6 项')
    else {
      if (zhangMeta.options.length) zhangCheckText(zhangMeta.question, 300, '有选项时的互动问题', true)
      zhangMeta.options.forEach((zhangOption, zhangIndex) => {
        if (!zhangMetaObject(zhangOption)) return zhangErrors.push('选项 ' + (zhangIndex + 1) + ' 格式错误')
        zhangCheckText(zhangOption.text, 200, '选项 ' + (zhangIndex + 1) + ' 文字', true)
        zhangCheckText(zhangOption.feedback, 500, '选项 ' + (zhangIndex + 1) + ' 反馈', true)
        if (typeof zhangOption.helpful !== 'boolean') zhangErrors.push('选项的合理回应标记必须是布尔值')
      })
    }
  }
  if (zhangMeta.tasks !== undefined) {
    if (!Array.isArray(zhangMeta.tasks) || zhangMeta.tasks.length > 12) zhangErrors.push('任务须为数组，最多 12 项')
    else zhangMeta.tasks.forEach((zhangTask, zhangIndex) => zhangCheckText(zhangTask, 500, '任务 ' + (zhangIndex + 1), true))
  }
  if (zhangMeta.adaptation !== undefined && typeof zhangMeta.adaptation !== 'boolean') zhangErrors.push('现代创编标记必须是布尔值')
  return zhangErrors.length ? { error: zhangErrors[0] } : { meta: zhangMeta }
}

// 浏览器普通脚本与 Node ESM 均挂载同一组纯函数，避免两套规则不同步。
globalThis.ZHANG_CONTENT_META = Object.freeze({ zhangValidateContentMeta, zhangMetaTextValue })
