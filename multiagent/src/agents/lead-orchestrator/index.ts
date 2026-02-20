import { BaseAgent } from '../base/base.agent';
import { AgentState, RiskStatistics } from '../../types';
import { toolRegistry } from '../../tools/registry';
import { URLInspectorAgent } from '../url-inspector/index';
import { LinguisticAnalystAgent } from '/home/prince/Documents/multiagent/src/agents/linguistics-analyst/index.ts';
import { ORCHESTRATOR_SYSTEM_PROMPT, ORCHESTRATOR_FINAL_PROMPT } from './prompts';

export class LeadOrchestratorAgent extends BaseAgent {
  name = 'LeadOrchestrator';
  role = 'Multi-Agent Orchestrator';
  
  private urlInspector: URLInspectorAgent;
  private linguisticAnalyst: LinguisticAnalystAgent;
  private statisticsEngine = toolRegistry.getTool('statistics_engine')!;
  
  constructor() {
    super({
      temperature: 0.4,
      maxTokens: 2500
    });
    this.urlInspector = new URLInspectorAgent();
    this.linguisticAnalyst = new LinguisticAnalystAgent();
  }
  
  async process(state: AgentState): Promise<AgentState> {
    // Initialize thinking array if not exists
    if (!state.thinking) {
      state.thinking = [];
    }
    
    this.addThinkingStep(
      state,
      'Starting multi-agent orchestration workflow',
      'initialize',
      'Coordinating URL Inspector and Linguistic Analyst'
    );
    
    try {
      // Step 1: Run URL Inspector
      this.addThinkingStep(
        state,
        'Initiating URL Inspector agent for technical analysis',
        'delegate',
        'URLInspector'
      );
      
      state = await this.urlInspector.process(state);
      
      if (!state.urlFindings) {
        throw new Error('URL Inspector failed to produce findings');
      }
      
      // Step 2: Run Linguistic Analyst
      this.addThinkingStep(
        state,
        'Initiating Linguistic Analyst agent for psychological analysis',
        'delegate',
        'LinguisticAnalyst'
      );
      
      state = await this.linguisticAnalyst.process(state);
      
      if (!state.contentFindings) {
        throw new Error('Linguistic Analyst failed to produce findings');
      }
      
      // Step 3: Synthesize findings for Statistics Engine
      this.addThinkingStep(
        state,
        'Both agents complete. Synthesizing findings for Statistics Engine',
        'synthesize',
        JSON.stringify({
          urlRisk: state.urlFindings!.overallRisk,

          contentRisk: state.contentFindings.manipulationScore
        }, null, 2)
      );
      
      // Step 4: Run Statistics Engine
      const statisticsInput = {
        urlRiskScore: state.urlFindings!.overallRisk,

        contentManipulationScore: state.contentFindings.manipulationScore,
        urlFactors: state.urlFindings!.urls.map(u => ({

          name: `URL: ${u.domain}`,
          weight: 0.6 / state.urlFindings!.urls.length,
          score: u.riskScore,
          category: 'URL' as const
        })),
        contentFactors: [
          {
            name: 'Urgency',
            weight: 0.1,
            score: state.contentFindings.urgencyScore,
            category: 'CONTENT' as const
          },
          {
            name: 'Fear',
            weight: 0.15,
            score: state.contentFindings.fearScore,
            category: 'CONTENT' as const
          },
          {
            name: 'Authority',
            weight: 0.1,
            score: state.contentFindings.authorityScore,
            category: 'CONTENT' as const
          },
          {
            name: 'Greed',
            weight: 0.1,
            score: state.contentFindings.greedScore || 0,
            category: 'CONTENT' as const
          },
          {
            name: 'Curiosity',
            weight: 0.05,
            score: state.contentFindings.curiosityScore || 0,
            category: 'CONTENT' as const
          }
        ],
        priorProbability: 0.1, // Base rate of phishing
        evidenceStrength: 1.0
      };
      
      this.addThinkingStep(
        state,
        'Running Bayesian statistics engine for final risk calculation',
        'statistics_engine',
        'Calculating weighted and Bayesian scores'
      );
      
      const statistics = await this.useTool(
        this.statisticsEngine, 
        statisticsInput
      ) as RiskStatistics;
      
      state.statistics = statistics;
      
      // Step 5: Final orchestration and verdict
      const finalPrompt = ORCHESTRATOR_FINAL_PROMPT
        .replace('{urlFindings}', JSON.stringify(state.urlFindings, null, 2))
        .replace('{contentFindings}', JSON.stringify(state.contentFindings, null, 2))
        .replace('{statistics}', JSON.stringify(statistics, null, 2));
      
      const finalThoughts = await this.think(finalPrompt);
      
      this.addThinkingStep(
        state,
        finalThoughts,
        'final_verdict',
        JSON.stringify(statistics.finalVerdict, null, 2)
      );
      
    } catch (error) {
      if (!state.errors) {
        state.errors = [];
      }
      state.errors.push(error as Error);
      this.addThinkingStep(
        state,
        `Orchestration error: ${error instanceof Error ? error.message : String(error)}`,
        'error',
        'Failed to complete multi-agent workflow'
      );
    }
    
    return state;
  }
  
  protected getSystemPrompt(): string {
    return ORCHESTRATOR_SYSTEM_PROMPT;
  }
}