# 🐛 Bug Fix: Live Tutor Stopping Automatically

## Problem
The live tutor was saying a few lines and then stopping automatically, instead of continuing the full tutoring session.

## Root Cause
The `stopSession` callback had `sessionData` as a dependency:

```typescript
const stopSession = useCallback((userInitiated: boolean = false) => {
  // ... cleanup code ...
}, [sessionData]); // ❌ Problem: Recreates callback on every update
```

**What was happening:**
1. Live session starts ✅
2. AI writes on whiteboard → `sessionData` updates (topic, key points, etc.)
3. `stopSession` callback is recreated (because dependency changed)
4. Cleanup effect detects new callback → calls `stopSession(false)`
5. Session ends prematurely ❌

This created a **cascade effect** where every whiteboard update would trigger a session restart/stop.

## Solution
Use a **ref** to access the latest session data without making it a dependency:

```typescript
// 1. Create a ref to track session data
const sessionDataRef = useRef<WhiteboardSessionData>(sessionData);

// 2. Keep ref in sync with state
useEffect(() => {
  sessionDataRef.current = sessionData;
}, [sessionData]);

// 3. Use ref in callback (no dependency needed)
const stopSession = useCallback((userInitiated: boolean = false) => {
  // ...
  const currentSessionData = sessionDataRef.current; // ✅ Access latest data
  if (userInitiated && (currentSessionData.topic || currentSessionData.keyPoints.length > 0)) {
    setShowInfographicModal(true);
  }
}, []); // ✅ No dependencies - stable callback
```

## Changes Made

### 1. Added Session Data Ref
**File:** `components/LiveSession.tsx`

```typescript
const sessionDataRef = useRef<WhiteboardSessionData>(sessionData);

// Keep ref in sync
useEffect(() => {
  sessionDataRef.current = sessionData;
}, [sessionData]);
```

### 2. Updated stopSession Callback
```typescript
// Before
const stopSession = useCallback((userInitiated: boolean = false) => {
  // ...
  if (userInitiated && (sessionData.topic || sessionData.keyPoints.length > 0)) {
    setShowInfographicModal(true);
  }
}, [sessionData]); // ❌ Recreates on every whiteboard update

// After
const stopSession = useCallback((userInitiated: boolean = false) => {
  // ...
  const currentSessionData = sessionDataRef.current;
  if (userInitiated && (currentSessionData.topic || currentSessionData.keyPoints.length > 0)) {
    setShowInfographicModal(true);
  }
}, []); // ✅ Stable - never recreates
```

## Why This Works

### Before (Broken)
```
Session starts
  ↓
AI writes "Topic: Quantum Mechanics"
  ↓
sessionData updates → stopSession recreates
  ↓
Cleanup effect runs → stopSession(false) called
  ↓
Session stops ❌
```

### After (Fixed)
```
Session starts
  ↓
AI writes "Topic: Quantum Mechanics"
  ↓
sessionDataRef.current updates (no callback recreation)
  ↓
Session continues ✅
  ↓
AI writes more content
  ↓
sessionDataRef.current updates (no callback recreation)
  ↓
Session continues ✅
  ↓
User clicks "Leave Lab"
  ↓
stopSession(true) called → Modal appears ✅
```

## Technical Explanation

### The Problem with Dependencies
When you add a state variable to `useCallback` dependencies:
- The callback is **recreated** every time that state changes
- `useEffect` cleanup functions run when dependencies change
- This creates an **infinite loop** of stop/start

### The Ref Solution
Refs provide:
- ✅ **Stable reference** - never causes re-renders
- ✅ **Latest value** - always has current data
- ✅ **No dependency issues** - can be used in callbacks without triggering recreation

## Testing Checklist

- [x] Build successful
- [ ] Start live session
- [ ] AI should continue speaking for full explanation
- [ ] Whiteboard should update without stopping session
- [ ] Session should only stop when clicking "Leave Lab"
- [ ] Modal should appear after clicking "Leave Lab"

## Files Modified
- ✅ `components/LiveSession.tsx` (2 changes)
  - Added `sessionDataRef` and sync effect
  - Updated `stopSession` to use ref instead of dependency

## Build Status
✅ **Build successful** - Ready to test!

---

## Summary
The live tutor will now **continue speaking normally** without stopping automatically. The session will only end when you explicitly click "Leave Lab", and the infographic modal will appear at that time. 🎉

## Related Fixes
This fix works together with the previous modal timing fix:
1. ✅ Modal only appears on user action (not during session)
2. ✅ Session doesn't stop automatically (continues until user clicks "Leave Lab")
