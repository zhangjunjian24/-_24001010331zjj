/*
  文件：backend/seed.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-07
  说明：根据 shared 内容生成 SQLite 测试数据。运行 npm run db:init 可重建全部表与数据。
*/

import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { db, dbPath, zhangInitSchema, zhangResetSchema, zhangHasSeedData, zhangTableCount, zhangIsoDaysAgo, zhangNowIso } from './db.js'
import { zhangHashPassword } from './lib/password.js'
import { modules, units } from '../shared/courses.js'
import { volumes, readingPages } from '../shared/readingBook.js'

const ICONS = {
  shanhaijing: 'paw',
  jieqi: 'leaf',
  lunyu: 'heart',
  fables: 'book',
  qianziwen: 'character',
  dizigui: 'home',
  'stone-corridor': 'archive'
}

const AGE_RANGES = {
  shanhaijing: '6–10 岁',
  jieqi: '4–8 岁',
  lunyu: '7–12 岁',
  fables: '6–10 岁',
  qianziwen: '4–8 岁',
  dizigui: '4–8 岁',
  'stone-corridor': '7–12 岁'
}

const SKILLS = {
  shanhaijing: '观察力,自然科普,想象力',
  jieqi: '节气认知,民俗体验,自然观察',
  lunyu: '品德修养,语言表达,社交礼仪',
  fables: '阅读理解,成语积累,思辨能力',
  qianziwen: '识字,朗读,文化启蒙',
  dizigui: '品德启蒙,家庭礼仪,好习惯',
  'stone-corridor': '资料检索,证据意识,文化理解'
}

const FALLBACK_COVER = '/images/round2/mountain-hero-ai-v1.webp'

function text(value) {
  if (value === undefined || value === null) return ''
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  return value.zh || value.en || ''
}

function cover(value) {
  const raw = typeof value === 'string' && value ? value : FALLBACK_COVER
  return raw.replace(/\.png$/i, '.webp')
}

function summaryOf(value) {
  const full = text(value)
  return full.length > 140 ? full.slice(0, 140) + '…' : full
}

function contentCounts() {
  return {
    users: zhangTableCount('zhang_users'),
    categories: zhangTableCount('zhang_categories'),
    contents: zhangTableCount('zhang_contents'),
    comments: zhangTableCount('zhang_comments'),
    favorites: zhangTableCount('zhang_favorites'),
    notes: zhangTableCount('zhang_notes'),
    artworks: zhangTableCount('zhang_artworks'),
    learning: zhangTableCount('zhang_learning'),
    readingVolumes: zhangTableCount('zhang_reading_volumes'),
    readingPages: zhangTableCount('zhang_reading_pages')
  }
}

