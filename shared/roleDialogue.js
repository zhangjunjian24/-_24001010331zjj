import {tanzaniaFriendStory} from './thirdVolume.js'
const b=(zh,en)=>({zh,en})
export const roleCharacters={
 china:{id:'xiaohe',name:b('小禾','Xiaohe'),prompt:b('你是小林。小禾还没做好木船，你想怎样和他说？','You are Lin. Xiaohe has not finished the boat. What would you like to say?'),opening:b('我想先把船做好，现在还不想借。你想对我说什么？','I want to finish my boat first. I am not ready to lend it. What would you like to tell me?'),source:b('《论语》启发的现代借船情境 · 项目模拟对话','Modern boat scene inspired by the Analects · Project dialogue simulation')},
 tanzania:{id:'kima',name:b('Kima','Kima'),prompt:b('Kima 已经安全回到树上。你想对他说什么？','Kima is safely back in his tree. What would you like to say to him?'),opening:b('我已经回到树上了。我不想再跟 Papa 去海里。你想和我说什么？','I am back in my tree. I do not want to go into the sea with Papa again. What would you like to say?'),source:tanzaniaFriendStory.source},
}
export const roleDialogueLimit=2
export function validRoleRequest(body){
 if(!body||!Object.hasOwn(roleCharacters,body.storyTrack)||!['zh-CN','en'].includes(body.locale)||!Array.isArray(body.messages)||![1,3].includes(body.messages.length))return false
 return body.messages.every((m,i)=>m&&m.role===(i%2?'assistant':'user')&&typeof m.content==='string'&&!!m.content.trim()&&m.content.length<=1200)
}
export function roleReferenceReply(track,text,locale){
 const en=locale==='en',pause=/(不借|不想|等|先|不要|stop|wait|not|no|safe|安全)/i.test(text)
 if(track==='tanzania')return en?(pause?'I will stay in my safe tree. I can choose not to go with Papa. Which part of the story made you say that?':'I thought Papa was my friend, but he hid his real plan. I want to stay safe. What did you notice in his invitation?'):(pause?'我会先待在安全的树上，也可以决定不再跟 Papa 走。故事里的哪个细节让你这样说？':'我以为 Papa 是朋友，可他隐瞒了真正的打算。我想先保护自己。你留意到了邀请里的哪句话？')
 return en?(pause?'I would like to finish the boat first. You can tell me what you need, too. What could we do while I work?':'I hear that you want to try my boat. I am not ready to lend it yet. What else could we do?'):(pause?'我想先把木船做好。你也可以说出自己的需要。等我做船时，我们还可以做什么？':'我听见你想试试我的船了。不过我现在还不想借，我们还有别的办法吗？')
}
