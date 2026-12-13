/*
  文件：shared/reading-content.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-13
  说明：19页专属正文和活动，经种子与兼容迁移写入SQLite。
*/
import { analectsLines as zhangAnalectsLines } from './thirdVolume.js'

const ZHANG_SHANHAI_SOURCE = { title: '《山海经·南山经》', url: 'https://ctext.org/shan-hai-jing/nan-shan-jing/zh', note: '原句节选，白话为儿童改写；插画为现代创作。' }
const ZHANG_BOAT_SOURCE = { title: '《吕氏春秋·察今》', url: 'https://ctext.org/lv-shi-chun-qiu/cha-jin/zh', note: '原句以简体展示，情节为儿童改写，图画为现代示意。' }
const ZHANG_FRIEND_SOURCE = { title: zhangAnalectsLines.reciprocity.source.title.zh, url: zhangAnalectsLines.reciprocity.source.url, note: '借船故事是现代创编，不是古籍原文里的故事。' }
const ZHANG_SAFE = '只在安全窗边或由大人陪同观察；远离危险、告知可信赖的大人。不攀爬、不临水、不捕捉或喂食动物。'

function zhangPageContent(zhangType, zhangGoal, zhangParagraphs, zhangExtra) {
  return { version: 1, type: zhangType, goal: zhangGoal, paragraphs: zhangParagraphs, ...zhangExtra }
}

