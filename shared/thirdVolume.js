// Third-volume material shared by the reading pages, sources, and draft migration.
import { dualRecordLabel } from './dualVolumes.js'
import { storyArtwork } from './storyArtwork.js'
const b = (zh, en) => ({ zh, en })
export const analectsIntroduction = b(
  '《论语》记录孔子和弟子的言行。读这个现代借船故事，想想怎样体谅彼此。',
  'The Analects records sayings and conversations of Confucius and his followers. This modern boat story helps us think about caring for each other.'
)
export const tanzaniaFriendStory = {
  id: 'kima-na-papa',
  title: b('猴子与鲨鱼 · Kima na Papa', 'The Monkey and the Shark · Kima na Papa'),
  source: b(
    '根据团队收到的儿童改编材料《Tanzanian Folktales | Illustrated Storybook》第2篇改写。该材料标注为改编自传统斯瓦希里猴子与鲨鱼故事；本页为项目组儿童版改写，不是逐字翻译。',
    'Adapted for children by this project from story 2 in the supplied “Tanzanian Folktales | Illustrated Storybook.” That retelling identifies its source as a traditional Swahili monkey-and-shark tale. This is not a word-for-word translation.'
  ),
  narration: b(
    '很久以前，猴子 Kima 住在海边一棵结满果子的树上。鲨鱼 Papa 常来找他，Kima 会把果子分给 Papa。一天，Papa 邀请 Kima 去海里看看。游到半路，Papa 才说，海里的国王生病了，他听说猴子的心可以治病，想把 Kima 带去。Kima 害怕起来，却很快想出办法：“我的心还留在树上呢！我们回去拿吧。”Papa 相信了他，转身游回岸边。Kima 一回到树上就爬了上去：“谁会把自己的心留在树上呢？你骗了我，我不再跟你走了。”',
    'Long ago, Kima the monkey lived in a fruit tree by the sea. Papa the shark often visited, and Kima shared fruit with him. One day, Papa invited Kima to see the sea. Partway there, Papa said that the sea king was ill. He had heard that a monkey’s heart could cure the king, and wanted to take Kima to him. Kima felt afraid, but quickly made a plan. “I left my heart in my tree! Let us go back for it.” Papa believed him and swam back to shore. As soon as they reached the tree, Kima climbed to safety. “Who leaves their heart in a tree? You tricked me. I will not go with you again.”'
  ),
  art: {
    story: storyArtwork.monkey,
    perspectives: '/images/round5/voices-tanzania-perspectives-ai-v1.webp',
    reply: '/images/round5/voices-tanzania-reply-ai-v1.webp',
    words: '/images/round5/voices-tanzania-words-ai-v1.webp',
  },
  artAlt: {
    story: b('留学生提供的故事书插图：猴子 Kima 在海边树上，鲨鱼 Papa 在水中望着果子。', 'Supplied storybook illustration: Kima the monkey in a coastal tree, with Papa the shark watching the fruit from the water.'),
    perspectives: b('现代水彩绘本插画：树枝上的 Kima 与浅海中的 Papa 隔着岸边交谈。', 'Modern watercolor storybook illustration: Kima on a branch and Papa in shallow water speak across the shore.'),
    reply: b('现代水彩绘本插画：Kima 安全地站在树枝上，与水中的 Papa 保持距离交谈。', 'Modern watercolor storybook illustration: Kima speaks from a safe branch while keeping distance from Papa in the water.'),
    words: b('现代水彩绘本插画：Kima 安全地坐在树下，望向平静的海面。', 'Modern watercolor storybook illustration: Kima sits safely beneath a tree, looking toward the calm sea.'),
  },
  people: [
    { id: 'kima', name: b('Kima（猴子）', 'Kima (the monkey)'), thought: b('我把果子分给 Papa，因为我以为我们是朋友。听见他的打算后，我害怕了，想先回到安全的树上。', 'I shared fruit with Papa because I thought we were friends. When I heard his plan, I felt afraid and wanted to get back to my safe tree.') },
    { id: 'papa', name: b('Papa（鲨鱼）', 'Papa (the shark)'), thought: b('我邀请 Kima 去海里，却没有一开始就告诉他真正的原因。我用谎话带他前行，让他失去了对我的信任。', 'I invited Kima into the sea without telling him the real reason. I used a lie to bring him along, and he lost trust in me.') },
  ],
}
export const thirdVolumeArtwork = [
  { path: '/images/round5/voices-boat-ai-v1.webp', alt: b('现代绘本插画：小禾抱着未完成的木船，小林在旁边询问，桌上还放着未装好的零件。', 'Modern picture-book art: Xiaohe holds an unfinished wooden boat while Lin asks about it. Loose parts remain on the bench.') },
  { path: '/images/round5/voices-perspectives-ai-v1.webp', alt: b('现代绘本插画：花园小路上，两个孩子停下来听对方说话，木船仍由小禾自己拿着。', 'Modern picture-book art: the children pause on a garden path to listen to each other. Xiaohe still holds the boat.') },
  { path: '/images/round5/voices-reply-ai-v1.webp', alt: b('现代绘本插画：手工角里，小林平静地说出自己的感受，小禾认真倾听。', 'Modern picture-book art: at a craft corner, Lin calmly expresses a feeling while Xiaohe listens.') },
  { path: '/images/round5/voices-words-ai-v1.webp', alt: b('现代绘本插画：小林在窗边拿着铅笔思考，准备在本子上记下自己的想法。', 'Modern picture-book art: by a classroom window, Lin pauses with a pencil, ready to record a personal thought.') },
  { path: '/images/round5/voices-drawing-ai-v2.webp', alt: b('现代绘本插画：小林展示山峰的小画，小禾展示海浪的小画，两人商量怎样使用中间的同一张画纸。', 'Modern picture-book art: Lin shares a mountain sketch and Xiaohe shares a sea sketch. They discuss the single sheet between them.') },
]
export function storyRecordLabel(value) {
  if (value?.recordType === 'culture-comparison') return b('我的文化对比卡', 'My cultural comparison card')
  const dual = dualRecordLabel(value)
  if (dual) return dual
  if (value?.recordType === 'story-comparison') return b('两则故事 · 对照发现', 'Two stories · My comparison')
  if (value?.track === 'both' || value?.storyTrack === 'both') return b('两则故事 · 发现笔记', 'Two stories · Discovery note')
  if (value?.storyTrack === 'tanzania' || value?.track === 'tanzania' && value?.noteId) return b('坦桑尼亚故事 · 发现笔记', 'Tanzanian story · Discovery note')
  if (value?.storyTrack === 'china' || value?.track === 'china' && value?.noteId) return b('中国故事 · 发现笔记', 'Chinese story · Discovery note')
  if (value?.track === 'tanzania' || value?.storyId === tanzaniaFriendStory.id) return b('坦桑尼亚故事 · 我的回应', 'Tanzanian story · My reply')
  if (value?.perspectives?.includes('lin') && value?.perspectives?.includes('he')) return b('中国故事 · 我的回应', 'Chinese story · My reply')
  return null
}
export const analectsLines = {
  reciprocity: {
    original: '己所不欲，勿施于人。',
    pinyin: 'jǐ suǒ bù yù, wù shī yú rén',
    paraphrase: b('自己不愿承受的事，也不要强加给别人。', 'Do not force on others what you would not want for yourself.'),
    source: { title: b('《论语·颜渊》12.2', 'Analects · Yan Yuan 12.2'), url: 'https://ctext.org/analects/yan-yuan/zh', note: b('原句节选。借船故事、人物对话与儿童解释均为现代创编，英文为儿童意译。', 'An excerpt. The boat story, dialogue, and explanations are modern creations. English is a child-friendly paraphrase.') },
  },
  harmony: {
    original: '君子和而不同。',
    pinyin: 'jūn zǐ hé ér bù tóng',
    paraphrase: b('可以友好相处，不必事事想得一样。', 'We can get along without agreeing about everything.'),
    source: { title: b('《论语·子路》13.23', 'Analects · Zi Lu 13.23'), url: 'https://ctext.org/analects/zi-lu/zh', note: b('节选“君子和而不同”，以简体展示。借船与一起画画的应用是现代延伸，英文为儿童意译。', 'An excerpt, displayed in simplified Chinese. The boat and drawing activities are modern applications. English is a child-friendly paraphrase.') },
  },
}
export const shuKeyword = {
  text: '恕', pinyin: 'shù',
  meaning: b('换到对方的位置想一想，不把自己不愿承受的事强加给别人。', 'Try the other person’s point of view. Do not force on them what you would not want yourself.'),
  source: { title: b('《论语·卫灵公》15.24', 'Analects · Wei Ling Gong 15.24'), url: 'https://ctext.org/analects/wei-ling-gong/zh' },
}
export const drawingScenario = 'shared-drawing'
export const drawingPractice = {
  situation: b('你想画山，朋友想画海。你们想一起完成一张画。', 'You want to draw mountains. Your friend wants to draw the sea. You want to make one picture together.'),
  prompt: b('你会怎样和朋友商量？', 'How would you talk it through with your friend?'),
  reminder: b('可以把山海画在一起，也可以分区画。你们还有别的办法吗？', 'Could mountains meet the sea? Could you use separate areas? You may find another idea together.'),
}
export function freshDrawingPractice() { return { scenarioId: drawingScenario, text: '', saved: '', legacy: null } }
export function restoreDrawingPractice(raw) {
  const state = freshDrawingPractice()
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return state
  const text = typeof raw.text === 'string' ? raw.text : ''
  const saved = typeof raw.saved === 'string' ? raw.saved : ''
  const legacy = value => value && typeof value === 'object' && (typeof value.text === 'string' || typeof value.saved === 'string')
    ? { text: typeof value.text === 'string' ? value.text : '', saved: typeof value.saved === 'string' ? value.saved : '' } : null
  if (raw.scenarioId === drawingScenario) return { ...state, text, saved, legacy: legacy(raw.legacy) }
  // Earlier borrowing drafts keep their own context. They are never submitted as drawing replies.
  if (text || saved) state.legacy = { text, saved }
  return state
}
