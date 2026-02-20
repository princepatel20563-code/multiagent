import { BaseAgent } from '../base/base.agent';
import { AgentState, URLFindings } from '../../types';
import { toolRegistry } from '../../tools/registry';
import { URL_INSPECTOR_SYSTEM_PROMPT, URL_INSPECTOR_THOUGHT_PROMPT } from './prompts';

export class URLInspectorAgent extends BaseAgent {
  name = 'URLInspector';
  role = 'URL Analysis Specialist';
  
  private urlAnalyzer = toolRegistry.getTool('url_analyzer')!;
  
  constructor() {
    super({
      temperature: 0.2, // Lower temperature for more consistent analysis
      maxTokens: 1500
    });
  }
  
  async process(state: AgentState): Promise<AgentState> {
    this.addThinkingStep(
      state,
      `Starting URL analysis for ${state.input.urls.length} URLs`
    );
    
    try {
      // First, think about the URLs
      const thoughtPrompt = URL_INSPECTOR_THOUGHT_PROMPT
        .replace('{urls}', state.input.urls.join('\n'))
        .replace('{emailContext}', state.input.emailContent.substring(0, 500));
      
      const thoughts = await this.think(thoughtPrompt);
      
      this.addThinkingStep(
        state,
        thoughts,
        'url_analyzer',
        'Analyzing URL structure and metadata'
      );
      
      // Use the URL analyzer tool
      const urlFindings = await this.useTool(this.urlAnalyzer, {
        urls: state.input.urls,
        checkRedirects: true
      }) as URLFindings;
      
      this.addThinkingStep(
        state,
        `URL analysis complete. Found ${urlFindings.suspiciousPatterns.length} suspicious patterns. Overall URL risk: ${urlFindings.overallRisk}`,
        'url_analyzer',
        JSON.stringify({
          suspiciousUrls: urlFindings.urls.filter(u => u.suspicious).map(u => u.original),
          riskScore: urlFindings.overallRisk
        }, null, 2)
      );
      
      // Final interpretation
      const interpretationPrompt = `Based on the URL analysis results:
      
Suspicious patterns: ${urlFindings.suspiciousPatterns.join(', ')}
Domain trust score: ${urlFindings.domainReputation.trustScore}
Overall risk: ${urlFindings.overallRisk}

Provide your final assessment of the URL risk. Consider the combination of factors and explain your reasoning.`;
      
      const finalThoughts = await this.think(interpretationPrompt);
      
      this.addThinkingStep(
        state,
        finalThoughts,
        'interpretation',
        `URL risk level: ${urlFindings.overallRisk > 70 ? 'HIGH' : urlFindings.overallRisk > 40 ? 'MEDIUM' : 'LOW'}`
      );
      
      // Update state with findings
      state.urlFindings = urlFindings;
      
    } catch (error) {
      state.errors.push(error as Error);
      this.addThinkingStep(
        state,
        `Error during URL analysis: ${error}`,
        'error',
        'Failed to complete URL analysis'
      );
    }
    
    return state;
  }
  
  protected getSystemPrompt(): string {
    return URL_INSPECTOR_SYSTEM_PROMPT;
  }
}