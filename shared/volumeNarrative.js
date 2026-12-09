import {cultureComparisonVolumes,cultureComparisonFields,cultureCardRecords} from './cultureComparison.js'
import {foxClues} from './foxExpedition.js'
import {animalClues,hareClues,latestDualResponse} from './dualVolumes.js'
import {friendshipChoices,tanzaniaFriendshipChoices} from './phaseTwo.js'
import {transitionRecords} from './readingTransitions.js'
import {latestStoryResponse} from './friendshipExperience.js'

export const narrativeVersion = 1
const pick = (value, locale) => value[locale === 'en' ? 'en' : 'zh']
const ids = (value, allowed) => allowed.filter(id => Array.isArray(value) && value.includes(id))
const id = value => typeof value === 'string' && /^[\w-]{1,100}$/.test(value)
const text = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max
const volumeConfig = volume => Object.hasOwn(cultureComparisonVolumes,volume) ? cultureComparisonVolumes[volume] : null

// Only enumerated activity choices travel to the model; unsaved writing and profile data do not.
export function normalizeNarrativeActivities(volume, raw = {}) {
  raw = raw && typeof raw === 'object' ? raw : {}
  if (volume === 'mountains') return {foxClues:ids(raw.foxClues,foxClues.map(c=>c.id)),animalClues:ids(raw.animalClues,animalClues.map(c=>c.id))}
  if (volume === 'changes') return {shadowTried:raw.shadowTried===true,boatMoved:raw.boatMoved===true,boatProbes:ids(raw.boatProbes,['mark','river']),hareClues:ids(raw.hareClues,hareClues.map(c=>c.id))}
  if (volume === 'voices') return {chinaSeen:ids(raw.chinaSeen,['lin','he']),tanzaniaSeen:ids(raw.tanzaniaSeen,['kima','papa']),chinaChoice:friendshipChoices.some(c=>c.id===raw.chinaChoice)?raw.chinaChoice:'',tanzaniaChoice:tanzaniaFriendshipChoices.some(c=>c.id===raw.tanzaniaChoice)?raw.tanzaniaChoice:''}
  return {}
}

export function narrativeSources(volume, locale, raw, records = []) {
  if (!volumeConfig(volume)) return []
  const en=locale==='en', activities=normalizeNarrativeActivities(volume,raw), sources=[]
  const action=(id,zh,english)=>sources.push({kind:'activity',id,text:en?english:zh})
  if(volume==='mountains') {
    for(const clue of foxClues.filter(c=>activities.foxClues.includes(c.id))) action('fox-'+clue.id,`你打开了“${clue.title.zh}”这条线索。`,`You opened the clue “${clue.title.en}.”`)
    for(const clue of animalClues.filter(c=>activities.animalClues.includes(c.id))) action('animal-'+clue.id,`你回看了${clue.name.zh}在故事中的行动。`,`You revisited the ${clue.name.en.toLowerCase()}'s actions in the story.`)
  } else if(volume==='changes') {
    if(activities.shadowTried) action('shadow','你移动过日影模型中的太阳。','You moved the sun in the shadow model.')
    if(activities.boatMoved) action('boat','你让船剑模型中的船向前移动。','You moved the boat forward in the boat-and-sword model.')
    for(const probe of activities.boatProbes) action('probe-'+probe,probe==='mark'?'你试过沿船上的记号找剑。':'你试过沿落水位置找剑。',probe==='mark'?'You tried looking by the mark on the boat.':'You tried looking at the falling point.')
    for(const clue of hareClues.filter(c=>activities.hareClues.includes(c.id))) action('hare-'+clue.id,`你查看了兔子故事中“${clue.label.zh}”的线索。`,`You checked the hare-story clue “${clue.label.en}”`)
  } else {
    const names={lin:['小林','Lin'],he:['小禾','Xiaohe'],kima:['Kima','Kima'],papa:['Papa','Papa']}
    for(const person of [...activities.chinaSeen,...activities.tanzaniaSeen]) action('voice-'+person,`你打开了${names[person][0]}的心声。`,`You opened ${names[person][1]}'s thoughts.`)
    for(const [track,choices,choice] of [['china',friendshipChoices,activities.chinaChoice],['tanzania',tanzaniaFriendshipChoices,activities.tanzaniaChoice]]) {
      const selected=choices.find(c=>c.id===choice)
      if(selected) action('reply-'+track,`你在${track==='china'?'借船':'猴子与鲨鱼'}故事中试过这样的回应：“${selected.text.zh}”`,`You tried this reply in ${track==='china'?'the borrowing story':'the Monkey and Shark'}: “${selected.text.en}”`)
    }
  }
  const saved=(Array.isArray(records)?records:[]).filter(r=>r?.kind==='reflection'&&id(r.id))
  const candidates=volume==='voices'
    ? [['中国故事中的回应','Reply to the Chinese story',latestStoryResponse(saved,'china')],['坦桑尼亚故事中的回应','Reply to the Tanzanian story',latestStoryResponse(saved,'tanzania')]]
    : [...transitionRecords(volume==='mountains'?'to-changes':'to-voices',saved).map(item=>[({guide:'我的图鉴',model:'模型发现',observation:'实际观察',explanation:'船剑解释'})[item.kind],({guide:'My field guide',model:'Model finding',observation:'Real observation',explanation:'Boat-and-sword explanation'})[item.kind],item.record]),['坦桑尼亚故事中的表达','My words about the Tanzanian story',latestDualResponse(saved,volume)]]
  const quote=(record,label,value,suffix='')=>{
    if(!record||typeof value!=='string'||!value.trim())return
    const full=value.trim()
    sources.push({kind:'saved-words',id:record.id+suffix,recordId:record.id,label,text:full.slice(0,240),excerpt:full.length>240})
  }
  for(const [zh,english,record] of candidates) quote(record,en?english:zh,record?.value?.text)
  const card=cultureCardRecords(saved).find(r=>r.value.volume===volume)
  if(card) for(const field of cultureComparisonFields) quote(card,(field.id==='before'?(en?'After-reading recollection · ':'读后回想 · '):'')+pick(field.label,locale),card.value[field.id],'-'+field.id)
  return sources
}

