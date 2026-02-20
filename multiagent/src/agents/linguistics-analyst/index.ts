import { BaseAgent } from '../base/base.agent';
import { AgentState, ContentFindings } from '../../types';
import { toolRegistry } from '../../tools/registry';
import { LINGUISTIC_ANALYST_SYSTEM_PROMPT, LINGUISTIC_ANALYST_THOUGHT_PROMPT } from './prompts';

export class LinguisticAnalystAgent extends BaseAgent {
  name = 'LinguisticAnalyst';
  role = 'Social Engineering Detection Specialist';
  
  private contentForensics = toolRegistry.getTool('content_forensics')!;
  
  constructor() {
    super({
      temperature: 0.3,
      maxTokens: 2000
    });
  }
  
  async process(state: AgentState): Promise<AgentState> {
    this.addThinkingStep(
      state,
      'Starting linguistic analysis of email content'
    );
    
    try {
      // Initial content analysis
      const thoughtPrompt = LINGUISTIC_ANALYST_THOUGHT_PROMPT
        .replace('{emailContent}', state.input.emailContent);
      
      const thoughts = await this.think(thoughtPrompt);
      
      this.addThinkingStep(
        state,
        thoughts,
        'content_forensics',
        'Extracting NLP markers and manipulation indicators'
      );
      
      // Use content forensics tool
      const contentFindings = await this.useTool(this.contentForensics, {
        text: state.input.emailContent
      }) as ContentFindings & { tactics: string[], severity: string };
      
      this.addThinkingStep(
        state,
        `Content analysis complete. Found ${contentFindings.textMarkers.length} psychological markers. Manipulation score: ${contentFindings.manipulationScore}`,
        'content_forensics',
        JSON.stringify({
          markersByType: {
            urgency: contentFindings.urgencyScore,
            fear: contentFindings.fearScore,
            authority: contentFindings.authorityScore,
            greed: contentFindings.greedScore,
            curiosity: contentFindings.curiosityScore
          },
          tactics: contentFindings.tactics,
          severity: contentFindings.severity
        }, null, 2)
      );
      
      // Interpret the psychological profile
      const interpretationPrompt = `Based on the linguistic analysis:

Urgency Score: ${contentFindings.urgencyScore}
Fear Score: ${contentFindings.fearScore}
Authority Score: ${contentFindings.authorityScore}
Greed Score: ${contentFindings.greedScore}
Curiosity Score: ${contentFindings.curiosityScore}
Manipulation Score: ${contentFindings.manipulationScore}
Detected Tactics: ${contentFindings.tactics?.join(', ') || 'None'}

Provide your psychological assessment. What manipulation techniques are being used? How sophisticated is the social engineering attempt? What's your confidence in this assessment?`;
      
      const finalThoughts = await this.think(interpretationPrompt);
      
      this.addThinkingStep(
        state,
        finalThoughts,
        'psychological_profile',
        `Manipulation severity: ${contentFindings.severity || 'MEDIUM'}`
      );
      
      // Update state with findings
      state.contentFindings = contentFindings;
      
    } catch (error) {
      state.errors.push(error as Error);
      this.addThinkingStep(
        state,
        `Error during linguistic analysis: ${error}`,
        'error',
        'Failed to complete content analysis'
      );
    }
    
    return state;
  }
  
  protected getSystemPrompt(): string {
    return LINGUISTIC_ANALYST_SYSTEM_PROMPT;
  }
}