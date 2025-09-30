import 'dotenv/config'
import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { analyzeRoute } from './routes/analyze.js'

const app = new Hono()

// CORS配置
app.use('*', cors({
  origin: ['chrome-extension://*', 'http://localhost:*'],
  allowMethods: ['GET', 'POST', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}))

// 健康检查
app.get('/', (c) => {
  return c.json({
    message: 'ReadSense Analysis API Server',
    status: 'running',
    timestamp: new Date().toISOString()
  })
})

// API路由
app.route('/api', analyzeRoute)

const port = 3000
console.log(`🚀 ReadSense server starting on port ${port}`)

serve({
  fetch: app.fetch,
  port
})

console.log(`✅ Server running at http://localhost:${port}`)