export function buildNarrativeContext({volume,locale='zh-CN',activities={},records=[]}) {
  const config=volumeConfig(volume)
  if(!config)return null
  locale=locale==='en'?'en':'zh-CN'
  const sources=narrativeSources(volume,locale,activities,records)
  if(!sources.length)return null
  return {volume,locale,sources,stories:[...config.stories]}
}

export function sameNarrativeSources(a,b) {
  return !!a&&!!b&&a.volume===b.volume&&a.locale===b.locale&&JSON.stringify(a.sources)===JSON.stringify(b.sources)
}

export function referenceNarrative(context) {
  const en=context.locale==='en',activities=context.sources.filter(s=>s.kind==='activity'),quotes=context.sources.filter(s=>s.kind==='saved-words')
  const parts=activities.slice(0,2).map(s=>s.text)
  if(quotes.length) {
    const source=quotes[0],excerpt=source.text.slice(0,en?180:70)+(source.text.length>(en?180:70)?'…':'')
    parts.push(en?`In “${source.label}”, you kept these words: “${excerpt}”`:`在“${source.label}”里，你留下了这样的话：“${excerpt}”`)
  }
  parts.push(en?'Looking back at these particular story clues and your words, what would you like to explore or ask next?':'回看这些具体的故事线索和自己的表达，你还想比较哪一个细节，或留下什么新问题？')
  return parts.join(en?' ':'')
}

export function narrativeSnapshot(context,{text:words,generation='reference',model='',reason='no-service'},now=new Date().toISOString()) {
  const value={recordType:'volume-narrative',version:narrativeVersion,promptVersion:1,volume:context.volume,locale:context.locale,stories:[...context.stories],generation,model:generation==='ai'?model:'',reason:generation==='ai'?'':reason,text:words,sources:JSON.parse(JSON.stringify(context.sources)),generatedAt:now}
  if(!isVolumeNarrative(value))throw new Error('Invalid volume narrative')
  return value
}

export function isVolumeNarrative(value) {
  const config=volumeConfig(value?.volume)
  if(!config||value.recordType!=='volume-narrative'||value.version!==1||value.promptVersion!==1||!['zh-CN','en'].includes(value.locale)||JSON.stringify(value.stories)!==JSON.stringify(config.stories))return false
  if(!['ai','reference'].includes(value.generation)||!text(value.text,1200)||typeof value.model!=='string'||value.model.length>100||!Number.isFinite(Date.parse(value.generatedAt)))return false
  if(value.generation==='ai' ? !value.model.trim()||value.reason!=='' : value.model!==''||!['no-service','service-unavailable','offline'].includes(value.reason))return false
  return Array.isArray(value.sources)&&value.sources.length>0&&value.sources.length<=16&&value.sources.every(s=>text(s.id,120)&&text(s.text,300)&&(s.kind==='activity'||s.kind==='saved-words'&&id(s.recordId)&&text(s.label,120)&&typeof s.excerpt==='boolean'))&&JSON.stringify(value).length<11000
}

export function narrativeRecords(records) {
  return (Array.isArray(records)?records:[]).filter(r=>r?.kind==='narrative'&&isVolumeNarrative(r.value)&&r.unitId===cultureComparisonVolumes[r.value.volume].unitId).slice().reverse()
}

export function narrativeLabel(value,english=false) {
  return value.generation==='ai'?(english?'AI-assisted narrative':'AI 辅助叙事'):(english?'Reference recap · Not AI-generated':'资料回顾 · 非 AI 生成')
}

const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function narrativeFragment(value,english=false) {
  if(!isVolumeNarrative(value))return ''
  const config=cultureComparisonVolumes[value.volume],t=(zh,en)=>english?en:zh
  return `<section class="volume-narrative"><p>${escape(pick(config.title,english?'en':'zh-CN'))}</p><h2>${escape(t('小书童 · 你的发现','Story guide · Your discoveries'))}</h2><p>${escape(narrativeLabel(value,english))}</p><blockquote>${escape(value.text)}</blockquote><p>${escape(t('你确认保留的辅助整理；孩子原话在原记录中单独保留。','An assisted recap you chose to keep. The child’s own words remain in their original records.'))}</p><details><summary>${escape(t('这段回顾的依据','Sources for this recap'))}</summary>${value.sources.map(s=>`<p>${escape(s.kind==='saved-words'?s.label+': ':'')}${escape(s.text)}${s.excerpt?'…':''}</p>`).join('')}</details></section>`
}
