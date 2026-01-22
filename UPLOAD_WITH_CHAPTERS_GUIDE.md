# 📚 Upload Books with Chapters - Complete Guide

## 🎯 What You Want

A hierarchical library structure where:
1. User clicks **"Class 1"** folder
2. Sees **book covers** (English, Hindi, Math with cover images)
3. Clicks on **"English"** book
4. Sees **chapter list** (Chapter 1, Chapter 2, ..., Chapter 9)
5. Clicks on a chapter → **Live Tutor starts!**

---

## 📁 Folder Structure

Organize your files like this:

```
NCERT_Books/
├── Class_1/
│   ├── English/
│   │   ├── cover.jpg          ← Book cover image
│   │   ├── Chapter_1.pdf      ← Chapter 1
│   │   ├── Chapter_2.pdf      ← Chapter 2
│   │   ├── Chapter_3.pdf
│   │   └── ...
│   ├── Hindi/
│   │   ├── cover.jpg
│   │   ├── Chapter_1.pdf
│   │   ├── Chapter_2.pdf
│   │   └── ...
│   └── Mathematics/
│       ├── cover.jpg
│       ├── Chapter_1.pdf
│       └── ...
├── Class_2/
│   ├── English/
│   │   ├── cover.jpg
│   │   └── ...
│   └── ...
└── Class_12/
    ├── Physics/
    │   ├── cover.jpg
    │   ├── Chapter_1.pdf
    │   ├── Chapter_2.pdf
    │   └── ...
    └── ...
```

---

## 🚀 How to Upload

### **Step 1: Prepare Your Files** (10 minutes)

1. **Create the folder structure** as shown above
2. **Add cover images** (optional but recommended):
   - Name them `cover.jpg` or `cover.png`
   - Recommended size: 400x600px
   - Can be book cover photos or custom designs

3. **Add chapter PDFs**:
   - Name them: `Chapter_1.pdf`, `Chapter_2.pdf`, etc.
   - Must include "Chapter" and a number in the filename
   - Will be sorted automatically by chapter number

---

### **Step 2: Install Dependencies** (2 minutes)

```bash
npm install dotenv
```

---

### **Step 3: Run the Upload Script** (Time depends on number of books)

```bash
npx ts-node scripts/bulkUploadWithChapters.ts
```

**What it does:**
- ✅ Uploads cover images to Firebase Storage
- ✅ Creates book entries in Firestore
- ✅ Uploads each chapter PDF
- ✅ Creates chapter entries linked to books
- ✅ Shows progress for each book and chapter

**Example output:**
```
📚 NCERT Books Bulk Upload (With Chapters) 📚

📁 Root folder: ./NCERT_Books

============================================================
📖 Processing Class_1
============================================================

📚 Processing Class_1 - English...
============================================================
📸 Uploading cover image...
   ✓ Cover uploaded
   Found 9 chapters
📝 Creating book entry...
   ✓ Book created (ID: abc123)
📄 Uploading chapters...
   [1/9] Chapter 1...
      ✓ Uploaded
   [2/9] Chapter 2...
      ✓ Uploaded
   ...

✅ Successfully uploaded Class_1 - English
   📚 9 chapters
   📸 With cover image

...

🎉 Bulk upload complete!
✅ Uploaded 36 books with 324 chapters
```

---

## 📊 What Gets Created

### **In Firebase Storage:**
```
library_pdfs/
├── covers/
│   ├── Class_1/
│   │   ├── English_cover.jpg
│   │   ├── Hindi_cover.jpg
│   │   └── Mathematics_cover.jpg
│   └── Class_2/
│       └── ...
├── Class_1/
│   ├── English/
│   │   ├── Chapter_1.pdf
│   │   ├── Chapter_2.pdf
│   │   └── ...
│   ├── Hindi/
│   │   └── ...
│   └── Mathematics/
│       └── ...
└── ...
```

### **In Firestore:**

**Collection: `library_books`**
```javascript
{
  id: "book123",
  title: "NCERT English - Class 1",
  subject: "English",
  description: "NCERT English textbook...",
  coverImage: "https://firebasestorage.../English_cover.jpg",
  category: "textbook",
  grade: "Class_1",
  board: "NCERT",
  hasChapters: true,
  totalChapters: 9,
  tags: ["english", "language", "ncert", "class1"],
  uploadedAt: [timestamp]
}
```

