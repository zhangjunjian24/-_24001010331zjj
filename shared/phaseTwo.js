import { analectsLines } from './thirdVolume.js'
export const p = (zh, en) => ({ zh, en })
export const phaseTwoSources = {
  kindness: analectsLines.reciprocity.source,
  boat: { title: p('《吕氏春秋·察今》· 刻舟求剑段', 'Lüshi Chunqiu · Cha Jin · The boat and sword'), url: 'https://ctext.org/lv-shi-chun-qiu/cha-jin/zh', note: p('原文为节选，已转换为简体字；英文为团队儿童意译。舞台把河水简化为静止背景，用于观察参照物。', 'An excerpt, displayed in simplified Chinese. English is a child-friendly paraphrase. The stage uses still water to explore reference points.') },
}
export const friendshipChoices = [
  { id: 'together', text: p('好呀，那我们先画一条河，等你做好再说。', 'Okay. Let’s draw a river while you finish.'), reply: p('小禾：好！你画河，我把小船做好。我们都可以做喜欢的事。', 'Xiaohe: Yes! You draw the river while I finish the boat. We can both do something we enjoy.'), why: p('你没有勉强小禾借船，也为自己的兴趣提出了另一个办法。这是一次体谅彼此的尝试。', 'You did not pressure Xiaohe to lend the boat. You also found another way to enjoy your interest. Both needs have room.') },
  { id: 'later', text: p('你想什么时候再谈借船的事？现在不方便也没关系。', 'When could we talk about borrowing it? It is okay if now is not a good time.'), reply: p('小禾：等我做完再商量吧。我现在还不能答应。', 'Xiaohe: Let’s talk when I finish. I cannot promise yet.'), why: p('你说出了借船的愿望，也留给小禾再次选择的空间。体谅朋友，不等于替朋友答应。', 'You shared your wish to borrow and left Xiaohe room to decide again. Caring does not mean deciding for a friend.') },
  { id: 'feelings', text: p('我有点失望，因为很想试试。不过我会等你愿意。', 'I feel disappointed because I wanted to try it. I will wait until you want to share.'), reply: p('小禾：谢谢你告诉我。我还是想先做好，但我们可以一起看看图纸。', 'Xiaohe: Thanks for telling me. I still want to finish it first, but we can look at the plan together.'), why: p('你没有藏起失望，也没有把自己的愿望强加给小禾。体谅别人，也可以说出自己的感受。', 'You did not hide your disappointment or force your wish on Xiaohe. You can consider others and express your feelings too.') },
]
export const freshFriend = () => ({ page: 0, track: 'china', trackPages: {china:0}, tracksVisited: [], openedPages: {china:[]}, seen: [], choice: '', text: '', savedSignature: '' })
export const freshBoat = () => ({ dropped: false, position: 180, moved: false, probes: [], text: '', savedSignature: '' })
export function boatCoordinates(position) { return { boat: Math.max(180, Math.min(680, Number(position) || 180)), sword: 180 } }
export function friendReady(d) { return ['lin', 'he'].every(id => d.seen.includes(id)) && friendshipChoices.some(c => c.id === d.choice) && !!d.text.trim() }
export function restoreFriend(raw) {
  const state = freshFriend()
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return state
  const legacyVisited = ['page','seen','choice','text','savedSignature'].some(key => Object.hasOwn(raw, key)) ? ['china'] : []
  const visited = [...new Set((Array.isArray(raw.tracksVisited) ? raw.tracksVisited : legacyVisited).filter(id => id === 'china'))]
  const legacyPage = Number.isInteger(raw.page) && raw.page >= 0 && raw.page < 4 ? raw.page : 0
  const rawTrackPages = raw.trackPages && typeof raw.trackPages === 'object' && !Array.isArray(raw.trackPages) ? raw.trackPages : {}
  const page = Number.isInteger(rawTrackPages.china) && rawTrackPages.china >= 0 && rawTrackPages.china < 4 ? rawTrackPages.china : legacyPage
  const audio=value=>value&&typeof value.noteId==='string'&&value.noteId.length>0&&value.noteId.length<=100&&typeof value.path==='string'&&/^\/uploads\/audio\/[a-zA-Z0-9-]+\.(webm|ogg|mp4|wav)$/.test(value.path)?{audio:{noteId:value.noteId,path:value.path}}:{}
  return {
    ...state,
    page,
    track: 'china',
    trackPages: {china: page},
    tracksVisited: visited,
    openedPages: {china: [...new Set((Array.isArray(raw.openedPages?.china) ? raw.openedPages.china : []).filter(index => Number.isInteger(index) && index >= 0 && index < 4))]},
    seen: [...new Set((Array.isArray(raw.seen) ? raw.seen : []).filter(id => ['lin', 'he'].includes(id)))],
    choice: friendshipChoices.some(choice => choice.id === raw.choice) ? raw.choice : '',
    text: typeof raw.text === 'string' ? raw.text : '',
    savedSignature: typeof raw.savedSignature === 'string' ? raw.savedSignature : '',
    ...audio(raw.audio),
  }
}
export function boatReady(d) { return d.dropped && d.moved && ['mark', 'river'].every(id => d.probes.includes(id)) && !!d.text.trim() }
