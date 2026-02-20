import { z } from 'zod';

export const FactorSchema = z.object({
  name: z.string(),
  weight: z.number().min(0).max(1),
  score: z.number().min(0).max(100),
  category: z.enum(['URL', 'CONTENT', 'META'])
});

export const StatisticsInputSchema = z.object({
  urlRiskScore: z.number().min(0).max(100),
  contentManipulationScore: z.number().min(0).max(100),
  urlFactors: z.array(FactorSchema).optional(),
  contentFactors: z.array(FactorSchema).optional(),
  priorProbability: z.number().min(0).max(1).optional().default(0.1),
  evidenceStrength: z.number().min(0).max(1).optional().default(1)
});

export const FactorContributionSchema = z.object({
  factor: z.string(),
  weight: z.number(),
  score: z.number(),
  impact: z.enum(['HIGH', 'MEDIUM', 'LOW'])
});

export const BayesianResultSchema = z.object({
  posteriorProbability: z.number().min(0).max(1),
  likelihoodRatio: z.number(),
  evidenceUpdate: z.number()
});

export const RiskStatisticsSchema = z.object({
  bayesianScore: z.number().min(0).max(100),
  weightedScore: z.number().min(0).max(100),
  confidenceInterval: z.tuple([z.number(), z.number()]),
  contributingFactors: z.array(FactorContributionSchema),
  bayesianProbability: z.number().min(0).max(1),
  finalVerdict: z.object({
    isPhishing: z.boolean(),
    threatLevel: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
    confidence: z.number().min(0).max(1)
  })
});