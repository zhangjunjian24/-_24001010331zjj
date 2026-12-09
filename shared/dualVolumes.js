const b = (zh, en) => ({ zh, en })

export const dualVolumes = {
  mountains: {
    pages: ['mountain', 'forest', 'old-text', 'sources', 'field-guide'],
    transition: 'to-changes', unitId: 'tanzania-animals', storyId: 'hunter-grateful-animals',
    chinaStoryId: 'qingqiu-fox',
    title: b('猎人与三只感恩的动物', 'The Hunter and the Three Grateful Animals'),
    chinaTitle: b('青丘九尾狐', 'The nine-tailed fox of Qingqiu'),
    theme: b('文字给线索，想象添细节', 'Written clues, imagined details'),
    question: b('两个故事怎样让动物变得特别？', 'How do the two stories make animals extraordinary?'),
    material: b('九尾狐的形态与九尾来自古句；另一则故事里的动物会说话，也会帮助人。', 'The fox-like form and nine tails come from the old line. Animals in the other tale speak and help a person.'),
    titles: [b('走进会说话的动物故事', 'Enter a story of speaking animals'), b('三只动物，留下什么线索？', 'What clues do the three animals leave?'), b('故事写了谁做什么？', 'Who does what in the story?'), b('哪些细节来自文字？', 'Which details come from the words?'), b('做一张我的故事动物卡', 'Make my story-animal card')],
    paragraphs: [
      b('年轻的猎人 Mvoo Laana 和母亲住在森林附近。他先后放走了落入陷阱的猿、蛇、老狮子和一个人。猿开口请求帮助，说将来或许也能帮到他。', 'A young hunter, Mvoo Laana, lived with his mother near a forest. He freed an ape, a snake, an old lion and a man from his traps. The ape spoke and asked for help, saying it might help him one day.'),
      b('后来，猎人在森林里迷路，又饿又累。猿带来了食物和水；老狮子也帮助他找到一顿食物；蛇送给他珍贵的礼物。', 'Later, the hunter became lost, hungry and tired. The ape brought food and water. The old lion helped him find another meal. The snake gave him precious gifts.'),
      b('可他曾经救过的那个人，却用不实的话诬告他。蛇后来出现，帮助人们澄清了事情。', 'But the man he had rescued made false accusations against him. The snake later appeared and helped people discover the truth.'),
      b('猎人的经历里，有帮助，也有误会与伤害。我们可以读清每个角色做过什么，再画出自己想象中的故事动物。', 'The hunter experienced help, misunderstanding and harm. We can look at what each character did, then draw the story animals as we imagine them.'),
    ],
    source: b('依据坦桑尼亚留学生提供的 Tanzanian_Folktales_Illustrated_Storybook(1).pdf 第3篇。材料标注为斯瓦希里故事 The Ape, the Snake, and the Lion 的改编。本页中英文为项目儿童版译写；场景、图形和任务由项目设计，不是传统原图或逐字原文。', 'Based on Story 3 in Tanzanian_Folktales_Illustrated_Storybook(1).pdf, supplied by a Tanzanian student. The material identifies it as an adaptation of the Swahili tale The Ape, the Snake, and the Lion. These child-friendly texts, scenes, shapes and activities are project adaptations, not a verbatim traditional text or historical illustration.'),
  },
  changes: {
    pages: ['garden', 'shadow', 'nature', 'boat', 'boat-words'],
    transition: 'to-voices', unitId: 'tanzania-hare', storyId: 'sungura-talking-house',
    chinaStoryId: 'changing-clues',
    title: b('聪明的兔子与会说话的房子', 'The Clever Hare and the Talking House'),
    chinaTitle: b('四季、日影与刻舟求剑', 'Seasons, shadows, and the boat and sword'),
    theme: b('看清线索，再想一想', 'Look at the clues, then think again'),
    question: b('记号、脚印和回应，分别能告诉我们什么？', 'What can a mark, footprints and a reply tell us?'),
    material: b('船上的记号跟着船走；兔子根据脚印与屋里的回应，重新判断屋内的情况。', 'The mark moves with the boat. The hare uses footprints and a reply to reconsider what is inside his house.'),
    titles: [b('兔子为什么没有马上进屋？', 'Why does the hare stop outside?'), b('门前的脚印，告诉了什么？', 'What do the footprints tell us?'), b('看见的，还是想到的？', 'Seen, or inferred?'), b('屋里是谁在回答？', 'Who answers from inside?'), b('我根据什么作出判断？', 'What supports my judgment?')],
    paragraphs: [
      b('森林里住着兔子 Sungura 和狮子 Simba。一天，狮子躲进兔子的房子，等他回来。', 'A hare named Sungura and a lion named Simba lived in a forest. One day, Simba hid inside the hare’s house and waited for him.'),
      b('兔子到了门前，发现狮子的脚印朝屋里去，却没有离开的脚印。他没有马上进去。', 'At the door, Sungura noticed lion footprints leading inside, but none leading out. He did not go straight in.'),
      b('他在屋外喊：“下午好，亲爱的房子！你今天为什么不跟我打招呼？”狮子以为房子平时真的会回答，便在屋里说：“下午好！”', 'Outside, he called, “Good afternoon, my dear house! Why aren’t you greeting me today?” Simba thought the house might really answer on other days, so he replied from inside, “Good afternoon!”'),
      b('兔子笑了：“我知道你在里面了，Simba！房子什么时候会说话了？”他随即跑开，避开了狮子。回答的是狮子，不是房子。', 'Sungura laughed. “I know you’re inside, Simba! Since when do houses talk?” He ran away from the lion. The lion had answered, not the house.'),
    ],
    source: b('依据坦桑尼亚留学生提供的 Tanzanian_Folktales_Illustrated_Storybook(1).pdf 第1篇。材料标注为斯瓦希里兔子与狮子故事的改编。本项目采用其中完整短篇，不包含独立长篇的偷蜜情节；中英文为儿童版译写，纸上回放和任务为项目创编。', 'Based on Story 1 in Tanzanian_Folktales_Illustrated_Storybook(1).pdf, supplied by a Tanzanian student and labeled as an adaptation of a Swahili hare-and-lion tale. This project uses the complete short tale, without the honey episodes of the longer version. The child-friendly wording, paper replay and activities are project adaptations.'),
  },
}

