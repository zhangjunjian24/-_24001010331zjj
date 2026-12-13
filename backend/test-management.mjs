/*
  文件：backend/test-management.mjs
  姓名：张钧健
  学号：24001010331
  时间：2026-12-09
  说明：隔离验证分类分页、管理评论和四实体操作，不输出令牌。
*/
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import path from 'node:path'

export async function zhangTestManagement(zhangBase, zhangDb, zhangRunRoot) {
  const zhangResults = []
  const zhangCleanup = []
  async function zhangRequest(zhangMethod, zhangPath, zhangToken, zhangBody, zhangStatus = 200) {
    const zhangResponse = await fetch(zhangBase + zhangPath, {
      method: zhangMethod, headers: { 'Content-Type': 'application/json', ...(zhangToken ? { Authorization: 'Bearer ' + zhangToken } : {}) },
      body: zhangBody === undefined ? undefined : JSON.stringify(zhangBody), signal: AbortSignal.timeout(10000)
    })
    const zhangJson = await zhangResponse.json()
    assert.equal(zhangResponse.status, zhangStatus)
    assert.equal(zhangJson.code, zhangStatus === 200 ? 0 : zhangStatus)
    if (zhangStatus !== 200) assert.equal(zhangJson.data, null)
    return zhangJson.data
  }
  async function zhangCheck(zhangName, zhangWork) {
    try {
      await zhangWork()
      zhangResults.push({ name: zhangName, passed: true })
      console.log('PASS management ' + zhangName)
    }
    catch (zhangError) {
      zhangResults.push({ name: zhangName, passed: false, message: zhangError.message })
      console.error('FAIL management ' + zhangName + ': ' + zhangError.message)
    }
  }
  async function zhangLogin(zhangUsername, zhangPassword) {
    const zhangCaptcha = await zhangRequest('GET', '/api/auth/captcha')
    return zhangRequest('POST', '/api/auth/login', '', { username: zhangUsername, password: zhangPassword, captchaId: zhangCaptcha.id,
      captcha: zhangDb.prepare('SELECT answer FROM zhang_captchas WHERE id=?').get(zhangCaptcha.id).answer })
  }
  const zhangAdmin = await zhangLogin('admin', 'admin123')
  const zhangReader = await zhangLogin('demo', 'demo123')
  const zhangCall = (zhangMethod, zhangPath, zhangBody, zhangStatus) => zhangRequest(zhangMethod, '/api/admin/' + zhangPath, zhangAdmin.token, zhangBody, zhangStatus)
  async function zhangCreate(zhangResource, zhangBody) {
    const zhangItem = await zhangCall('POST', zhangResource, zhangBody)
    zhangCleanup.unshift(zhangResource + '/' + zhangItem.id)
    return zhangItem
  }
  try {
    for (const [zhangRole, zhangToken, zhangCode] of [['未登录', '', 401], ['普通用户', zhangReader.token, 403]]) {
      for (const [zhangMethod, zhangPath] of [['GET','categories'],['POST','categories'],['PUT','categories/1'],['DELETE','categories/1'],['GET','comments'],['POST','comments'],['PUT','comments/1'],['DELETE','comments/1']]) {
        await zhangCheck(zhangRole + ' ' + zhangMethod + ' ' + zhangPath, () => zhangRequest(zhangMethod, '/api/admin/' + zhangPath, zhangToken, zhangMethod === 'GET' ? undefined : {}, zhangCode))
      }
    }
    const zhangCategories = []
    for (let zhangIndex = 0; zhangIndex < 12; zhangIndex++) zhangCategories.push(await zhangCreate('categories', {name:'分页验收'+zhangIndex,slug:'management-page-'+zhangIndex,sort_order:100+zhangIndex}))
    await zhangCheck('分类分页总数、顺序和跨页无重复', async () => {
      const zhangFirst = await zhangCall('GET','categories?kw=management-page-&page=1&size=5')
      const zhangSecond = await zhangCall('GET','categories?kw=management-page-&page=2&size=5')
      assert.equal(zhangFirst.total,12)
      assert.equal(zhangFirst.pages,3)
      assert.equal(zhangFirst.list.length,5)
      assert.equal(zhangSecond.page,2)
      assert.equal(zhangSecond.list.length,5)
      assert.deepEqual(zhangSecond.list.map(zhangItem=>zhangItem.id),zhangCategories.slice(5,10).map(zhangItem=>zhangItem.id))
    })
    await zhangCheck('分类空结果、越界页和参数限制', async () => {
      const zhangEmpty = await zhangCall('GET','categories?kw=no-such-category')
      assert.equal(zhangEmpty.total,0)
      assert.deepEqual(zhangEmpty.list,[])
      assert.equal(zhangEmpty.pages,1)
      assert.deepEqual((await zhangCall('GET','categories?page=999&size=5')).list,[])
      const zhangLimited = await zhangCall('GET','categories?page=-1&size=1000')
      assert.equal(zhangLimited.page,1)
      assert.equal(zhangLimited.size,50)
    })
    await zhangCheck('分类编辑搜索和重复slug', async () => {
      await zhangCall('PUT','categories/'+zhangCategories[0].id,{name:'分类修改验收'})
      const zhangFound = await zhangCall('GET','categories?kw='+encodeURIComponent('分类修改验收'))
      assert.equal(zhangFound.list[0].id,zhangCategories[0].id)
      await zhangCall('POST','categories',{name:'重复',slug:'management-page-0'},409)
    })
    const zhangCourse = await zhangCreate('contents',{title:'管理课程验收',category_id:zhangCategories[0].id})
    const zhangUser = await zhangCreate('users',{username:'management_test',password:'reader123',nickname:'管理用户验收'})
    await zhangCheck('内容编辑搜索分页和分类关联删除保护', async () => {
      await zhangCall('PUT','contents/'+zhangCourse.id,{title:'管理课程修改'})
      const zhangList = await zhangCall('GET','contents?kw='+encodeURIComponent('管理课程修改')+'&size=1')
      assert.equal(zhangList.list[0].id,zhangCourse.id)
      assert.equal(zhangList.size,1)
      await zhangCall('DELETE','categories/'+zhangCategories[0].id,undefined,409)
    })
    await zhangCheck('用户编辑搜索分页', async () => {
      await zhangCall('PUT','users/'+zhangUser.id,{nickname:'管理用户修改'})
      const zhangList = await zhangCall('GET','users?kw=management_test&size=1')
      assert.equal(zhangList.list[0].id,zhangUser.id)
      assert.equal(zhangList.list[0].nickname,'管理用户修改')
      assert.equal(zhangList.size,1)
    })
    const zhangValid = {contentId:zhangCourse.id,userId:zhangUser.id,body:'管理专项评论',rating:4,status:0}
    for (const [zhangName,zhangPatch,zhangCode=400] of [
      ['缺少课程',{contentId:undefined}],['字符串用户',{userId:'2'}],['不存在课程',{contentId:2147483647},404],['不存在用户',{userId:2147483647},404],
      ['空正文',{body:' '}],['超长正文',{body:'字'.repeat(501)}],['非文本正文',{body:[]}],['小数评分',{rating:1.5}],['越界评分',{rating:0}],['字符串评分',{rating:'5'}],['字符串状态',{status:'1'}],['布尔状态',{status:true}]
    ]) await zhangCheck('新增拒绝'+zhangName,async()=>{
      const zhangBefore=zhangDb.prepare('SELECT COUNT(*) AS total FROM zhang_comments').get().total
      await zhangCall('POST','comments',{...zhangValid,...zhangPatch},zhangCode)
      assert.equal(zhangDb.prepare('SELECT COUNT(*) AS total FROM zhang_comments').get().total,zhangBefore)
    })
    await zhangCheck('不能为停用用户新增评论',async()=>{
      await zhangCall('PUT','users/'+zhangUser.id,{status:0})
      await zhangCall('POST','comments',zhangValid,404)
      await zhangCall('PUT','users/'+zhangUser.id,{status:1})
    })
    const zhangComment=await zhangCreate('comments',{...zhangValid,body:'  管理专项评论  ',username:'伪造昵称'})
    await zhangCheck('新增绑定真实用户并隐藏、搜索分页正确',async()=>{
      assert.equal(zhangComment.username,'管理用户修改')
      assert.equal(zhangComment.user_id,zhangUser.id)
      assert.equal(zhangComment.body,'管理专项评论')
      assert.equal(zhangComment.status,0)
      const zhangPublic=await zhangRequest('GET','/api/comments?contentId='+zhangCourse.id)
      assert.ok(!zhangPublic.some(zhangItem=>zhangItem.id===zhangComment.id))
      const zhangList=await zhangCall('GET','comments?kw='+encodeURIComponent('管理专项评论')+'&status=0&size=1')
      assert.equal(zhangList.list[0].id,zhangComment.id)
      assert.equal(zhangList.size,1)
    })
    await zhangCheck('编辑恢复后前台可见',async()=>{
      await zhangCall('PUT','comments/'+zhangComment.id,{body:'管理专项评论修改',rating:3,status:1})
      const zhangPublic=await zhangRequest('GET','/api/comments?contentId='+zhangCourse.id)
      assert.equal(zhangPublic.find(zhangItem=>zhangItem.id===zhangComment.id).rating,3)
    })
    await zhangCheck('编辑拒绝无效正文、评分和状态',async()=>{
      for(const zhangBody of [{body:''},{body:'字'.repeat(501)},{rating:9},{status:2}]) await zhangCall('PUT','comments/'+zhangComment.id,zhangBody,400)
      assert.equal(zhangDb.prepare('SELECT body FROM zhang_comments WHERE id=?').get(zhangComment.id).body,'管理专项评论修改')
    })
    await zhangCheck('默认评分状态及500字边界',async()=>{
      const zhangNew=await zhangCreate('comments',{contentId:zhangCourse.id,userId:zhangUser.id,body:'字'.repeat(500)})
      assert.equal(zhangNew.rating,5)
      assert.equal(zhangNew.status,1)
      assert.equal(zhangNew.body.length,500)
    })
  } finally {
    for(const zhangResource of zhangCleanup) await zhangCheck('删除 '+zhangResource,()=>zhangCall('DELETE',zhangResource))
    writeFileSync(path.join(zhangRunRoot,'management-results.json'),JSON.stringify(zhangResults,null,2),'utf8')
  }
  if(zhangResults.some(zhangItem=>!zhangItem.passed)) throw new Error('管理专项检查存在未通过项')
  console.log('Management checks passed: '+zhangResults.length+'/'+zhangResults.length)
}
