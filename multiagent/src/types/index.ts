export interface DetectionRequest {
  emailContent: string;
  urls: string[];
  metadata?: Record<string, any>;
}

export interface DetectionResponse {
  requestId: string;
  verdict: PhishingVerdict;
  riskScore: number;
  confidence: number;
  evidence: Evidence[];
  thinkingProcess: ThinkingStep[];
  timestamp: string;
}

export interface PhishingVerdict {
  isPhishing: boolean;
  threatLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  category?: string[];
  confidence: number;
}

export interface Evidence {
  source: string;
  finding: string;
  confidence: number;
  details: Record<string, any>;
}

export interface ThinkingStep {
  agent: string;
  thought: string;
  action?: string;
  observation?: string;
  timestamp: string;
}

export interface AgentState {
  requestId: string;
  input: DetectionRequest;
  urlFindings?: URLFindings;
  contentFindings?: ContentFindings;
  statistics?: RiskStatistics;
  thinking: ThinkingStep[];
  errors: Error[];
}

export interface URLFindings {
  urls: AnalyzedURL[];
  suspiciousPatterns: string[];
  redirectChains: RedirectChain[];
  domainReputation: DomainReputation;
  overallRisk: number;
}

export interface ContentFindings {
  textMarkers: string[];
  manipulationScore: number;

  urgencyScore: number;
  fearScore: number;
  authorityScore: number;
  greedScore: number;
  curiosityScore: number;

  tactics: string[];
  severity: string;
}


export interface RiskStatistics {
  bayesianScore: number;
  bayesianProbability: number ;
  weightedScore: number;
  confidenceInterval: [number, number];
  contributingFactors: FactorContribution[];
  finalVerdict: PhishingVerdict;
}

export interface FactorContribution {
  factor: string;
  weight: number;
  score: number;
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface AnalyzedURL {
  original: string;
  normalized: string;
  domain: string;
  tld: string;
  entropy: number;
  suspicious: boolean;
  riskScore: number;
  features: URLFeatures;
}

export interface URLFeatures {
  hasIPAddress: boolean;
  hasSpecialChars: boolean;
  isShortened: boolean;
  subdomainCount: number;
  pathDepth: number;
  usesHttps: boolean;
}

export interface RedirectChain {
  url: string;
  resolved: string;
  hops: string[];
  isSuspicious: boolean;
}


export interface DomainReputation {
  domain: string;
  age: number | null;
  registrar: string | null;
  isKnownMalicious: boolean;
  trustScore: number;
}

export interface NLPMarker {
  type: 'URGENCY' | 'FEAR' | 'AUTHORITY' | 'GREED' | 'CURIOSITY';
  text: string;
  position: number[];
  confidence: number;
}