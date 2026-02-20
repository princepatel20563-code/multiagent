import { z } from 'zod';
import { 
  URLInputSchema, 
  URLBatchInputSchema,
  URLFindingsSchema,
  AnalyzedURLSchema
} from './schemas';
import {
  calculateEntropy,
  extractDomain,
  getTLD,
  isIPAddress,
  isShortenedURL,
  countSubdomains,
  getPathDepth,
  simulateWhoisLookup,
  checkSuspiciousPatterns
} from './utils';

export class URLAnalyzerTool {
  name = 'url_analyzer';
  description = 'Decomposes URLs, checks entropy, TLD reputation, and simulates WHOIS look-up';
  
  async execute(input: z.infer<typeof URLBatchInputSchema>) {
    const validated = URLBatchInputSchema.parse(input);
    
    const analyzedUrls = await Promise.all(
      validated.urls.map(url => this.analyzeSingleUrl(url))
    );
    
    const suspiciousPatterns = validated.urls.flatMap(url => 
      checkSuspiciousPatterns(url)
    );
    
    const redirectChains = validated.checkRedirects 
      ? await this.followRedirects(validated.urls[0]) 
      : [];
    
    // Use the first URL for domain reputation (assuming they're from same domain)
    const domain = analyzedUrls[0]?.domain || '';
    const domainReputation = await this.getDomainReputation(domain);
    
    const overallRisk = this.calculateOverallRisk(analyzedUrls);
    
    const findings = {
      urls: analyzedUrls,
      suspiciousPatterns: [...new Set(suspiciousPatterns)], // Remove duplicates
      redirectChains,
      domainReputation,
      overallRisk
    };
    
    return URLFindingsSchema.parse(findings);
  }
  
  private async analyzeSingleUrl(url: string) {
    const domain = extractDomain(url);
    const entropy = calculateEntropy(domain);
    const features = {
      hasIPAddress: isIPAddress(domain),
      hasSpecialChars: /[^a-zA-Z0-9.-]/.test(domain),
      isShortened: isShortenedURL(url),
      subdomainCount: countSubdomains(domain),
      pathDepth: getPathDepth(url),
      usesHttps: url.startsWith('https')
    };
    
    const riskScore = this.calculateURLRiskScore(entropy, features);
    
    return {
      original: url,
      normalized: url.toLowerCase(),
      domain,
      tld: getTLD(domain),
      entropy,
      suspicious: riskScore > 50,
      riskScore,
      features
    };
  }
  
  private calculateURLRiskScore(entropy: number, features: any): number {
    let score = 0;
    
    // Entropy contribution (max 30 points)
    score += Math.min(entropy * 5, 30);
    
    // Feature contributions
    if (features.hasIPAddress) score += 25;
    if (features.hasSpecialChars) score += 10;
    if (features.isShortened) score += 15;
    score += Math.min(features.subdomainCount * 5, 15);
    score += Math.min(features.pathDepth * 2, 10);
    if (!features.usesHttps) score += 10;
    
    return Math.min(score, 100);
  }
  
  private async followRedirects(url: string): Promise<any[]> {
    try {
      const response = await fetch(url, {
        method: 'HEAD',
        redirect: 'manual',
        headers: { 'User-Agent': 'PhishingDetector/1.0' }
      });
      
      const chains = [];
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('location');
        if (location) {
          const hops = [url, location];
          chains.push({
            url,
            resolved: location,
            hops,
            isSuspicious: hops.length > 2
          });
        }
      }
      
      return chains;
    } catch (error) {
      return [];
    }
  }
  
  private async getDomainReputation(domain: string) {
    const whois = await simulateWhoisLookup(domain);
    
    // Simulate checking known malicious domains
    const maliciousDomains = ['phishing-site.com', 'fake-login.net', 'secure-verify.tk'];
    const isKnownMalicious = maliciousDomains.includes(domain);
    
    let trustScore = 70; // Base score
    
    if (whois.age !== null && whois.age < 30) trustScore -= 30;
    if (whois.age !== null && whois.age > 365) trustScore += 20;
    if (isKnownMalicious) trustScore = 0;
    
    return {
      domain,
      age: whois.age,
      registrar: whois.registrar,
      isKnownMalicious,
      trustScore: Math.max(0, Math.min(100, trustScore))
    };
  }
  
  private calculateOverallRisk(urls: any[]): number {
    if (urls.length === 0) return 0;
    const avgRisk = urls.reduce((sum, url) => sum + url.riskScore, 0) / urls.length;
    const maxRisk = Math.max(...urls.map(u => u.riskScore));
    
    // Weighted combination of average and maximum risk
    return avgRisk * 0.4 + maxRisk * 0.6;
  }
}