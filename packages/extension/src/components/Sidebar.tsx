import { useState, useEffect } from 'react';
import type { AnalysisResult, ConversationStep, PageContent } from '../types';

const Sidebar: React.FC = () => {
  const [pageContent, setPageContent] = useState<PageContent | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // 监听来自content script的消息
    const handleMessage = (event: MessageEvent) => {
      if (event.data.type === 'PAGE_CONTENT') {
        setPageContent(event.data.data);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  useEffect(() => {
    if (pageContent && !analysisResult) {
      analyzeContent();
    }
  }, [pageContent]);

  const analyzeContent = async () => {
    if (!pageContent) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:3000/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: pageContent.url,
          content: pageContent.content
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: AnalysisResult = await response.json();
      setAnalysisResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (analysisResult && currentStepIndex < analysisResult.steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    }
  };

  const handleClose = () => {
    window.parent.postMessage({ type: 'CLOSE_SIDEBAR' }, '*');
  };

  const getCurrentStep = (): ConversationStep | null => {
    return analysisResult?.steps[currentStepIndex] || null;
  };

  const currentStep = getCurrentStep();
  const isLastStep = currentStep?.action === 'end' ||
                    (analysisResult && currentStepIndex >= analysisResult.steps.length - 1);

  return (
    <div style={{
      width: '100%',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      backgroundColor: '#ffffff'
    }}>
      {/* Header */}
      <div style={{
        padding: '20px',
        borderBottom: '1px solid #e0e0e0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#f8f9fa'
      }}>
        <h2 style={{
          margin: 0,
          fontSize: '18px',
          fontWeight: '600',
          color: '#2c3e50'
        }}>
          📖 阅悟
        </h2>
        <button
          onClick={handleClose}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '20px',
            cursor: 'pointer',
            color: '#666',
            padding: '4px 8px',
            borderRadius: '4px'
          }}
        >
          ✕
        </button>
      </div>

      {/* Content */}
      <div style={{
        flex: 1,
        padding: '20px',
        overflow: 'auto'
      }}>
        {loading && (
          <div style={{
            textAlign: 'center',
            padding: '40px 20px',
            color: '#666'
          }}>
            <div style={{
              animation: 'spin 1s linear infinite',
              width: '40px',
              height: '40px',
              border: '4px solid #f3f3f3',
              borderTop: '4px solid #3498db',
              borderRadius: '50%',
              margin: '0 auto 20px'
            }}></div>
            正在分析文章内容...
          </div>
        )}

        {error && (
          <div style={{
            padding: '20px',
            backgroundColor: '#fee',
            border: '1px solid #fcc',
            borderRadius: '8px',
            color: '#c00',
            marginBottom: '20px'
          }}>
            <strong>分析失败:</strong> {error}
            <br />
            <button
              onClick={analyzeContent}
              style={{
                marginTop: '10px',
                padding: '8px 16px',
                backgroundColor: '#3498db',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              重试
            </button>
          </div>
        )}

        {!loading && !error && !pageContent && (
          <div style={{
            textAlign: 'center',
            padding: '40px 20px',
            color: '#666'
          }}>
            等待页面内容加载...
          </div>
        )}

        {currentStep && (
          <div>
            <div style={{
              marginBottom: '20px',
              padding: '10px',
              backgroundColor: '#e8f4fd',
              borderRadius: '8px',
              fontSize: '14px',
              color: '#2980b9'
            }}>
              第 {currentStepIndex + 1} 步 / 共 {analysisResult?.totalSteps} 步
            </div>

            <h3 style={{
              fontSize: '20px',
              fontWeight: '600',
              color: '#2c3e50',
              marginBottom: '16px'
            }}>
              {currentStep.title}
            </h3>

            <div style={{
              fontSize: '16px',
              lineHeight: '1.6',
              color: '#34495e',
              marginBottom: '30px'
            }}>
              {currentStep.content}
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{
                fontSize: '14px',
                color: '#7f8c8d'
              }}>
                {currentStep.type === 'introduction' && '🚀 开始阅读之旅'}
                {currentStep.type === 'analysis' && '🔍 深度分析'}
                {currentStep.type === 'question' && '💭 思考问题'}
                {currentStep.type === 'summary' && '📝 总结收获'}
              </div>

              {!isLastStep && (
                <button
                  onClick={handleContinue}
                  style={{
                    padding: '12px 24px',
                    backgroundColor: '#3498db',
                    color: 'white',
                    border: 'none',
                    borderRadius: '25px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'background-color 0.3s ease'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.backgroundColor = '#2980b9';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.backgroundColor = '#3498db';
                  }}
                >
                  继续 →
                </button>
              )}

              {isLastStep && (
                <button
                  onClick={handleClose}
                  style={{
                    padding: '12px 24px',
                    backgroundColor: '#27ae60',
                    color: 'white',
                    border: 'none',
                    borderRadius: '25px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  完成阅读 ✓
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default Sidebar;