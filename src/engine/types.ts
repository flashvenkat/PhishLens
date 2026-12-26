export type AnalysisMode = 'url' | 'message';

export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';

export type FindingCategory =
  | 'lookalike-domain'
  | 'suspicious-url-structure'
  | 'impersonation'
  | 'urgency'
  | 'financial-fraud'
  | 'credential-harvesting'
  | 'ml-signal';

export interface EvidenceSpan {
  start: number;
  end: number;
  text: string;
  label: string;
  severity: RiskLevel;
}

export interface Finding {
  id: string;
  category: FindingCategory;
  title: string;
  description: string;
  severity: RiskLevel;
  points: number;
  evidence: string[];
  spans: EvidenceSpan[];
}

export interface MLAssessment {
  enabled: boolean;
  probability: number; // 0 to 1
  label: 'phishing' | 'legitimate';
  topSignals: string[];
}

export interface RiskReport {
  id: string;
  timestamp: string;
  mode: AnalysisMode;
  sanitizedInput: string;
  defangedInput: string;
  score: number; // 0 to 100
  level: RiskLevel;
  heuristicScore: number;
  mlScore: number | null;
  mlAssessment: MLAssessment;
  findings: Finding[];
  allSpans: EvidenceSpan[];
  recommendations: string[];
  limitationsNote: string;
  extractedUrls: string[];
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  mode: AnalysisMode;
  preview: string;
  score: number;
  level: RiskLevel;
  findingsCount: number;
  report: RiskReport;
}
