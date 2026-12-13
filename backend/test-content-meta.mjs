/*
  文件：backend/test-content-meta.mjs
  姓名：张钧健
  学号：24001010331
  时间：2026-12-09
  说明：隔离验证互动课程创建、兼容编辑、非法结构拒绝和清空。
*/
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import path from 'node:path'

export async function zhangTestContentMeta(zhangBase, zhangDb, zhangRunRoot) {
  const zhangResults = []
  const zhangIds = []
  async function zhangRequest(zhangMethod, zhangPath, zhangBody, zhangToken, zhangExpected = 200) {
    const zhangResponse = await fetch(zhangBase + '/api/' + zhangPath, {
      method: zhangMethod, headers: { 'Content-Type': 'application/json', ...(zhangToken ? { Authorization: 'Bearer ' + zhangToken } : {}) },
      body: zhangBody === undefined ? undefined : JSON.stringify(zhangBody), signal: AbortSignal.timeout(10000)
    })
    const zhangJson = await zhangResponse.json()
    assert.equal(zhangResponse.status, zhangExpected)
    assert.equal(zhangJson.code, zhangExpected === 200 ? 0 : zhangExpected)
    return zhangJson.data
  }
  async function zhangCheck(zhangName, zhangWork) {
    try {
      await zhangWork()
      zhangResults.push({ name: zhangName, passed: true })
      console.log('PASS meta ' + zhangName)
    } catch (zhangError) {
      zhangResults.push({ name: zhangName, passed: false, message: zhangError.message })
      console.error('FAIL meta ' + zhangName + ': ' + zhangError.message)
    }
  }
  const zhangCaptcha = await zhangRequest('GET', 'auth/captcha')
  const zhangLogin = await zhangRequest('POST', 'auth/login', {username:'admin',password:'admin123',captchaId:zhangCaptcha.id,
    captcha:zhangDb.prepare('SELECT answer FROM zhang_captchas WHERE id=?').get(zhangCaptcha.id).answer})
  const zhangToken = zhangLogin.token
  const zhangCategory = zhangDb.prepare('SELECT id FROM zhang_categories ORDER BY id LIMIT 1').get().id
  const zhangMeta = {
    question: {zh:'怎样观察？',en:'How can we observe?'},
    options:[{text:{zh:'保持距离',en:'Keep a distance'},feedback:{zh:'这样更安全',en:'This is safer'},helpful:true,extension:'保留选项扩展'}],
    tasks:[{zh:'画出观察到的形状',en:'Draw a shape'},{zh:'写下一条线索',en:'Write a clue'}],
    reflection:{zh:'你有什么发现？',en:'What did you notice?'},
    keyword:{text:'山',pinyin:'shān',meaning:{zh:'像山峰的字',en:'A mountain character'},extension:'保留关键词扩展'},
    source:{title:{zh:'文化来源',en:'Source'},note:{zh:'神话想象',en:'Myth'}}, adaptation:true, extension:{keep:'保留扩展'}
  }
  async function zhangCreate(zhangValue) {
    const zhangItem = await zhangRequest('POST','admin/contents',{title:'互动字段验收',category_id:zhangCategory,body:'课程正文',source_title:'文化来源',meta:zhangValue},zhangToken)
    zhangIds.push(zhangItem.id)
    return zhangItem
  }
  try {
    const zhangCourse = await zhangCreate(zhangMeta)
    await zhangCheck('完整课程公开读取互动和来源',async()=>{
      const zhangPublic = await zhangRequest('GET','contents/'+zhangCourse.id)
      assert.deepEqual(zhangPublic.meta,zhangMeta)
      assert.equal(zhangPublic.body,'课程正文')
      assert.equal(zhangPublic.source_title,'文化来源')
    })
    await zhangCheck('省略meta的编辑保留全部数据',async()=>{
      const zhangSaved = await zhangRequest('PUT','admin/contents/'+zhangCourse.id,{title:'仅改标题'},zhangToken)
      assert.deepEqual(zhangSaved.meta,zhangMeta)
    })
    await zhangCheck('部分meta合并保留英文来源和扩展',async()=>{
      const zhangSaved = await zhangRequest('PUT','admin/contents/'+zhangCourse.id,{meta:{question:{zh:'新问题'},keyword:{meaning:{zh:'新解释'}}}},zhangToken)
      assert.equal(zhangSaved.meta.question.zh,'新问题')
      assert.equal(zhangSaved.meta.question.en,zhangMeta.question.en)
      assert.equal(zhangSaved.meta.keyword.meaning.en,zhangMeta.keyword.meaning.en)
      assert.deepEqual(zhangSaved.meta.source,zhangMeta.source)
      assert.deepEqual(zhangSaved.meta.extension,zhangMeta.extension)
      assert.deepEqual(zhangSaved.meta.options,zhangMeta.options)
    })
    const zhangInvalid = [
      ['null',null], ['数组',[]], ['字符串','错误'], ['问题数值',{question:42}],
      ['问题过长',{question:'字'.repeat(301)}], ['反思过长',{reflection:'字'.repeat(501)}],
      ['关键词类型',{keyword:'山'}], ['关键词过长',{keyword:{text:'字'.repeat(61)}}],
      ['选项非数组',{options:{}}], ['选项过多',{options:Array(7).fill(zhangMeta.options[0])}],
      ['选项空文本',{options:[{text:' ',feedback:'提示',helpful:true}]}],
      ['选项空反馈',{options:[{text:'回答',feedback:' ',helpful:true}]}],
      ['选项非布尔',{options:[{text:'回答',feedback:'提示',helpful:'true'}]}],
      ['选项文字过长',{options:[{text:'字'.repeat(201),feedback:'提示',helpful:true}]}],
      ['无问题有选项',{question:null}], ['任务非数组',{tasks:'任务'}],
      ['任务空文本',{tasks:['']}], ['任务过多',{tasks:Array(13).fill('任务')}],
      ['任务过长',{tasks:['字'.repeat(501)]}], ['创编非布尔',{adaptation:'yes'}],
      ['双语非文字',{question:{zh:1,en:'Question'}}], ['总量过大',{extension:'x'.repeat(65537)}]
    ]
    for(const [zhangName,zhangPatch] of zhangInvalid) await zhangCheck('拒绝'+zhangName+'且不写入',async()=>{
      const zhangBefore=zhangDb.prepare('SELECT meta_json FROM zhang_contents WHERE id=?').get(zhangCourse.id).meta_json
      await zhangRequest('PUT','admin/contents/'+zhangCourse.id,{meta:zhangPatch},zhangToken,400)
      assert.equal(zhangDb.prepare('SELECT meta_json FROM zhang_contents WHERE id=?').get(zhangCourse.id).meta_json,zhangBefore)
    })
    await zhangCheck('非法新增不创建课程',async()=>{
      const zhangBefore=zhangDb.prepare('SELECT COUNT(*) AS total FROM zhang_contents').get().total
      await zhangRequest('POST','admin/contents',{title:'非法课程',category_id:zhangCategory,meta:{tasks:[null]}},zhangToken,400)
      assert.equal(zhangDb.prepare('SELECT COUNT(*) AS total FROM zhang_contents').get().total,zhangBefore)
    })
    await zhangCheck('清空互动数组和可选文本仍保留来源',async()=>{
      const zhangSaved=await zhangRequest('PUT','admin/contents/'+zhangCourse.id,{meta:{options:[],tasks:[],question:null,reflection:null,keyword:null}},zhangToken)
      assert.deepEqual(zhangSaved.meta.tasks,[])
      assert.deepEqual(zhangSaved.meta.options,[])
      assert.equal(zhangSaved.meta.question,null)
      assert.deepEqual(zhangSaved.meta.source,zhangMeta.source)
    })
    await zhangCheck('无互动课程正常创建和读取',async()=>{
      const zhangEmpty=await zhangCreate({})
      assert.deepEqual((await zhangRequest('GET','contents/'+zhangEmpty.id)).meta,{})
    })
    await zhangCheck('现有十条种子课程兼容校验',async()=>{
      const {zhangValidateContentMeta}=globalThis.ZHANG_CONTENT_META
      for(const zhangRow of zhangDb.prepare("SELECT meta_json FROM zhang_contents WHERE slug NOT LIKE 'custom-%'").all()) {
        assert.equal(zhangValidateContentMeta(JSON.parse(zhangRow.meta_json)).error,undefined)
      }
    })
  } finally {
    for(const zhangId of zhangIds) await zhangRequest('DELETE','admin/contents/'+zhangId,undefined,zhangToken)
    writeFileSync(path.join(zhangRunRoot,'meta-results.json'),JSON.stringify(zhangResults,null,2),'utf8')
  }
  if(zhangResults.some(zhangItem=>!zhangItem.passed)) throw new Error('互动课程专项存在未通过项')
  console.log('Content meta checks passed: '+zhangResults.length+'/'+zhangResults.length)
}
