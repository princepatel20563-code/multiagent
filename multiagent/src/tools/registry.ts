import { URLAnalyzerTool } from './url-analyzer/index';
import { ContentForensicsTool } from './content-forensics/index';
import { StatisticsEngineTool } from './statistics-engine/index';
import { AgentTool } from '../types/agent.types';

export class ToolRegistry {
  private tools: Map<string, AgentTool> = new Map();
  
  constructor() {
    this.registerTools();
  }
  
  private registerTools() {
    const urlAnalyzer = new URLAnalyzerTool();
    const contentForensics = new ContentForensicsTool();
    const statisticsEngine = new StatisticsEngineTool();
    
    this.tools.set(urlAnalyzer.name, {
      name: urlAnalyzer.name,
      description: urlAnalyzer.description,
      execute: urlAnalyzer.execute.bind(urlAnalyzer)
    });
    
    this.tools.set(contentForensics.name, {
      name: contentForensics.name,
      description: contentForensics.description,
      execute: contentForensics.execute.bind(contentForensics)
    });
    
    this.tools.set(statisticsEngine.name, {
      name: statisticsEngine.name,
      description: statisticsEngine.description,
      execute: statisticsEngine.execute.bind(statisticsEngine)
    });
  }
  
  getTool(name: string): AgentTool | undefined {
    return this.tools.get(name);
  }
  
  getAllTools(): AgentTool[] {
    return Array.from(this.tools.values());
  }
  
  getToolSchemas() {
    return this.getAllTools().map(tool => ({
      type: 'function' as const,
      function: {
        name: tool.name,
        description: tool.description,
        parameters: {
          type: 'object',
          properties: {},
          required: []
        }
      }
    }));
  }
}

export const toolRegistry = new ToolRegistry();