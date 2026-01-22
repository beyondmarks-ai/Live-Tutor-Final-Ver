
export interface UploadedFile {
  name: string;
  type: string;
  base64: string;
  previewUrl: string;
  currentPage: number;
  totalPages: number;
  rawFile?: File;
}

export enum AnalysisMode {
  IDLE = 'IDLE',
  SUMMARY = 'SUMMARY',
  CONTEXT = 'CONTEXT',
  LIVE = 'LIVE',
  QA = 'QA',
  NOTE = 'NOTE',
  SOCRATIC = 'SOCRATIC',
  QUIZ = 'QUIZ'
}

export interface NoteSegment {
  id: string;
  topic: string;
  content: string;
  imageUrl?: string | null;
  timestamp: number;
}

export interface MemoryItem {
  id: string;
  topic: string;
  content: string;
  lastReviewed: number;
  nextReview: number;
  strength: number; // 0 to 100
  intervalCount: number;
}

export interface SocraticMessage {
  role: 'user' | 'model';
  text: string;
}

export interface TranscriptionItem {
  speaker: 'user' | 'ai';
  text: string;
  timestamp: number;
}

export interface WhiteboardSessionData {
  topic: string;
  keyPoints: string[];
  diagrams: string[];
  formulas: string[];
  timestamp: number;
}

export interface BoardItem {
  type: 'text' | 'list' | 'math';
  content: string | string[];
  title?: string;
}

export interface BoardState {
  HEADER: BoardItem | null;
  CORE: BoardItem[];
  SIDEBAR: BoardItem[];
  FOOTER: BoardItem | null;
}
