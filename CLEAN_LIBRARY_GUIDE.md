# 🧹 Clean Library Guide

## Overview

The Clean Library script allows you to completely reset your Study Library by deleting all books, chapters, and associated files from both Firestore and Firebase Storage. This is useful when you want to start fresh or remove test data.

---

## ⚠️ WARNING

**This operation is IRREVERSIBLE!**

- All book metadata will be deleted from Firestore
- All chapter metadata will be deleted from Firestore  
- All PDF files will be deleted from Firebase Storage
- All cover images will be deleted from Firebase Storage

**Make sure you have backups if you need to preserve any data!**

---

## 🚀 Quick Start

### Method 1: Using NPM Script (Recommended)

```bash
npm run clean:library
```

### Method 2: Direct Execution

```bash
npx ts-node scripts/cleanLibrary.ts
```

---

## 📋 What Gets Deleted

### Firestore Collections
- ✅ `library_books` - All book entries
- ✅ `book_chapters` - All chapter entries

### Firebase Storage Paths
- ✅ `library_pdfs/` - All chapter PDFs
- ✅ `library_pdfs/covers/` - All cover images

---

## 🔧 Prerequisites

1. **Environment Variables** - Ensure your `.env.local` file has all Firebase credentials:
   ```
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

2. **Dependencies** - Install required packages:
   ```bash
   npm install dotenv
   ```

3. **Authentication** - You must be logged in to the app (the script uses your auth token)

---

## 📖 Step-by-Step Usage

### Step 1: Verify Your Decision
Before running the script, make sure you really want to delete everything. This cannot be undone!

### Step 2: Run the Script
```bash
npm run clean:library
```

### Step 3: Monitor Progress
The script will show you:
- Number of books being deleted
- Number of chapters being deleted
- Progress for each deletion
- Final summary

### Step 4: Verify Results
After completion, check:
- Firebase Console → Firestore → `library_books` (should be empty)
- Firebase Console → Firestore → `book_chapters` (should be empty)
- Firebase Console → Storage → `library_pdfs/` (should be empty)
- Your app's Library page (should show "No books found")

---

## 📊 Expected Output

```
🧹 Starting Library Cleanup...
================================

📚 Found 15 books to delete
📖 Found 180 chapters to delete

Deleting books and chapters from Firestore...
✅ Deleted book: Mathematics Class 10 (15 chapters)
✅ Deleted book: Physics Class 12 (12 chapters)
...

Deleting files from Firebase Storage...
🗑️  Deleting: library_pdfs/class_10/mathematics/chapter_1.pdf
🗑️  Deleting: library_pdfs/covers/mathematics_class_10.jpg
...

✅ Cleanup Complete!
================================
📊 Summary:
   - Books deleted: 15
   - Chapters deleted: 180
   - Files deleted: 195

Your library is now completely clean! 🎉
```

---

## 🔍 Troubleshooting

### Error: "Cannot find module 'dotenv'"
**Solution:** Install the dependency
```bash
npm install dotenv
```

### Error: "Missing or insufficient permissions"
**Solution:** Make sure you're logged in to the app and your Firebase Security Rules allow authenticated users to delete data.

### Error: "FIREBASE_STORAGE_BUCKET is not defined"
**Solution:** Check your `.env.local` file and ensure all Firebase variables are set correctly.

### Script runs but nothing is deleted
**Possible causes:**
1. No data exists in the database
2. You're not authenticated
3. Firebase Security Rules are blocking the operation

**Solution:** 
- Check Firebase Console to verify data exists
- Log in to the app first
- Review your Firebase Security Rules

---

## 🎯 Use Cases

### 1. Starting Fresh
You've been testing and want to remove all test data before uploading the real NCERT books:
```bash
npm run clean:library
npm run upload:chapters
```

### 2. Fixing Upload Errors
Your bulk upload had errors and created incomplete entries:
```bash
npm run clean:library
# Fix your data/script
npm run upload:chapters
```

### 3. Changing Structure
You want to reorganize your library with a different structure:
```bash
npm run clean:library
# Reorganize your local files
npm run upload:chapters
```

---

## 🔐 Security Notes

- The script requires authentication (same as the app)
- It respects Firebase Security Rules
- Only deletes data you have permission to delete
- Does not affect other collections or user data

---

## 🚦 Best Practices

1. **Backup First** - If you have important data, export it from Firebase Console before cleaning
2. **Test in Development** - Run the script in a test environment first
3. **Verify Results** - Always check Firebase Console after running
4. **Plan Your Upload** - Have your new data ready before cleaning the old data

---

## 📝 Related Scripts

- `npm run upload:chapters` - Upload books with chapters
- `npm run upload:ncert` - Upload single-PDF books
- `npm run upload:metadata` - Add metadata for existing files

---

## 🆘 Need Help?

If you encounter issues:

1. Check the console output for specific error messages
2. Verify your Firebase configuration in `.env.local`
3. Check Firebase Console for permissions and data
4. Review the script at `scripts/cleanLibrary.ts`

---

## ✅ Success Checklist

After running the clean script, you should see:

- [ ] Script completed without errors
- [ ] Firebase Console → Firestore → `library_books` is empty
- [ ] Firebase Console → Firestore → `book_chapters` is empty
- [ ] Firebase Console → Storage → `library_pdfs/` is empty
- [ ] App Library page shows "No books found"
- [ ] Ready to upload fresh data

---

**Remember: This operation cannot be undone. Always double-check before running!** 🚨
