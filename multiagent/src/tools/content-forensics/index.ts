import { z } from 'zod';
import { TextInputSchema, ContentAnalysisSchema } from './schemas';
import {
  extractNLPMarkers,
  calculateCategoryScore,
  findSuspiciousPhrases,
  calculateManipulationScore,
  detectSocialEngineeringTactics
} from './nlp.utils';

export class ContentForensicsTool {
  name = 'content_forensics';
  description = 'Scans text for NLP markers of Urgency, Fear, and Authority (Social Engineering tactics)';
  
  async execute(input: z.infer<typeof TextInputSchema>) {
    const validated = TextInputSchema.parse(input);
    
    // Extract NLP markers
    const markers = extractNLPMarkers(validated.text);
    
    // Calculate individual scores
    const urgencyScore = calculateCategoryScore(markers, 'URGENCY');
    const fearScore = calculateCategoryScore(markers, 'FEAR');
    const authorityScore = calculateCategoryScore(markers, 'AUTHORITY');
    const greedScore = calculateCategoryScore(markers, 'GREED');
    const curiosityScore = calculateCategoryScore(markers, 'CURIOSITY');
    
    // Find suspicious phrases
    const suspiciousPhrases = findSuspiciousPhrases(validated.text);
    
    // Calculate overall manipulation score
    const manipulationScore = calculateManipulationScore({
      urgency: urgencyScore,
      fear: fearScore,
      authority: authorityScore,
      greed: greedScore,
      curiosity: curiosityScore
    });
    
    // Add bonus for suspicious phrases
    const adjustedManipulationScore = Math.min(100, 
      manipulationScore + (suspiciousPhrases.length * 5)
    );
    
    // Detect social engineering tactics
    const tactics = detectSocialEngineeringTactics(markers);
    
    const analysis = {
      textMarkers: markers,
      urgencyScore,
      fearScore,
      authorityScore,
      greedScore,
      curiosityScore,
      manipulationScore: adjustedManipulationScore,
      suspiciousPhrases,
      tactics,
      severity: this.calculateSeverity(adjustedManipulationScore)
    };
    
    return ContentAnalysisSchema.extend({
      tactics: z.array(z.string()),
      severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])
    }).parse(analysis);
  }
  
  private calculateSeverity(score: number): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
    if (score < 30) return 'LOW';
    if (score < 50) return 'MEDIUM';
    if (score < 75) return 'HIGH';
    return 'CRITICAL';
  }
}