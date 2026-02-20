import { FactorContribution } from '../../types';

export interface Factor {
  name: string;
  weight: number;
  score: number;
  category: 'URL' | 'CONTENT' | 'META';
}

export interface BayesianUpdate {
  posterior: number;
  likelihoodRatio: number;
  evidenceStrength: number;
}

export function calculateWeightedScore(
  urlRisk: number,
  contentRisk: number,
  urlWeight: number = 0.6,
  contentWeight: number = 0.4
): number {
  return (urlRisk * urlWeight) + (contentRisk * contentWeight);
}

export function calculateConfidenceInterval(
  score: number,
  sampleSize: number = 10,
  confidenceLevel: number = 0.95
): [number, number] {
  // Simplified confidence interval calculation
  const marginOfError = (100 - score) * (1 - confidenceLevel);
  const lower = Math.max(0, score - marginOfError);
  const upper = Math.min(100, score + marginOfError);
  return [lower, upper];
}

export function calculateFactorContributions(
  factors: Factor[]
): FactorContribution[] {
  return factors.map(factor => {
    let impact: 'HIGH' | 'MEDIUM' | 'LOW' = 'MEDIUM';
    const weightedContribution = factor.weight * factor.score;
    
    if (weightedContribution > 30) impact = 'HIGH';
    else if (weightedContribution < 10) impact = 'LOW';
    
    return {
      factor: factor.name,
      weight: factor.weight,
      score: factor.score,
      impact
    };
  }).sort((a, b) => (b.weight * b.score) - (a.weight * a.score));
}

export function bayesianUpdate(
  priorProbability: number,
  likelihoodRatio: number,
  evidenceStrength: number = 1
): BayesianUpdate {
  // Bayes' Theorem: P(A|B) = P(B|A) * P(A) / P(B)
  // Simplified for phishing detection
  
  const adjustedLR = 1 + ((likelihoodRatio - 1) * evidenceStrength);
  const odds = priorProbability / (1 - priorProbability);
  const posteriorOdds = odds * adjustedLR;
  const posterior = posteriorOdds / (1 + posteriorOdds);
  
  return {
    posterior,
    likelihoodRatio: adjustedLR,
    evidenceStrength
  };
}

export function calculateLikelihoodRatio(
  urlRisk: number,
  contentRisk: number
): number {
  // Combine risks into a likelihood ratio
  // LR > 1 increases probability of phishing
  // LR < 1 decreases probability
  
  const combinedRisk = (urlRisk * 0.6 + contentRisk * 0.4) / 100;
  return 0.5 + combinedRisk; // Range: 0.5 to 1.5
}

export function determineThreatLevel(score: number): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
  if (score < 30) return 'LOW';
  if (score < 50) return 'MEDIUM';
  if (score < 75) return 'HIGH';
  return 'CRITICAL';
}

export function calculatePhishingProbability(
  weightedScore: number,
  bayesianProbability: number
): number {
  // Combine weighted score and Bayesian probability
  return (weightedScore / 100) * 0.7 + bayesianProbability * 0.3;
}