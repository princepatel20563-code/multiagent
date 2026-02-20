import { z } from 'zod';

export const URLInputSchema = z.object({
  url: z.string().url(),
  checkRedirects: z.boolean().optional().default(true),
  maxRedirects: z.number().min(1).max(10).optional().default(5)
});

export const URLBatchInputSchema = z.object({
  urls: z.array(z.string().url()),
  checkRedirects: z.boolean().optional().default(true)
});

export const URLFeaturesSchema = z.object({
  hasIPAddress: z.boolean(),
  hasSpecialChars: z.boolean(),
  isShortened: z.boolean(),
  subdomainCount: z.number(),
  pathDepth: z.number(),
  usesHttps: z.boolean()
});

export const RedirectChainSchema = z.object({
  url: z.string(),
  resolved: z.string(),
  hops: z.array(z.string()),
  isSuspicious: z.boolean()
});

export const DomainReputationSchema = z.object({
  domain: z.string(),
  age: z.number().nullable(),
  registrar: z.string().nullable(),
  isKnownMalicious: z.boolean(),
  trustScore: z.number().min(0).max(100)
});

export const AnalyzedURLSchema = z.object({
  original: z.string(),
  normalized: z.string(),
  domain: z.string(),
  tld: z.string(),
  entropy: z.number().min(0).max(8),
  suspicious: z.boolean(),
  riskScore: z.number().min(0).max(100),
  features: URLFeaturesSchema
});

export const URLFindingsSchema = z.object({
  urls: z.array(AnalyzedURLSchema),
  suspiciousPatterns: z.array(z.string()),
  redirectChains: z.array(RedirectChainSchema),
  domainReputation: DomainReputationSchema,
  overallRisk: z.number().min(0).max(100)
});