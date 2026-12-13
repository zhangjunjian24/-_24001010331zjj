const b = (zh, en) => ({ zh, en })

export const volumeTransitions = {
  'to-voices': {
    from:'changes', to:'voices', previous:'boat-words', next:'friend-story',
    recapTitle:b('留意变化，也留意参照','Notice change. Keep a reference.'),
    recap:b('你比较了船上的记号与岸边的参照物，也试过两种找剑办法。变化的时候，选什么作对照很重要。','You compared a boat mark with a riverside landmark and tried two ways to find a sword. When things change, what can help you compare?'),
    reminder:b('故事里的判断与身边的实际观察，分别保留。','Keep the story’s judgment separate from real-world observations.'),
    savedTitle:b('我保留的变化线索','Discoveries about change I kept'),
    emptyTitle:b('带着问题，也能继续','A question can be a starting point'),
    emptyText:b('这里还没有保留的变化记录。可以回看模型，也可以先听听两个人的想法。','There are no saved findings about change here yet. Revisit a model or continue to hear two views.'),
    returnLabel:b('回看两种找法','Revisit the two search methods'),
    question:b('同一件事，为什么会有不同想法？','One event. Why do people see it differently?'),
    introduction:b('读《论语》启发的借船故事，听见不同角色的想法，再比较体谅、选择与信任。','Read a boat story inspired by the Analects. Hear different characters, then compare care, choice and trust.'),
    invitation:b('听清彼此的需要，试试怎样在想法不同时友好相处。','Hear what each child needs. Try getting along when your ideas differ.'),
    stops:[b('读中国借船故事','Read the Chinese boat story'),b('听见角色，尝试回应','Hear the characters and try a reply'),b('故事之后，一起回望','Look back after the story')],
    imageAlt:b('现代校园故事插画，两名儿童与一只尚未做好的木船','Modern school-story illustration: two children and an unfinished wooden boat'),
    caption:b('团队现代创编故事 · 这里的玩具船属于新的校园故事','A modern team-created story · This toy boat begins a new school story'),
    action:b('开启第三卷 · 听见彼此','Open Volume III · Hear each other'),
  },
}

// Take only actual saved reflections. Opening an interlude never creates evidence.
export function transitionRecords(id, evidence = []) {
  const saved = (Array.isArray(evidence) ? evidence : []).filter(r => r?.kind === 'reflection' && typeof r.value?.text === 'string' && r.value.text.trim()).slice().reverse()
  const latest = predicate => saved.find(predicate)
  if (id !== 'to-voices') return []
  return [
    {kind:'explanation',page:'boat-words',record:latest(r => r.unitId === 'keZhouQiuJian')},
  ].filter(item => item.record)
}
