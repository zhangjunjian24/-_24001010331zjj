import {storyRecordLabel} from './thirdVolume.js'
import {cultureCardFragment,cultureCardPrintStyle,isCultureComparison} from './cultureComparison.js'
import {narrativeFragment} from './volumeNarrative.js'
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))
const imagePattern = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/

// A passive, standalone book. Only explicitly chosen fields cross this boundary.
export function personalBookHtml({english=false,sections=[],cultureCards=[],narratives=[],works=[],notes=[],responses=[],questions={},includeResponses=false}) {
  const t=(zh,en)=>english?en:zh
  const quote=text=>text?`<blockquote>${escape(text)}</blockquote>`:''
  const parts=sections.map(section=>`<section><h2>${escape(section.title)}</h2>${section.records.map(record=>{const label=storyRecordLabel(record.value);return (label?`<p>${escape(english?label.en:label.zh)}</p>`:'')+quote(record.value?.text)+(record.value?.audioPath?`<p>${escape(t('这条回应还保留了声音，可回平台试听。','This reply also includes audio. Listen to it in the platform.'))}</p>`:'')}).join('')}</section>`)
  for(const work of works){
    if(!imagePattern.test(work.image||''))throw new Error('A chosen image is missing or invalid')
    const meta=work.metadata||{}
    const expressionAttribution=meta.expressionMode==='caregiver'?`<p>${escape(t('陪伴者记录的作者原话','The author’s words, written by a caregiver'))}</p>`:''
    const replies=includeResponses?responses.filter(reply=>reply.replyTo==='work-'+work.id):[]
    parts.push(`<section class="work"><h2>${escape(meta.name||t('未命名作品','Untitled work'))}</h2><p>${escape(t('作品版本','Work version'))} ${escape(meta.revisionNumber||'')}</p><img src="${work.image}" alt="${escape(meta.name||t('我的画','My picture'))}"><h3>${escape(t('创作起点','Starting point'))}</h3>${meta.sourceKind==='free'?`<p>${escape(t('自由创作','A free drawing'))}</p>`:quote(meta.inspirationNote)}${expressionAttribution}${quote(meta.explanation)}${meta.changeNote?`<h3>${escape(t('我的修改说明','My note about changes'))}</h3>${quote(meta.changeNote)}`:''}${questions['reader-'+work.id]?.kept?`<h3>${escape(t('给读者的问题','A question for my reader'))}</h3>${quote(questions['reader-'+work.id].kept)}`:''}${replies.length?`<h3>${escape(t('对应这稿的回应','Replies to this version'))}</h3>${replies.map(reply=>`<p>${escape(reply.role==='self'?t('自我回看','Self-reflection'):t('读者原话','A reader’s words'))}</p>${quote(reply.observation)}${quote(reply.question)}`).join('')}`:''}</section>`)
  }
  parts.push(...cultureCards.filter(isCultureComparison).map(card=>cultureCardFragment(card,english)))
  parts.push(...narratives.map(value=>narrativeFragment(value,english)).filter(Boolean))
  if(notes.length)parts.push(`<section><h2>${escape(t('发现笔记','Discovery notes'))}</h2>${notes.map(note=>{const label=storyRecordLabel(note);return (label?`<p>${escape(english?label.en:label.zh)}</p>`:'')+quote(note.text_content)}).join('')}</section>`)
  return `<!doctype html><html lang="${english?'en':'zh-CN'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>${escape(t('我的山海发现之书','My book of discoveries'))}</title><style>body{margin:0 auto;padding:32px 24px;max-width:820px;color:#244b3e;background:#fcfaf4;font:18px/1.8 Georgia,'Microsoft YaHei',serif}h1{font-size:32px}h2{font-size:25px}h3{font-size:19px}section{margin:32px 0;padding-top:20px;border-top:1px solid #cbd5bf}blockquote{margin:12px 0;padding-left:16px;border-left:3px solid #a2b28e;white-space:pre-wrap;overflow-wrap:anywhere}img{display:block;max-width:100%;max-height:650px;height:auto;margin:20px auto}p{overflow-wrap:anywhere}footer{font-size:14px;color:#66735c;margin-top:40px}@media print{@page{margin:18mm}body{padding:0;background:white;font-size:12pt;max-width:none}h1,h2,h3{break-after:avoid}img,blockquote{break-inside:avoid}.work{break-before:page}footer{font-size:10pt}}${cultureCardPrintStyle}</style></head><body><h1>${escape(t('我的山海发现之书','My book of discoveries'))}</h1>${parts.join('')}<footer>${escape(t('这里只包含你选择的文字和图片；原话保留原语言。录音可在平台及原资源导出中查看。可用浏览器打印，保存为PDF。','This book contains your chosen words and images. Original words keep their language. Audio remains in the platform and original resource exports. Use your browser’s Print action to save a PDF.'))}</footer></body></html>`
}
