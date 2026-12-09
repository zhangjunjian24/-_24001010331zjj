import {freshObservations,restoreObservations,observationStatus,observationPayload} from './foxObservation.js'
const text = (zh, en) => ({ zh, en })

export const FOX_EXPEDITION_VERSION = 1
export const foxSource = {
  title: text('《山海经·南山经》· 青丘山记载', 'Shan Hai Jing · Southern Mountains · Qingqiu'),
  url: 'https://ctext.org/shan-hai-jing/nan-shan-jing/zh',
  quote: '有兽焉，其状如狐而九尾。',
  translation: text('那里有一种兽，样子像狐狸，却有九条尾巴。', 'There is a creature there, shaped like a fox, with nine tails.'),
  note: text('原句为古籍节选，简体字显示。英文和儿童解释为本项目译写；场景、线索与图鉴为现代创编。', 'An excerpt from the old text, shown in simplified Chinese. Translation and explanation are adapted for this project. The scene, clues, and field guide are modern creations.'),
}

export const foxClues = [
  { id: 'shape', icon: 'eye', number: '01', position: { left: '43%', top: '45%' }, title: text('它像谁？', 'What does it resemble?'), short: text('观察形态', 'Look at its shape'), quote: '其状如狐', pinyin: 'qí zhuàng rú hú', explanation: text('古籍先给出一个熟悉的参照：「形状像狐狸」。这是认识这个神话形象的一条文字线索。', 'The text starts with a familiar comparison: “shaped like a fox.” This is a written clue to the mythical creature.'), question: text('你先注意到了它的哪个部位？', 'Which part did you notice first?') },
  { id: 'tails', icon: 'spark', number: '02', position: { left: '86%', top: '65%' }, title: text('特别的尾巴', 'Extraordinary tails'), short: text('发现特别之处', 'Find what is unusual'), quote: '而九尾', pinyin: 'ér jiǔ wěi', explanation: text('「九尾」把熟悉的动物形态带进了想象世界。插画只是画家的表达；尾巴的数量要回到原文核对。', '“Nine tails” takes a familiar animal shape into an imagined world. An illustration is an artist’s interpretation; check the text for the number.'), question: text('文字里的「九」，怎样改变了你的想象？', 'How does the word “nine” change what you imagine?') },
  { id: 'book', icon: 'book', number: '03', position: { left: '21%', top: '76%' }, title: text('书页里的来历', 'A clue in an old book'), short: text('找到故事出处', 'Find the source'), quote: '青丘之山', pinyin: 'qīng qiū zhī shān', explanation: text('这段记载出自《山海经·南山经》的青丘山段落。这里的森林是为故事绘制的场景，不是青丘山的实景地图。', 'This passage appears in the Qingqiu section of the Southern Mountains. Our forest is a setting made for the story, not a geographical map of Qingqiu.'), question: text('知道故事来自哪里，能帮助你提出什么新问题？', 'What new question could you ask now that you know the source?') },
]

export const evidenceChoices = [
  { id: 'white', icon: 'quill', label: text('它全身是白色', 'Its fur is white'), detail: text('插画中的颜色', 'A color in the illustration') },
  { id: 'tails', icon: 'spark', label: text('它有九条尾巴', 'It has nine tails'), detail: text('原文中的数量', 'A number in the text') },
  { id: 'green', icon: 'leaf', label: text('它住在绿色森林', 'It lives in a green forest'), detail: text('画卷里的场景', 'A setting in our picture') },
  { id: 'shape', icon: 'eye', label: text('它的形状像狐狸', 'It is shaped like a fox'), detail: text('原文中的形态', 'A shape in the text') },
]

export const provenanceCategories = [
  { id: 'text', label: text('古书原句', 'Words from the old text'), explanation: text('从《山海经》中引用的话。', 'Words quoted from the Shan Hai Jing.') },
  { id: 'art', label: text('插画设计', 'A choice in the illustration'), explanation: text('这幅现代插画选择的颜色或画法。', 'A color or drawing choice in this modern illustration.') },
  { id: 'practice', label: text('观察建议', 'A real-world observation tip'), explanation: text('在现实中观察动物时的提醒。', 'Advice for watching real animals.') },
]
export const provenanceCards = [
  { id: 'nine', icon: 'book', original: foxSource.quote, text: text('有兽焉，其状如狐而九尾。', 'There is a creature there, shaped like a fox, with nine tails.'), meaning: foxSource.translation, category: 'text', feedback: text('这是《山海经·南山经》的节选，描写了像狐狸的样子和九条尾巴。', 'This excerpt from the Southern Mountains describes a fox-like shape and nine tails.'), hint: text('回看上一页的《山海经》短句，能找到这句话吗？', 'Look back at the old line on the previous page. Can you find these words?') },
  // Keep the stored card ID so existing answers remain readable.
  { id: 'guide', icon: 'quill', text: text('这幅插画给九尾狐画上了浅色毛发。', 'This illustration gives the fox light-colored fur.'), image: {src:'/images/round2/nine-tailed-fox-ai-v1.webp',alt:text('本次探险使用的浅色九尾狐现代插画', 'The modern illustration of a light-furred fox used in this adventure'),caption:text('回看这幅画：毛发用了什么颜色？', 'Look at the picture again. What color is the fur?')}, category: 'art', feedback: text('浅色毛发是这幅插画的设计。刚才读到的原句说“如狐”和“九尾”，没有说明毛色。', 'Light-colored fur is a choice in this illustration. The old line says fox-like and nine tails. It does not give a fur color.'), hint: text('看看图中的毛色，再读古籍短句：原句说了毛发的颜色吗？', 'Look at the fur in the picture, then read the old line. Does the line give a fur color?') },
  { id: 'distance', icon: 'eye', text: text('观察真实动物时，保持距离。', 'Watch real animals from a distance.'), category: 'practice', feedback: text('这是给现实观察的建议，提醒你给动物留出空间。', 'This is advice for a real observation. It reminds you to give animals space.'), hint: text('这句话是在描写形象，还是在提醒你怎样观察真实动物？', 'Does this describe an appearance, or give advice about watching real animals?') },
]

