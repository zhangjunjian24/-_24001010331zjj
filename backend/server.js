/*
  文件：backend/server.js
  姓名：张钧健
  学号：24001010331
  时间：2026-12-09
  说明：Express 入口。挂载统一响应接口、静态页面、本地图片与上传文件，并自动初始化数据库。
*/

import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import cors from 'cors'
import { zhangInitSchema, zhangHasSeedData } from './db.js'
import { zhangSeedDatabase } from './seed.js'
import { zhangFail } from './lib/response.js'
import authRouter from './routes/auth.js'
import publicRouter from './routes/public.js'
import userRouter from './routes/user.js'
import adminRouter from './routes/admin.js'
import zhangAiRouter from './routes/ai.js'

const directory = path.dirname(fileURLToPath(import.meta.url))
const rootDirectory = path.join(directory, '..')
const uploadRoot = process.env.ZHANG_UPLOAD_DIR || path.join(directory, 'uploads')

zhangInitSchema()
if (!zhangHasSeedData()) {
  zhangSeedDatabase({ ifEmpty: true, quiet: true })
}

export const app = express()
app.disable('x-powered-by')
app.use(cors())
app.use(express.json({ limit: '2mb' }))
app.use(express.urlencoded({ extended: true, limit: '2mb' }))

app.use('/api/auth', authRouter)
app.use('/api/admin', adminRouter)
app.use('/api/ai', zhangAiRouter)
app.use('/api', publicRouter)
app.use('/api', userRouter)

app.use('/api', (req, res) => {
  zhangFail(res, 404, '接口不存在：' + req.method + ' ' + req.originalUrl)
})

app.use('/uploads', express.static(uploadRoot, { maxAge: '7d', fallthrough: true }))

const BLOCKED = [
  '/backend',
  '/docs',
  '/database',
  '/shared',
  '/node_modules',
  '/data',
  '/.git',
  '/package.json',
  '/package-lock.json',
  '/agents.md',
  '/README.md'
]
app.use((req, res, next) => {
  const blocked = BLOCKED.some((prefix) => req.path === prefix || req.path.startsWith(prefix + '/'))
  if (blocked) return res.status(404).send('Not found')
  next()
})

app.use(express.static(rootDirectory, { extensions: ['html'], dotfiles: 'ignore' }))

app.use((req, res) => {
  res.status(404).type('text/plain; charset=utf-8').send('页面不存在 / Not found')
})

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error)
  if (error && error.code === 'LIMIT_FILE_SIZE') return zhangFail(res, 413, '文件太大，请压缩后再上传')
  console.error('Request failed:', error && (error.message || error.code || error.name))
  zhangFail(res, 500, '服务器内部错误，请稍后再试')
})

const port = Number(process.env.PORT) || 3003

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  app.listen(port, '127.0.0.1', () => {
    console.log('Shanhai Explorer API & site: http://127.0.0.1:' + port)
  })
}

export default app
