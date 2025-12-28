
export interface LinkAnalysisData {
  url: string;
  isSuspicious: boolean;
  domainTrust: 'Verified' | 'Neutral' | 'Suspicious' | 'Malicious';
  technicalChecks: {
    hasHttps: boolean;
    isShortener: boolean;
    hasTyposquatting: boolean;
    isIpAddress: boolean;
  };
  details: string;
}

export interface SmishingReport {
  riskScore: number; // 0 to 100
  riskLevel: 'SAFE' | 'SUSPICIOUS' | 'DANGEROUS';
  triggers: string[]; // e.g., "Urgency", "Scarcity", "Fear"
  isSaleReal: boolean;
  verificationDetails: string;
  linkAnalysis: LinkAnalysisData;
  summary: string;
}

export interface GroundingSource {
  title?: string;
  uri?: string;
}

export interface AnalysisResponse {
  report: SmishingReport;
  groundingSources?: GroundingSource[];
}

export enum AnalysisState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  textSnippet: string;
  data: AnalysisResponse;
}

export interface User {
  username: string;
}
