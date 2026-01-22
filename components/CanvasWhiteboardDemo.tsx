/**
 * CANVAS WHITEBOARD WITH GEMINI FUNCTION CALLING - DEMO
 * 
 * This demonstrates how to use Gemini's function calling (tools) to let the AI
 * write directly on a canvas whiteboard with coordinates.
 * 
 * TO INTEGRATE INTO LiveSession.tsx:
 * 1. Add the tool definition to your Gemini Live session config
 * 2. Handle tool calls in the onmessage callback
 * 3. Replace the current board state with WhiteboardItem[]
 * 4. Use the CanvasWhiteboard component instead of the grid layout
 */

import React, { useState, useRef } from 'react';
import { CanvasWhiteboard } from './CanvasWhiteboard';

interface WhiteboardItem {
    type: 'text' | 'heading' | 'formula' | 'diagram';
    content: string;
    x: number;
    y: number;
    color?: string;
    fontSize?: number;
}

// STEP 1: Define the tool for Gemini
export const WHITEBOARD_TOOL_DEFINITION = {
    name: 'update_whiteboard',
    description: 'Write text, formulas, or diagrams on the whiteboard at specific coordinates. Use this to teach visually.',
    parameters: {
        type: 'object',
        properties: {
            type: {
                type: 'string',
                enum: ['text', 'heading', 'formula', 'diagram'],
                description: 'Type of content to write'
            },
            content: {
                type: 'string',
                description: 'The text/formula/diagram content to write'
            },
            x: {
                type: 'number',
                description: 'X coordinate (0-800). Start at 50 for left margin.'
            },
            y: {
                type: 'number',
                description: 'Y coordinate (0-600). Start at 50 for top, increment by 40-60 per line.'
            },
            color: {
                type: 'string',
                description: 'Optional hex color code (e.g., #ffffff)'
            },
            fontSize: {
                type: 'number',
                description: 'Optional font size (default: 16 for text, 24 for heading, 18 for formula)'
            }
        },
        required: ['type', 'content', 'x', 'y']
    }
};

// STEP 2: System instruction for the AI
export const CANVAS_SYSTEM_INSTRUCTION = `You are a visual tutor with a whiteboard.

WHITEBOARD USAGE:
- You have a whiteboard that is 800px wide and 600px tall
- Use the update_whiteboard tool to write on it
- Start writing at x=50, y=50 (top-left with margin)
- Increment y by 40-60 pixels for each new line
- Use type="heading" for titles (y=50)
- Use type="text" for explanations
- Use type="formula" for equations
- Use type="diagram" for visual representations

TEACHING FLOW:
1. Write a HEADING at the top (x=50, y=50)
2. Write key points as TEXT below (x=50, y=100, y=150, etc.)
3. Write FORMULAS in a dedicated area (x=50, y=300+)
4. Keep content concise - the board has limited space

EXAMPLE:
update_whiteboard(type="heading", content="Photosynthesis", x=50, y=50)
update_whiteboard(type="text", content="Plants convert light to energy", x=50, y=100)
update_whiteboard(type="formula", content="6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂", x=50, y=200)

Remember: ALWAYS use the tool to write. Don't just say what you would write - actually call the tool!`;

// STEP 3: Demo component showing how to handle tool calls
export const CanvasWhiteboardDemo: React.FC = () => {
    const [items, setItems] = useState<WhiteboardItem[]>([]);
    const [isDrawing, setIsDrawing] = useState(false);

    // This function would be called when Gemini sends a tool call
    const handleToolCall = (toolCall: any) => {
        if (toolCall.name === 'update_whiteboard') {
            const params = toolCall.parameters;

            const newItem: WhiteboardItem = {
                type: params.type,
                content: params.content,
                x: params.x,
                y: params.y,
                color: params.color,
                fontSize: params.fontSize
            };

            setItems(prev => [...prev, newItem]);
            setIsDrawing(true);
            setTimeout(() => setIsDrawing(false), 1000);

            console.log('✅ Added to whiteboard:', newItem);
        }
    };

    // Demo: Simulate AI writing
    const simulateAIWriting = () => {
        console.log('🎬 Starting AI writing simulation...');
        setItems([]); // Clear first

        const demoItems: WhiteboardItem[] = [
            { type: 'heading', content: 'Resources in Our Environment', x: 50, y: 50, fontSize: 28 },
            { type: 'text', content: 'Everything that satisfies our needs is a Resource', x: 50, y: 120, fontSize: 18 },
            { type: 'text', content: 'Types based on Origin:', x: 50, y: 180, fontSize: 16 },
            { type: 'text', content: '• Biotic - Living things (plants, animals)', x: 70, y: 220, fontSize: 14 },
            { type: 'text', content: '• Abiotic - Non-living things (water, air, minerals)', x: 70, y: 260, fontSize: 14 },
            { type: 'formula', content: 'Resource = Utility + Technology + Institutions', x: 50, y: 350, fontSize: 16, color: '#fbbf24' },
        ];

        let currentItems: WhiteboardItem[] = [];

        demoItems.forEach((item, index) => {
            setTimeout(() => {
                currentItems = [...currentItems, item];
                console.log(`✍️ Adding item ${index + 1}:`, item.content);
                setItems([...currentItems]);
                setIsDrawing(true);
                setTimeout(() => setIsDrawing(false), 500);
            }, index * 1000); // 1 second between each item
        });
    };

    const handleClear = () => {
        setItems([]);
    };

    return (
        <div className="p-8 bg-slate-950 min-h-screen">
            <div className="max-w-6xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-3xl font-black text-white mb-2">Canvas Whiteboard with Function Calling</h1>
                    <p className="text-slate-400">Demo of how Gemini AI can write directly on a canvas using tools</p>
                </div>

                <div className="mb-4 flex gap-4">
                    <button
                        onClick={simulateAIWriting}
                        className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold transition-colors"
                    >
                        ▶ Simulate AI Writing
                    </button>
                    <button
                        onClick={handleClear}
                        className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-bold transition-colors"
                    >
                        Clear Board
                    </button>
                </div>

                <div className="h-[700px]">
                    <CanvasWhiteboard items={items} isDrawing={isDrawing} />
                </div>

                <div className="mt-6 p-6 bg-slate-900 rounded-xl border border-slate-800">
                    <h3 className="text-lg font-bold text-white mb-3">Integration Guide:</h3>
                    <div className="space-y-2 text-sm text-slate-300 font-mono">
                        <p>1. Add WHITEBOARD_TOOL_DEFINITION to your Gemini Live session config</p>
                        <p>2. Use CANVAS_SYSTEM_INSTRUCTION in your system prompt</p>
                        <p>3. In onmessage callback, check for tool calls and call handleToolCall()</p>
                        <p>4. Replace current board UI with CanvasWhiteboard component</p>
                    </div>
                </div>

                <div className="mt-4 p-4 bg-slate-900 rounded-xl border border-slate-800">
                    <h3 className="text-sm font-bold text-white mb-2">Debug: Current Items ({items.length})</h3>
                    <div className="text-xs text-slate-400 font-mono max-h-40 overflow-y-auto">
                        {items.length === 0 ? (
                            <p>No items yet. Click "Simulate AI Writing" to add items.</p>
                        ) : (
                            items.map((item, idx) => (
                                <div key={idx} className="mb-1">
                                    {idx + 1}. [{item.type}] "{item.content.substring(0, 40)}..." at ({item.x}, {item.y})
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
