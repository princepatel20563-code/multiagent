/**
 * URL Analysis Utilities
 * Provides helper functions for URL decomposition and analysis
 */

/**
 * Calculate Shannon entropy of a string
 * Higher entropy indicates more randomness (suspicious for domains)
 */
export function calculateEntropy(str: string): number {
  const freq: Record<string, number> = {};
  for (const char of str) {
    freq[char] = (freq[char] || 0) + 1;
  }
  
  let entropy = 0;
  const len = str.length;
  for (const char in freq) {
    const p = freq[char] / len;
    entropy -= p * Math.log2(p);
  }
  return parseFloat(entropy.toFixed(2));
}

/**
 * Extract domain from URL
 */
export function extractDomain(url: string): string {
  try {
    // Remove protocol if present
    let domain = url.toLowerCase();
    domain = domain.replace(/(https?:\/\/)?(www\.)?/, '');
    // Get domain part before first slash
    domain = domain.split('/')[0];
    // Remove port if present
    domain = domain.split(':')[0];
    return domain;
  } catch {
    return '';
  }
}

/**
 * Get TLD from domain
 */
export function getTLD(domain: string): string {
  const parts = domain.split('.');
  return parts.length > 1 ? parts[parts.length - 1] : '';
}

/**
 * Check if hostname is an IP address
 */
export function isIPAddress(hostname: string): boolean {
  // IPv4 pattern
  const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
  if (ipv4Regex.test(hostname)) {
    // Validate each octet is between 0-255
    const octets = hostname.split('.');
    return octets.every(octet => {
      const num = parseInt(octet, 10);
      return num >= 0 && num <= 255;
    });
  }
  
  // Basic IPv6 pattern (simplified)
  const ipv6Regex = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;
  return ipv6Regex.test(hostname);
}

/**
 * Check if URL is shortened
 */
export function isShortenedURL(url: string): boolean {
  const shorteners = [
    'bit.ly', 'tinyurl.com', 'goo.gl', 'ow.ly', 'is.gd',
    'buff.ly', 'adf.ly', 'short.link', 'rb.gy', 'tiny.cc',
    'tr.im', 'v.gd', 'clicky.me', 'dft.ba', 'shorturl.at',
    'short.cm', 'short.io', 'short.gy', 'short.link'
  ];
  
  const domain = extractDomain(url).toLowerCase();
  return shorteners.some(s => domain.includes(s) || domain === s);
}

/**
 * Count number of subdomains
 */
export function countSubdomains(domain: string): number {
  const parts = domain.split('.');
  // Subtract 2 for domain and TLD (e.g., example.com has 0 subdomains)
  return Math.max(0, parts.length - 2);
}

/**
 * Get path depth from URL
 */
export function getPathDepth(url: string): number {
  try {
    const urlObj = new URL(url);
    const path = urlObj.pathname;
    return path.split('/').filter(p => p.length > 0).length;
  } catch {
    return 0;
  }
}

/**
 * Simulate WHOIS lookup (mock implementation)
 * In production, replace with actual WHOIS API
 */
export async function simulateWhoisLookup(domain: string): Promise<{
  age: number | null;
  registrar: string | null;
  created: Date | null;
  expires: Date | null;
}> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 150));
  
  // Generate deterministic but realistic-looking data based on domain
  const domainHash = domain.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  
  // Domain age between 1 day and 10 years
  const ageDays = (domainHash % 3650) + 1;
  const age = ageDays;
  
  // Created date
  const created = new Date();
  created.setDate(created.getDate() - ageDays);
  
  // Expires date (typically 1-2 years after creation)
  const expires = new Date(created);
  expires.setFullYear(expires.getFullYear() + (domainHash % 2) + 1);
  
  // Registrars list
  const registrars = [
    'GoDaddy.com, LLC',
    'Namecheap, Inc.',
    'Google LLC',
    'Cloudflare, Inc.',
    'Amazon Registrar, Inc.',
    'Wild West Domains, LLC',
    'Network Solutions, LLC',
    '1&1 IONOS SE',
    'Gandi SAS',
    'Name.com, LLC'
  ];
  
  const registrar = registrars[domainHash % registrars.length];
  
  return { 
    age, 
    registrar,
    created,
    expires
  };
}

