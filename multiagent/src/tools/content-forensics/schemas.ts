import { z } from 'zod';

export const TextInputSchema = z.object({
  text: z.string(),
  language: z.string().optional().default('en')
});

export const NLPMarkerSchema = z.object({
  type: z.enum(['URGENCY', 'FEAR', 'AUTHORITY', 'GREED', 'CURIOSITY']),
  text: z.string(),
  position: z.tuple([z.number(), z.number()]),
  confidence: z.number().min(0).max(1)
});

export const ContentAnalysisSchema = z.object({
  textMarkers: z.array(NLPMarkerSchema),
  urgencyScore: z.number().min(0).max(100),
  fearScore: z.number().min(0).max(100),
  authorityScore: z.number().min(0).max(100),
  greedScore: z.number().min(0).max(100),
  curiosityScore: z.number().min(0).max(100),
  manipulationScore: z.number().min(0).max(100),
  suspiciousPhrases: z.array(z.string())
});

export const SocialEngineeringSchema = z.object({
  overallManipulationScore: z.number().min(0).max(100),
  primaryTactics: z.array(z.string()),
  severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  recommendations: z.array(z.string())
});