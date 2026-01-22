# Firebase Storage Setup Guide

## Step 1: Enable Firebase Storage

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Click on **Storage** in the left sidebar
4. Click **Get Started**
5. Choose **Start in production mode** (we'll add rules next)
6. Select your storage location (choose closest to your users)
7. Click **Done**

## Step 2: Configure Storage Rules

1. In Firebase Console, go to **Storage** → **Rules**
2. Replace the default rules with:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Library PDFs - Authenticated users can read and write
    match /library_pdfs/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null
                   && request.resource.size < 50 * 1024 * 1024 // Max 50MB
                   && request.resource.contentType == 'application/pdf';
    }
  }
}
```

3. Click **Publish**

## Step 3: Configure Firestore Rules

1. Go to **Firestore Database** → **Rules**
2. Add these rules for the library collection:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Existing rules...
    
    // Library books collection
    match /library_books/{bookId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

3. Click **Publish**

## Step 4: Verify Environment Variables

Make sure your `.env.local` file has the storage bucket:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com  # ← This is important!
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

## Step 5: Test the Setup

1. Run your app: `npm run dev`
2. Log in with your account
3. Click the **Library** icon (📚) in the sidebar
4. Click **Add Book**
5. Try uploading a small PDF file
6. If successful, you'll see it in the library!

## Troubleshooting

### Error: "Permission denied"
- **Cause**: Storage rules not configured or user not authenticated
- **Fix**: 
  1. Check Firebase Storage rules are published
  2. Ensure user is logged in
  3. Verify `.env.local` has correct `VITE_FIREBASE_STORAGE_BUCKET`

### Error: "Storage bucket not found"
- **Cause**: Storage not enabled or wrong bucket name
- **Fix**:
  1. Enable Storage in Firebase Console
  2. Check bucket name in `.env.local` matches Firebase Console

### Error: "File too large"
- **Cause**: PDF exceeds 50MB limit
- **Fix**: 
  1. Compress the PDF
  2. Or increase limit in Storage rules (not recommended for production)

### Error: "Invalid file type"
- **Cause**: Trying to upload non-PDF file
- **Fix**: Only upload PDF files

## Storage Costs

Firebase Storage pricing (as of 2024):
- **Free tier**: 5GB storage, 1GB/day downloads
- **Paid tier**: $0.026/GB/month storage, $0.12/GB downloads

**Estimate for 100 books (average 10MB each)**:
- Storage: 1GB = ~$0.026/month
- Downloads: Depends on usage

## Best Practices

1. **Compress PDFs** before uploading to save storage
2. **Use descriptive filenames** for easier management
3. **Add proper metadata** (title, subject, tags) for better searchability
4. **Regular cleanup** - Remove unused books
5. **Monitor usage** in Firebase Console

## Security Notes

1. ✅ Only authenticated users can access library
2. ✅ File size limited to 50MB
3. ✅ Only PDF files allowed
4. ✅ Each user needs to be logged in
5. ⚠️ All authenticated users can upload (consider admin-only in production)

## Next Steps

After setup is complete:
1. Add your first book using the UI
2. Test downloading and opening books
3. Try the Live Tutor feature with a library book
4. Populate library with sample books (see `sampleLibraryData.ts`)

---

**Need help?** Check the [Firebase Storage Documentation](https://firebase.google.com/docs/storage)
