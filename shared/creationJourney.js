export const bi = (zh, en) => ({ zh, en })
export const revisionStages = [
  { id: 'sketch', title: bi('草图', 'Sketch') },
  { id: 'revision', title: bi('修改稿', 'Revision') },
  { id: 'final', title: bi('完成稿', 'Finished work') },
]
// Nature-inspired drawing materials. No claim that these simplified shapes reproduce an ancient ornament.
export const studioMotifs = [
  { id: 'mountain', icon: 'mountain', title: bi('山形', 'Mountain'), sourceUnit: 'mountain-create', origin: bi('《山海经》的山川描写启发', 'Inspired by mountain descriptions in the Shan Hai Jing'), context: bi('古籍写山川。本工作台把山的轮廓简化为可组合的形状，不是古代纹样摹本。', 'The classic describes mountains. This studio simplifies mountain outlines into shapes you can combine. They are not copies of ancient ornaments.'), question: bi('层叠的山，能成为谁的背、翅膀或家？', 'Could layered mountains become a back, a wing, or a home?') },
  { id: 'tails', icon: 'spark', title: bi('狐尾', 'Fox tail'), sourceUnit: 'fox-observe', origin: bi('《山海经·南山经》：“其状如狐而九尾”', 'Southern Mountains: a fox-like creature with nine tails'), context: bi('“如狐”和“九尾”有原文依据。颜色、姿态与性格留给你的现代创作。这里每次放置一条尾巴。', 'Fox-like form and nine tails come from the text. Color, pose, and personality are yours to invent. Each stamp adds one tail.'), question: bi('你的形象借用了哪一个特征？为什么？', 'Which feature does your design borrow, and why?') },
  { id: 'ripples', icon: 'sun', title: bi('水波', 'Ripples'), sourceUnit: 'mountain-create', origin: bi('水面的自然观察 · 现代图形', 'Observation of water · A modern shape'), context: bi('这组波线来自对水面起伏的简化，不指代某件古代文物，也没有固定的文化含义。你可以赋予它自己的意义。', 'These lines simplify moving water. They do not represent a particular ancient object or have one fixed cultural meaning. Give them a meaning of your own.'), question: bi('它让你想到流动、雨，还是一段当地经验？', 'Does it suggest flowing water, rain, or an experience near home?') },
  { id: 'leaf', icon: 'leaf', title: bi('叶形', 'Leaf'), sourceUnit: 'lichun', origin: bi('节气观察任务 · 自然形状的现代设计', 'A seasonal observation · A modern nature design'), context: bi('叶子与新芽可以成为自然观察的线索。这个图形不是所有地区、所有节气都会出现的植物。', 'Leaves and buds can be clues in nature. This shape does not describe every plant, place, or solar term.'), question: bi('你身边的叶子是什么颜色和形状？', 'What shapes and colors do leaves near you have?') },
]
export function freshScene() { return { strokes: [], stamps: [] } }
export function cleanScene(raw) {
  if (!raw || !Array.isArray(raw.strokes) || !Array.isArray(raw.stamps) || raw.strokes.length > 200 || raw.stamps.length > 40) return null
  const color = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)
  const number = n => Number.isFinite(n)
  if (JSON.stringify(raw).length > 100000) return null
  let count = 0
  for (const s of raw.strokes) {
    if (!color(s.color) || !number(s.width) || s.width < 1 || s.width > 40 || !Array.isArray(s.points) || !s.points.length) return null
    for (const p of s.points) { if (!Array.isArray(p) || p.length !== 2 || !p.every(number) || p[0] < 0 || p[0] > 900 || p[1] < 0 || p[1] > 600) return null; count++ }
  }
  if (count > 6000) return null
  for (const s of raw.stamps) if (!studioMotifs.some(m => m.id === s.motif) || !color(s.color) || ![s.x,s.y,s.scale,s.rotation].every(number) || s.x < 0 || s.x > 900 || s.y < 0 || s.y > 600 || s.scale < .3 || s.scale > 2.5 || Math.abs(s.rotation) > 360) return null
  return {strokes:raw.strokes.map(s=>({color:s.color,width:s.width,points:s.points.map(p=>[...p])})),stamps:raw.stamps.map(s=>({motif:s.motif,x:s.x,y:s.y,color:s.color,scale:s.scale,rotation:s.rotation}))}
}
export const sceneHasArt = scene => !!(scene?.strokes?.length || scene?.stamps?.length)
export function groupProjects(artworks) {
  const map = new Map()
  for (const work of artworks) {
    const key = work.metadata?.projectId || 'legacy-' + work.id
    if (!map.has(key)) map.set(key, { id: key, revisions: [] })
    map.get(key).revisions.push(work)
  }
  return [...map.values()].map(project => {
    project.revisions.sort((a,b) => (a.metadata?.revisionNumber || 0) - (b.metadata?.revisionNumber || 0) || a.created_at.localeCompare(b.created_at))
    project.latest = project.revisions.at(-1)
    project.final = [...project.revisions].reverse().find(w => w.metadata?.stage === 'final')
    return project
  }).sort((a,b) => b.latest.created_at.localeCompare(a.latest.created_at))
}
export function revisionSignature(d) { return JSON.stringify({ unitId:d.unitId, name:d.name?.trim()||'', explanation:d.explanation?.trim()||'', inspirationNote:d.inspirationNote?.trim()||'', inspirationEvidenceId:d.inspirationEvidenceId||'', sourceKind:d.sourceKind||'', expressionMode:d.expressionMode||'text', expressionNoteId:d.expressionNoteId||'', scene:d.scene, aiSource:d.aiSource || '', baseImage:d.baseImage || '', stage:d.stage, changeNote:d.changeNote?.trim()||'' }) }
export function canSaveRevision(d) {
  const art=sceneHasArt(d.scene)||d.aiSource||d.baseImage
  if(d.creationSchema!==4)return !!(d.name?.trim()&&d.explanation?.trim()&&d.inspirationNote?.trim()&&art&&revisionStages.some(s=>s.id===d.stage)&&(!d.parentId||d.changeNote?.trim()))
  const source=['free','material','record'].includes(d.sourceKind)&&(d.sourceKind==='free'?!d.unitId:!!d.unitId)&&(d.sourceKind!=='record'||!!d.inspirationEvidenceId)
  const expression=d.expressionMode==='audio'?validId(d.expressionNoteId):['text','caregiver'].includes(d.expressionMode)&&!!d.explanation?.trim()
  return !!(art&&source&&revisionStages.some(s=>s.id===d.stage)&&(d.stage!=='final'||d.name?.trim()&&expression))
}
export function validId(id) { return typeof id === 'string' && /^[\w-]{1,100}$/.test(id) }
const imagePattern = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/
export function validateExchange(raw) {
  if (!raw || raw.format !== 'shanhai-cultural-letter' || raw.version !== 1 || !validId(raw.id) || !['work','response'].includes(raw.type)) return false
  const text = (value,max,required=true) => typeof value === 'string' && value.length <= max && (!required || !!value.trim())
  if (raw.type === 'response') return validId(raw.replyTo) && text(raw.observation,1500) && text(raw.question,1000) && text(raw.method,80) && ['peer','self'].includes(raw.role)
  return validId(raw.projectId) && text(raw.unitId,100,false) && text(raw.title,100) && text(raw.explanation,2000) && text(raw.invitation,1000) && text(raw.image,7500000) && imagePattern.test(raw.image) && Array.isArray(raw.process) && raw.process.length <= 30 && raw.process.every(r => text(r.stage,30) && text(r.note,700,false))
}
export function normalizeExchange(raw) {
  if (!validateExchange(raw)) throw new Error('Invalid cultural letter')
  if (raw.type==='response') return {format:raw.format,version:1,type:'response',id:raw.id,replyTo:raw.replyTo,observation:raw.observation,question:raw.question,method:raw.method,role:raw.role}
  return {format:raw.format,version:1,type:'work',id:raw.id,projectId:raw.projectId,unitId:raw.unitId,title:raw.title,explanation:raw.explanation,invitation:raw.invitation,image:raw.image,process:raw.process.map(r=>({stage:r.stage,note:r.note}))}
}
export function buildProcess(project, evidence) {
  const first = project.revisions[0], meta = first.metadata || {}
  const exact = evidence.find(e => e.id === meta.inspirationEvidenceId)
  const result = []
  if (exact?.value?.text || meta.inspirationNote) result.push({ id:'inspiration-'+project.id, kind:'inspiration', text:exact?.value?.text || meta.inspirationNote, createdAt:exact?.createdAt || first.created_at, unitId:meta.unitId })
  for (const r of project.revisions) result.push({ id:r.id, kind:r.metadata?.stage || 'legacy', text:r.metadata?.changeNote || r.metadata?.explanation || '', explanation:r.metadata?.explanation || '', image:r.url, createdAt:r.created_at, unitId:r.metadata?.unitId })
  for (const e of evidence.filter(e => e.kind === 'letter' && e.value?.projectId === project.id)) result.push({ id:e.id, kind:'response', text:e.value.text, createdAt:e.createdAt, role:e.value.role, unitId:e.unitId })
  return result.sort((a,b) => a.createdAt.localeCompare(b.createdAt))
}
