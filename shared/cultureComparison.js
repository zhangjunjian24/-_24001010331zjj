import { dualVolumes } from './dualVolumes.js'
import { validateExchange } from './creationJourney.js'

const b = (zh, en) => ({ zh, en })
export const cultureComparisonFields = [
  { id: 'before', label: b('我原来的想法', 'What I thought before'), placeholder: b('回想读之前，我以为……', 'Thinking back, before reading I thought…') },
  { id: 'perspective', label: b('我看见的另一种视角', 'Another perspective I noticed'), placeholder: b('另一则故事或同伴的回应让我看到……', 'The other story or a peer’s reply showed me…') },
  { id: 'understanding', label: b('我现在的理解或问题', 'What I think or wonder now'), placeholder: b('现在我发现……／我还想知道……', 'Now I notice… / I still wonder…') },
]
export const cultureComparisonVolumes = {
  mountains: { title: b('第一卷 · 走进山海', 'Volume I · Into Shanhai'), question: b('除了特别的外形，故事动物还可以怎样特别？', 'Beyond their appearance, what else can make story animals special?'), stories: ['qingqiu-fox', 'hunter-grateful-animals'], titles: [dualVolumes.mountains.chinaTitle, dualVolumes.mountains.title], unitId: 'tanzania-animals', peerUnits: ['fox-observe', 'mountain-create', 'tanzania-animals'], page: 'to-changes' },
  changes: { title: b('第二卷 · 看见变化', 'Volume II · Notice change'), question: b('情况变了，哪些线索帮助我重新判断？', 'When things change, which clues help me reconsider?'), stories: ['changing-clues', 'sungura-talking-house'], titles: [dualVolumes.changes.chinaTitle, dualVolumes.changes.title], unitId: 'tanzania-hare', peerUnits: ['lichun', 'keZhouQiuJian', 'tanzania-hare'], page: 'to-voices' },
  voices: { title: b('第三卷 · 听见彼此', 'Volume III · Hear each other'), question: b('理解别人和保护自己，可以怎样兼顾？', 'How can I consider others while looking after myself?'), stories: ['analects-boat', 'kima-na-papa'], titles: [b('《论语》启发的现代借船故事', 'A modern borrowing story inspired by the Analects'), b('猴子与鲨鱼', 'The Monkey and the Shark')], unitId: 'friend-boundaries', peerUnits: ['friend-boundaries'], page: 'practice' },
}
const text = (value, max = 600) => typeof value === 'string' ? value.slice(0, max) : ''
export const freshCultureComparison = () => ({ before: '', perspective: '', understanding: '', sourceId: 'stories' })
export function restoreCultureComparison(raw) {
  const draft = freshCultureComparison()
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return draft
  for (const { id } of cultureComparisonFields) draft[id] = text(raw[id])
  draft.sourceId = text(raw.sourceId, 100) || 'stories'
  return draft
}
export function culturePeerSources(responses, volume) {
  const config = cultureComparisonVolumes[volume]
  return (Array.isArray(responses) ? responses : []).filter(r => config?.peerUnits.includes(r?.unitId) && r.role === 'peer' && r.type === 'response' && validateExchange(r))
}
export function cultureComparisonPayload(draft, volume, responses = []) {
  const config = cultureComparisonVolumes[volume]
  if (!config) return null
  const fields = Object.fromEntries(cultureComparisonFields.map(({ id }) => [id, text(draft?.[id]).trim()]))
  if (Object.values(fields).some(value => !value)) return null
  let source = { kind: 'story-material' }
  if (draft.sourceId !== 'stories') {
    const reply = culturePeerSources(responses, volume).find(r => r.id === draft.sourceId)
    if (!reply) return null
    source = { kind: 'peer-response', id: reply.id, replyTo: reply.replyTo, method: reply.method, title: text(reply.title, 100), quote: reply.observation, question: reply.question }
  }
  return { recordType: 'culture-comparison', version: 1, volume, track: 'both', stories: [...config.stories], timing: 'retrospective', generation: 'template', ...fields, source, text: cultureComparisonFields.map(({ id }) => fields[id]).join('\n') }
}
export function isCultureComparison(value) {
  const config = cultureComparisonVolumes[value?.volume]
  if (!config || value.recordType !== 'culture-comparison' || value.version !== 1 || value.timing !== 'retrospective' || value.generation !== 'template') return false
  if (!cultureComparisonFields.every(({ id }) => typeof value[id] === 'string' && value[id].trim() && value[id].length <= 600)) return false
  if (!Array.isArray(value.stories) || JSON.stringify(value.stories) !== JSON.stringify(config.stories)) return false
  const source = value.source
  if (source?.kind === 'story-material') return true
  return source?.kind === 'peer-response' && validateExchange({ format: 'shanhai-cultural-letter', version: 1, type: 'response', id: source.id, replyTo: source.replyTo, role: 'peer', method: source.method, observation: source.quote, question: source.question })
}
export function cultureCardRecords(records) {
  return (Array.isArray(records) ? records : []).filter(r => r?.kind === 'reflection' && isCultureComparison(r.value) && r.unitId === cultureComparisonVolumes[r.value.volume].unitId).slice().reverse()
}
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]))
export function cultureCardFragment(card, english = false) {
  if (!isCultureComparison(card)) throw new Error('Invalid culture comparison card')
  const pick = value => value[english ? 'en' : 'zh'], t = (zh, en) => english ? en : zh
  const config = cultureComparisonVolumes[card.volume]
  return `<article class="culture-card" data-volume="${card.volume}"><header><small>${escape(pick(config.title))}</small><h2>${escape(t('我的文化对比卡', 'My cultural comparison card'))}</h2><p>${escape(pick(config.question))}</p></header><div class="culture-card-fields">${cultureComparisonFields.map(({ id, label }, index) => `<section class="culture-card-field culture-card-${id}"><span>0${index + 1}</span><h3>${escape(pick(label))}</h3><blockquote>${escape(card[id])}</blockquote></section>`).join('')}</div><footer><p>${escape(t('对照材料：', 'Stories compared: '))}${config.titles.map(title => escape(pick(title))).join(' × ')}</p><p>${escape(t('另一种视角的来源：', 'Source of the other perspective: '))}${escape(card.source.kind === 'peer-response' ? t('同伴原话 · 手动记录或文件交换', 'A peer’s words · Recorded or exchanged') : t('故事材料 · 我读后的理解', 'Story material · My interpretation'))}</p>${card.source.kind === 'peer-response' ? `<blockquote>${escape(card.source.quote)}</blockquote><p>${escape(card.source.question)}</p>${card.source.title ? `<p>${escape(t('对应作品：', 'Related work: '))}${escape(card.source.title)}</p>` : ''}` : ''}<small>${escape(t('第一栏是读后回想；三栏保留作者原话。', 'The first field is a reflection after reading. All three fields keep the author’s words.'))}</small></footer></article>`
}
export const cultureCardPrintStyle = `.culture-card{--accent:#365d4c;max-width:900px;margin:0 auto;border:1px solid #d9d2bc;border-radius:6px 20px 20px 6px;background:#fffcf2;color:#345447;overflow:hidden;box-shadow:5px 7px 0 #e5dfcd}.culture-card[data-volume=changes]{--accent:#365e68}.culture-card[data-volume=voices]{--accent:#80533e}.culture-card header{padding:24px 28px;border-bottom:1px solid #ded7c2;background:#f0eddf}.culture-card h2{color:var(--accent);font-size:28px;margin:8px 0 12px}.culture-card p{margin:8px 0;line-height:1.7}.culture-card-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.culture-card-field{margin:0;border:0;padding:24px 28px;min-width:0}.culture-card-field>span{font-size:13px;color:var(--accent)}.culture-card h3{font-size:18px;margin:8px 0 14px}.culture-card-perspective{border-left:1px solid #ded7c2}.culture-card-understanding{grid-column:1/-1;border-top:1px solid #ded7c2;background:#f1f3e8}.culture-card blockquote{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.8}.culture-card footer{padding:18px 28px;font-size:13px;color:#69715f}.culture-card footer blockquote{border-left:2px solid #c0b28b;padding-left:12px}.culture-card small{font-size:12px}@media(max-width:560px){.culture-card-fields{grid-template-columns:1fr}.culture-card-perspective{border-left:0;border-top:1px solid #ded7c2}.culture-card header,.culture-card-field,.culture-card footer{padding:18px}}@media print{.culture-card{box-shadow:none;max-width:none;break-before:page}.culture-card-field{break-inside:avoid}.culture-card h2,.culture-card h3{break-after:avoid}}`
export function cultureCardDocument(card, english = false) {
  return `<!doctype html><html lang="${english ? 'en' : 'zh-CN'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>${english ? 'My cultural comparison card' : '我的文化对比卡'}</title><style>body{margin:0;padding:28px;background:#f6f2e8;font:18px/1.7 Georgia,'Microsoft YaHei',serif}${cultureCardPrintStyle}@media print{body{padding:0;background:white}@page{margin:16mm}}</style></head><body>${cultureCardFragment(card, english)}</body></html>`
}