export function zhangSeedDatabase({ reset = false, ifEmpty = false, quiet = false } = {}) {
  if (reset) zhangResetSchema()
  else zhangInitSchema()

  if (ifEmpty && zhangHasSeedData()) {
    return { skipped: true, ...contentCounts() }
  }
  if (!reset && zhangHasSeedData()) {
    return { skipped: true, ...contentCounts() }
  }

  db.exec('BEGIN')
  try {
    const insertCategory = db.prepare(
      'INSERT INTO zhang_categories (name, slug, description, icon, sort_order) VALUES (?, ?, ?, ?, ?)'
    )
    const categoryIds = new Map()
    modules.forEach((module, index) => {
      const result = insertCategory.run(
        text(module.title),
        module.id,
        text(module.description),
        ICONS[module.id] || 'book',
        index + 1
      )
      categoryIds.set(module.id, Number(result.lastInsertRowid))
    })

    const insertContent = db.prepare(
      'INSERT INTO zhang_contents (category_id, slug, title, subtitle, summary, body, detail, classic, pinyin, cover, age_range, theme, skills, meta_json, source_title, source_url, views, likes, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    )
    const contentIds = []
    const categoryTitle = new Map(modules.map((module) => [module.id, text(module.title)]))
    units.forEach((unit, index) => {
      const categoryId = categoryIds.get(unit.module)
      if (!categoryId) return
      const keyword = unit.keyword && typeof unit.keyword === 'object' ? unit.keyword : null
      const meta = {
        keyword,
        question: unit.question || null,
        options: Array.isArray(unit.options) ? unit.options : [],
        tasks: Array.isArray(unit.tasks) ? unit.tasks : [],
        reflection: unit.reflection || null,
        source: unit.source || null,
        adaptation: !!unit.adaptation
      }
      const createdAt = zhangIsoDaysAgo(index % 30, 9 + (index % 8))
      const result = insertContent.run(
        categoryId,
        unit.id,
        text(unit.title),
        text(unit.title && unit.title.en),
        summaryOf(unit.story),
        text(unit.story),
        text(unit.detail),
        unit.classic || '',
        keyword && typeof keyword.pinyin === 'string' ? keyword.pinyin : '',
        cover(unit.image),
        AGE_RANGES[unit.module] || '6–10 岁',
        categoryTitle.get(unit.module) || '传统文化',
        SKILLS[unit.module] || '阅读,观察,表达',
        JSON.stringify(meta),
        text(unit.source && unit.source.title),
        (unit.source && unit.source.url) || '',
        120 + ((index * 37) % 900),
        8 + ((index * 13) % 80),
        1,
        createdAt,
        createdAt
      )
      contentIds.push(Number(result.lastInsertRowid))
    })

    const insertVolume = db.prepare(
      'INSERT INTO zhang_reading_volumes (id, title, title_en, subtitle, subtitle_en, cover, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
    volumes.forEach((volume, index) => {
      insertVolume.run(
        volume.id,
        text(volume.title),
        text(volume.title && volume.title.en),
        text(volume.subtitle),
        text(volume.subtitle && volume.subtitle.en),
        cover(volume.image),
        index + 1
      )
    })

    const insertPage = db.prepare(
      'INSERT INTO zhang_reading_pages (id, volume_id, title, title_en, unit_id, kind, part, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    )
    readingPages.forEach((page, index) => {
      insertPage.run(
        page.id,
        page.volume,
        text(page.title),
        text(page.title && page.title.en),
        page.unitId || '',
        page.kind || 'reading',
        page.part || '',
        index + 1
      )
    })

    const insertUser = db.prepare(
      'INSERT INTO zhang_users (username, password_hash, nickname, email, role, status, avatar, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    )
    const seedUsers = [
      ['admin', 'admin123', '山长', 'admin@example.com', 'admin', 0],
      ['demo', 'demo123', '小读者', 'demo@example.com', 'user', 3],
      ['xiaohe', 'xiaohe123', '小禾', '', 'user', 5],
      ['linlaoshi', 'lin123456', '林老师', '', 'user', 12],
      ['zhangtongxue', 'zhang123', '张同学', '', 'user', 18]
    ]
    const userIds = new Map()
    seedUsers.forEach(([username, password, nickname, email, role, days]) => {
      const result = insertUser.run(
        username,
        zhangHashPassword(password),
        nickname,
        email,
        role,
        1,
        '',
        zhangIsoDaysAgo(days, 8)
      )
      userIds.set(username, Number(result.lastInsertRowid))
    })

    const commentBodies = [
      '读完这一页，我想去窗边看看真正的树叶。',
      '原来神话里的九尾狐不是现实动物，观察的时候要保持距离。',
      '我喜欢“己所不欲，勿施于人”这句话，也想试着尊重朋友的选择。',
      '刻舟求剑提醒我，情况变了就要换一种方法。',
      '我把这一页的想法画下来了，准备带到画坊继续创作。',
      '小书童讲得很清楚，我还想问一个关于节气的问题。',
      '这个任务可以在家里完成，我打算和家人一起做。',
      '读完之后，我更想了解古人是怎样记录山川的。'
    ]
    const insertComment = db.prepare(
      'INSERT INTO zhang_comments (content_id, user_id, username, body, rating, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
    const commenters = ['demo', 'xiaohe', 'zhangtongxue', 'linlaoshi']
    contentIds.slice(0, 14).forEach((contentId, index) => {
      for (let n = 0; n < 2; n += 1) {
        const username = commenters[(index + n) % commenters.length]
        insertComment.run(
          contentId,
          userIds.get(username),
          seedUsers.find((item) => item[0] === username)[2],
          commentBodies[(index * 2 + n) % commentBodies.length],
          4 + ((index + n) % 2),
          1,
          zhangIsoDaysAgo((index + n) % 7, 11 + n)
        )
      }
    })

    const insertFavorite = db.prepare(
      'INSERT OR IGNORE INTO zhang_favorites (user_id, content_id, created_at) VALUES (?, ?, ?)'
    )
    const demoId = userIds.get('demo')
    contentIds.slice(0, 8).forEach((contentId, index) => {
      if (index % 2 === 0) insertFavorite.run(demoId, contentId, zhangIsoDaysAgo(index, 15))
    })

    const insertNote = db.prepare(
      'INSERT INTO zhang_notes (user_id, content_id, text, audio_path, created_at) VALUES (?, ?, ?, ?, ?)'
    )
    const noteTexts = [
      '我想把九尾狐画成一只安静观察森林的小狐狸，而不是会抓小动物的狐狸。',
      '立春这天，我在窗边找到一片新叶子，颜色比冬天浅。',
      '“己所不欲，勿施于人”可以用于借东西：先问一问朋友愿不愿意。'
    ]
    noteTexts.forEach((value, index) => {
      insertNote.run(demoId, contentIds[index] || null, value, '', zhangIsoDaysAgo(index, 16))
    })

    const insertArtwork = db.prepare(
      'INSERT INTO zhang_artworks (user_id, title, prompt, image_path, kind, likes, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    )
    const artworks = [
      ['我的九尾狐伙伴', '青丘森林里一只安静的小狐狸', '/images/round5/voices-drawing-ai-v1.webp', 'handdraw', 12],
      ['会说话的小船', '一艘在河上旅行的小木船', '/images/round5/voices-boat-ai-v1.webp', 'aigc', 9],
      ['山谷里的回声', '青绿山水之间传来回声', '/images/round5/voices-drawing-ai-v2.webp', 'aigc', 18],
      ['读信的孩子', '一个坐在窗前读信的孩子', '/images/storybook-refresh/reader-paper-ai-v1.webp', 'handdraw', 7],
      ['河边的树', '小河旁的一棵树和一只小鸟', '/images/storybook-refresh/boat-river-ai-v1.webp', 'aigc', 15],
      ['兔子门前的线索', '雪地里的脚印和一间小房子', '/images/storybook-refresh/hare-house-outside-ai-v1.webp', 'handdraw', 11]
    ]
    artworks.forEach(([title, prompt, imagePath, kind, likes], index) => {
      insertArtwork.run(demoId, title, prompt, imagePath, kind, likes, 1, zhangIsoDaysAgo(index, 17))
    })

    const insertLearning = db.prepare(
      'INSERT INTO zhang_learning (user_id, action, page, title, content_id, duration_ms, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
    const learningPages = [
      ['index.html', '首页'],
      ['list.html', '全部课程'],
      ['detail.html?id=1', '九尾狐 · 山林观察员'],
      ['reading.html', '发现之书'],
      ['studio.html', '奇幻画坊']
    ]
    const learners = ['demo', 'xiaohe', 'zhangtongxue']
    for (let day = 0; day < 7; day += 1) {
      learners.forEach((username, learnerIndex) => {
        const [page, title] = learningPages[(day + learnerIndex) % learningPages.length]
        insertLearning.run(
          userIds.get(username),
          'page_view',
          page,
          title,
          contentIds[(day + learnerIndex) % contentIds.length] || null,
          90000 + day * 18000 + learnerIndex * 26000,
          zhangIsoDaysAgo(day, 9 + learnerIndex)
        )
      })
    }
    insertLearning.run(null, 'page_view', 'index.html', '首页', null, 45000, zhangIsoDaysAgo(0, 8))

    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }

  const counts = contentCounts()
  if (!quiet) {
    console.log('Seed complete:', JSON.stringify(counts))
    console.log('Database:', dbPath)
  }
  return counts
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const reset = process.argv.includes('--reset')
  const result = zhangSeedDatabase({ reset })
  if (result.skipped) {
    console.log('Seed skipped: data already exists. Use npm run db:init to rebuild.')
    console.log(JSON.stringify(result))
  }
  console.log('Seed finished at', zhangNowIso())
}
