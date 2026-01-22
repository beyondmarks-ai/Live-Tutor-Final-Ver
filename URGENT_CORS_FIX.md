# 🚨 URGENT: You MUST Configure Firebase Storage CORS

## The Problem
Your Firebase Storage bucket doesn't allow requests from localhost. This is a **Firebase configuration issue**, not a code issue.

## The ONLY Solution
You **MUST** run these commands in Google Cloud Shell:

### Open Cloud Shell
1. Go to: https://console.cloud.google.com/
2. Make sure **studybuddy-ai-193f9** is selected
3. Click the terminal icon (>_) in top-right

### Run These 2 Commands

```bash
# Command 1: Create CORS config
echo '[{"origin":["*"],"method":["GET","HEAD","PUT","POST","DELETE"],"maxAgeSeconds":3600,"responseHeader":["Content-Type","Access-Control-Allow-Origin"]}]' > cors.json

# Command 2: Apply CORS to your bucket  
gsutil cors set cors.json gs://studybuddy-ai-193f9.firebasestorage.app
```

### Verify It Worked
```bash
gsutil cors get gs://studybuddy-ai-193f9.firebasestorage.app
```

You should see the CORS configuration displayed.

---

## After Running Commands

1. **Wait 2-3 minutes** for changes to propagate
2. **Hard refresh** your app (Ctrl+Shift+R)
3. **Clear browser cache**
4. Try clicking a chapter

---

## Why This is Required

- Firebase Storage blocks cross-origin requests by default
- Your app runs on `localhost:3001`
- Firebase Storage is on `firebasestorage.googleapis.com`
- These are different origins → CORS policy blocks the request
- **No code change can fix this** - it's a server configuration

---

## Alternative (If You Can't Access Cloud Shell)

### Make Files Public (Temporary - Not Secure!)

1. Go to Firebase Console → Storage
2. Click on `library_pdfs` folder
3. Select all files
4. Click "..." → "Get link" → Make public
5. Test in app

**⚠️ WARNING:** This makes ALL files publicly accessible without authentication!

---

## I've Already Created Everything You Need

✅ Code is ready
✅ CORS config file created (`cors.json`)
✅ All documentation provided
✅ Commands are ready to copy-paste

**The ONLY thing left is for YOU to run those 2 commands in Cloud Shell!**

---

## It Takes 2 Minutes!

1. Open Cloud Shell (30 seconds)
2. Paste command 1, press Enter (10 seconds)
3. Paste command 2, press Enter (10 seconds)
4. Wait for propagation (2 minutes)
5. Test in app (10 seconds)

**Total: ~3 minutes to fix!**

---

**Please run those commands now! Everything else is ready!** 🚀
