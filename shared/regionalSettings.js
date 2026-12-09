export const numberLocales = ['zh-CN','en-GB','en-US','en-SG','en-AU']
export const timeZones = ['device','Asia/Shanghai','Asia/Singapore','Asia/Tokyo','Europe/London','Europe/Paris','America/New_York','America/Los_Angeles','Australia/Sydney','Pacific/Auckland','UTC']
export function regionalDefaults(input={}) {
  return {formatLocale:numberLocales.includes(input.formatLocale)?input.formatLocale:'auto',timeZone:timeZones.includes(input.timeZone)?input.timeZone:'device',hourCycle:['auto','h12','h23'].includes(input.hourCycle)?input.hourCycle:'auto',speechLocale:['auto','zh-CN','en-US','en-GB','en-AU'].includes(input.speechLocale)?input.speechLocale:'auto',speechRate:[.7,.85,1].includes(input.speechRate)?input.speechRate:.85}
}
export function resolvedRegion(settings={},device={}) {
  const safe=regionalDefaults(settings)
  const locale=safe.formatLocale==='auto'?(settings.locale==='en'?'en-GB':'zh-CN'):safe.formatLocale
  let timeZone=safe.timeZone==='device'?(device.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'):safe.timeZone
  try {new Intl.DateTimeFormat(locale,{timeZone})}catch {timeZone='UTC'}
  return {locale,timeZone,hourCycle:safe.hourCycle}
}
export function dateForRegion(value,settings={},options={}) {
  if(value===null || value===undefined || value==='')return ''
  const date=new Date(value)
  if(!Number.isFinite(date.getTime()))return ''
  const region=options.competition?{locale:'en-GB',timeZone:'Asia/Shanghai',hourCycle:'h23'}:resolvedRegion(settings,options.device)
  return new Intl.DateTimeFormat(region.locale,{timeZone:region.timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',...(region.hourCycle!=='auto'?{hourCycle:region.hourCycle}:{})}).format(date)
}
export function numberForRegion(value,settings={},options={}) {return new Intl.NumberFormat(resolvedRegion(settings).locale,options).format(value)}
export function speechLanguage(settings={}) {
  const safe=regionalDefaults(settings)
  return safe.speechLocale!=='auto'?safe.speechLocale:settings.locale==='en'?(safe.formatLocale.startsWith('en-')?safe.formatLocale:'en-GB'):'zh-CN'
}
