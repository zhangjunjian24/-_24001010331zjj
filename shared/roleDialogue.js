const b=(zh,en)=>({zh,en})
export const roleCharacters={
 china:{id:'xiaohe',name:b('小禾','Xiaohe'),prompt:b('你是小林。小禾还没做好木船，你想怎样和他说？','You are Lin. Xiaohe has not finished the boat. What would you like to say?'),opening:b('我想先把船做好，现在还不想借。你想对我说什么？','I want to finish my boat first. I am not ready to lend it. What would you like to tell me?'),source:b('《论语》启发的现代借船情境 · 项目模拟对话','Modern boat scene inspired by the Analects · Project dialogue simulation')},
}
export const roleDialogueLimit=2
export function validRoleRequest(body){
 if(!body||!Object.hasOwn(roleCharacters,body.storyTrack)||!['zh-CN','en'].includes(body.locale)||!Array.isArray(body.messages)||![1,3].includes(body.messages.length))return false
 return body.messages.every((m,i)=>m&&m.role===(i%2?'assistant':'user')&&typeof m.content==='string'&&!!m.content.trim()&&m.content.length<=1200)
}
export function roleReferenceReply(track,text,locale){
 const en=locale==='en',pause=/(不借|不想|等|先|不要|stop|wait|not|no|safe|安全)/i.test(text)
 return en?(pause?'I would like to finish the boat first. You can tell me what you need, too. What could we do while I work?':'I hear that you want to try my boat. I am not ready to lend it yet. What else could we do?'):(pause?'我想先把木船做好。你也可以说出自己的需要。等我做船时，我们还可以做什么？':'我听见你想试试我的船了。不过我现在还不想借，我们还有别的办法吗？')
}
