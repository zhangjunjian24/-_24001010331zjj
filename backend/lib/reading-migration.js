/*
  文件：backend/lib/reading-migration.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-13
  说明：旧阅读表补齐内容，移除撤销页并重排，保留其余页与非空编辑内容。
*/
import { zhangReadingContents } from '../../shared/reading-content.js'
import { readingPages as zhangReadingPages } from '../../shared/readingBook.js'

export function zhangMigrateReading(zhangDb) {
  const zhangColumns = zhangDb.prepare('PRAGMA table_info(zhang_reading_pages)').all()
  if (!zhangColumns.length) return
  zhangDb.exec('SAVEPOINT zhang_reading_migration')
  try {
    if (!zhangColumns.some(zhangColumn => zhangColumn.name === 'content_json')) {
      zhangDb.exec("ALTER TABLE zhang_reading_pages ADD COLUMN content_json TEXT NOT NULL DEFAULT '{}'")
    }
    const zhangUpdate = zhangDb.prepare("UPDATE zhang_reading_pages SET content_json = ?, part = CASE WHEN part = '' THEN ? ELSE part END WHERE id = ? AND (content_json = '{}' OR trim(content_json) = '')")
    for (const zhangPage of zhangReadingPages) {
      const zhangContent = zhangReadingContents[zhangPage.id]
      if (zhangContent) zhangUpdate.run(JSON.stringify(zhangContent), String(zhangPage.part ?? ''), zhangPage.id)
    }
    // 仅替换旧版固定文案；保留定制正文与用户记录。
    const zhangCorrections = new Map([
      ['图鉴分三栏：形象特点、证据来源、自己的设计。标明原句、插画、我的创作，让别人读懂。', zhangReadingContents['field-guide'].paragraphs[0]],
      ['完成三栏，再去画坊。', zhangReadingContents['field-guide'].action],
      ['画坊支持画笔、橡皮、撤销、下载与保存。绘图模型未接入，可以手绘，小书童能帮你整理想法。', zhangReadingContents.studio.paragraphs[1]]
    ])
    const zhangSave = zhangDb.prepare('UPDATE zhang_reading_pages SET content_json = ? WHERE id = ?')
    for (const zhangRow of zhangDb.prepare('SELECT id, content_json FROM zhang_reading_pages').all()) {
      let zhangContent
      try { zhangContent = JSON.parse(zhangRow.content_json) } catch { continue }
      if (!zhangContent || !Array.isArray(zhangContent.paragraphs)) continue
      zhangContent.paragraphs = zhangContent.paragraphs.map(zhangText => zhangCorrections.get(zhangText) || zhangText)
      zhangContent.action = zhangCorrections.get(zhangContent.action) || zhangContent.action
      if (zhangRow.id === 'sources' && zhangContent.goal === zhangReadingContents.sources.goal) {
        zhangContent.image = zhangReadingContents.sources.image
        zhangContent.imageAlt = zhangReadingContents.sources.imageAlt
      }
      if (zhangRow.id === 'inspiration' && zhangContent.goal === zhangReadingContents.inspiration.goal) zhangContent.summary = true
      const zhangJson = JSON.stringify(zhangContent)
      if (zhangJson !== zhangRow.content_json) zhangSave.run(zhangJson, zhangRow.id)
    }
    zhangDb.exec("DELETE FROM zhang_reading_pages WHERE id IN ('forest', 'to-changes')")
    const zhangSort = zhangDb.prepare('UPDATE zhang_reading_pages SET sort_order = ? WHERE id = ?')
    zhangReadingPages.forEach((zhangPage, zhangIndex) => zhangSort.run(zhangIndex + 1, zhangPage.id))
    zhangDb.exec('RELEASE zhang_reading_migration')
  } catch (zhangError) {
    zhangDb.exec('ROLLBACK TO zhang_reading_migration')
    zhangDb.exec('RELEASE zhang_reading_migration')
    throw zhangError
  }
}
