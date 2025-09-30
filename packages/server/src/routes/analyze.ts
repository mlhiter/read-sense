import { Hono } from 'hono'
import { analyzeContent, type AnalysisResult } from '../lib/ai-service.js'

// 内存缓存
const cache = new Map<string, AnalysisResult>()

export const analyzeRoute = new Hono()

// GET /api/analyze - 获取API状态和缓存大小
analyzeRoute.get('/analyze', (c) => {
  return c.json({
    message: 'ReadSense Analysis API',
    cacheSize: cache.size,
    cached_urls: Array.from(cache.keys()).slice(0, 5) // 显示前5个缓存的URL
  })
})

// POST /api/analyze - 分析文章内容
analyzeRoute.post('/analyze', async (c) => {
  try {
    const body = await c.req.json()
    const { url, content } = body

    if (!url || !content) {
      return c.json(
        { error: 'URL and content are required' },
        400
      )
    }

    // 检查缓存
    if (cache.has(url)) {
      console.log('🎯 Cache hit for URL:', url)
      return c.json(cache.get(url))
    }

    // 缓存未命中，调用AI分析
    console.log('🔍 Cache miss for URL:', url)
    const analysisResult = await analyzeContent(url, content)

    // 存入缓存
    cache.set(url, analysisResult)
    console.log('💾 Cached for:', url)

    return c.json(analysisResult)
  } catch (error) {
    console.error('❌ Analysis error:', error)
    return c.json(
      { error: 'Internal server error' },
      500
    )
  }
})