import { z } from 'zod';
import { 
  StatisticsInputSchema, 
  RiskStatisticsSchema 
} from './schemas';
import {
  calculateWeightedScore,
  calculateConfidenceInterval,
  calculateFactorContributions,
  bayesianUpdate,
  calculateLikelihoodRatio,
  determineThreatLevel,
  calculatePhishingProbability
} from './calculator';

export class StatisticsEngineTool {
  name = 'statistics_engine';
  description = 'Aggregates Boolean flags and weights from other agents to calculate final Bayesian Risk Score';
  
  async execute(input: z.infer<typeof StatisticsInputSchema>) {
    const validated = StatisticsInputSchema.parse(input);
    
    // Prepare factors
    const urlFactors = validated.urlFactors || [
      { name: 'URL Risk', weight: 0.6, score: validated.urlRiskScore, category: 'URL' }
    ];
    
    const contentFactors = validated.contentFactors || [
      { name: 'Content Manipulation', weight: 0.4, score: validated.contentManipulationScore, category: 'CONTENT' }
    ];
    
    const allFactors = [...urlFactors, ...contentFactors];
    
    // Calculate weighted score
    const weightedScore = calculateWeightedScore(
      validated.urlRiskScore,
      validated.contentManipulationScore
    );
    
    // Calculate likelihood ratio
    const likelihoodRatio = calculateLikelihoodRatio(
      validated.urlRiskScore,
      validated.contentManipulationScore
    );
    
    // Perform Bayesian update
    const bayesian = bayesianUpdate(
      validated.priorProbability,
      likelihoodRatio,
      validated.evidenceStrength
    );
    
    // Calculate factor contributions
    const contributingFactors = calculateFactorContributions(allFactors);
    
    // Calculate overall phishing probability
    const phishingProbability = calculatePhishingProbability(
      weightedScore,
      bayesian.posterior
    );
    
    // Calculate confidence interval
    const confidenceInterval = calculateConfidenceInterval(weightedScore);
    
    // Determine final verdict
    const threatLevel = determineThreatLevel(weightedScore);
    const isPhishing = weightedScore > 50 || bayesian.posterior > 0.5;
    const confidence = Math.min(
      0.95,
      0.5 + (Math.abs(weightedScore - 50) / 100) * 0.5
    );
    
    const statistics = {
      bayesianScore: Math.round(bayesian.posterior * 100),
      weightedScore: Math.round(weightedScore),
      confidenceInterval,
      contributingFactors,
      bayesianProbability: bayesian.posterior,
      finalVerdict: {
        isPhishing,
        threatLevel,
        confidence
      }
    };
    
    return RiskStatisticsSchema.parse(statistics);
  }
}