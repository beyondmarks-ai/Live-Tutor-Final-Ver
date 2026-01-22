# Canvas Whiteboard with Gemini Function Calling - Integration Guide

## 🎯 Overview

This implementation uses **Gemini's Function Calling (Tools)** to let the AI write directly on an HTML5 Canvas whiteboard with precise coordinates. This is much more reliable than parsing text commands.

## 📁 Files Created

1. **`components/CanvasWhiteboard.tsx`** - The canvas rendering component
2. **`components/CanvasWhiteboardDemo.tsx`** - Demo with integration examples
3. **`pages/whiteboard-test.tsx`** - Test page to see it in action

## 🧪 Testing the Demo

1. Navigate to: **http://localhost:3001/whiteboard-test**
2. Click "▶ Simulate AI Writing" to see how the AI would write
3. Watch the canvas fill up with content in real-time

## 🔧 Integration into LiveSession.tsx

### Step 1: Import the Components

```typescript
import { CanvasWhiteboard } from './CanvasWhiteboard';
import { WHITEBOARD_TOOL_DEFINITION, CANVAS_SYSTEM_INSTRUCTION } from './CanvasWhiteboardDemo';
```

### Step 2: Update State

Replace the current `board` state with:

```typescript
const [whiteboardItems, setWhiteboardItems] = useState<WhiteboardItem[]>([]);
const [isDrawing, setIsDrawing] = useState(false);
```

### Step 3: Add Tool to Gemini Live Session

In your `startSession` function, add the tool definition:

```typescript
const sessionPromise = ai.live.connect({
  model: 'gemini-2.5-flash-native-audio-preview-12-2025',
  config: {
    systemInstruction: CANVAS_SYSTEM_INSTRUCTION,
    tools: [
      {
        functionDeclarations: [WHITEBOARD_TOOL_DEFINITION]
      }
    ]
  },
  callbacks: {
    // ... existing callbacks
  }
});
```

### Step 4: Handle Tool Calls

In your `onmessage` callback, add tool call handling:

```typescript
onmessage: async (msg: LiveServerMessage) => {
  // Handle tool calls
  if (msg.serverContent?.toolCall) {
    const toolCall = msg.serverContent.toolCall;
    
    if (toolCall.functionCalls) {
      toolCall.functionCalls.forEach((call: any) => {
        if (call.name === 'update_whiteboard') {
          const params = call.args;
          
          const newItem: WhiteboardItem = {
            type: params.type,
            content: params.content,
            x: params.x,
            y: params.y,
            color: params.color,
            fontSize: params.fontSize
          };

          setWhiteboardItems(prev => [...prev, newItem]);
          setIsDrawing(true);
          setTimeout(() => setIsDrawing(false), 1000);
          
          console.log('✅ AI wrote on whiteboard:', newItem);
        }
      });
    }
  }

  // ... rest of your message handling
}
```

### Step 5: Replace UI

Replace the current whiteboard grid UI with:

```tsx
<CanvasWhiteboard 
  items={whiteboardItems} 
  isDrawing={isDrawing} 
/>
```

## 🎨 How It Works

1. **AI receives the tool definition** - Knows it can call `update_whiteboard`
2. **AI calls the tool** - Sends coordinates and content
3. **Your code handles the call** - Adds item to state
4. **Canvas renders** - Draws the item at specified coordinates

## 💡 Benefits

✅ **Reliable** - No text parsing, direct function calls
✅ **Natural** - AI writes like a real tutor on a board
✅ **Visual** - Canvas allows for rich rendering
✅ **Flexible** - Easy to add colors, sizes, styles
✅ **Downloadable** - Built-in PNG export

## 🚀 Next Steps

1. Test the demo at `/whiteboard-test`
2. Once you're happy with it, integrate into `LiveSession.tsx`
3. Fix any TypeScript errors in the corrupted `LiveSession.tsx` file
4. Remove the old grid-based whiteboard code

## 📝 System Instruction Tips

The AI needs clear instructions:
- Board dimensions (800x600)
- Starting coordinates (x=50, y=50)
- Line spacing (increment y by 40-60)
- When to use each type (heading, text, formula)

## 🐛 Troubleshooting

**Tool not being called?**
- Check that tools array is properly formatted
- Verify system instruction mentions the tool
- Look for tool call logs in console

**Items not appearing?**
- Check console for "✅ AI wrote on whiteboard" logs
- Verify coordinates are within bounds (0-800, 0-600)
- Check that CanvasWhiteboard is receiving items prop

**Canvas not rendering?**
- Check browser console for errors
- Verify canvas ref is properly set
- Check that items array has valid data

## 📚 Example AI Behavior

With this system, the AI will naturally do things like:

```
AI: "Today we're learning about photosynthesis!"
[Calls: update_whiteboard(type="heading", content="Photosynthesis", x=50, y=50)]

AI: "Plants convert sunlight into energy through this process."
[Calls: update_whiteboard(type="text", content="Plants convert light to energy", x=50, y=100)]

AI: "The formula is..."
[Calls: update_whiteboard(type="formula", content="6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂", x=50, y=200)]
```

This creates a **natural, visual teaching experience**! 🎓
