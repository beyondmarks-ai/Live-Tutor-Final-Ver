# 🔧 Fix: Books Not Showing in App

## The Problem
You uploaded PDFs to Firebase Storage, but they're not showing in the app.

## Why?
The app reads from **Firestore Database**, not directly from Storage.

```
Firebase Storage (PDFs) ──────┐
                              ├──> App needs BOTH!
Firestore Database (Metadata) ┘
```

## The Solution
Add book metadata to Firestore for each PDF you uploaded.

---

## 📋 Step-by-Step Fix

### **Step 1: Get PDF URLs from Firebase Storage**

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **Storage** in the left sidebar
3. Navigate to your uploaded PDFs
4. **For each PDF**:
   - Click on the file
   - Look for the download URL (it looks like this):
     ```
     https://firebasestorage.googleapis.com/v0/b/your-project.appspot.com/o/library_pdfs%2FClass_1%2FEnglish.pdf?alt=media&token=abc123...
     ```
   - **Copy this URL** and save it in a text file

Example:
```
English.pdf → https://firebasestorage.googleapis.com/v0/b/.../English.pdf?alt=media&token=...
Hindi.pdf → https://firebasestorage.googleapis.com/v0/b/.../Hindi.pdf?alt=media&token=...
Mathematics.pdf → https://firebasestorage.googleapis.com/v0/b/.../Mathematics.pdf?alt=media&token=...
```

---

### **Step 2: Update the Script**

1. Open `scripts/addClass1Books.ts`
2. Find the `pdfUrl` fields (they say `REPLACE_WITH_YOUR_FIREBASE_STORAGE_URL`)
3. Replace them with your actual URLs from Step 1

**Before:**
```typescript
{
    title: "NCERT English - Class 1",
    pdfUrl: "REPLACE_WITH_YOUR_FIREBASE_STORAGE_URL",
    ...
}
```

**After:**
```typescript
{
    title: "NCERT English - Class 1",
    pdfUrl: "https://firebasestorage.googleapis.com/v0/b/your-project.appspot.com/o/library_pdfs%2FClass_1%2FEnglish.pdf?alt=media&token=abc123...",
    ...
}
```

Do this for all books in the array.

---

### **Step 3: Install Dependencies**

```bash
npm install dotenv
```

---

### **Step 4: Run the Script**

```bash
npx ts-node scripts/addClass1Books.ts
```

You should see:
```
🚀 Adding Class 1 books to Firestore...

📤 Adding NCERT English - Class 1...
✅ Added NCERT English - Class 1

📤 Adding NCERT Hindi - Class 1...
✅ Added NCERT Hindi - Class 1

...

🎉 Process complete!
✅ Successfully added: 4 books
```

---

### **Step 5: Verify in Firestore**

1. Go to Firebase Console → **Firestore Database**
2. You should see a collection called `library_books`
3. Click on it
4. You should see your books with all the metadata

---

### **Step 6: Refresh Your App**

1. Go to your app in the browser
2. Click the **Library** icon (📚)
3. You should now see your Class 1 books! 🎉

---

## 🎯 Alternative: Use the App UI

If the script seems complicated, you can also:

1. Open your app
2. Click **Library** → **Add Book**
3. For each book:
   - Upload the PDF (even though it's already in Storage, upload it again)
   - Fill in the form
   - Click "Add to Library"

This will create both the Storage file AND the Firestore metadata.

---

## 📊 What the Script Does

```
Storage (already has PDFs)
    ↓
Script reads URLs
    ↓
Creates Firestore entries with:
    - Title
    - Subject
    - Description
    - Tags
    - PDF URL (link to Storage)
    - Metadata
    ↓
App can now see books!
```

---

## 🆘 Troubleshooting

### Books still not showing
- ✅ Check Firestore Database has `library_books` collection
- ✅ Verify each book has a `pdfUrl` field
- ✅ Make sure you're logged in to the app
- ✅ Hard refresh the browser (Ctrl+Shift+R)

### Script errors
- ✅ Make sure you replaced ALL `REPLACE_WITH_YOUR_FIREBASE_STORAGE_URL`
- ✅ Check `.env.local` has correct Firebase config
- ✅ Verify you installed `dotenv`: `npm install dotenv`

### Can't get PDF URLs
1. Go to Storage
2. Click on a PDF
3. Look for "Download URL" or "Access token"
4. Copy the entire URL including the token

---

## 💡 Pro Tip

For future uploads, use the **App UI** to upload books. It will:
1. Upload PDF to Storage
2. Create Firestore metadata
3. All in one step!

Or use the bulk upload script which does both automatically.

---

**Follow these steps and your books will appear!** 🚀
