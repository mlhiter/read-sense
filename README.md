# 阅悟 (ReadSense) MVP

一个创新的AI阅读助手，通过对话式讲解帮助用户构建深度认知模型。

## 项目结构

```
/readsense-mvp
├── /packages
│   ├── /extension      # 浏览器插件前端 (React App)
│   └── /web            # 后端服务 (Next.js App)
└── package.json        # monorepo 配置
```

## 技术栈

- **后端**: Next.js (App Router), Prisma, PostgreSQL
- **前端**: React, Vite, Web Extension APIs (Manifest V3)
- **开发工具**: TypeScript, pnpm workspaces

## 开发环境设置

### 1. 安装依赖

```bash
# 在项目根目录
pnpm install

# 安装各个子项目的依赖
cd packages/web && npm install
cd ../extension && npm install
```

### 2. 启动后端服务

```bash
cd packages/web
npm run dev
```

后端将在 http://localhost:3000 启动

### 3. 构建浏览器插件

```bash
cd packages/extension
npm run build:extension
```

插件文件将构建到 `packages/extension/dist/` 目录

### 4. 安装浏览器插件

1. 打开 Chrome 浏览器
2. 访问 `chrome://extensions/`
3. 开启"开发者模式"
4. 点击"加载已解压的扩展程序"
5. 选择 `packages/extension/dist/` 目录

## 使用方法

1. 确保后端服务正在运行 (http://localhost:3000)
2. 在任意网页上，你会看到一个"📖 阅悟"悬浮按钮
3. 点击按钮，右侧会滑出侧边栏
4. 系统会自动分析文章内容并提供对话式讲解
5. 点击"继续"按钮逐步体验完整的阅读指导流程

## 核心功能

- ✅ 自动检测页面文章内容
- ✅ 智能缓存分析结果
- ✅ 对话式分步讲解
- ✅ 响应式侧边栏界面
- ✅ 跨站点兼容性

## 开发命令

```bash
# 启动后端开发服务器
pnpm dev:web

# 启动插件开发服务器
pnpm dev:extension

# 构建后端
pnpm build:web

# 构建插件
pnpm build:extension

# 同时启动前后端
pnpm dev
```

## 注意事项

1. 确保后端服务 (localhost:3000) 正在运行，否则插件无法获取分析结果
2. 目前使用内存缓存，重启后端服务会清空缓存
3. 插件只在有足够文本内容的页面上显示悬浮按钮
4. 首次分析需要等待1-2秒的模拟AI处理时间

## 后续开发计划

- [ ] 集成真实的大语言模型 API
- [ ] 实现 PostgreSQL 数据库持久化缓存
- [ ] 优化内容提取算法
- [ ] 添加用户偏好设置
- [ ] 支持多语言界面