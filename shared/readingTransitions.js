const b = (zh, en) => ({ zh, en })

export const volumeTransitions = {
  'to-changes': {
    from:'mountains', to:'changes', previous:'field-guide', next:'garden',
    recapTitle:b('古书给线索，想象添颜色','Clues from a text. Colors from imagination.'),
    recap:b('从山字走到青丘，你在图画中找线索，再用古书短句核对。下一次想象，也可以这样问一问依据。','You found clues in Qingqiu and checked an old passage. What would you check in another imagined creature?'),
    reminder:b('形态与九尾有原文依据，毛色与森林属于现代创作。','Text: shape and nine tails. Art: color and setting.'),
    savedTitle:b('我保留的发现图鉴','A field guide I kept'),
    emptyTitle:b('图鉴可以以后再补','You can add a field guide later'),
    emptyText:b('这里还没有保留的图鉴。可以回看青丘，也可以先去花园。','There is no saved field guide here yet. Revisit Qingqiu or continue to the garden.'),
    returnLabel:b('回看我的发现图鉴','Revisit the field guide'),
    question:b('世界变化时，我们怎样观察？','How can we notice a changing world?'),
    introduction:b('可以在中国线比较四季、日影与船上记号，也可以在坦桑尼亚线跟着兔子查脚印、听回应。两则材料都问：眼前的线索能说明什么？','Compare seasons, shadows and a boat mark in the Chinese line, or follow the hare’s footprints and the reply in the Tanzanian line. What can a clue tell us?'),
    invitation:b('先找一个不会移动的地标，再留意它周围的变化。','Start with a landmark that stays put. What changes around it?'),
    stops:[b('四季、日影与船上记号','Seasons, shadows and a boat mark'),b('兔子、脚印与屋里回应','The hare, prints and a reply'),b('看见的线索与我的判断','Seen clues and my judgment')],
    imageAlt:b('四季花园的现代插画，有池塘、亭子和石径','Modern garden illustration with a pond, pavilion and stone path'),
    caption:b('现代想象花园 · 图中季节不代表你所在地','An imagined garden · Its season is not your local weather'),
    action:b('开启第二卷 · 看见变化','Open Volume II · Notice change'),
  },
  'to-voices': {
    from:'changes', to:'voices', previous:'boat-words', next:'friend-story',
    recapTitle:b('留意变化，也留意参照','Notice change. Keep a reference.'),
    recap:b('你比较了同一处风景、直杆的影子，也试过两种找剑办法。变化的时候，选什么作对照很重要。','You compared one garden, a stick’s shadow and two ways to find a sword. When things change, what can help you compare?'),
    reminder:b('模型里的发现与身边的实际观察，分别保留。','Keep model findings separate from real-world observations.'),
    savedTitle:b('我保留的变化线索','Discoveries about change I kept'),
    emptyTitle:b('带着问题，也能继续','A question can be a starting point'),
    emptyText:b('这里还没有保留的变化记录。可以回看模型，也可以先听听两个人的想法。','There are no saved findings about change here yet. Revisit a model or continue to hear two views.'),
    returnLabel:b('回看两种找法','Revisit the two search methods'),
    question:b('同一件事，为什么会有不同想法？','One event. Why do people see it differently?'),
    introduction:b('可以读《论语》启发的借船故事，也可以切换到坦桑尼亚线的《猴子与鲨鱼》。听见不同角色的想法，再比较体谅、选择与信任。','Read a boat story inspired by the Analects, or switch to the Tanzanian line’s Monkey and Shark. Hear different characters, then compare care, choice and trust.'),
    invitation:b('听清彼此的需要，试试怎样在想法不同时友好相处。','Hear what each child needs. Try getting along when your ideas differ.'),
    stops:[b('选择中国或坦桑尼亚故事','Choose the Chinese or Tanzanian story'),b('听见角色，尝试回应','Hear the characters and try a reply'),b('两则故事，一起回望','Look back at both stories')],
    imageAlt:b('现代校园故事插画，两名儿童与一只尚未做好的木船','Modern school-story illustration: two children and an unfinished wooden boat'),
    caption:b('团队现代创编故事 · 这里的玩具船属于新的校园故事','A modern team-created story · This toy boat begins a new school story'),
    action:b('开启第三卷 · 听见彼此','Open Volume III · Hear each other'),
  },
}

// Take only actual saved reflections. Opening an interlude never creates evidence.
export function transitionRecords(id, evidence = []) {
  const saved = (Array.isArray(evidence) ? evidence : []).filter(r => r?.kind === 'reflection' && typeof r.value?.text === 'string' && r.value.text.trim()).slice().reverse()
  const latest = predicate => saved.find(predicate)
  if (id === 'to-changes') {
    const guide = latest(r => r.unitId === 'fox-observe' && typeof r.value.name === 'string' && r.value.name.trim())
    return guide ? [{kind:'guide',page:'field-guide',record:guide}] : []
  }
  if (id !== 'to-voices') return []
  return [
    {kind:'model',page:'shadow',record:latest(r => r.unitId === 'lichun' && r.value.recordType === 'model-expression')},
    {kind:'observation',page:'nature',record:latest(r => r.unitId === 'lichun' && (r.value.recordType === 'real-observation' || r.value.stage === 'phase-two' && r.value.observation && r.value.comparison))},
    {kind:'explanation',page:'boat-words',record:latest(r => r.unitId === 'keZhouQiuJian')},
  ].filter(item => item.record)
}
