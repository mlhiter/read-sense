// Content script for ReadSense extension
import { Readability } from '@mozilla/readability';

interface ReadSenseButton {
  element: HTMLElement;
  cleanup: () => void;
}

interface ReadSenseSidebar {
  element: HTMLIFrameElement;
  cleanup: () => void;
}

class ReadSenseContentScript {
  private button: ReadSenseButton | null = null;
  private sidebar: ReadSenseSidebar | null = null;
  private isActive = false;

  constructor() {
    this.init();
  }

  private init() {
    // 等待页面加载完成
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.createButton());
    } else {
      this.createButton();
    }
  }

  private createButton() {
    // 检查页面是否有足够的文本内容
    const textContent = this.extractTextContent();
    if (textContent.length < 100) {
      return; // 内容太少，不显示按钮
    }

    const buttonElement = document.createElement('div');
    buttonElement.id = 'readsense-button';
    buttonElement.innerHTML = `
      <div style="
        position: fixed;
        top: 50%;
        right: 20px;
        transform: translateY(-50%);
        z-index: 10000;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 12px 16px;
        border-radius: 50px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        cursor: pointer;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        font-size: 14px;
        font-weight: 600;
        transition: all 0.3s ease;
        user-select: none;
        border: none;
        backdrop-filter: blur(10px);
      ">
        📖 阅悟
      </div>
    `;

    // 添加悬停效果
    const button = buttonElement.firstElementChild as HTMLElement;
    button.addEventListener('mouseenter', () => {
      button.style.transform = 'scale(1.05)';
      button.style.boxShadow = '0 6px 20px rgba(0,0,0,0.3)';
    });

    button.addEventListener('mouseleave', () => {
      button.style.transform = 'scale(1)';
      button.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
    });

    button.addEventListener('click', () => this.toggleSidebar());

    document.body.appendChild(buttonElement);

    this.button = {
      element: buttonElement,
      cleanup: () => buttonElement.remove()
    };
  }

  private toggleSidebar() {
    if (this.isActive) {
      this.closeSidebar();
    } else {
      this.openSidebar();
    }
  }

  private openSidebar() {
    if (this.sidebar) return;

    const sidebarElement = document.createElement('iframe');
    sidebarElement.id = 'readsense-sidebar';
    sidebarElement.src = chrome.runtime.getURL('index.html');
    sidebarElement.style.cssText = `
      position: fixed;
      top: 0;
      right: -400px;
      width: 400px;
      height: 100vh;
      border: none;
      z-index: 10001;
      background: white;
      box-shadow: -2px 0 10px rgba(0,0,0,0.1);
      transition: right 0.3s ease;
    `;

    document.body.appendChild(sidebarElement);

    // 触发滑入动画
    setTimeout(() => {
      sidebarElement.style.right = '0px';
    }, 10);

    // 页面内容向左挤压
    document.body.style.transition = 'margin-right 0.3s ease';
    document.body.style.marginRight = '400px';

    this.sidebar = {
      element: sidebarElement,
      cleanup: () => {
        document.body.style.marginRight = '0px';
        sidebarElement.style.right = '-400px';
        setTimeout(() => sidebarElement.remove(), 300);
      }
    };

    this.isActive = true;

    // 监听来自侧边栏的消息
    window.addEventListener('message', this.handleSidebarMessage);

    // 发送页面内容到侧边栏
    setTimeout(() => {
      this.sendContentToSidebar();
    }, 500);
  }

  private closeSidebar() {
    if (!this.sidebar) return;

    this.sidebar.cleanup();
    this.sidebar = null;
    this.isActive = false;

    window.removeEventListener('message', this.handleSidebarMessage);
  }

  private handleSidebarMessage = (event: MessageEvent) => {
    if (event.data.type === 'CLOSE_SIDEBAR') {
      this.closeSidebar();
    }
  };

  private sendContentToSidebar() {
    if (!this.sidebar) return;

    try {
      // 使用 Readability 提取完整的文章信息
      const documentClone = document.cloneNode(true) as Document;
      const reader = new Readability(documentClone);
      const article = reader.parse();

      if (article) {
        this.sidebar.element.contentWindow?.postMessage({
          type: 'PAGE_CONTENT',
          data: {
            url: window.location.href,
            content: article.textContent || '',
            title: article.title || document.title,
            author: article.byline || undefined,
            excerpt: article.excerpt || undefined,
            siteName: article.siteName || window.location.hostname
          }
        }, '*');
      } else {
        // 解析失败，发送基本信息
        console.warn('Readability parse failed, sending minimal content');
        this.sidebar.element.contentWindow?.postMessage({
          type: 'PAGE_CONTENT',
          data: {
            url: window.location.href,
            content: document.body.textContent?.trim() || '',
            title: document.title
          }
        }, '*');
      }
    } catch (error) {
      console.error('Error sending content to sidebar:', error);
    }
  }

  private extractTextContent(): string {
    try {
      // 使用 Mozilla Readability 进行专业的内容提取
      const documentClone = document.cloneNode(true) as Document;
      const reader = new Readability(documentClone);
      const article = reader.parse();

      if (article && article.textContent) {
        // 返回清洁的纯文本内容
        return article.textContent.trim();
      }

      // 如果 Readability 解析失败，返回空字符串
      console.warn('Readability failed to parse article, content may be too short or not article-like');
      return '';
    } catch (error) {
      console.error('Error extracting content:', error);
      return '';
    }
  }

  public destroy() {
    this.button?.cleanup();
    this.sidebar?.cleanup();
    window.removeEventListener('message', this.handleSidebarMessage);
  }
}

// 初始化内容脚本
let readSenseInstance: ReadSenseContentScript | null = null;

if (!readSenseInstance) {
  readSenseInstance = new ReadSenseContentScript();
}

// 清理函数
window.addEventListener('beforeunload', () => {
  readSenseInstance?.destroy();
});