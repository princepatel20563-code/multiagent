import { Agent, AgentConfig, AgentTool } from '../../types/agent.types';
import { AgentState } from '../../types';

import { generateText } from 'ai';
import { google } from '@ai-sdk/google';

export abstract class BaseAgent implements Agent {
  abstract name: string;
  abstract role: string;
  
  protected config: AgentConfig = {
    model: 'gemini-2.0-flash',
    temperature: 0.3,
    maxTokens: 1000,
    tools: []
  };
  
  constructor(config?: Partial<AgentConfig>) {
    if (config) {
      this.config = { ...this.config, ...config };
    }
  }
  
  abstract process(state: AgentState): Promise<AgentState>;
  
  protected async think(
    prompt: string,
    options?: {
      tools?: AgentTool[];
      systemPrompt?: string;
    }
  ): Promise<string> {
    try {
      // Prepare tools for AI SDK
      const aiTools = options?.tools?.map(tool => ({
        type: 'function' as const,
        name: tool.name,
        description: tool.description,
        parameters: {
          type: 'object',
          properties: {}
        }
      }));
      
      const result = await generateText({
        model: google(this.config.model),
        prompt: prompt,
        system: options?.systemPrompt || this.getSystemPrompt(),
        temperature: this.config.temperature,
        
      });
      
      return result.text;
    } catch (error) {
      console.error(`[${this.name}] Thinking error:`, error);
      return `Error in thought process: ${error instanceof Error ? error.message : String(error)}`;
    }
  }
  
  protected async useTool(tool: AgentTool, input: any): Promise<any> {
    try {
      return await tool.execute(input);
    } catch (error) {
      console.error(`[${this.name}] Tool ${tool.name} execution error:`, error);
      throw error;
    }
  }
  
  protected addThinkingStep(
    state: AgentState,
    thought: string,
    action?: string,
    observation?: string
  ): AgentState {
    if (!state.thinking) {
      state.thinking = [];
    }
    
    state.thinking.push({
      agent: this.name,
      thought,
      action,
      observation,
      timestamp: new Date().toISOString()
    });
    
    return state;
  }
  
  protected abstract getSystemPrompt(): string;
}