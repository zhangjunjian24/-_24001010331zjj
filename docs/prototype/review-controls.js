/*
  文件：docs/prototype/review-controls.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-09
  说明：本地原型切换与并排审阅，使用 DOM 文本节点，不依赖外部资源。
*/

const zhangReviewA = document.getElementById('zhangReviewSelectA')
const zhangReviewB = document.getElementById('zhangReviewSelectB')
const zhangReviewCompare = document.getElementById('zhangReviewCompare')

function zhangReviewElement(zhangTag, zhangText, zhangClass = '') {
  const zhangNode = document.createElement(zhangTag)
  zhangNode.textContent = zhangText
  if (zhangClass) zhangNode.className = zhangClass
  return zhangNode
}

function zhangReviewPane(zhangHost, zhangId) {
  const zhangItem = ZHANG_PROTOTYPES.find(zhangEntry => zhangEntry.id === zhangId) || ZHANG_PROTOTYPES[0]
  const zhangBody = zhangReviewElement('div', '', 'zhang-card-body')
  zhangBody.append(zhangReviewElement('h3', zhangItem.title), zhangReviewElement('p', '对应：' + zhangItem.page, 'zhang-small'),
    zhangReviewElement('p', '主要任务：' + zhangItem.task), zhangReviewElement('p', zhangItem.structure),
    zhangReviewElement('p', zhangItem.mobile, 'zhang-help'))
  const zhangLink = zhangReviewElement('a', '打开完整 SVG', 'zhang-btn zhang-btn--ghost zhang-btn--sm')
  zhangLink.href = zhangItem.src
  zhangLink.target = '_blank'
  zhangLink.rel = 'noopener'
  zhangBody.append(zhangLink)
  const zhangImage = document.createElement('img')
  zhangImage.src = zhangItem.src
  zhangImage.alt = zhangItem.title + '：' + zhangItem.structure
  zhangImage.width = 1440
  zhangImage.addEventListener('error', () => { document.getElementById('zhangReviewStatus').textContent = '原型加载失败，请保留 review.html 与 revision 文件夹的相对位置。' })
  zhangHost.replaceChildren(zhangBody, zhangImage)
}

function zhangReviewRender() {
  zhangReviewPane(document.getElementById('zhangReviewPaneA'), zhangReviewA.value)
  const zhangCompare = zhangReviewCompare.checked
  document.getElementById('zhangReviewPaneB').hidden = !zhangCompare
  document.getElementById('zhangReviewSecondField').hidden = !zhangCompare
  document.getElementById('zhangReviewPanes').className = zhangCompare ? 'zhang-grid zhang-grid--2' : ''
  if (zhangCompare) zhangReviewPane(document.getElementById('zhangReviewPaneB'), zhangReviewB.value)
  document.getElementById('zhangReviewStatus').textContent = zhangCompare ? '正在比较两稿；选择不同页面观察主体结构。' : '正在查看单稿；可打开完整 SVG 查看细节。'
}

for (const zhangItem of ZHANG_PROTOTYPES) {
  for (const zhangSelect of [zhangReviewA, zhangReviewB]) {
    const zhangOption = zhangReviewElement('option', zhangItem.title)
    zhangOption.value = zhangItem.id
    zhangSelect.append(zhangOption)
  }
  const zhangCard = zhangReviewElement('article', '', 'zhang-card zhang-card-body')
  zhangCard.append(zhangReviewElement('h3', zhangItem.title), zhangReviewElement('p', zhangItem.structure), zhangReviewElement('p', zhangItem.mobile, 'zhang-help'))
  const zhangButton = zhangReviewElement('button', '查看这稿', 'zhang-btn zhang-btn--sm')
  zhangButton.type = 'button'
  zhangButton.addEventListener('click', () => {
    zhangReviewA.value = zhangItem.id
    zhangReviewRender()
    zhangReviewA.focus()
  })
  zhangCard.append(zhangButton)
  document.getElementById('zhangReviewCards').append(zhangCard)
}
zhangReviewA.value = 'gallery'
zhangReviewB.value = 'notes'
for (const zhangControl of [zhangReviewA, zhangReviewB, zhangReviewCompare]) zhangControl.addEventListener('change', zhangReviewRender)
zhangReviewRender()
