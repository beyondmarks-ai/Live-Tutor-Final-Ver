# 🔧 Fix Firebase Permissions Error

## ❌ Error You're Seeing

```
FirebaseError: Missing or insufficient permissions.
```

This means your Firestore security rules are blocking the upload.

---

## ✅ Solution: Update Firestore Rules

### **Step 1: Go to Firebase Console**

1. Open [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Click **Firestore Database** in the left sidebar
4. Click on the **Rules** tab

---

### **Step 2: Update Rules**

Replace your current rules with this:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Allow all authenticated users to read/write
    // (You can make this more restrictive later)
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
    
    // OR use these specific rules:
    
    // Library books collection
    match /library_books/{bookId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    // Book chapters collection
    match /book_chapters/{chapterId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

---

### **Step 3: Publish Rules**

1. Click the **Publish** button
2. Wait for confirmation
3. ✅ Done!

---

### **Step 4: Also Check Storage Rules**

1. Go to **Storage** in Firebase Console
2. Click on the **Rules** tab
3. Make sure you have:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /library_pdfs/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null
                   && request.resource.size < 50 * 1024 * 1024
                   && request.resource.contentType == 'application/pdf';
    }
    
    match /library_pdfs/covers/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null
                   && request.resource.size < 10 * 1024 * 1024;
    }
  }
}
```

4. Click **Publish**

---

### **Step 5: Test Again**

1. **Refresh your app** (hard refresh: Ctrl+Shift+R)
2. **Log in** to your account
3. **Try uploading** a book again
4. ✅ Should work now!

---

## 🔍 Verify You're Logged In

Make sure you're logged in to the app:

1. Check if you see your user icon in the sidebar
2. If not, click **Log In** and sign in
3. Firebase requires authentication for uploads

---

## 📊 Quick Checklist

Before uploading, verify:

- ✅ Firestore rules are published
- ✅ Storage rules are published
- ✅ You're logged in to the app
- ✅ `.env.local` has correct Firebase config
- ✅ Dev server is running

---

## 🆘 Still Getting Errors?

### **Error: "Missing or insufficient permissions"**
- ✅ Check Firestore rules are published
- ✅ Verify you're logged in
- ✅ Try logging out and back in

### **Error: "Storage bucket not found"**
- ✅ Check `.env.local` has `VITE_FIREBASE_STORAGE_BUCKET`
- ✅ Verify bucket name matches Firebase Console
- ✅ Restart dev server after changing `.env.local`

### **Error: "renderPdfToImage is not defined"**
- ✅ Fixed! (I added the import)
- ✅ Refresh your browser

---

## 🎯 Complete Firebase Rules (Copy-Paste Ready)

### **Firestore Rules:**

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Library books
    match /library_books/{bookId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    // Book chapters
    match /book_chapters/{chapterId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

### **Storage Rules:**

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Library PDFs
    match /library_pdfs/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null
                   && request.resource.size < 50 * 1024 * 1024
                   && request.resource.contentType == 'application/pdf';
    }
    
    // Cover images
    match /library_pdfs/covers/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null
                   && request.resource.size < 10 * 1024 * 1024;
    }
  }
}
```

---

## ✅ After Fixing

Once you've updated the rules:

1. **Refresh your app**
2. **Try uploading** a book
3. **Should work!** ✅

The error should be gone and uploads should work smoothly! 🎉
