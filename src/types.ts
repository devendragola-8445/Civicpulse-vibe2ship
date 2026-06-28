export type IssueCategory = 'Roads' | 'Water' | 'Waste' | 'Lights' | 'Parks' | 'Safety';

export type IssueStatus = 'active' | 'verified' | 'resolved';

export type SeverityLevel = 'Low' | 'Medium' | 'High';

export interface Comment {
  id: string;
  author: string;
  authorAvatar: string;
  content: string;
  createdAt: string;
}

export interface SentimentAnalysis {
  sentiment: string;
  score: number;
  summary: string;
  keyThemes: string[];
}

export interface Report {
  id: string;
  title: string;
  category: IssueCategory;
  description: string;
  latitude: number;
  longitude: number;
  locationName: string;
  status: IssueStatus;
  upvotes: number;
  severity: SeverityLevel;
  reporter: string;
  reporterAvatar: string;
  createdAt: string;
  mediaUrl?: string;
  mediaType?: 'text' | 'image' | 'video' | 'audio';
  aiContext?: string; // Analysis context from Gemini "Urban Detective"
  actionNeeded?: string; // Immediate dispatch or routine inspection
  verifiedBy: string[]; // List of mock users who verified
  comments: Comment[];
  sentimentAnalysis?: SentimentAnalysis;
}

export interface ImpactMetrics {
  totalReports: number;
  issuesFixedThisMonth: number;
  communityXpPool: number;
  averageResolutionTimeHours: number;
}

export interface CivicNotification {
  id: string;
  type: 'verify' | 'comment' | 'resolve' | 'general';
  title: string;
  message: string;
  reportId?: string;
  reportTitle?: string;
  authorName?: string;
  authorAvatar?: string;
  timestamp: string;
  unread: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'celebrate';
  title: string;
  message: string;
  reportId?: string;
}
