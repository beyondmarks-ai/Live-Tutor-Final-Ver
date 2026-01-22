# Notes Generation Debugging Guide

## Issue Summary
The notes generation feature was not working properly after leaving the Personal Tutor Room.

## Changes Made

### 1. Added Debug Logging in `LiveSession.tsx`
- **stopSession function**: Now logs session data when "Leave Lab" is clicked
- **handleGenerateNotes function**: Tracks the entire note generation process

### 2. Improved Error Handling in `geminiService.ts`
- **generateEducationalNotes function**: Better error messages and logging
- Changed from returning `null` on error to throwing exceptions
- Added detailed logging of API responses

## How to Debug

### Step 1: Open Browser Console
1. Open your app in the browser (http://localhost:3000)
2. Press `F12` to open Developer Tools
3. Go to the "Console" tab

### Step 2: Test the Flow
1. Upload a PDF file
2. Click "Personal Tutor Room"
3. Click the power button to start the session
4. Let the AI tutor write something on the whiteboard
5. Click "Leave Lab" button

### Step 3: Check Console Logs
Look for these log messages in order:

```
🔍 Stop Session Debug: {
  userInitiated: true,
  topic: "...",
  keyPointsCount: X,
  diagramsCount: Y,
  formulasCount: Z,
  shouldShowModal: true/false
}
```

**If `shouldShowModal` is `false`:**
- The whiteboard didn't capture any content
- Check if `topic` is empty AND `keyPointsCount` is 0
- This means the AI didn't write anything on the board

**If `shouldShowModal` is `true`:**
- The modal should appear
- Click "Generate Professional Notes" button

### Step 4: Check Note Generation
After clicking "Generate Professional Notes", look for:

```
📝 Starting note generation with data: {...}
🔄 Calling generateEducationalNotes API...
📚 Generating professional notes from session data...
🔄 Calling Gemini API...
✅ API Response received, length: XXXX
📄 Raw response preview: {...}
🔍 Parsing JSON...
✅ Structured data created: {...}
✅ Notes generated successfully: {...}
```

**If you see an error:**
- Check the error message
- Common issues:
  - API key not set correctly
  - Network issues
  - Invalid JSON response from API
  - Rate limiting

## Common Issues & Solutions

### Issue 1: Modal Not Showing
**Symptom**: No modal appears after clicking "Leave Lab"

**Cause**: Session data is empty (no topic and no key points)

**Solution**: 
- Make sure the AI tutor is actually writing to the whiteboard
- Check if you see the "AI Writing..." indicator during the session
- The AI needs to use `[DRAW: {...}]` commands to populate the board

### Issue 2: "Failed to generate notes"
**Symptom**: Error message appears in the modal

**Cause**: API call failed or returned invalid data

**Solutions**:
1. Check API key in `.env.local`:
   ```
   GEMINI_API_KEY=your_actual_api_key_here
   ```

2. Restart the dev server after changing `.env.local`:
   ```
   npm run dev
   ```

3. Check network connection

4. Check API quota/rate limits

### Issue 3: Notes Are Empty or Malformed
**Symptom**: Notes generate but look wrong

**Cause**: AI returned unexpected JSON structure

**Solution**: Check the console logs for the actual JSON structure returned

## Testing Checklist

- [ ] Upload a PDF file
- [ ] Start Personal Tutor Room session
- [ ] Verify AI writes to whiteboard (see "AI Writing..." indicator)
- [ ] Click "Leave Lab"
- [ ] Modal appears
- [ ] Click "Generate Professional Notes"
- [ ] Notes generate successfully
- [ ] Download button works

## Next Steps

If the issue persists after checking all the above:

1. Share the console logs (copy all messages)
2. Check if the whiteboard is being populated during the session
3. Verify the API key is valid and has quota remaining
4. Try with a simple test case (short session with minimal content)

## Code Locations

- **LiveSession.tsx**: Lines 357-433 (stopSession and handleGenerateNotes)
- **geminiService.ts**: Lines 56-188 (generateEducationalNotes)
- **ProfessionalNotes.tsx**: Full component for rendering notes