export const animalClues = [
  { id: 'ape', name: b('猿', 'Ape'), action: b('带来食物和水', 'Brings food and water'), quote: b('猿带来了食物和水。', 'The ape brought food and water.') },
  { id: 'snake', name: b('蛇', 'Snake'), action: b('送礼物，并帮助澄清', 'Gives gifts and helps reveal the truth'), quote: b('蛇送给他珍贵的礼物；后来出现，帮助人们澄清了事情。', 'The snake gave him precious gifts and later helped reveal the truth.') },
  { id: 'lion', name: b('老狮子', 'Old lion'), action: b('帮助找到一顿食物', 'Helps find another meal'), quote: b('老狮子帮助他找到一顿食物。', 'The old lion helped him find another meal.') },
]
export const hareClues = [
  { id: 'in', label: b('脚印朝哪里？', 'Where do the prints lead?'), text: b('材料写道：狮子的脚印朝屋里去。', 'The supplied story says the lion’s footprints lead inside.') },
  { id: 'out', label: b('有离开的脚印吗？', 'Are there prints leading out?'), text: b('材料写道：没有离开的脚印。这先让兔子产生怀疑，还不是所有情境下都成立的证明。', 'The story says there are no prints leading out. This makes the hare suspicious; it is not proof in every possible situation.') },
]
export const inferenceCards = [
  { id: 'prints', text: b('我看见脚印朝屋里去。', 'I see footprints leading inside.'), answer: 'seen' },
  { id: 'lion', text: b('狮子可能还在屋里。', 'The lion may still be inside.'), answer: 'thought' },
]
export const sourceCards = [
  { id: 'speaks', text: b('猿开口请求帮助。', 'The ape speaks and asks for help.'), answer: 'text' },
  { id: 'color', text: b('这幅示意图把猿画成了青绿色。', 'This diagram gives the ape a green color.'), answer: 'art' },
]
export const animalColors = ['#527765', '#6c829d', '#bb8d52']

