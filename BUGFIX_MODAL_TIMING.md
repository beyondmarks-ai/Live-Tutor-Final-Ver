# 🐛 Bug Fix: Infographic Modal Appearing Too Early

## Problem
The infographic modal was appearing in the middle or at the start of the live class session, instead of only when the user clicks "Leave Lab".

## Root Cause
The `stopSession()` function was being called in multiple places:
1. ✅ User clicking "Leave Lab" button (SHOULD show modal)
2. ❌ Component cleanup/unmount (should NOT show modal)
3. ❌ WebSocket error handler (should NOT show modal)
4. ❌ WebSocket close handler (should NOT show modal)

The original code showed the modal whenever there was session data, regardless of how `stopSession` was called.

## Solution
Added a `userInitiated` parameter to `stopSession()`:

```typescript
const stopSession = useCallback((userInitiated: boolean = false) => {
  // ... cleanup code ...
  
  // Only show modal if user explicitly clicked "Leave Lab"
  if (userInitiated && (sessionData.topic || sessionData.keyPoints.length > 0)) {
    setShowInfographicModal(true);
  }
}, [sessionData]);
```

## Changes Made

### 1. Updated `stopSession` Function
**File:** `components/LiveSession.tsx`

```typescript
// Before
const stopSession = useCallback(() => {
  // ...
  if (sessionData.topic || sessionData.keyPoints.length > 0) {
    setShowInfographicModal(true); // Always showed!
  }
}, [sessionData]);

// After
const stopSession = useCallback((userInitiated: boolean = false) => {
  // ...
  if (userInitiated && (sessionData.topic || sessionData.keyPoints.length > 0)) {
    setShowInfographicModal(true); // Only when user clicks!
  }
}, [sessionData]);
```

### 2. Updated "Leave Lab" Button
```typescript
// Before
<button onClick={stopSession}>Leave Lab</button>

// After
<button onClick={() => stopSession(true)}>Leave Lab</button>
```

### 3. Updated Error Handlers
```typescript
// Before
onerror: () => { setError("Voice Link Failed."); stopSession(); }
onclose: () => stopSession()

// After
onerror: () => { setError("Voice Link Failed."); stopSession(false); }
onclose: () => stopSession(false)
```

### 4. Updated Cleanup Effect
```typescript
// Before
useEffect(() => { return () => stopSession(); }, [stopSession]);

// After
useEffect(() => { return () => stopSession(false); }, [stopSession]);
```

## Behavior Now

| Trigger | Shows Modal? | Reason |
|---------|--------------|--------|
| User clicks "Leave Lab" | ✅ YES | `stopSession(true)` |
| Component unmounts | ❌ NO | `stopSession(false)` |
| WebSocket error | ❌ NO | `stopSession(false)` |
| WebSocket closes | ❌ NO | `stopSession(false)` |

## Testing Checklist

- [x] Build successful
- [ ] Start live session → Modal should NOT appear
- [ ] AI writes on whiteboard → Modal should NOT appear
- [ ] Click "Leave Lab" → Modal SHOULD appear
- [ ] Close browser tab during session → Modal should NOT appear
- [ ] Network error during session → Modal should NOT appear

## Files Modified
- ✅ `components/LiveSession.tsx` (4 changes)

## Build Status
✅ **Build successful** - No errors, ready to test!

---

**Summary:** The infographic modal will now **ONLY** appear when the user explicitly clicks the "Leave Lab" button, not during the session or on automatic cleanup. 🎉
