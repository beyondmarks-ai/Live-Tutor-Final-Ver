# 🚀 Quick Start: Upload NCERT Books

## Fastest Method (Recommended)

### Step 1: Organize Your PDFs (5 minutes)

Create this folder structure on your computer:

```
NCERT_Books/
├── Class_1/
│   ├── English.pdf
│   ├── Hindi.pdf
│   ├── Mathematics.pdf
│   └── EVS.pdf
├── Class_2/
│   ├── English.pdf
│   ├── Hindi.pdf
│   ├── Mathematics.pdf
│   └── EVS.pdf
├── Class_3/
│   ├── English.pdf
│   ├── Hindi.pdf
│   ├── Mathematics.pdf
│   ├── EVS.pdf
│   └── Science.pdf
...
├── Class_11/
│   ├── Physics.pdf
│   ├── Chemistry.pdf
│   ├── Mathematics.pdf
│   ├── Biology.pdf
│   ├── English.pdf
│   ├── Hindi.pdf
│   ├── History.pdf
│   ├── Geography.pdf
│   ├── Political_Science.pdf
│   └── Economics.pdf
└── Class_12/
    ├── Physics.pdf
    ├── Chemistry.pdf
    ├── Mathematics.pdf
    ├── Biology.pdf
    ├── English.pdf
    ├── Hindi.pdf
    ├── History.pdf
    ├── Geography.pdf
    ├── Political_Science.pdf
    └── Economics.pdf
```

### Step 2: Upload to Firebase Storage (10 minutes)

**Option A: Using Firebase Console (Easiest)**
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Click **Storage** → **Files**
4. Create folder: `library_pdfs/NCERT/`
5. For each class:
   - Create folder: `Class_1`, `Class_2`, etc.
   - Upload all PDFs for that class
6. Done! ✅

**Option B: Using Bulk Upload Script**
```bash
# Install dependencies
npm install pdf-parse @types/node

# Set environment variable
export NCERT_FOLDER="./NCERT_Books"  # or set in .env

# Run the script
npx ts-node scripts/bulkUploadNCERT.ts
```

### Step 3: Verify Upload (2 minutes)

1. Go to Firebase Console → Storage
2. Navigate to `library_pdfs/NCERT/`
3. Check that all PDFs are uploaded
4. Copy a few PDF URLs for testing

### Step 4: Add to Library (Automatic)

If you used the bulk upload script, metadata is already added! ✅

If you uploaded manually via console, run:
```bash
npx ts-node scripts/addMetadata.ts
```

---

## 📊 Expected Results

After upload, your library will have:
- **Class 1-5**: English, Hindi, Mathematics, EVS (~20 books)
- **Class 6-8**: English, Hindi, Mathematics, Science, Social Science (~25 books)
- **Class 9-10**: English, Hindi, Mathematics, Science, Social Science (~30 books)
- **Class 11-12**: Physics, Chemistry, Mathematics, Biology, English, Hindi, History, Geography, Political Science, Economics (~60 books)

**Total: ~135 NCERT textbooks** 📚

---

## 🎯 Categorization

Books will be automatically categorized by:
- **Grade**: Class_1, Class_2, ..., Class_12
- **Subject**: English, Hindi, Mathematics, Science, etc.
- **Board**: NCERT
- **Category**: Textbook
- **Tags**: Subject-specific tags (e.g., physics, mechanics, electricity)

---

## 🔍 How Users Will Find Books

Users can search by:
- **Class**: "Class 12"
- **Subject**: "Physics"
- **Topic**: "mechanics", "electricity", "calculus"
- **Board**: "NCERT"

Example searches:
- "NCERT Physics Class 12"
- "Class 10 Mathematics"
- "Chemistry NCERT"

---

## 💡 Pro Tips

1. **File Naming**: Keep it simple - `Subject.pdf`
2. **Consistent Structure**: Same folder structure for all classes
3. **Test First**: Upload 1-2 classes first to test
4. **Verify URLs**: Check that PDFs open correctly
5. **Batch Upload**: Upload 10-20 books at a time

---

## ⚡ Time Estimate

- **Manual Upload** (Firebase Console): ~30 minutes for all books
- **Script Upload**: ~45 minutes (includes page count detection)
- **Metadata Only**: ~5 minutes

---

## 🆘 Troubleshooting

### "Permission denied" error
- Check Firebase Storage rules are set correctly
- Ensure you're authenticated

### "File too large" error
- Compress PDFs to under 50MB
- Or increase limit in Storage rules

### Script not finding files
- Check folder path is correct
- Ensure PDFs are named correctly (e.g., `English.pdf`, not `english.pdf`)

---

## 📞 Need Help?

Check these files:
- `BULK_UPLOAD_GUIDE.md` - Detailed instructions
- `FIREBASE_STORAGE_SETUP.md` - Firebase setup
- `scripts/bulkUploadNCERT.ts` - Upload script
- `scripts/addMetadata.ts` - Metadata script

---

**Ready to go? Start with Step 1!** 🚀