export function dualVolumeForUnit(unitId) { return Object.keys(dualVolumes).find(id => dualVolumes[id].unitId === unitId) || '' }
export function freshDualVolume(volume, legacyPage = '') {
  const index = dualVolumes[volume].pages.indexOf(legacyPage)
  return { version: 1, track: 'china', trackPages: { china: Math.max(0, index), tanzania: 0 }, openedPages: { china: [], tanzania: [] }, tanzania: { found: [], matches: {}, sources: {}, inference: {}, prediction: '', replayed: false, insideOpened: false, animal: 'ape', color: animalColors[0], name: '', text: '', savedSignature: '', predictionSaved: '' }, comparison: { similar: '', different: '', savedSignature: '' } }
}
export function restoreDualVolume(raw, volume, legacyPage = '') {
  const state = freshDualVolume(volume, legacyPage)
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return state
  state.track = raw.track === 'tanzania' ? 'tanzania' : 'china'
  for (const track of ['china', 'tanzania']) {
    const page = raw.trackPages?.[track]
    if (Number.isInteger(page) && page >= 0 && page < 5) state.trackPages[track] = page
    state.openedPages[track] = [...new Set((Array.isArray(raw.openedPages?.[track]) ? raw.openedPages[track] : []).filter(i => Number.isInteger(i) && i >= 0 && i < 5))]
  }
  const line = raw.tanzania && typeof raw.tanzania === 'object' ? raw.tanzania : {}
  const text = (value, max = 1400) => typeof value === 'string' ? value.slice(0, max) : ''
  for (const key of ['prediction', 'name', 'text', 'savedSignature', 'predictionSaved']) state.tanzania[key] = text(line[key], key === 'name' ? 40 : key.includes('Signature') || key === 'predictionSaved' ? 5000 : 1400)
  state.tanzania.found = [...new Set((Array.isArray(line.found) ? line.found : []).filter(id => (volume === 'mountains' ? animalClues : hareClues).some(c => c.id === id)))]
  for (const key of ['replayed', 'insideOpened']) state.tanzania[key] = line[key] === true
  if (animalClues.some(c => c.id === line.animal)) state.tanzania.animal = line.animal
  if (animalColors.includes(line.color)) state.tanzania.color = line.color
  for (const animal of animalClues) if (animalClues.some(c => c.id === line.matches?.[animal.id])) state.tanzania.matches[animal.id] = line.matches[animal.id]
  for (const card of sourceCards) if (['text', 'art'].includes(line.sources?.[card.id])) state.tanzania.sources[card.id] = line.sources[card.id]
  for (const card of inferenceCards) if (['seen', 'thought'].includes(line.inference?.[card.id])) state.tanzania.inference[card.id] = line.inference[card.id]
  for (const key of ['similar', 'different', 'savedSignature']) state.comparison[key] = text(raw.comparison?.[key], key === 'savedSignature' ? 5000 : 1400)
  return state
}
export function openDualPage(state, track, index) {
  if (!['china', 'tanzania'].includes(track) || !Number.isInteger(index) || index < 0 || index > 4) return
  state.trackPages[track] = index
  if (!state.openedPages[track].includes(index)) state.openedPages[track].push(index)
}
export function tanzaniaPageReady(volume, index, line) {
  if (volume === 'mountains') {
    if (index === 1) return animalClues.every(c => line.found.includes(c.id))
    if (index === 2) return animalClues.every(c => line.matches[c.id] === c.id)
    if (index === 3) return sourceCards.every(c => line.sources[c.id] === c.answer)
  } else {
    if (index === 1) return hareClues.every(c => line.found.includes(c.id))
    if (index === 2) return inferenceCards.every(c => line.inference[c.id] === c.answer)
    if (index === 3) return line.replayed && line.insideOpened
  }
  return true
}
export function dualExpressionPayload(volume, line) {
  const config = dualVolumes[volume]
  return { text: line.text.trim(), volume, track: 'tanzania', storyId: config.storyId, recordType: volume === 'mountains' ? 'story-animal-card' : 'story-explanation', materialVersion: 1, sourceRef: `student-storybook:${volume === 'mountains' ? 3 : 1}`, ...(volume === 'mountains' ? { name: line.name.trim(), animal: line.animal, color: line.color } : { clues: [...line.found], replayed: line.replayed }) }
}
export function dualExpressionReady(volume, line) { return !!line.text.trim() && (volume === 'mountains' ? !!line.name.trim() && [1, 2, 3].every(i => tanzaniaPageReady(volume, i, line)) : [1, 2, 3].every(i => tanzaniaPageReady(volume, i, line))) }
export function dualComparisonReady(state, volume) {
  const chinaPage = volume === 'changes' ? 3 : 1
  return state.openedPages.china.includes(chinaPage) && state.openedPages.tanzania.includes(0) && !!(state.comparison.similar.trim() || state.comparison.different.trim())
}
export function dualComparisonPayload(state, volume) {
  const { similar, different } = state.comparison, config = dualVolumes[volume]
  return { text: [similar.trim(), different.trim()].filter(Boolean).join('\n'), similar: similar.trim(), different: different.trim(), volume, track: 'both', recordType: 'story-comparison', stories: [config.chinaStoryId, config.storyId], materialVersion: 1 }
}
export function latestDualResponse(records, volume) { return records.findLast(r => r.kind === 'reflection' && r.unitId === dualVolumes[volume].unitId && r.value?.storyId === dualVolumes[volume].storyId && ['story-animal-card', 'story-explanation'].includes(r.value.recordType)) || null }
export function dualRecordLabel(value) {
  const volume = value?.volume && dualVolumes[value.volume] ? value.volume : dualVolumeForUnit(value?.unitId) || Object.keys(dualVolumes).find(id => dualVolumes[id].storyId === value?.storyId)
  if (!volume) return null
  if (value?.recordType === 'story-comparison' || value?.track === 'both' || value?.storyTrack === 'both') return b(`${volume === 'mountains' ? '第一卷' : '第二卷'} · 两线对照`, `${volume === 'mountains' ? 'Volume I' : 'Volume II'} · Story comparison`)
  return b(`坦桑尼亚故事 · ${dualVolumes[volume].title.zh}`, `Tanzanian story · ${dualVolumes[volume].title.en}`)
}

// Reading materials have their own IDs; they are not extra completion-bearing courses.
export const readingStoryUnits = Object.entries(dualVolumes).map(([volume, config]) => ({
  id: config.unitId, module: volume === 'mountains' ? 'shanhaijing' : 'fables', readingOnly: true, readingVolume: volume,
  title: config.title, story: b(config.paragraphs.map(p => p.zh).join('\n'), config.paragraphs.map(p => p.en).join('\n')),
  detail: config.source, question: config.question, reflection: config.question,
  image: volume === 'mountains' ? '/images/storybook-refresh/hunter-animals-supplied-v1.webp' : '/images/storybook-refresh/hare-house-supplied-v1.webp',
  source: { title: config.title, note: config.source, url: '' },
  readPage: config.pages[0], tasks: [config.theme], options: [],
}))
