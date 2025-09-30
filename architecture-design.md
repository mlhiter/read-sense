“阅悟 (ReadSense)” MVP技术架构方案 (修订版)
一、 MVP核心设计原则 (根据新约束修订)
集成式后端 (Integrated Backend): 我们将使用 Next.js的API Routes 来构建后端。这使得前后端可以在一个项目中统一管理，极大提升了开发效率和体验。

缓存优先，而非无状态 (Cache-First, Not Stateless): 我们将直接引入 PostgreSQL 数据库，并使用 Prisma 作为ORM。在MVP阶段，数据库的核心任务是作为分析结果的缓存层，以大幅降低LLM调用成本并提升高频访问页面的响应速度。我们将推迟用户账户等复杂功能。

体验预生成 (Pre-generated Experience): 此核心原则保持不变。后端将一次性生成完整的对话式讲解内容，前端负责分步呈现，以简化状态管理。

标准化的插件交互 (Standardized Extension UX): 采用内容脚本注入悬浮按钮，点击后展开侧边栏UI的成熟交互模式。

二、 修订版高层架构图
+-------------------------------------------------+      +-------------------------------------------+
|  Frontend (Browser Extension)                   |      |  Backend (Next.js Application on Vercel)  |
| +------------------+   +----------------------+ |      | +---------------------------------------+ |
| | Content Script   |-->| Sidebar UI (React)   | |----->| | API Route (/api/analyze)              | |
| | (Injects Button) |   | (Loads in iframe)    | |      | +---------------------------------------+ |
| +------------------+   +----------------------+ |      |                   |                     |
+-------------------------------------------------+      |                   v                     |
                                                       | +---------------------------------------+ |
                                                       | | Prisma Client                         | |
                                                       | +---------------------------------------+ |
                                                       |            |            ^                 |
                                                       |            v            | (Save Result)   |
                                                       | +--------------------+ +----------------+ |
                                                       | | PostgreSQL DB      | | LLM Provider   | |
                                                       | | (Cache Storage)    | | (Gemini/GPT)   | |
                                                       | +--------------------+ +----------------+ |
                                                       +-------------------------------------------+
三、 各模块详细说明
1. Frontend: 浏览器插件
这部分将由几个标准组件构成，以实现您描述的交互效果。

a. 内容脚本 (Content Script):

职责: 这是一个轻量级的JavaScript文件，它会被注入到用户访问的每个页面中。它的唯一任务是在页面右下角等合适位置，渲染一个悬浮的“阅悟”启动按钮。

技术: 原生JavaScript或小型的JS库。

b. 侧边栏UI (Sidebar UI):

职责: 这是与用户交互的核心界面。当用户点击悬浮按钮时，内容脚本会创建一个<iframe>，将这个React应用嵌入其中，以侧边栏的形式展示。它负责提取页面信息，调用后端API，并分步展示返回的对话内容。

重要说明: 这是一个标准的客户端React应用 (Client-Side Rendered)。它不是一个Next.js应用。我们可以使用create-react-app或Vite来创建这个React项目。它与Next.js后端是解耦的。

技术: React (with TypeScript), axios (用于API请求), Zustand (用于状态管理)。

c. 背景脚本 (Background Script / Service Worker):

职责: 负责管理整个插件的生命周期和跨组件通信。例如，监听来自内容脚本的消息（如“用户点击了按钮”）。在MVP阶段，它的逻辑会非常简单。

2. Backend: Next.js 全栈应用
我们将使用一个Next.js项目，主要利用其API Routes功能来作为我们的后端。这可以轻松部署在Vercel等平台上。

a. API Route: /api/analyze:

职责: 这是我们唯一的后端端点。它接收前端发来的包含url和content的POST请求，并执行核心业务逻辑。

逻辑流程:

接收请求，获取url。

查询缓存: 使用Prisma客户端，根据url在PostgreSQL数据库中查找是否已有分析结果。

缓存命中 (Cache Hit): 如果找到，直接将数据库中缓存的JSON结果返回给前端。请求结束。

缓存未命中 (Cache Miss): 如果未找到，则继续执行AI分析逻辑（调用LLM生成完整的对话JSON）。

写入缓存: 在从LLM获取到结果后，使用Prisma客户端将这份新的结果（url作为键，对话JSON作为值）存入PostgreSQL数据库。

将新生成的结果返回给前端。

b. 数据库集成: Prisma + PostgreSQL:

职责: 提供持久化存储能力，在MVP阶段主要用作缓存。

Prisma Schema: 我们的数据库模型会非常简单，可以在prisma/schema.prisma中定义如下：

Code snippet

// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL") // 数据库链接将从环境变量读取
}

// 用于缓存文章分析结果的模型
model CachedAnalysis {
  id          String   @id @default(cuid())
  url         String   @unique // 文章的URL，作为唯一的查询键
  contentJson String   // 存储完整对话的JSON字符串
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
四、 修订版技术栈总览
类别	技术选型	备注
浏览器插件UI	React (TypeScript)	使用Vite或Create React App构建，作为独立的CSR应用。
浏览器插件框架	Web Extension APIs (Manifest V3)	标准的浏览器插件开发规范。
后端框架	Next.js (API Routes)	用于构建API，与数据库和LLM交互。
数据库	PostgreSQL	您提供的数据库，用于缓存分析结果。
ORM	Prisma	现代化的ORM，提供类型安全的数据库访问。
部署	Vercel / Netlify / Railway	完美支持Next.js应用的一键部署。
核心AI	Google Gemini / OpenAI GPT API	用于执行认知建模和对话生成。

Export to Sheets
五、 总结
这个修订版的MVP架构完全采纳了您的技术选型偏好，形成了一个非常现代且高效的开发工作流：

开发体验好：Next.js + Prisma + TypeScript是当前业界领先的全栈开发组合。

成本效益高：引入数据库作为缓存，可以显著降低长期运营中的LLM API成本。

扩展性强：基于这个架构，未来增加用户系统、保存个人阅读历史等功能，只需在Next.js后端和Prisma Schema上进行扩展即可，过程会非常平滑。