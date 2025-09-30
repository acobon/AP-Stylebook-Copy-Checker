export interface Correction {
  original: string;
  suggestion: string;
  explanation: string;
}

export interface ParagraphAnalysis {
  originalParagraph: string;
  correctedParagraph: string;
  corrections: Correction[];
}

export interface AnalysisResult {
  summary: string;
  correctedText: string;
  paragraphAnalyses: ParagraphAnalysis[];
}

export enum ProjectType {
  SOCIAL_MEDIA = 'Social Media Campaign',
  BLOG = 'Blog Post',
  WEBSITE = 'Website Copy',
  WHITE_PAPER = 'White Paper',
  GENERAL = 'General Copy',
}

export interface LLMModel {
  id: string;
}
