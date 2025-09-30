# ReadSense架构流程图

```
用户浏览 https://news.com/article
           ↓
    [Content Script 注入]
    - 运行在 news.com 页面上下文中
    - 读取页面DOM: document.querySelector('article')
    - 创建悬浮按钮
           ↓ (用户点击按钮)
    [创建 iframe]
    sidebarElement.src = chrome.runtime.getURL('index.html')
           ↓
    [Sidebar React App 加载在 iframe 中]
    - URL: chrome-extension://abc123/index.html
    - 这是一个完整的React应用！
           ↓
    [跨frame通信]
    Content Script → Sidebar:
    postMessage({
      type: 'PAGE_CONTENT',
      data: { url, content }
    })
           ↓
    [Sidebar调用后端]
    fetch('http://localhost:3000/api/analyze', {
      method: 'POST',
      body: JSON.stringify({ url, content })
    })
           ↓
    [显示分析结果]
```

## 关键洞察

1. **Content Script**: 有权限但UI受限
   - ✅ 可以读取任意页面DOM
   - ❌ 很难做复杂UI

2. **Sidebar React App**: UI强大但权限受限
   - ✅ 完整的React生态，丰富UI
   - ❌ 只能在自己的iframe中运行

3. **完美组合**:
   - Content Script负责"数据获取"
   - Sidebar App负责"数据展示和交互"
   - Web后端负责"数据处理"