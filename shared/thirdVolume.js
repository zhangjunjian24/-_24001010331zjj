// Third-volume material shared by the reading pages, sources, and draft migration.
const b = (zh, en) => ({ zh, en })
export const analectsIntroduction = b(
  '《论语》记录孔子和弟子的言行。读这个现代借船故事，想想怎样体谅彼此。',
  'The Analects records sayings and conversations of Confucius and his followers. This modern boat story helps us think about caring for each other.'
)
export const thirdVolumeArtwork = [
  { path: '/images/round5/voices-boat-ai-v1.webp', alt: b('现代绘本插画：小禾抱着未完成的木船，小林在旁边询问，桌上还放着未装好的零件。', 'Modern picture-book art: Xiaohe holds an unfinished wooden boat while Lin asks about it. Loose parts remain on the bench.') },
  { path: '/images/round5/voices-perspectives-ai-v1.webp', alt: b('现代绘本插画：花园小路上，两个孩子停下来听对方说话，木船仍由小禾自己拿着。', 'Modern picture-book art: the children pause on a garden path to listen to each other. Xiaohe still holds the boat.') },
  { path: '/images/round5/voices-reply-ai-v1.webp', alt: b('现代绘本插画：手工角里，小林平静地说出自己的感受，小禾认真倾听。', 'Modern picture-book art: at a craft corner, Lin calmly expresses a feeling while Xiaohe listens.') },
  { path: '/images/round5/voices-words-ai-v1.webp', alt: b('现代绘本插画：小林在窗边拿着铅笔思考，准备在本子上记下自己的想法。', 'Modern picture-book art: by a classroom window, Lin pauses with a pencil, ready to record a personal thought.') },
]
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
