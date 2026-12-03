
export interface ScoringParameter {
  id: string;
  name: string;
  weight: number;
  category?: string; // New field
  rating?: number; // 1-5
  weightedScore?: number;
  rationale?: string;
}

export interface BrandData {
  name: string;
  tracxnData?: any;
  socialSummary?: string;
}

export interface CollaborationConcept {
  title: string;
  description: string;
}

export interface Risk {
  risk: string;
  mitigation: string;
}

export interface RoadmapPhase {
  phase: string;
  timeframe: string;
  activities: string[];
  objective: string;
}

export interface CommunicationChannel {
  channel: string;
  tactic: string;
  rationale: string;
}

export interface StrategicRoadmap {
  phases: RoadmapPhase[];
  communicationStrategies: CommunicationChannel[];
}

export interface AnalysisResult {
  executiveSummary: string;
  brandAMomentum?: "Rising" | "Stable" | "Declining";
  brandBMomentum?: "Rising" | "Stable" | "Declining";
  parameters: ScoringParameter[];
  rawSum: number;
  finalPercentage: number;
  recommendation: "Go" | "Pilot" | "No-Go";
  suggestedModel: string;
  concepts: CollaborationConcept[];
  risks: Risk[];
  roadmap?: StrategicRoadmap;
  sources: string[];
}

export interface AnalysisRequest {
  brandA: string;
  brandB: string;
  scope: string;
  geography: string;
  timeline: string;
  weights: Record<string, number>;
  apiKey?: string; // unused: Gemini key now lives server-side
  tracxnKey?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