/**
 * Check for suspicious patterns in URL
 */
export function checkSuspiciousPatterns(url: string): string[] {
  const patterns: string[] = [];
  const lowerUrl = url.toLowerCase();
  const domain = extractDomain(lowerUrl);
  
  // Common brand impersonation
  const brands = ['paypal', 'apple', 'microsoft', 'google', 'amazon', 'facebook', 'netflix', 'bank', 'chase', 'wells fargo'];
  
  for (const brand of brands) {
    if (domain.includes(brand) && !domain.endsWith(`${brand}.com`) && !domain.endsWith(`${brand}.org`)) {
      patterns.push(`${brand} impersonation - domain contains brand name but is not official domain`);
    }
  }
  
  // Suspicious characters
  if (domain.includes('@')) {
    patterns.push('URL contains @ symbol (possible credential theft)');
  }
  
  if (domain.includes('%')) {
    patterns.push('URL contains encoded characters');
  }
  
  if ((domain.match(/-/g) || []).length > 2) {
    patterns.push('Multiple hyphens in domain (possible typosquatting)');
  }
  
  if ((domain.match(/[0-9]/g) || []).length > 5) {
    patterns.push('Excessive numbers in domain');
  }
  
  // Suspicious keywords
  const suspiciousKeywords = [
    'secure', 'login', 'signin', 'verify', 'account', 'update',
    'confirm', 'validation', 'security', 'banking', 'password',
    'credential', 'authenticate', 'authorize'
  ];
  
  for (const keyword of suspiciousKeywords) {
    if (lowerUrl.includes(keyword) && !lowerUrl.includes(keyword + '.com')) {
      patterns.push(`Suspicious keyword in URL: ${keyword}`);
    }
  }
  
  // Check for common TLDs used in phishing
  const riskyTLDs = ['.tk', '.ml', '.ga', '.cf', '.xyz', '.top', '.work', '.date', '.men'];
  const tld = getTLD(domain);
  if (riskyTLDs.includes('.' + tld)) {
    patterns.push(`Risky TLD used: .${tld}`);
  }
  
  return patterns;
}

/**
 * Extract all URLs from text
 */
export function extractURLsFromText(text: string): string[] {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  return text.match(urlRegex) || [];
}

/**
 * Normalize URL (remove tracking parameters, etc.)
 */
export function normalizeURL(url: string): string {
  try {
    const urlObj = new URL(url);
    
    // Remove common tracking parameters
    const trackingParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid'];
    trackingParams.forEach(param => urlObj.searchParams.delete(param));
    
    return urlObj.toString();
  } catch {
    return url;
  }
}

/**
 * Check if domain is using HTTPS
 */
export function usesHTTPS(url: string): boolean {
  return url.toLowerCase().startsWith('https://');
}

/**
 * Extract domain age category
 */
export function getDomainAgeCategory(ageDays: number | null): 'NEW' | 'ESTABLISHED' | 'OLD' | 'UNKNOWN' {
  if (ageDays === null) return 'UNKNOWN';
  if (ageDays < 30) return 'NEW';
  if (ageDays < 365) return 'ESTABLISHED';
  return 'OLD';
}

/**
 * Calculate domain trust score based on various factors
 */
export function calculateDomainTrustScore(
  age: number | null,
  isKnownMalicious: boolean,
  hasSSL: boolean,
  patterns: string[]
): number {
  let score = 50; // Base score
  
  if (isKnownMalicious) return 0;
  
  // Age factor
  if (age !== null) {
    if (age > 365) score += 20;
    else if (age > 30) score += 10;
    else if (age < 7) score -= 20;
  }
  
  // SSL factor
  if (hasSSL) score += 10;
  else score -= 15;
  
  // Pattern factor
  score -= patterns.length * 5;
  
  return Math.max(0, Math.min(100, score));
}