**Collection: `book_chapters`**
```javascript
{
  id: "chapter123",
  bookId: "book123",
  chapterNumber: 1,
  title: "Chapter 1",
  pdfUrl: "https://firebasestorage.../Chapter_1.pdf",
  totalPages: 20,
  uploadedAt: [timestamp]
}
```

---

## 🎨 User Experience

### **1. Library View**
```
📚 Study Library
┌─────────────────────────────────────┐
│ 📖 Class 1                          │
│ 📖 Class 2                          │
│ 📖 Class 3                          │
│ ...                                 │
│ 📖 Class 12                         │
└─────────────────────────────────────┘
```

### **2. Class View (After clicking "Class 1")**
```
📚 Class 1 Books
┌──────────┐ ┌──────────┐ ┌──────────┐
│ [Cover]  │ │ [Cover]  │ │ [Cover]  │
│ English  │ │  Hindi   │ │   Math   │
│ 9 Ch     │ │ 8 Ch     │ │ 10 Ch    │
└──────────┘ └──────────┘ └──────────┘
```

### **3. Book View (After clicking "English")**
```
📖 NCERT English - Class 1
┌─────────────────────────────────────┐
│ 📄 Chapter 1                        │
│ 📄 Chapter 2                        │
│ 📄 Chapter 3                        │
│ ...                                 │
│ 📄 Chapter 9                        │
└─────────────────────────────────────┘
```

### **4. Click Chapter → Live Tutor Starts! 🎓**

---

## ⚡ Quick Example

Let's say you have **English Class 1** with **9 chapters**:

1. **Create folder:**
   ```
   NCERT_Books/Class_1/English/
   ```

2. **Add files:**
   ```
   cover.jpg
   Chapter_1.pdf
   Chapter_2.pdf
   Chapter_3.pdf
   Chapter_4.pdf
   Chapter_5.pdf
   Chapter_6.pdf
   Chapter_7.pdf
   Chapter_8.pdf
   Chapter_9.pdf
   ```

3. **Run script:**
   ```bash
   npx ts-node scripts/bulkUploadWithChapters.ts
   ```

4. **Result:**
   - ✅ 1 book created (English - Class 1)
   - ✅ 1 cover image uploaded
   - ✅ 9 chapters uploaded
   - ✅ All linked together in Firestore

---

## 💡 Pro Tips

1. **Cover Images:**
   - Use high-quality images (400x600px recommended)
   - Can be actual book covers or custom designs
   - Optional but makes the library look professional

2. **Chapter Naming:**
   - Must include "Chapter" and a number
   - Examples: `Chapter_1.pdf`, `Chapter 1.pdf`, `Ch1.pdf`
   - Will be sorted by number automatically

3. **Batch Upload:**
   - Upload 1-2 classes first to test
   - Then upload the rest
   - Script handles errors gracefully

4. **Progress Tracking:**
   - Watch the console output
   - Each chapter shows upload progress
   - Errors are logged but don't stop the process

---

## 🔧 Troubleshooting

### Script can't find files
- ✅ Check folder structure matches exactly
- ✅ Ensure chapter PDFs have "Chapter" in the name
- ✅ Verify cover image is named `cover.jpg` or `cover.png`

### Upload fails
- ✅ Check Firebase Storage rules are set
- ✅ Verify `.env.local` has correct credentials
- ✅ Ensure you're authenticated

### Chapters out of order
- ✅ Make sure chapter numbers are in the filename
- ✅ Use consistent naming (Chapter_1, Chapter_2, etc.)

---

## 📈 Expected Time

| Books | Chapters Each | Total Time |
|-------|---------------|------------|
| 1     | 9             | ~2 min     |
| 5     | 9             | ~10 min    |
| 12    | 9             | ~25 min    |
| 36    | 9             | ~75 min    |

*Time includes cover upload, book creation, and all chapter uploads*

---

## ✅ Next Steps

1. **Organize your files** in the folder structure
2. **Add cover images** for each book
3. **Run the script**: `npx ts-node scripts/bulkUploadWithChapters.ts`
4. **Wait for completion**
5. **Open your app** → Library → See your books! 🎉

---

**This is the BEST way to organize your NCERT books!** Users will love the chapter-wise navigation. 📚✨