export const observationActions = [
  { id: 'window', icon: 'eye', title: text('窗边看两次', 'Look twice from a window'), body: text('选一个窗外对象，记录第一眼和再看一次的发现。', 'Choose something outside. Keep your first look and a closer look.') },
  { id: 'picture', icon: 'book', title: text('照片与神话对照', 'Compare a photo and a myth'), body: text('放入真实动物照片，与九尾狐插画并排比较同一个特征。', 'Add an animal photo. Compare one feature with the mythical fox.') },
  { id: 'outdoor', icon: 'leaf', title: text('出门前猜，回来后记', 'Predict, go out, then record'), body: text('和照顾者选一个地点，留下预测，再记录实际发现。', 'Choose a place with a caregiver. Make a prediction, then record what you find.') },
]

export const foxDesigns = [
  { id: 'mountains', color: '#426457', label: text('山的青绿', 'Mountain green'), meaning: text('我把山的颜色带进想象。', 'I bring the colors of mountains into my imagination.') },
  { id: 'water', color: '#537b91', label: text('水的青蓝', 'River blue'), meaning: text('水的颜色提醒我珍惜自然。', 'Water colors remind me to care for nature.') },
  { id: 'sun', color: '#b68445', label: text('日光的暖金', 'Sunlight gold'), meaning: text('我用日光的颜色表达温暖。', 'I use the color of sunlight to express warmth.') },
]

export function freshFoxDraft() {
  return { version: FOX_EXPEDITION_VERSION, sourceTaskVersion: 1, stage: 0, found: [], selectedClue: '', evidence: [], evidenceChecked: false, categories: {}, categoriesChecked: false, action: '', observations:freshObservations(), name: '', reflection: '', design: 'mountains', savedSignature: '' }
}
export function restoreFoxDraft(value) {
  const draft = freshFoxDraft()
  if (!value || value.version !== FOX_EXPEDITION_VERSION) return draft
  draft.sourceTaskVersion = value.sourceTaskVersion === 2 ? 2 : 1
  draft.found = foxClues.filter(c => Array.isArray(value.found) && value.found.includes(c.id)).map(c => c.id)
  draft.selectedClue = foxClues.some(c => c.id === value.selectedClue) ? value.selectedClue : ''
  draft.evidence = evidenceChoices.filter(c => Array.isArray(value.evidence) && value.evidence.includes(c.id)).map(c => c.id)
  draft.evidenceChecked = value.evidenceChecked === true && hasTextEvidence(draft)
  for (const card of provenanceCards) if (provenanceCategories.some(c => c.id === value.categories?.[card.id])) draft.categories[card.id] = value.categories[card.id]
  draft.categoriesChecked = value.categoriesChecked === true && hasProvenance(draft)
  draft.action = observationActions.some(a => a.id === value.action) ? value.action : ''
  draft.observations=restoreObservations(value.observations,draft.action)
  draft.name = typeof value.name === 'string' ? value.name.slice(0, 40) : ''
  draft.reflection = typeof value.reflection === 'string' ? value.reflection.slice(0, 1000) : ''
  draft.design = foxDesigns.some(d => d.id === value.design) ? value.design : draft.design
  draft.savedSignature = typeof value.savedSignature === 'string' ? value.savedSignature : ''
  draft.stage = Math.max(0, Math.min(Number.isInteger(value.stage) ? value.stage : 0, maxFoxStage(draft)))
  return draft
}
export function hasTextEvidence(draft) { return draft.evidence?.length === 2 && draft.evidence.includes('shape') && draft.evidence.includes('tails') }
export const sourceTaskCards = draft => draft.sourceTaskVersion === 2 ? provenanceCards.filter(c=>c.id!=='distance') : provenanceCards
export function hasProvenanceAnswers(draft) { return sourceTaskCards(draft).every(card => provenanceCategories.some(category => category.id === draft.categories?.[card.id])) }
export function hasProvenance(draft) { return sourceTaskCards(draft).every(c => draft.categories?.[c.id] === c.category) }
export function maxFoxStage(draft) {
  if (!foxClues.every(c => draft.found?.includes(c.id))) return 0
  if (!draft.evidenceChecked || !hasTextEvidence(draft)) return 1
  if (!draft.categoriesChecked || !hasProvenance(draft)) return 2
  return 3
}
export function foxReadyToSave(draft) { return maxFoxStage(draft) === 3 && !!draft.name?.trim() && !!draft.reflection?.trim() }
export function foxDraftSignature(draft) { const parts=[draft.name.trim(), draft.reflection.trim(), draft.design, draft.action];if(observationStatus(draft.action,draft.observations?.[draft.action])==='kept')parts.push(observationPayload(draft.action,draft.observations[draft.action]));return JSON.stringify(parts) }
