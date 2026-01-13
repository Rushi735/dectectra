

export enum RiskLevel {
  SAFE = 'SAFE',
  SUSPICIOUS = 'SUSPICIOUS',
  HIGH_RISK = 'HIGH_RISK',
  UNKNOWN = 'UNKNOWN'
}

export enum ContentType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  AUDIO = 'AUDIO',
  VIDEO = 'VIDEO'
}

export interface VerificationResult {
  id: string;
  timestamp: number;
  type: ContentType;
  riskLevel: RiskLevel;
  confidenceScore: number; // 0-100
  summary: string; // Human readable
  details: string[]; // List of signals
  actionRecommendation: string;
  requiresHumanVerification?: boolean; // New specific trigger
  // Blockchain Ledger Fields
  blockHash: string;
  blockHeight: number;
}

export interface HumanChallenge {
  id: string;
  question: string;
  context: string;
  expiresAt: number;
}

export interface CallLogEntry {
  id: string;
  caller: string;
  number: string;
  timestamp: number;
  status: 'BLOCKED' | 'WARNED' | 'CLEAN';
  riskScore: number;
  type: 'Incoming' | 'Outgoing';
  scamType?: string;
}

export type ViewState = 'AUTH' | 'DASHBOARD' | 'VERIFY' | 'HISTORY' | 'SETTINGS' | 'CALL_SHIELD' | 'ADMIN' | 'PROFILE' | 'ETHICS' | 'EDUCATION';

export interface Alert {
  id: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  timestamp: number;
}

export interface TrustScoreWeights {
  aiRisk: number; // 0-100
  humanVerification: number; // 0-100
  alertHistory: number; // 0-100
}

export interface Contact {
  id: string;
  name: string;
  relation: string;
  isTrusted: boolean;
}

export interface AppSettings {
  alerts: {
    critical: boolean;
    warning: boolean;
    info: boolean;
  };
  sensitivity: number; // 1-100
  trustScoreWeights: TrustScoreWeights;
  verificationMethods: {
    textPaste: boolean;
    fileUpload: boolean;
    deepLink: boolean;
  };
  detectionModules: {
    emailFraud: boolean;
    imageForensics: boolean;
    liveCameraScan: boolean;
    voiceAnalysis: boolean;
    videoAnalysis: boolean;
    textAnalysis: boolean;
  };
  contacts: Contact[];
  dataRetentionDays: number;
}

// Auth Types
export interface User {
  id: string;
  email: string;
  name: string; // Added user name
  passwordHash: string; // In a real app, never store plain text
  hasBiometricsEnabled: boolean;
}