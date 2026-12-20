import { z } from 'zod';

export type Role = 'USER' | 'RESEARCHER' | 'ADMIN';

export type PaperStatus = 
  | 'UPLOADED'
  | 'QUEUED'
  | 'EXTRACTING'
  | 'EMBEDDING'
  | 'SUMMARIZING'
  | 'COMPLETED'
  | 'FAILED';

export type SummaryType = 
  | 'EXECUTIVE_30S'
  | 'COMPREHENSIVE_SECTIONAL'
  | 'PROBLEM_CONTRIBUTIONS'
  | 'METHODOLOGY_EVALUATION'
  | 'LIMITATIONS_FUTURE_WORK';

export interface PaperSection {
  heading: string;
  sectionType?: string;
  ordinal: number;
  pageStart: number;
  pageEnd: number;
  content: string;
}

export interface SummaryItem {
  summaryType: SummaryType;
  contentJson: string | Record<string, any>;
  modelProvider: string;
  modelName: string;
  promptVersion: string;
  createdAt: string;
}

export interface Chunk {
  id: string;
  paperId: string;
  sectionHeading?: string;
  ordinal: number;
  text: string;
  tokenCount: number;
  pageStart: number;
  pageEnd: number;
  embedding?: number[];
  score?: number;
  createdAt: string;
}

export interface Paper {
  id: string;
  ownerId: string;
  title: string;
  authors: string[];
  doi?: string;
  abstract?: string;
  publicationYear?: number;
  venue?: string;
  storageKey: string;
  contentHash: string;
  fileSizeBytes: number;
  pageCount: number;
  status: PaperStatus;
  statusError?: string;
  sections?: PaperSection[];
  summaries?: SummaryItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CitationItem {
  chunkId: string;
  pageNumber: number;
  sectionHeading?: string;
  quotedText: string;
  confidenceScore: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  modelName?: string;
  latencyMs?: number;
  citations: CitationItem[];
  createdAt: string;
}

export interface ChatSession {
  id: string;
  ownerId: string;
  paperId: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface ComparisonMatrixRow {
  paperId: string;
  paperTitle: string;
  researchProblem: string;
  proposedMethod: string;
  datasets: string[];
  metricsAndResults: string;
  limitations: string;
  supportingCitations: CitationItem[];
}

export interface ComparisonReport {
  id: string;
  ownerId: string;
  title: string;
  targetPaperIds: string[];
  matrix: ComparisonMatrixRow[];
  synthesisMd: string;
  modelName: string;
  createdAt: string;
}

export interface ResearchGapHypothesis {
  id: string;
  topic: string;
  hypothesis: string;
  evidenceType: 'CONFLICTING_RESULTS' | 'UNDEREXPLORED_SETTING' | 'COMMON_LIMITATION' | 'UNTESTED_HYPOTHESIS';
  supportingPapers: { paperId: string; paperTitle: string; quote: string }[];
  counterEvidence: { paperId: string; paperTitle: string; quote: string }[];
  confidence: 'TENTATIVE' | 'MODERATE' | 'SOLID';
  suggestedValidation: string;
}

// Zod Validation Schemas
export const objectIdRegex = /^[0-9a-fA-F]{24}$/;
export const objectIdSchema = z.string().regex(objectIdRegex, "Must be a valid 24-character hexadecimal MongoDB ObjectId");

export const UploadSessionSchema = z.object({
  filename: z.string().min(1).max(255).regex(/\.pdf$/i, "File must be a PDF"),
  fileSizeBytes: z.number().int().positive().max(52428800, "File size must not exceed 50MB"),
  contentHash: z.string().length(64, "Must be valid SHA-256 hex string")
});

export const ChatInquirySchema = z.object({
  sessionId: z.string().optional(),
  question: z.string().min(2).max(2000),
  modelMode: z.enum(['auto', 'hosted_fast', 'hosted_deep', 'local_ollama', 'mock']).default('auto'),
  temperature: z.number().min(0).max(1).default(0.2)
});

export const ComparisonRequestSchema = z.object({
  paperIds: z.array(z.string()).min(2).max(10),
  focusAspects: z.array(z.string()).default([
    'PROBLEM_STATEMENT',
    'PROPOSED_ARCHITECTURE',
    'DATASETS_USED',
    'METRICS_AND_RESULTS',
    'KEY_LIMITATIONS'
  ])
});
