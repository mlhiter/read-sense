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

export interface PageContent {
  url: string;
  content: string;
  title?: string;
  author?: string;
  excerpt?: string;
  siteName?: string;
}