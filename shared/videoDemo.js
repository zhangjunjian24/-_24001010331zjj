export const profileRegistryKey = 'shanhai-explorers-profiles-v1'
export const isVideoDemo = profile => profile?.purpose === 'video-demo'

export function videoDemoOrigin(registry) {
  const current = registry.profiles.find(item => item.id === registry.activeId)
  return registry.profiles.find(item => !isVideoDemo(item) && item.id === current?.returnProfileId)
    || registry.profiles.find(item => !isVideoDemo(item))
}

// A recording always gets a fresh ID/session, never edited reading evidence.
export function planVideoDemo(registry, freshProfile) {
  const current = registry.profiles.find(item => item.id === registry.activeId)
  if (!current || !freshProfile?.id || registry.profiles.some(item => item.id === freshProfile.id)) throw new Error('A new, distinct demo profile is required.')
  const origin = isVideoDemo(current) ? videoDemoOrigin(registry) : current
  const preferences = Object.fromEntries(['locale','depth','pinyin','translation','formatLocale','timeZone','hourCycle','speechLocale','speechRate']
    .filter(key => current[key] !== undefined).map(key => [key, current[key]]))
  const next = { ...freshProfile, ...preferences, session: '', purpose: 'video-demo', returnProfileId: origin?.id || '', configured: true }
  const retained = registry.profiles.filter(item => !isVideoDemo(item)).map(item => ({ ...item }))
  return {
    registry: { ...registry, activeId: next.id, profiles: [...retained, next] },
    next,
    retiredIds: registry.profiles.filter(isVideoDemo).map(item => item.id),
  }
}

export function retiredDemoKeys(keys, retiredIds, retainedIds) {
  const retired = retiredIds.map(id => `shanhai.${id}.`)
  const retained = retainedIds.map(id => `shanhai.${id}.`)
  return keys.filter(key => typeof key === 'string' && retired.some(prefix => key.startsWith(prefix)) && !retained.some(prefix => key.startsWith(prefix)))
}