export const zhangReadingContents = {
  mountain: zhangPageContent('classic', '从字形发现文化线索', [
    '看看「山」三个竖起的部分：像不像高低不同的山峰？文字可以帮助我们把看到的形状留下来。',
    '这是现代识字观察活动。你可以说说见过的山，也可以只观察书中的图，不必外出寻找。'
  ], { quote: '山', gloss: '山 · shān：表示山。这里观察字形与山峰的相似之处。', image: '/images/storybook-refresh/mountain-peaks-ai-v1.webp', imageAlt: '层叠山峰的现代插画', label: '现代识字活动', tasks: ['看看三个竖起部分的高低', '用手指在桌面描一个山字'], prompt: '哪一笔最像山峰？', action: '描一个山形，再解释。' }),
  forest: zhangPageContent('scene', '先观察，再提出问题', [
    '翻开青丘画卷：层叠的山、蜿蜒的小路和多尾狐狸出现在眼前。先慢慢看，不急着给细节下结论。',
    '找颜色变化、重复形状和想问的问题。插画展开想象，不能单凭它证明真实动物的样子。'
  ], { image: '/images/round2/qingqiu-forest-ai-v1.webp', imageAlt: '青丘森林的现代想象插画', label: '神话想象 · 现代插画', source: ZHANG_SHANHAI_SOURCE, tasks: ['找颜色变化和重复形状', '提出一个问题'], prompt: '我看到……还想问……', action: '指出线索，说一个问题。' }),
  'old-text': zhangPageContent('classic', '用原句核对特点', [
    '「其状如狐」说形状像狐狸，「而九尾」说有九条尾巴。先找原句直接写出的特点，再看插画。',
    '这是古人的神话想象，可以作为阅读材料，不能当作现代野生动物调查记录。'
  ], { quote: '有兽焉，其状如狐而九尾。', gloss: '状：样子。如：像。九尾：九条尾巴。', label: '神话想象 · 原句节选', source: ZHANG_SHANHAI_SOURCE, tasks: ['找到原句里的「狐」', '解释「九尾」'], prompt: '原句直接告诉我……', action: '用原句支持判断。' }),
  sources: zhangPageContent('compare', '区分文字证据与插画创作', [
    '把「原句写到了」和「画家补充了」分开。图中既可能有文字线索，也可能有画家设计的颜色、姿势和环境。'
  ], { image: '/images/round2/qingqiu-forest-ai-v1.webp', imageAlt: '青丘森林的现代想象插画，供对照文字与画面', label: '来源辨认', source: ZHANG_SHANHAI_SOURCE, columns: [
    { title: '古籍文字', text: '节选写形状像狐狸、有九条尾巴，没有说明画面的具体颜色和姿势。' },
    { title: '现代插画', text: '画家可以设计姿势、配色和背景，不能全说成古籍记载。' }
  ], choices: [
    { text: '九条尾巴可以用这段原句核对', feedback: '「而九尾」是直接的文字线索。', helpful: true },
    { text: '图里的颜色一定都写在原句里', feedback: '颜色可能来自现代创作，需要分开说明。', helpful: false }
  ], tasks: ['找一个原句特点', '找一个插画补充的细节'], prompt: '文字证据……插画创作……', action: '选判断，解释依据。' }),
  'field-guide': zhangPageContent('task', '制作有来源的小图鉴', [
    '画图鉴时，写下形象特点、证据来源和自己的设计。标明原句、插画或我的创作，让别人读懂。',
    '现实观察可用窗外叶子或已有照片，与神话形象分别记录。'
  ], { label: '现代创作活动', source: ZHANG_SHANHAI_SOURCE, safety: ZHANG_SAFE, tasks: ['选原句里的特点', '描述自己的设计', '分别标明来源'], prompt: '特点……来源……设计……', action: '去画坊画图鉴，补上来源说明。', link: { page: 'studio.html', label: '制作我的图鉴' } }),
  'to-changes': zhangPageContent('scene', '带着证据意识进入寓言', [
    '刚才把原句与插画分开了。现在带着找线索的眼睛，来到前行的小船上。',
    '旅客用船边记号记住物品落点。记号跟着船走后，还表示原来的地方吗？先预测，下一卷检验。'
  ], { image: '/images/storybook-refresh/boat-river-ai-v1.webp', imageAlt: '河面小船的故事插画', label: '现代导读 · 通往寓言', source: ZHANG_BOAT_SOURCE, safety: '只做纸面推想，不去河边实验。远离危险、告知可信赖的大人。', tasks: ['回想一个文字线索', '预测船移动后的变化'], prompt: '我预测……准备这样核对……', action: '留下预测，进入第二卷。' }),
  boat: zhangPageContent('scene', '追踪船、剑与记号', [
    '剑落水，旅客在船边刻记号。船继续前行，记号随船走，剑却没有随船移动。',
    '到岸后仍按记号找剑，会有什么问题？把船在动与剑留在原处一起想。'
  ], { image: '/images/storybook-refresh/boat-sword-model-ai-v1.webp', imageAlt: '简化模型展示船剑位置', label: '中国寓言 · 儿童改写', source: ZHANG_BOAT_SOURCE, safety: '只用纸面模型，不模仿下水找物。远离危险、告知可信赖的大人。', tasks: ['指出移动的对象', '指出留在原处的对象'], prompt: '船……剑……所以记号……', action: '用三句话解释位置关系。' }),
  'boat-words': zhangPageContent('classic', '解释旧记号为何失效', [
    '「舟已行矣」说船已前行；「而剑不行」说剑未随船走。旧记号不再表示原来的落点。',
    '方法要随情境检查。联系找书等安全场景，不把寓言当临水实践指南。'
  ], { quote: '舟已行矣，而剑不行。', gloss: '舟：船。行：移动、前行。这里对比两个对象。', label: '寓言原句节选', source: ZHANG_BOAT_SOURCE, safety: '物品落水要远离危险、告知可信赖的大人。', tasks: ['解释「剑不行」', '想一个需要更新位置线索的场景'], prompt: '情况变化后要重新确认……', action: '用原句两部分解释。' }),
  'to-voices': zhangPageContent('scene', '从线索走向倾听', [
    '判断位置要同时看船与剑，理解朋友可以听两个人的想法。但感受不能像物品位置那样猜定。',
    '小林想借木船，小禾想继续制作。先问先听再回应，没有听到的话不要替朋友编出来。'
  ], { image: '/images/round3/friend-listening-ai-v1.webp', imageAlt: '倾听朋友的现代插画', label: '现代导读 · 倾听练习', tasks: ['分清已知与未知', '准备礼貌询问的问题'], prompt: '我知道……还想问……', action: '带着问题进入第三卷。' }),
  'friend-story': zhangPageContent('scene', '认识两个不同愿望', [
    '小林想借小禾制作中的木船。小禾说还没做完，想继续做。双方都可以表达自己的需要。',
    '这是现代创编的借物故事，借《论语》古句思考体谅，不把校园情境说成原文。'
  ], { image: '/images/round5/voices-boat-ai-v1.webp', imageAlt: '孩子围绕木船表达想法', label: '现代创编', source: ZHANG_FRIEND_SOURCE, tasks: ['说出小林的愿望', '说出小禾的选择'], prompt: '小林……小禾……', action: '先复述，再回应。' }),
  'friend-voices': zhangPageContent('compare', '分开听，不替人答应', [
    '想借的愿望可以表达，暂时不借的选择也要尊重。理解朋友不等于必须借出物品。'
  ], { label: '现代情境 · 角色视角', source: ZHANG_FRIEND_SOURCE, columns: [
    { title: '小林说', text: '我喜欢这条船，想试着玩。不能借，有一点失望。' },
    { title: '小禾说', text: '我想先做完木船，现在不方便借，不代表不愿交朋友。' }
  ], choices: [
    { text: '确认意思，再表达愿望', feedback: '给双方留下表达和选择空间。', helpful: true },
    { text: '不借船就一定不是朋友', feedback: '不能凭一次选择断定关系。先听理由。', helpful: false }
  ], tasks: ['复述对方原话', '分清原话与猜测'], prompt: '原话……我的猜测……', action: '找对方真正说过的话。' }),
  'friend-reply': zhangPageContent('compare', '比较不同合理回应', [
    '礼貌可以有不同说法。表达失望或建议其他活动都可以，但要给朋友选择，不把借物当交友条件。'
  ], { label: '现代创编 · 回应练习', source: ZHANG_FRIEND_SOURCE, columns: [
    { title: '表达愿望', text: '「我喜欢这条船，想玩一会儿。」不必藏起感受。' },
    { title: '尊重边界', text: '「你可以先做完，我们画条河好吗？」询问而不替对方决定。' }
  ], choices: [
    { text: '有点失望，不过你可以先做完。', feedback: '表达感受，也尊重朋友的选择。', helpful: true },
    { text: '我们先画一条河，好吗？', feedback: '这是另一种合理回应，给朋友选择。', helpful: true },
    { text: '不借给我，就不能和我玩。', feedback: '这会给压力。试着说愿望，也接受对方选择。', helpful: false }
  ], tasks: ['试读一种回应', '用自己的话再说一种'], prompt: '我会说……因为……', action: '选一种，再尝试自己的说法。' }),
  'friend-words': zhangPageContent('classic', '体谅也保留表达', [
    '「己所不欲，勿施于人」启发我们：不愿被强迫，也不要强迫别人。现代应用要结合情境讨论。',
    '可以说「我很想玩」，也承认朋友不借的选择。体谅不要求每次说同一句话。'
  ], { quote: '己所不欲，勿施于人。', gloss: '己：自己。欲：想要。以古句作为体谅的思考起点。', label: '经典原句 · 现代应用', source: ZHANG_FRIEND_SOURCE, tasks: ['说自己不喜欢被怎样强迫', '改写尊重选择的一句话'], prompt: '希望别人怎样对我？我怎样对别人？', action: '用回应说明古句启发。' }),
  practice: zhangPageContent('task', '把想法带到新情境', [
    '把木船换成没读完的书。你想借，朋友想先读完。倾听、表达、尊重的方法还能怎样用？',
    '不急着猜标准答案，先说双方需要，再写愿意尝试的交流。'
  ], { label: '现代迁移练习', source: ZHANG_FRIEND_SOURCE, tasks: ['说双方需要', '写表达愿望的话', '写接受选择的话'], prompt: '想借朋友的书时我会……', action: '完成三步回应。' }),
  inspiration: zhangPageContent('task', '选一个创作主题', [
    '回看发现，选最想画的片段：文字里的九尾狐、船剑的位置，或朋友的一句话。先选一个主题。',
    '想想观众看什么才能理解。留清楚的线索，比把所有故事塞进画面容易说明。'
  ], { summary: true, label: '现代创作准备', tasks: ['从摘要选一个主题', '写希望画面表达的意思'], prompt: '我选……因为……', action: '把发现变成创作说明。', link: { page: 'studio.html', label: '带主题去画坊' } }),
  studio: zhangPageContent('task', '让画面表达发现', [
    '先画主体，再补线索：船在新位置，剑留在原处；或用对话框写双方愿望。',
    '画坊可以手绘、修改和下载作品；登录后可以保存作品。'
  ], { label: '现代创作 · 手绘', tasks: ['画主体和线索', '给作品命名', '保存或下载'], prompt: '想表达……保留的线索……', action: '去手绘，再回到书中。', link: { page: 'studio.html', label: '打开手绘画坊' } }),
  reader: zhangPageContent('result', '给作品补一段说明', [
    '只看画面，读者能明白发现吗？写「画了什么」「灵感来自哪里」和「自己的想法」。',
    '分清原句、现代故事与现实观察，不把自己的设计说成古籍记载。'
  ], { image: '/images/storybook-refresh/reader-paper-ai-v1.webp', imageAlt: '纸张和阅读场景', label: '我的创作说明', tasks: ['介绍画面内容', '标明来源与创作'], prompt: '画了……灵感来自……表达……', action: '写说明，再回看作品。', link: { page: 'gallery.html', label: '去画廊看看' } }),
  'my-book': zhangPageContent('result', '回看自己的发现', [
    '书中不只记录页数，还留下愿意解释的线索。看下面的摘要，说说自己与开始时有何不同。',
    '导出包含当前范围的已读页与发现，账号作品在个人中心。已读由你主动标记，不把打开算作读懂。'
  ], { label: '个人学习成果', tasks: ['回看一条发现', '导出需要保留的档案'], prompt: '现在多发现了……', action: '看摘要，或导出档案。', summary: true, link: { page: 'profile.html', label: '查看我的成果' } }),
  next: zhangPageContent('result', '留下下一次好奇', [
    '今天的发现可成为新问题：还有什么神话形象？什么会改变位置？朋友还可以怎样交流？',
    '选路线或继续未读页，不必一次完成全部。留下的问题会让下次阅读更有方向。'
  ], { label: '下一次探索', tasks: ['选想继续的路线', '留下新问题'], prompt: '下次探索……问题……', action: '选择路线，继续发现。', summary: true, link: { page: 'list.html', label: '选择下一条路线' } })
}
