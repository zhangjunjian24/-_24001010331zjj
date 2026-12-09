import {friendReady} from './phaseTwo.js'

export const storyTracks=['china']
export function validStoryAudio(value){
  return !!value && typeof value.noteId==='string' && value.noteId.length>0 && value.noteId.length<=100 && typeof value.path==='string' && /^\/uploads\/audio\/[a-zA-Z0-9-]+\.(webm|ogg|mp4|wav)$/.test(value.path)
}
export function storyExpressionReady(track,line,hasPendingAudio=false){
  return friendReady({...line,text:line.text?.trim() || (hasPendingAudio || validStoryAudio(line.audio)?'audio':'')})
}
export function storyResponsePayload(track,line){
  const value={text:line.text.trim(),perspectives:[...line.seen].sort(),response:line.choice}
  if(validStoryAudio(line.audio))Object.assign(value,{audioPath:line.audio.path,noteId:line.audio.noteId,expressionMode:'voice'})
  return value
}
export function storyWasOpened(draft,track){return draft.openedPages?.[track]?.includes(0)===true}
export function storyHasSavedResponse(line){return !!line.savedSignature}
export function latestStoryResponse(records,track){
  if(track && track!=='china')return null
  return records.findLast(record=>record.unitId==='friend-boundaries'&&record.kind==='reflection'&&record.value?.response&&Array.isArray(record.value.perspectives)&&record.value.perspectives.includes('lin')) || null
}
export function storyEntryPage(draft,track){
  const pages=draft.openedPages?.[track]||[]
  return ['friend-story','friend-voices','friend-reply','friend-words'][[0,1,2,3].find(index=>!pages.includes(index))??3]
}
