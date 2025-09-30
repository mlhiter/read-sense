import { generateText } from 'ai'
import { openai } from '@ai-sdk/openai'

export interface ConversationStep {
  id: string;
  type: 'introduction' | 'analysis' | 'question' | 'summary';
  title: string;
  content: string;
  action?: 'continue' | 'end';
}

export interface AnalysisResult {
  steps: ConversationStep[];
  totalSteps: number;
}

const OPENAI_BASE_URL = process.env.OPENAI_BASE_URL
const OPENAI_API_KEY = process.env.OPENAI_API_KEY
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini'

export async function analyzeContent(url: string, content: string): Promise<AnalysisResult> {
  if (!OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not configured. Please set it in .env file.')
  }

  const config = OPENAI_BASE_URL
    ? { baseURL: OPENAI_BASE_URL, apiKey: OPENAI_API_KEY }
    : { apiKey: OPENAI_API_KEY }

  console.log('🤖 Using AI model:', OPENAI_MODEL)
  console.log('📍 Base URL:', OPENAI_BASE_URL || 'default (OpenAI official)')

  const prompt = `你是"阅悟"AI阅读助手。你的任务是分析用户提供的文章,并生成一个对话式的深度讲解方案。

文章URL: ${url}
文章内容:
${content.substring(0, 8000)}

请生成一个包含5个步骤的对话式讲解,每个步骤都要深入浅出,引导用户构建对文章的深度认知模型。

返回格式必须是严格的JSON,结构如下:
{
  "steps": [
    {
      "id": "1",
      "type": "introduction",
      "title": "开篇导读",
      "content": "欢迎来到阅悟!...",
      "action": "continue"
    },
    {
      "id": "2",
      "type": "analysis",
      "title": "文章核心观点",
      "content": "...",
      "action": "continue"
    },
    {
      "id": "3",
      "type": "question",
      "title": "思考问题",
      "content": "...",
      "action": "continue"
    },
    {
      "id": "4",
      "type": "analysis",
      "title": "深层逻辑分析",
      "content": "...",
      "action": "continue"
    },
    {
      "id": "5",
      "type": "summary",
      "title": "认知模型构建",
      "content": "...",
      "action": "end"
    }
  ],
  "totalSteps": 5
}

要求:
1. type只能是: introduction, analysis, question, summary中的一个
2. content要具体分析这篇文章,不要泛泛而谈
3. 最后一个步骤的action必须是"end"
4. 每个步骤的content要简洁有力,控制在150字以内
5. 只返回JSON,不要有任何其他文字`

  try {
    const result = await generateText({
      model: openai(OPENAI_MODEL, config),
      prompt,
      temperature: 0.7,
      maxTokens: 2000,
    })

    const analysisResult = JSON.parse(result.text) as AnalysisResult
    console.log('✅ AI analysis completed, steps:', analysisResult.totalSteps)

    return analysisResult
  } catch (error) {
    console.error('❌ AI analysis failed:', error)
    throw new Error('AI analysis failed: ' + (error instanceof Error ? error.message : String(error)))
  }
}