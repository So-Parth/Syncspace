import { GoogleGenAI, Type } from '@google/genai';

let aiInstance: GoogleGenAI | null = null;

/**
 * Lazy initializer for Gemini client to prevent crash on startup if key is missing
 */
export function getGemini(): GoogleGenAI {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY environment variable is required');
    }
    aiInstance = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

/**
 * Generates structured board, columns, and tasks based on a user's natural language request.
 */
export async function generateBoard(prompt: string) {
  const ai = getGemini();
  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash',
    contents: `Design a comprehensive workspace project board based on this concept: "${prompt}"`,
    config: {
      systemInstruction: 'You are an elite agile coach and project management consultant. Your goal is to return a beautifully planned project board structure, including contextual initial tasks matching of high quality.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: 'A catchy, descriptive title for the project board (e.g. Marketing Launch MVP)'
          },
          description: {
            type: Type.STRING,
            description: 'An engaging, brief description summarizing the purpose and target outcome of this project'
          },
          icon: {
            type: Type.STRING,
            description: 'Suggest one exact icon name from: rocket_launch, campaign, shopping_cart, terminal, edit_document, design_services, group, update'
          },
          priority: {
            type: Type.STRING,
            description: 'Project importance: low, medium, high, urgent'
          },
          tasks: {
            type: Type.ARRAY,
            description: 'A list of 3-6 initial core tasks or milestones',
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: 'Descriptive, action-oriented task name' },
                description: { type: Type.STRING, description: 'Clear explanation of outcomes and steps' },
                priority: { type: Type.STRING, description: 'low, medium, high, urgent' },
                taskType: { type: Type.STRING, description: 'feature, bug, research, documentation' },
                status: { type: Type.STRING, description: 'The exact initial status: todo, in_progress, completed' }
              },
              required: ['title', 'description', 'priority', 'taskType', 'status']
            }
          }
        },
        required: ['title', 'description', 'icon', 'priority', 'tasks']
      }
    }
  });

  if (!response.text) {
    throw new Error('Gemini API returned an empty response text');
  }

  return JSON.parse(response.text.trim());
}

/**
 * Generates vector nodes representing flowcharts, mind maps, or system architectures.
 */
export async function generateDiagram(prompt: string) {
  const ai = getGemini();
  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash',
    contents: `Generate a visual flow, pipeline, or diagram describing: "${prompt}"`,
    config: {
      systemInstruction: `You are a visual technical architect. Convert the user's description into a high-fidelity 2D canvas of shape nodes ("rect", "circle", "note"), text components ("text"), and arrows ("arrow") representing direct connectors.
      
CRITICAL GEOMETRY COORDINATE RULES:
- Layout shapes strategically separated from each other so there is NO overlap.
- Centered layout starting around x=200, y=200 up to x=1200, y=800.
- Use horizontal sequence (e.g. step 1 at x=200, step 2 at x=450, step 3 at x=700) or vertical tree.
- For flowchart connections, draw arrows ('type': 'arrow') by specifying correct 'points': [x1, y1, x2, y2] to link the centers or borders of connected nodes.
- Make element visual style gorgeous, high contrast, clean, using black borders ('stroke': '#111827', 'strokeWidth': 2).
- Pastel solid fills ('fill': '#dbeafe' for blue, '#fbbf24' for yellow/gold, '#fef3c7' for stickies). Stickies work best with 'note' types.`,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          elements: {
            type: Type.ARRAY,
            description: 'List of canvas shape elements rendering on the whiteboard stage',
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING, description: 'A unique UUID sequence or identifier string' },
                type: { type: Type.STRING, description: 'One of: rect, circle, text, note, arrow' },
                x: { type: Type.NUMBER, description: 'Horizontal coordinate position' },
                y: { type: Type.NUMBER, description: 'Vertical coordinate position' },
                rotation: { type: Type.NUMBER, description: 'Optional default rotation angle, default 0' },
                fill: { type: Type.STRING, description: 'Interior fill hex color' },
                stroke: { type: Type.STRING, description: 'Border stroke color, prefer #111827' },
                strokeWidth: { type: Type.NUMBER, description: 'Border stroke weight, usually 2' },
                opacity: { type: Type.NUMBER, description: 'Layer opacity, usually 1' },
                
                // rect properties
                width: { type: Type.NUMBER, description: 'Needed for rect and note types' },
                height: { type: Type.NUMBER, description: 'Needed for rect and note types' },
                
                // circle properties
                radius: { type: Type.NUMBER, description: 'Needed for circle type' },
                
                // text & note properties
                text: { type: Type.STRING, description: 'Needed for text and note types' },
                fontSize: { type: Type.NUMBER, description: 'Text font size (e.g. 14, 16, 20)' },
                fontFamily: { type: Type.STRING, description: 'Text font family (e.g. Inter, JetBrains Mono, Space Grotesk)' },
                
                // arrow (connector) properties
                points: { 
                  type: Type.ARRAY, 
                  description: 'Points coordinate array [x1, y1, x2, y2] indicating start and end coordinates of connector',
                  items: { type: Type.NUMBER }
                },
                startHead: { type: Type.STRING, description: 'Start connector head style: none, arrow, circle' },
                endHead: { type: Type.STRING, description: 'End connector head style: none, arrow, circle' }
              },
              required: ['id', 'type', 'x', 'y']
            }
          }
        },
        required: ['elements']
      }
    }
  });

  if (!response.text) {
    throw new Error('Gemini API returned empty response for whiteboard generation');
  }

  return JSON.parse(response.text.trim());
}

/**
 * Provides helpful text/markdown workflow optimization recommendations and chat answers.
 */
export async function suggestWorkflow(prompt: string, context: { boardTitle: string; tasks: any[] }) {
  const ai = getGemini();
  const contextString = `
Board Title: ${context.boardTitle}
Active Tasks: ${JSON.stringify(context.tasks.map(t => ({ title: t.title, desc: t.description, status: t.status, priority: t.priority })))}
`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash',
    contents: [
      { text: `Context of active board: \n ${contextString}` },
      { text: `User request/session: "${prompt}"` }
    ],
    config: {
      systemInstruction: 'You are a highly collaborative Agile coach co-pilot integrated in a whiteboard and task hub. Help the team analyze bottlenecks, suggest concrete action items, decompose tasks, or structure workflows. Give short, elegant, neo-brutalist styled, markdown-supported answers.'
    }
  });

  return response.text || 'No suggestions could be generated.';
}
