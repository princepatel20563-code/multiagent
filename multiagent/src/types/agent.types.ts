import { AgentState, DetectionRequest } from './index';

export interface Agent {
  name: string;
  role: string;
  process(state: AgentState): Promise<AgentState>;
}

export interface AgentTool {
  name: string;
  description: string;
  execute(input: any): Promise<any>;
}

export interface AgentMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  toolCallId?: string;
  toolName?: string;
}



export interface AgentConfig {
  model: string;
  temperature: number;
  maxTokens: number;
  tools?: AgentTool[];
}

export interface OrchestratorConfig {
  agents: Agent[];
  maxIterations: number;
  stateValidator?: (state: AgentState) => boolean;
}

// Tool schemas for AI SDK
export interface ToolSchema {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: {
      type: 'object';
      properties: Record<string, any>;
      required?: string[];
    };
  };
}