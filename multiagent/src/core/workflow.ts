import { AgentState, DetectionRequest, DetectionResponse } from '../types';
import { LeadOrchestratorAgent } from '../agents/lead-orchestrator/index';
import { v4 as uuidv4 } from 'uuid';

export class AgentWorkflow {
  private orchestrator: LeadOrchestratorAgent;
  
  constructor() {
    this.orchestrator = new LeadOrchestratorAgent();
  }
  
  async execute(request: DetectionRequest): Promise<{
    state: AgentState;
    response: DetectionResponse;
  }> {
    // Initialize state
    const initialState: AgentState = {
      requestId: uuidv4(),
      input: request,
      thinking: [],
      errors: []
    };
    
    // Run the multi-agent workflow
    const finalState = await this.orchestrator.process(initialState);
    
    // Generate response
    const response = this.generateResponse(finalState);
    
    return {
      state: finalState,
      response
    };
  }
  
  private generateResponse(state: AgentState): DetectionResponse {
    const verdict = state.statistics?.finalVerdict || {
      isPhishing: false,
      threatLevel: 'LOW' as const,
      confidence: 0
    };
    
    // Gather evidence from all agents
    const evidence = [];
    
    if (state.urlFindings) {
      evidence.push({
        source: 'URLInspector',
        finding: `URL risk score: ${state.urlFindings.overallRisk}. Suspicious patterns: ${state.urlFindings.suspiciousPatterns.join(', ')}`,
        confidence: 0.8,
        details: state.urlFindings
      });
    }
    
    if (state.contentFindings) {
      evidence.push({
        source: 'LinguisticAnalyst',
        finding: `Manipulation score: ${state.contentFindings.manipulationScore}. Primary tactics: ${state.contentFindings.tactics?.join(', ') || 'None'}`,
        confidence: 0.75,
        details: state.contentFindings
      });
    }
    
    if (state.statistics) {
      evidence.push({
        source: 'StatisticsEngine',
        finding: `Bayesian probability: ${(state.statistics.bayesianProbability * 100).toFixed(1)}%. Weighted score: ${state.statistics.weightedScore}`,
        confidence: 0.9,
        details: state.statistics
      });
    }
    
    return {
      requestId: state.requestId,
      verdict,
      riskScore: state.statistics?.weightedScore || 0,
      confidence: verdict.confidence,
      evidence,
      thinkingProcess: state.thinking,
      timestamp: new Date().toISOString()
    };
  }
}

export const createWorkflow = () => new AgentWorkflow();