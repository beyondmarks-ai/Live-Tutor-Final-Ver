# 🚀 Library Feature - Quick Start Guide

## 5-Minute Setup

### Step 1: Enable Firebase Storage (2 minutes)

1. Open [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Click **Storage** → **Get Started**
4. Click through the setup wizard
5. Done! ✅

### Step 2: Add Security Rules (1 minute)

**Storage Rules:**
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /library_pdfs/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null
                   && request.resource.size < 50 * 1024 * 1024
                   && request.resource.contentType == 'application/pdf';
    }
  }
}
```

**Firestore Rules:**
```
match /library_books/{bookId} {
  allow read: if request.auth != null;
  allow write: if request.auth != null;
}
```

### Step 3: Test the Feature (2 minutes)

1. Run: `npm run dev`
2. Log in
3. Click the **Library** icon (📚) in the sidebar
4. Click **"Add Book"**
5. Upload a test PDF
6. Fill in the form and submit
7. Click on the book to start Live Tutor!

## That's It! 🎉

Your library is now ready to use!

---

## Common Use Cases

### For Students:
```
1. Click Library icon
2. Search for "Calculus"
3. Click on the book
4. Live Tutor starts automatically!
```

### For Teachers/Admins:
```
1. Click Library icon
2. Click "Add Book"
3. Upload PDF + Add metadata
4. Submit
5. Book is now available to all users!
```

---

## Pro Tips

💡 **Use descriptive tags** - Makes books easier to find
💡 **Compress PDFs** - Saves storage space and loads faster
💡 **Add good descriptions** - Helps students choose the right book
💡 **Organize by category** - Use the 4 categories effectively

---

## Need Help?

📖 See `LIBRARY_FEATURE.md` for full documentation
🔧 See `FIREBASE_STORAGE_SETUP.md` for detailed setup
📊 See the architecture diagram for system overview

---

**Happy Learning! 📚✨**
