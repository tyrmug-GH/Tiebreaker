export type AnalysisType = 'pros_cons' | 'comparison' | 'swot';

export interface ProConItem {
  id: string;
  type: 'pro' | 'con';
  title: string;
  description: string;
  category: string;
  weight: number; // Importance rating (1 to 5) set by user / initial AI
}

export interface ComparisonOption {
  id: string; // e.g., 'opt-1', 'opt-2'
  name: string;
  description?: string;
}

export interface ComparisonCriterion {
  id: string; // e.g., 'crit-1', 'crit-2'
  name: string;
  description: string;
  weight: number; // Importance element (1 to 5)
}

export interface ComparisonMatrixCell {
  optionId: string;
  criterionId: string;
  score: number; // rating 1 to 5
  explanation: string;
}

export interface SwotItem {
  id: string;
  title: string;
  description: string;
  severityOrPotential: number; // 1 to 5 significance
  actionableStep?: string; // AI recommendation for leverage / mitigation
}

export interface DecisionResult {
  id: string;
  title: string;
  description: string;
  context?: string;
  type: AnalysisType;
  createdAt: string;
  
  // Conditionally populated based on model results
  prosConsData?: {
    items: ProConItem[];
    summary: string;
    recommendation: string;
  };
  comparisonData?: {
    options: ComparisonOption[];
    criteria: ComparisonCriterion[];
    matrix: ComparisonMatrixCell[];
    summary: string;
    recommendation: string;
  };
  swotData?: {
    strengths: SwotItem[];
    weaknesses: SwotItem[];
    opportunities: SwotItem[];
    threats: SwotItem[];
    summary: string;
    recommendation: string;
  };
}
