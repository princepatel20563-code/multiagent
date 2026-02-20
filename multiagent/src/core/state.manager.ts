import { AgentState } from '../types';

export class StateManager {
  private states: Map<string, AgentState> = new Map();
  
  saveState(state: AgentState): void {
    this.states.set(state.requestId, { ...state });
  }
  
  getState(requestId: string): AgentState | undefined {
    return this.states.get(requestId);
  }
  
  updateState(requestId: string, updates: Partial<AgentState>): AgentState {
    const current = this.getState(requestId);
    if (!current) {
      throw new Error(`State not found for request: ${requestId}`);
    }
    
    const updated = { ...current, ...updates };
    this.states.set(requestId, updated);
    return updated;
  }
  
  deleteState(requestId: string): boolean {
    return this.states.delete(requestId);
  }
  
  cleanup(olderThan: Date): void {
    for (const [id, state] of this.states.entries()) {
      const lastThinking = state.thinking[state.thinking.length - 1];
      if (lastThinking && new Date(lastThinking.timestamp) < olderThan) {
        this.states.delete(id);
      }
    }
  }
  
  getActiveStates(): AgentState[] {
    return Array.from(this.states.values());
  }
}

export const stateManager = new StateManager();