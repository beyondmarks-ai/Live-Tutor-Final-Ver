# 🗑️ Manual Firebase Cleanup - Step by Step

## ⚠️ The clean script had permission errors, so we need to manually delete from Firebase Console.

---

## 📋 Step-by-Step Instructions

### Step 1: Open Firebase Console
1. Go to: https://console.firebase.google.com/
2. Select your project
3. You should see your project dashboard

---

### Step 2: Delete Firestore Data

#### Delete `library_books` Collection
1. Click **"Firestore Database"** in the left sidebar
2. Find the **`library_books`** collection
3. Click on it to see all documents
4. **Delete ALL documents:**
   - Click on each document
   - Click the **trash icon** (🗑️) at the top
   - Confirm deletion
   - Repeat for ALL documents
   
   **OR use bulk delete:**
   - Click the **three dots** (⋮) next to the collection name
   - Select **"Delete collection"**
   - Type the collection name to confirm
   - Click **"Delete"**

#### Delete `book_chapters` Collection
1. Find the **`book_chapters`** collection
2. Repeat the same process:
   - Delete all documents individually
   - OR delete the entire collection

---

### Step 3: Delete Storage Files

#### Delete `library_pdfs` Folder
1. Click **"Storage"** in the left sidebar
2. You should see a file browser
3. Find the **`library_pdfs`** folder
4. **Delete everything inside:**
   - Click on the `library_pdfs` folder
   - Select all files (or click each file)
   - Click the **trash icon** (🗑️)
   - Confirm deletion

#### Delete `covers` Subfolder
1. Inside `library_pdfs`, find the **`covers`** folder
2. Delete all images inside
3. Delete the folder itself

---

### Step 4: Verify Everything is Deleted

#### Check Firestore:
- [ ] `library_books` collection is empty or deleted
- [ ] `book_chapters` collection is empty or deleted

#### Check Storage:
- [ ] `library_pdfs/` folder is empty or deleted
- [ ] No PDF files remain
- [ ] No cover images remain

---

### Step 5: Refresh Your App
1. Go back to your app
2. Click the **refresh button** (🔄) in the Library
3. You should now see **"No books found"** or **"0 Classes"**

---

## 🎯 Visual Guide

### Firestore Console:
```
Firebase Console
├── Firestore Database
│   ├── library_books ← DELETE THIS
│   │   ├── document1 (Class 1 Math)
│   │   ├── document2 (Class 1 English)
│   │   └── ... (delete all)
│   └── book_chapters ← DELETE THIS
│       ├── chapter1
│       ├── chapter2
│       └── ... (delete all)
```

### Storage Console:
```
Firebase Storage
└── library_pdfs ← DELETE EVERYTHING INSIDE
    ├── covers/
    │   ├── math_class1.jpg ← delete
    │   └── english_class1.jpg ← delete
    ├── class_1/
    │   ├── mathematics/
    │   │   ├── chapter_1.pdf ← delete
    │   │   └── chapter_2.pdf ← delete
    │   └── english/
    │       └── ... ← delete
    └── ... (delete all)
```

---

## 🚨 If You Can't Find the Data

### For Firestore:
- Make sure you're in the **correct project**
- Check the **region** (should be default)
- Look for collections in the main view

### For Storage:
- Make sure you're in the **correct bucket**
- The default bucket should be: `your-project-id.appspot.com`
- Files might be in the root or in folders

---

## 💡 Alternative: Fix Storage Permissions

If you want the clean script to work, you need to update Storage Rules:

### Go to Storage → Rules Tab
Replace with:
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

Then click **"Publish"** and try the script again:
```bash
npm run clean:library
```

---

## ✅ Success Checklist

After manual deletion:
- [ ] Firestore `library_books` is empty
- [ ] Firestore `book_chapters` is empty
- [ ] Storage `library_pdfs/` is empty
- [ ] Clicked refresh button in app
- [ ] App shows "No books found"
- [ ] Ready to upload fresh data

---

## 🔄 After Cleanup

Once everything is deleted, you can:

1. **Upload fresh data:**
   ```bash
   npm run upload:chapters
   ```

2. **Refresh the app** to see new books

3. **Verify** everything works correctly

---

## 📞 Quick Links

- **Firebase Console:** https://console.firebase.google.com/
- **Firestore:** Click "Firestore Database" in sidebar
- **Storage:** Click "Storage" in sidebar

---

**Follow these steps carefully and Class 1 (and everything else) will be completely removed!** 🗑️
