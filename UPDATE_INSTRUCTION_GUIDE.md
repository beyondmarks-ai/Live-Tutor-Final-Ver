# HOW TO UPDATE THE SYSTEM INSTRUCTION

## Step 1: Open LiveSession.tsx

Find line ~390 where it says:
```typescript
const systemInstruction = `You are "StudyBuddy Professional Coaching Tutor".
```

## Step 2: Replace EVERYTHING from line 390 to line ~475

Replace the entire systemInstruction with the content from NEW_SYSTEM_INSTRUCTION.txt

## Step 3: What Changed

✅ REMOVED:
- SIDEBAR zone (no more sidebar nuggets)
- FOOTER zone (simplified)
- Long explanations
- "I think", "okay", filler words

✅ ADDED:
- Emoji-based notes (📚 🔹 ⚡ 💡 📌 ✨ 🎯)
- Short, concise facts
- Para-by-para teaching
- Pure facts only

## Example Output:

OLD (verbose):
```
[DRAW: CORE | I think we should understand that resources are very important...]
[DRAW: SIDEBAR | Resource: Something that satisfies our needs]
```

NEW (concise with emojis):
```
[DRAW: CORE | 📚 Resource: Everything satisfying our needs]
[DRAW: CORE | 🔹 Must be: Tech accessible, economically feasible]
[DRAW: CORE | ⚡ Types: Biotic & Abiotic]
```

## UI Changes Already Done:

✅ Sidebar removed from whiteboard
✅ CORE now full width
✅ Cleaner, simpler interface

## What AI Will Do Now:

1. Read PDF paragraph by paragraph
2. Extract key facts
3. Write short notes with emojis
4. No extra talk, just pure facts
5. Different emojis for visual variety

## Emoji Guide:

- 📚 Main concepts
- 🔹 Sub-points
- ⚡ Important facts
- 💡 Definitions
- 📌 Key terms
- ✨ Examples
- 🎯 Formulas
- ⚠️ Warnings/Notes
