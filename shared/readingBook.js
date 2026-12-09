import {dualVolumes} from './dualVolumes.js'
const bi = (zh, en) => ({ zh, en })
export const bookVersion = 1
export const volumes = [
  { id:'mountains', title:bi('第一卷 · 走进山海','Volume I · Into Shanhai'), subtitle:bi('青丘九尾狐与会说话的故事动物','The Qingqiu fox and speaking story animals'), image:'/images/round2/qingqiu-forest-ai-v1.webp', modules:['shanhaijing','qianziwen','stone-corridor'] },
  { id:'changes', title:bi('第二卷 · 看见变化','Volume II · Notice change'), subtitle:bi('四季、日影、船剑与兔子门前的线索','Seasons, shadows, a boat mark and clues at a hare’s door'), image:'/images/round2/seasons-garden-ai-v1.webp', modules:['jieqi','fables'] },
  { id:'voices', title:bi('第三卷 · 听见彼此','Volume III · Hear each other'), subtitle:bi('中国与坦桑尼亚故事里的体谅、选择与信任','Care, choice and trust in Chinese and Tanzanian stories'), image:'/images/round2/friendship-garden-ai-v1.webp', modules:['lunyu','dizigui'] },
  { id:'creation', title:bi('创作与收尾','Create & look back'), image:'/images/round2/mountain-hero-ai-v1.webp', modules:[] },
]
const page = (id,volume,title,en,unitId='',kind='reading',part=null) => ({id,volume,title:bi(title,en),unitId,kind,part})
export const readingPages = [
  page('mountain','mountains','「山」字，哪里像山峰？','Which parts of 山 resemble the peaks?'),
  page('forest','mountains','到青丘，找三条线索','Find three clues in Qingqiu','fox-observe','fox',0),
  page('old-text','mountains','古书写了九尾狐的哪些特点？','Which fox features does the text describe?','fox-observe','fox',1),
  page('sources','mountains','哪些特点来自原句，哪些来自插画？','Which details come from the text or the picture?','fox-observe','fox',2),
  page('field-guide','mountains','做一张自己的山海图鉴','Make your own Shanhai field guide','fox-observe','fox',3),
  page('to-changes','mountains','两则故事，怎样展开想象？','How do two stories open our imagination?','','transition'),
  page('garden','changes','世界变化时，我们怎样观察？','How can we notice a changing world?','lichun','seasons','garden'),
  page('shadow','changes','太阳升高，影子会怎样？','A higher sun. What about the shadow?','lichun','seasons','shadow'),
  page('nature','changes','模型发现与身边的自然','Model findings and nature near me','lichun','seasons','observation'),
  page('boat','changes','船走了，记号还管用吗？','The boat moved. Does the mark still help?','keZhouQiuJian','boat','stage'),
  page('boat-words','changes','记号失效之后','When the mark stops helping','keZhouQiuJian','boat','explanation'),
  page('to-voices','changes','两条线索，怎样帮助判断？','How do clues help us judge?','','transition'),
  page('friend-story','voices','朋友之间，怎样建立信任？','How is trust built between friends?','friend-boundaries','friend',0),
  page('friend-voices','voices','故事里的角色怎么想？','What are the characters thinking?','friend-boundaries','friend',1),
  page('friend-reply','voices','面对为难的选择，可以怎样回应？','How might we respond to a difficult choice?','friend-boundaries','friend',2),
  page('friend-words','voices','我怎样表达自己的想法？','How can I express what I think?','friend-boundaries','friend',3),
  page('practice','voices','两则故事，带来什么发现？','What can two stories help us discover?','friend-boundaries','practice'),
  page('inspiration','creation','选一个想留下的发现','Choose a discovery to keep','','inspiration'),
  page('studio','creation','把发现，画成我的一页','Draw a page of my own','','studio'),
  page('reader','creation','画面之外，还想说什么？','What else would you like to say?','','reader'),
  page('my-book','creation','我的山海发现之书','My book of discoveries','','personal'),
  page('next','creation','下一次好奇，从哪里开始？','Where will curiosity take me next?','','next'),
]
export const pageById = id => readingPages.find(p => p.id === id)
export function readingPageTitle(id,track='china'){const page=pageById(id),config=dualVolumes[page?.volume];return config&&track==='tanzania'&&config.pages.includes(id)?config.titles[config.pages.indexOf(id)]:page?.title}
// Interludes keep their own addresses without renumbering existing content pages.
export const contentPages = volumeId => readingPages.filter(p => p.volume === volumeId && p.kind !== 'transition')
export function freshReading() { return {version:bookVersion,current:'mountain',read:[],storyRead:[],positions:{},startedUnits:[],readUnits:[],selection:null,currentWorkId:'',updatedAt:''} }
export function restoreReading(raw) {
  const state = freshReading()
  if (!raw || typeof raw !== 'object') return state
  state.current = pageById(raw.current)?.id || state.current
  state.read = [...new Set((Array.isArray(raw.read)?raw.read:[]).filter(id=>pageById(id)))]
  state.storyRead = [...new Set((Array.isArray(raw.storyRead)?raw.storyRead:[]).filter(id=>typeof id==='string'&&id.endsWith(':tanzania')&&['mountains','changes'].includes(pageById(id.split(':')[0])?.volume)))]
  state.positions = Object.fromEntries(Object.entries(raw.positions || {}).filter(([id,v])=>{const [page,track,...rest]=id.split(':');return pageById(page)&&!rest.length&&(!track||['china','tanzania'].includes(track))&&Number.isFinite(v)&&v>=0}).map(([id,v])=>[id,Math.min(100000,v)]))
  for(const key of ['startedUnits','readUnits']) state[key]=[...new Set((Array.isArray(raw[key])?raw[key]:[]).filter(v=>typeof v==='string'&&v.length<100))]
  if(raw.selection && ['record','material','free'].includes(raw.selection.type)) state.selection={type:raw.selection.type,unitId:String(raw.selection.unitId||'').slice(0,100),evidenceId:String(raw.selection.evidenceId||'').slice(0,100)}
  state.currentWorkId=typeof raw.currentWorkId==='string'?raw.currentWorkId.slice(0,100):''
  state.updatedAt=typeof raw.updatedAt==='string'?raw.updatedAt:''
  return state
}
export function safeReadingReturn(value) { return typeof value==='string' && /^\/read\/[a-z-]+$/.test(value) && pageById(value.slice(6)) ? value : '' }
export function recommendNext(units, state, evidence=[]) {
  const read = new Set([...state.readUnits,...evidence.filter(r=>r.kind==='complete').map(r=>r.unitId)])
  for(const p of readingPages) if(state.read.includes(p.id)&&['field-guide','nature','boat-words','friend-words'].includes(p.id)) read.add(p.unitId)
  const available = units.filter(u=>!read.has(u.id))
  const unit = available.find(u=>state.startedUnits.includes(u.id)) || available.find(u=>u.id!=='keZhouQiuJian') || available[0]
  return unit ? {unit,continuing:state.startedUnits.includes(unit.id)||evidence.some(r=>r.unitId===unit.id)} : null
}
