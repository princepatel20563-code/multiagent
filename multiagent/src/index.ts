import { serve } from 'bun';
import { createWorkflow } from './core/workflow';
import { DetectionRequest, DetectionResponse } from './types';

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

// Initialize the multi-agent workflow
const workflow = createWorkflow();

// Create SSE stream for thinking process
function createThinkingStream(state: any) {
  const encoder = new TextEncoder();
  let index = 0;
  
  return new ReadableStream({
    start(controller) {
      // Send initial connection message
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'connected', message: 'Multi-agent analysis started' })}\n\n`));
    },
    pull(controller) {
      if (state.thinking && index < state.thinking.length) {
        const step = state.thinking[index];
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'thinking', step })}\n\n`));
        index++;
      } else if (!state.thinking || index === state.thinking.length) {
        // Send completion
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'complete', message: 'Analysis complete' })}\n\n`));
        controller.close();
      }
    }
  });
}

const server = serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    const headers = {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    };
    
    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
      return new Response(null, { headers });
    }
    
    // Health check endpoint
    if (req.method === 'GET' && url.pathname === '/health') {
      return new Response(JSON.stringify({ 
        status: 'healthy',
        timestamp: new Date().toISOString(),
        agents: ['URLInspector', 'LinguisticAnalyst', 'LeadOrchestrator']
      }), { headers });
    }
    
    // Main detection endpoint
    if (req.method === 'POST' && url.pathname === '/v1/detect') {
      try {
        // Parse request body
        const body = await req.json() as any;
        
        // Validate request
        if (!body.emailContent || !Array.isArray(body.urls)) {
          return new Response(JSON.stringify({ 
            error: 'Invalid request. Required: emailContent (string), urls (array)' 
          }), { 
            status: 400, 
            headers 
          });
        }
        
        const request: DetectionRequest = {
          emailContent: body.emailContent,
          urls: body.urls,
          metadata: body.metadata
        };
        
        // Check if streaming requested
        const streamThinking = url.searchParams.get('stream') === 'true';
        
        if (streamThinking) {
          // Execute workflow but capture state for streaming
          const { state, response } = await workflow.execute(request);
          
          // Create streaming response for thinking process
          const thinkingStream = createThinkingStream(state);
          
          return new Response(thinkingStream, {
            headers: {
              'Content-Type': 'text/event-stream',
              'Cache-Control': 'no-cache',
              'Connection': 'keep-alive',
              'Access-Control-Allow-Origin': '*'
            }
          });
        } else {    
          // Execute workflow and return full response
          const { response } = await workflow.execute(request);
          
          return new Response(JSON.stringify(response, null, 2), { 
            headers: {
              ...headers,
              'Content-Type': 'application/json'
            }
          });
        }
        
      } catch (error) {
        console.error('Error processing request:', error);
        
        return new Response(JSON.stringify({ 
          error: 'Internal server error',
          message: error instanceof Error ? error.message : 'Unknown error'
        }), { 
          status: 500, 
          headers 
        });
      }
    }
    
    // 404 for other routes
    return new Response(JSON.stringify({ error: 'Not found' }), { 
      status: 404, 
      headers 
    });
  },
  
  error(error) {
    console.error('Server error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
});

console.log(`🚀 Multi-Agent Phishing Detection Engine running on http://localhost:${PORT}`);
console.log(`📡 Endpoints:`);
console.log(`   POST http://localhost:${PORT}/v1/detect - Detection API`);
console.log(`   GET  http://localhost:${PORT}/v1/detect?stream=true - Stream thinking process`);
console.log(`   GET  http://localhost:${PORT}/health - Health check`);