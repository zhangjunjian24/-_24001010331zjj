import { analectsLines } from './thirdVolume.js'
export const p = (zh, en) => ({ zh, en })
export const phaseTwoSources = {
  solar: { title: p('联合国教科文组织 · 二十四节气', 'UNESCO · The Twenty-Four Solar Terms'), url: 'https://ich.unesco.org/en/RL/00647', note: p('源于中国黄河流域的时间知识与实践；物候、天气与习俗因地区而异。', 'Knowledge and practices originating in China’s Yellow River reaches. Weather, seasonal signs, and customs vary by place.') },
  kindness: analectsLines.reciprocity.source,
  boat: { title: p('《吕氏春秋·察今》· 刻舟求剑段', 'Lüshi Chunqiu · Cha Jin · The boat and sword'), url: 'https://ctext.org/lv-shi-chun-qiu/cha-jin/zh', note: p('原文为节选，已转换为简体字；英文为团队儿童意译。舞台把河水简化为静止背景，用于观察参照物。', 'An excerpt, displayed in simplified Chinese. English is a child-friendly paraphrase. The stage uses still water to explore reference points.') },
}
const names = [
  ['lichun','立春','Beginning of Spring','lì chūn'],['yushui','雨水','Rain Water','yǔ shuǐ'],['jingzhe','惊蛰','Awakening of Insects','jīng zhé'],['chunfen','春分','Spring Equinox','chūn fēn'],['qingming','清明','Pure Brightness','qīng míng'],['guyu','谷雨','Grain Rain','gǔ yǔ'],
  ['lixia','立夏','Beginning of Summer','lì xià'],['xiaoman','小满','Grain Buds','xiǎo mǎn'],['mangzhong','芒种','Grain in Ear','máng zhòng'],['xiazhi','夏至','Summer Solstice','xià zhì'],['xiaoshu','小暑','Minor Heat','xiǎo shǔ'],['dashu','大暑','Major Heat','dà shǔ'],
  ['liqiu','立秋','Beginning of Autumn','lì qiū'],['chushu','处暑','End of Heat','chǔ shǔ'],['bailu','白露','White Dew','bái lù'],['qiufen','秋分','Autumn Equinox','qiū fēn'],['hanlu','寒露','Cold Dew','hán lù'],['shuangjiang','霜降','Frost’s Descent','shuāng jiàng'],
  ['lidong','立冬','Beginning of Winter','lì dōng'],['xiaoxue','小雪','Minor Snow','xiǎo xuě'],['daxue','大雪','Major Snow','dà xuě'],['dongzhi','冬至','Winter Solstice','dōng zhì'],['xiaohan','小寒','Minor Cold','xiǎo hán'],['dahan','大寒','Major Cold','dà hán'],
]
const seasonalNotes = [
  p('中国传统的春季节气。名称与生长、雨水等观察有关，并不预报每个地方的天气。', 'A spring solar term in the Chinese tradition. The names reflect observations such as growth and rain. They do not predict weather everywhere.'),
  p('中国传统的夏季节气。农事名称记录了部分地区的经验，各地作物生长时间不同。', 'A summer solar term in the Chinese tradition. Farming names reflect regional experience. Crops grow at different times in different places.'),
  p('中国传统的秋季节气。露、霜等名字来自自然观察，不代表所有地方都会出现。', 'An autumn solar term in the Chinese tradition. Names such as dew and frost reflect observations. These signs do not happen everywhere.'),
  p('中国传统的冬季节气。寒、雪等名字体现部分地区的经验；有的地方仍然温暖。', 'A winter solar term in the Chinese tradition. Names about cold and snow reflect regional experience. Some places stay warm.'),
]
const lookingPrompts = [
  p('立春标记中国传统春季的开始。找一株植物：你能看到新芽吗？没有新芽也可以记录。', 'Lichun marks the start of traditional Chinese spring. Look at a plant. Can you see a new bud? It is fine if you cannot.'),
  p('雨水的名字把注意力带向雨。你最近看到过降雨吗？记录雨前雨后的一处变化。', 'Yushui’s name brings our attention to rain. Has it rained near you? Record one change before and after rain.'),
  p('惊蛰的名字联系着春雷与虫的活动。你在图片或窗边观察到了哪些小生命？', 'Jingzhe’s name links spring thunder with insect activity. What small living things can you notice in a picture or from a window?'),
  p('春分是太阳周年运动中的一个标记，此时全球多地昼夜长度接近。观察你所在地的天亮与天黑。', 'Chunfen is an equinox, a marker in the sun’s yearly cycle. Day and night are close in length in many places. Notice sunrise and sunset where you live.'),
  p('清明既是节气，也与纪念亲人和踏青的习俗相连。你可以观察一株植物，也可以听一个家人的故事。', 'Qingming is a solar term connected with remembering loved ones and outings. Notice a plant or listen to a family story.'),
  p('谷雨的名字把雨水与谷物联系起来。想一想，你的一餐食物里有哪些植物？', 'Guyu’s name connects rain with grain. Which plants can you find in a meal you eat?'),
  p('立夏标记中国传统夏季的开始。你所在地也有叫“夏天”的季节吗？描述自己的经验。', 'Lixia marks the start of traditional Chinese summer. Does your place have a season called summer? Describe your own experience.'),
  p('小满的名字与谷物逐渐饱满的观察有关。看看一种种子的图片，说出它的形状。', 'Xiaoman’s name relates to grain beginning to fill. Look at a seed in a picture and describe its shape.'),
  p('芒种的名字与有芒作物的农事有关。找一张麦穗图片，看看细长的“芒”在哪里。', 'Mangzhong’s name relates to farming crops with awns. Look at a picture of wheat. Can you find the slender bristles?'),
  p('夏至前后北半球白昼较长，南半球相反。试试影子模型，再说说模型不能告诉我们什么。', 'Near Xiazhi, northern days are long and southern days are short. Try the shadow model. What can the model not tell us?'),
  p('小暑的名字与热有关。你所在地此时热吗？不同地方不必得到同样的答案。', 'Xiaoshu’s name refers to heat. Is it hot where you live? Different places can have different answers.'),
  p('大暑也是与热有关的节气名。和小暑的名字比较，古人用什么词表达程度？', 'Dashu is another name about heat. Compare it with Xiaoshu. How do “minor” and “major” describe a difference?'),
  p('立秋标记中国传统秋季的开始，但不表示天气立刻变凉。记录今天的实际天气。', 'Liqiu marks the start of traditional Chinese autumn. It does not mean the weather turns cool at once. Record today’s actual weather.'),
  p('处暑的名字含有暑热将退的意思。你的地方正在变凉、变热，还是变化不大？', 'Chushu’s name suggests heat coming to an end. Is your place cooling, warming, or changing very little?'),
  p('白露的名字来自对露水的观察。看一张叶上水珠的图片，描述光与形状。', 'Bailu’s name refers to dew. Look at a picture of droplets on a leaf. Describe their light and shape.'),
  p('秋分是一个昼夜长度接近的时间标记。北半球进入秋季，南半球进入春季；你看到什么？', 'Qiufen is an equinox, when day and night are close in length. It is autumn in the north and spring in the south. What do you notice?'),
  p('寒露的名字把“寒”和“露”连在一起。你会用什么词描述清晨的感觉？', 'Hanlu’s name combines cold and dew. Which words would you use to describe a morning where you live?'),
  p('霜降的名字联系着霜的出现，但不是各地都结霜。你可以查阅一张霜的图片来比较。', 'Shuangjiang’s name refers to frost. Frost does not appear everywhere. You can compare your observations with a picture of frost.'),
  p('立冬标记中国传统冬季的开始。你家里怎样描述这一时节？可以有不一样的季节名称。', 'Lidong marks the start of traditional Chinese winter. What does your family call this time of year? You may use different season names.'),
  p('小雪的名字涉及降雪经验，并不保证当天有雪。你观察过雪，还是只在图片里见过？', 'Xiaoxue’s name relates to snow. It does not promise snow that day. Have you seen snow in person, or in a picture?'),
  p('大雪与小雪的名字都包含“雪”。比较两个名字，再记录你所在地的一种自然现象。', 'Daxue and Xiaoxue both include snow in their names. Compare the names and record a natural sign where you live.'),
  p('冬至前后北半球白昼较短，南半球相反。想一想，“冬至”的名字怎样体现中国的地域经验？', 'Near Dongzhi, northern days are short and southern days are long. How does the name “Winter Solstice” reflect a Chinese perspective?'),
  p('小寒是与寒冷有关的节气名。说说你会用哪些衣物适应自己所在地的天气。', 'Xiaohan’s name refers to cold. Which clothes help you adapt to the weather where you live?'),
  p('大寒是节气盘上立春之前的一站。一个循环将结束，你想记录这一年里的什么变化？', 'Dahan comes just before Lichun on the wheel. As one cycle ends, what change from the year would you like to keep?'),
]
export const solarTerms = names.map(([id, zh, en, pinyin], index) => ({ id, title: p(zh, en), pinyin, season: Math.floor(index / 6), index, note: lookingPrompts[index], seasonalNote: seasonalNotes[Math.floor(index / 6)] }))
export const solarExamples = {
  lichun: p('中国北方一些地区以春饼迎春。这是习俗例子，不意味着立春当天一定回暖。', 'Some communities in northern China welcome spring with spring pancakes. This custom does not mean warm weather starts that day.'),
  qingming: p('在中国一些地区，清明有踏青、纪念亲人的活动。各个家庭可以有自己的参与方式。', 'In some Chinese communities, Qingming includes outings and remembering loved ones. Families can take part in different ways.'),
  qiufen: p('秋分前后，北半球昼夜长度接近，南半球进入春季。各地收获的作物与时间不同。', 'Near this equinox, day and night are close in length. It is spring in the Southern Hemisphere. Harvests vary by place.'),
  dongzhi: p('冬至前后北半球白昼较短，南半球相反。中国北方一些地区吃饺子，南方一些地区吃汤圆。', 'Near this solstice, northern days are short and southern days are long. Some northern Chinese communities eat dumplings; some southern ones eat tangyuan.'),
}
export const friendshipChoices = [
  { id: 'together', text: p('好呀，那我们先画一条河，等你做好再说。', 'Okay. Let’s draw a river while you finish.'), reply: p('小禾：好！你画河，我把小船做好。我们都可以做喜欢的事。', 'Xiaohe: Yes! You draw the river while I finish the boat. We can both do something we enjoy.'), why: p('你没有勉强小禾借船，也为自己的兴趣提出了另一个办法。这是一次体谅彼此的尝试。', 'You did not pressure Xiaohe to lend the boat. You also found another way to enjoy your interest. Both needs have room.') },
  { id: 'later', text: p('你想什么时候再谈借船的事？现在不方便也没关系。', 'When could we talk about borrowing it? It is okay if now is not a good time.'), reply: p('小禾：等我做完再商量吧。我现在还不能答应。', 'Xiaohe: Let’s talk when I finish. I cannot promise yet.'), why: p('你说出了借船的愿望，也留给小禾再次选择的空间。体谅朋友，不等于替朋友答应。', 'You shared your wish to borrow and left Xiaohe room to decide again. Caring does not mean deciding for a friend.') },
  { id: 'feelings', text: p('我有点失望，因为很想试试。不过我会等你愿意。', 'I feel disappointed because I wanted to try it. I will wait until you want to share.'), reply: p('小禾：谢谢你告诉我。我还是想先做好，但我们可以一起看看图纸。', 'Xiaohe: Thanks for telling me. I still want to finish it first, but we can look at the plan together.'), why: p('你没有藏起失望，也没有把自己的愿望强加给小禾。体谅别人，也可以说出自己的感受。', 'You did not hide your disappointment or force your wish on Xiaohe. You can consider others and express your feelings too.') },
]
export const tanzaniaFriendshipChoices = [
  { id: 'return', text: p('我现在不想继续去海里，请先带我回岸边。', 'I do not want to go farther into the sea. Please take me back to shore.'), reply: p('Kima 回到岸边，安全地爬上树。', 'Kima returns to shore and climbs safely into the tree.'), why: p('先离开让自己不安的情境，再决定下一步，是一种保护自己的办法。', 'Leaving a situation that feels unsafe before deciding what to do next can help protect you.') },
  { id: 'ask', text: p('你刚才说要带我去做什么？请把真实的原因告诉我。', 'What did you really want to take me there for? Please tell me honestly.'), reply: p('Kima 听见了 Papa 的真实打算，决定先回到安全的岸边。', 'Kima hears Papa’s real plan and decides to return to the safety of the shore.'), why: p('你先问清楚发生了什么，也保留了自己决定是否继续的空间。', 'You asked what was happening and kept the choice about what to do next.') },
  { id: 'pause', text: p('我先回到树上。等我觉得安全了，再决定要不要继续谈。', 'I will go back to the tree first. I can decide whether to talk more when I feel safe.'), reply: p('Kima 回到树上，和 Papa 拉开了一段安全距离。', 'Kima returns to the tree and keeps a safe distance from Papa.'), why: p('先停下来、照顾自己的安全，再考虑怎样沟通，也是一种回应。', 'Pausing to take care of your safety before deciding how to communicate is also a response.') },
]
export const freshSolar = () => ({ selected: 'lichun', altitude: 45, experiments: [], journals: {}, savedSignatures: {} })
export const freshFriend = () => ({ page: 0, track: 'china', trackPages: {china:0,tanzania:0}, tracksVisited: [], openedPages: {china:[],tanzania:[]}, seen: [], choice: '', text: '', savedSignature: '', tanzania: { seen: [], choice: '', text: '', savedSignature: '' }, comparison: { similar: '', different: '', savedSignature: '' } })
export const freshBoat = () => ({ dropped: false, position: 180, moved: false, probes: [], text: '', savedSignature: '' })
export function shadowLength(altitude, height = 70) { return height / Math.tan(Math.min(75, Math.max(15, Number(altitude) || 45)) * Math.PI / 180) }
export function boatCoordinates(position) { return { boat: Math.max(180, Math.min(680, Number(position) || 180)), sword: 180 } }
export function solarReady(d) { const j = d.journals[d.selected]; return d.experiments.includes(d.selected) && !!j?.observation?.trim() && !!j?.comparison?.trim() }
export function friendReady(d) { return ['lin', 'he'].every(id => d.seen.includes(id)) && friendshipChoices.some(c => c.id === d.choice) && !!d.text.trim() }
export function tanzaniaFriendReady(d) { return ['kima', 'papa'].every(id => d.seen.includes(id)) && tanzaniaFriendshipChoices.some(c => c.id === d.choice) && !!d.text.trim() }
export function restoreFriend(raw) {
  const state = freshFriend()
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return state
  const restoreLine = (value, people, choices) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return { ...state.tanzania }
    return {
      seen: [...new Set((Array.isArray(value.seen) ? value.seen : []).filter(id => people.includes(id)))],
      choice: choices.some(choice => choice.id === value.choice) ? value.choice : '',
      text: typeof value.text === 'string' ? value.text : '',
      savedSignature: typeof value.savedSignature === 'string' ? value.savedSignature : '',
    }
  }
  const legacyVisited = ['page','seen','choice','text','savedSignature'].some(key => Object.hasOwn(raw, key)) ? ['china'] : []
  const visited = [...new Set((Array.isArray(raw.tracksVisited) ? raw.tracksVisited : legacyVisited).filter(id => ['china', 'tanzania'].includes(id)))]
  const track = raw.track === 'tanzania' ? 'tanzania' : 'china'
  const legacyPage = Number.isInteger(raw.page) && raw.page >= 0 && raw.page < 4 ? raw.page : 0
  const rawTrackPages = raw.trackPages && typeof raw.trackPages === 'object' && !Array.isArray(raw.trackPages) ? raw.trackPages : {}
  const trackPages = Object.fromEntries(['china','tanzania'].map(id => [id,Number.isInteger(rawTrackPages[id]) && rawTrackPages[id] >= 0 && rawTrackPages[id] < 4 ? rawTrackPages[id] : id === track ? legacyPage : 0]))
  const comparison = raw.comparison && typeof raw.comparison === 'object' && !Array.isArray(raw.comparison) ? raw.comparison : {}
  const audio=value=>value&&typeof value.noteId==='string'&&value.noteId.length>0&&value.noteId.length<=100&&typeof value.path==='string'&&/^\/uploads\/audio\/[a-zA-Z0-9-]+\.(webm|ogg|mp4|wav)$/.test(value.path)?{audio:{noteId:value.noteId,path:value.path}}:{}
  return {
    ...state,
    page: trackPages[track],
    track,
    trackPages,
    tracksVisited: visited,
    openedPages: Object.fromEntries(['china','tanzania'].map(track => [track,[...new Set((Array.isArray(raw.openedPages?.[track]) ? raw.openedPages[track] : []).filter(index => Number.isInteger(index) && index >= 0 && index < 4))]])),
    seen: [...new Set((Array.isArray(raw.seen) ? raw.seen : []).filter(id => ['lin', 'he'].includes(id)))],
    choice: friendshipChoices.some(choice => choice.id === raw.choice) ? raw.choice : '',
    text: typeof raw.text === 'string' ? raw.text : '',
    savedSignature: typeof raw.savedSignature === 'string' ? raw.savedSignature : '',
    ...audio(raw.audio),
    tanzania: {...restoreLine(raw.tanzania, ['kima', 'papa'], tanzaniaFriendshipChoices),...audio(raw.tanzania?.audio)},
    comparison: {
      similar: typeof comparison.similar === 'string' ? comparison.similar : '',
      different: typeof comparison.different === 'string' ? comparison.different : '',
      savedSignature: typeof comparison.savedSignature === 'string' ? comparison.savedSignature : '',
    },
  }
}
export function boatReady(d) { return d.dropped && d.moved && ['mark', 'river'].every(id => d.probes.includes(id)) && !!d.text.trim() }
