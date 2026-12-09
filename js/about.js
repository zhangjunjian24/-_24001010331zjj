/*
  文件：js/about.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-07
  说明：关于页逻辑：加载七条路线与站点统计，绑定 FAQ 手风琴。
*/

function zhangAboutCategoryCard(item) {
  return (
    '<article class="zhang-card zhang-reveal is-in">' +
    '<div class="zhang-card-body">' +
    '<span class="zhang-pillar-icon">' + zhangIcon(item.icon || 'book', 'zhang-icon--lg') + '</span>' +
    '<h3 class="zhang-card-title" style="margin-top:14px">' + zhangEscape(item.name) + '</h3>' +
    '<p class="zhang-card-text">' + zhangEscape(item.description || '') + '</p>' +
    '<div class="zhang-card-foot">' +
    '<span class="zhang-tag zhang-tag--jade">' + Number(item.content_count || 0) + ' 条内容</span>' +
    '<a class="zhang-text-link" href="list.html?category=' + encodeURIComponent(item.slug) + '">进入路线 ' + zhangIcon('arrow-right') + '</a>' +
    '</div></div></article>'
  )
}

async function zhangAboutLoadData() {
  try {
    const [overview, categories] = await Promise.all([
      zhangApi('/overview', { timeout: 12000 }),
      zhangApi('/categories', { timeout: 12000 })
    ])
    if (overview) {
      const set = (id, value) => {
        const node = document.getElementById(id)
        if (node && Number.isFinite(Number(value))) node.textContent = String(value)
      }
      set('zhangAboutContents', overview.contents)
      set('zhangAboutCategoryCount', overview.categories)
      set('zhangAboutPages', overview.readingPages)
    }
    const host = document.getElementById('zhangAboutCategories')
    const list = Array.isArray(categories) ? categories : []
    host.innerHTML = list.length
      ? list.map(zhangAboutCategoryCard).join('')
      : '<div class="zhang-empty" style="grid-column:1/-1">' + zhangIcon('book') + '<h3>路线正在准备中</h3><p>请先运行 npm run db:init 初始化数据。</p></div>'
  } catch (error) {
    document.getElementById('zhangAboutCategories').innerHTML =
      '<div class="zhang-empty" style="grid-column:1/-1">' + zhangIcon('cloud') +
      '<h3>路线加载失败</h3><p>' + zhangEscape(error.message) + '</p></div>'
  }
}

function zhangAboutAccordion() {
  const buttons = document.querySelectorAll('#zhangFaq .zhang-acc-btn')
  buttons.forEach((button) => {
    const panel = button.nextElementSibling
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true'
      button.setAttribute('aria-expanded', String(open))
      panel.style.maxHeight = open ? panel.scrollHeight + 'px' : '0px'
    })
  })
  window.addEventListener('resize', zhangDebounce(() => {
    document.querySelectorAll('#zhangFaq .zhang-acc-btn[aria-expanded="true"]').forEach((button) => {
      const panel = button.nextElementSibling
      panel.style.maxHeight = panel.scrollHeight + 'px'
    })
  }, 200))
}

document.addEventListener('DOMContentLoaded', () => {
  zhangAboutLoadData()
  zhangAboutAccordion()
})
