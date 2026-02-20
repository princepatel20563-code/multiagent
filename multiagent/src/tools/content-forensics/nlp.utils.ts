interface KeywordPattern {
  type: 'URGENCY' | 'FEAR' | 'AUTHORITY' | 'GREED' | 'CURIOSITY';
  keywords: string[];
  weight: number;
}

const URGENCY_PATTERNS: KeywordPattern = {
  type: 'URGENCY',
  keywords: [
    'urgent', 'immediately', 'asap', 'right away', 'emergency',
    'time sensitive', 'deadline', 'expires', 'limited time',
    'act now', 'don\'t wait', 'hurry', 'quick', 'instant',
    'today only', 'now or never', 'last chance', 'final notice'
  ],
  weight: 1.5
};

const FEAR_PATTERNS: KeywordPattern = {
  type: 'FEAR',
  keywords: [
    'suspended', 'terminated', 'closed', 'blocked', 'locked',
    'security alert', 'unauthorized', 'breach', 'compromised',
    'fraud', 'scam', 'risk', 'danger', 'warning', 'alert',
    'illegal', 'violation', 'penalty', 'fine', 'legal action',
    'account suspended', 'unusual activity'
  ],
  weight: 1.8
};

const AUTHORITY_PATTERNS: KeywordPattern = {
  type: 'AUTHORITY',
  keywords: [
    'official', 'authorized', 'verified', 'secure', 'legitimate',
    'government', 'bank', 'irs', 'tax', 'court', 'legal',
    'compliance', 'regulatory', 'department', 'administration',
    'ceo', 'president', 'director', 'manager', 'supervisor',
    'support team', 'security team', 'fraud department'
  ],
  weight: 1.3
};

const GREED_PATTERNS: KeywordPattern = {
  type: 'GREED',
  keywords: [
    'lottery', 'won', 'prize', 'reward', 'bonus', 'gift',
    'free', 'cash', 'money', 'million', 'billion', 'fortune',
    'inheritance', 'funds', 'transfer', 'refund', 'payment',
    'claim', 'credited', 'deposit', 'withdrawal'
  ],
  weight: 1.4
};

const CURIOSITY_PATTERNS: KeywordPattern = {
  type: 'CURIOSITY',
  keywords: [
    'unusual', 'strange', 'surprising', 'shocking', 'secret',
    'confidential', 'private', 'exclusive', 'confidential',
    'click here', 'see', 'view', 'access', 'download',
    'attachment', 'document', 'file', 'invoice', 'receipt'
  ],
  weight: 1.2
};

const SUSPICIOUS_PHRASES = [
  'verify your account',
  'confirm your identity',
  'update your information',
  'click here to login',
  'your account has been',
  'security measure',
  'prevent closure',
  'avoid suspension',
  'unusual login attempt',
  'different location',
  'multiple failed attempts',
  'temporarily restricted',
  'limited access',
  'reactive account',
  'unlock account',
  'restore access'
];

export function extractNLPMarkers(text: string): any[] {
  const markers: any[] = [];
  const lowerText = text.toLowerCase();
  
  const patterns = [
    URGENCY_PATTERNS,
    FEAR_PATTERNS,
    AUTHORITY_PATTERNS,
    GREED_PATTERNS,
    CURIOSITY_PATTERNS
  ];
  
  for (const pattern of patterns) {
    for (const keyword of pattern.keywords) {
      let startIndex = 0;
      while (startIndex < lowerText.length) {
        const index = lowerText.indexOf(keyword, startIndex);
        if (index === -1) break;
        
        markers.push({
          type: pattern.type,
          text: text.substring(index, index + keyword.length),
          position: [index, index + keyword.length] as [number, number],
          confidence: 0.7 + (Math.random() * 0.2) // Simulated confidence
        });
        
        startIndex = index + 1;
      }
    }
  }
  
  return markers;
}

export function calculateCategoryScore(
  markers: any[],
  category: string,
  baseScore: number = 0
): number {
  const categoryMarkers = markers.filter(m => m.type === category);
  if (categoryMarkers.length === 0) return baseScore;
  
  let score = baseScore;
  for (const marker of categoryMarkers) {
    score += 10 * marker.confidence;
  }
  
  // Apply diminishing returns for multiple markers
  if (categoryMarkers.length > 3) {
    score = 50 + (score - 50) * 0.5;
  }
  
  return Math.min(score, 100);
}

export function findSuspiciousPhrases(text: string): string[] {
  const found: string[] = [];
  const lowerText = text.toLowerCase();
  
  for (const phrase of SUSPICIOUS_PHRASES) {
    if (lowerText.includes(phrase.toLowerCase())) {
      found.push(phrase);
    }
  }
  
  return found;
}

export function calculateManipulationScore(scores: {
  urgency: number;
  fear: number;
  authority: number;
  greed: number;
  curiosity: number;
}): number {
  const weightedSum = 
    scores.urgency * 1.2 +
    scores.fear * 1.5 +
    scores.authority * 1.1 +
    scores.greed * 1.3 +
    scores.curiosity * 1.0;
  
  const totalWeight = 1.2 + 1.5 + 1.1 + 1.3 + 1.0;
  const rawScore = weightedSum / totalWeight;
  
  // Apply non-linear scaling to emphasize high scores
  return Math.min(100, rawScore * (1 + rawScore / 200));
}

export function detectSocialEngineeringTactics(markers: any[]): string[] {
  const tactics: string[] = [];
  const types = markers.map(m => m.type);
  
  if (types.includes('URGENCY') && types.includes('FEAR')) {
    tactics.push('Fear-based urgency (panic induction)');
  }
  if (types.includes('AUTHORITY') && types.includes('URGENCY')) {
    tactics.push('Authority-imposed deadline');
  }
  if (types.includes('GREED') && types.includes('CURIOSITY')) {
    tactics.push('Bait and curiosity exploitation');
  }
  if (types.includes('FEAR') && types.includes('AUTHORITY')) {
    tactics.push('Authority-backed threat');
  }
  if (types.filter(t => t === 'URGENCY').length > 2) {
    tactics.push('Multiple urgency triggers (pressure escalation)');
  }
  if (types.filter(t => t === 'FEAR').length > 2) {
    tactics.push('Fear-mongering');
  }
  
  return [...new Set(tactics)];
}