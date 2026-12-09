const b=(zh,en)=>({zh,en})
export const observationFields={
  window:[{key:'target',label:b('我在看什么？','What am I watching?')},{key:'first',label:b('第一眼，我看到了……','On my first look, I noticed…')},{key:'second',label:b('再看一次，我还发现……','On another look, I noticed…')}],
  picture:[{key:'animal',label:b('照片里是什么动物？','What animal is in the photo?')},{key:'real',label:b('真实动物的这个特征是……','In the real animal, this feature is…')},{key:'myth',label:b('九尾狐插画里的对应特征是……','In the fox illustration, this feature is…')}],
  outdoor:[{key:'place',label:b('我选择的观察地点','My observation place')},{key:'prediction',label:b('出发前，我猜会发现……','Before going, I think I may find…')},{key:'noticed',label:b('回来后，我实际发现……','After coming back, I actually noticed…')},{key:'care',label:b('我怎样给动植物留出空间？','How did I give plants and animals space?')}],
}
export function freshObservations(){return {
  window:{target:'',first:'',second:'',secondLook:false,keptSignature:'',deferred:false,legacyChoice:false},
  picture:{image:'',imageId:'',animal:'',real:'',myth:'',keptSignature:'',deferred:false,legacyChoice:false},
  outdoor:{place:'',prediction:'',noticed:'',care:'',returned:false,keptSignature:'',deferred:false,legacyChoice:false},
}}
export const validObservationImage=value=>typeof value==='string'&&value.length<=700000&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value)
export function observationPayload(action,data={}){
  if(!observationFields[action])return null
  const fields=Object.fromEntries(observationFields[action].map(f=>[f.key,typeof data[f.key]==='string'?data[f.key].trim().slice(0,500):'']))
  return {action,...fields,...(action==='picture'?{imageId:data.imageId||'',photoKeptLocally:validObservationImage(data.image)}:{})}
}
export function observationSignature(action,data){return JSON.stringify(observationPayload(action,data))}
export function observationReady(action,data){
  if(!data||!observationFields[action]||!observationFields[action].every(f=>typeof data[f.key]==='string'&&data[f.key].trim()))return false
  return action==='window'?data.secondLook===true:action==='outdoor'?data.returned===true:validObservationImage(data.image)&&!!data.imageId
}
export function observationStatus(action,data){
  if(!data||!observationFields[action])return 'draft'
  if(observationReady(action,data)&&data.keptSignature===observationSignature(action,data))return 'kept'
  return data.deferred?'deferred':data.legacyChoice?'legacy':'draft'
}
export function restoreObservations(raw,legacyAction=''){
  const result=freshObservations()
  for(const action of Object.keys(result)){
    const value=raw?.[action];if(!value||typeof value!=='object')continue
    for(const f of observationFields[action])if(typeof value[f.key]==='string')result[action][f.key]=value[f.key].slice(0,500)
    for(const key of ['deferred','legacyChoice','secondLook','returned'])if(key in result[action])result[action][key]=value[key]===true
    if(typeof value.keptSignature==='string'&&value.keptSignature.length<=8000)result[action].keptSignature=value.keptSignature
    if(action==='picture'&&validObservationImage(value.image)&&/^[-\w]{1,100}$/.test(value.imageId||'')){result.picture.image=value.image;result.picture.imageId=value.imageId}
  }
  if(!raw&&result[legacyAction])result[legacyAction].legacyChoice=true
  return result
}
