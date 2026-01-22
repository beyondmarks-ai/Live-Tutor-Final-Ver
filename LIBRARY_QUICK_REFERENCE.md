# 🚀 Library System - Quick Reference Card

## 📋 Essential Commands

```bash
# Install dependencies (one-time)
npm install dotenv

# Upload entire NCERT curriculum
npm run upload:chapters

# Clean/reset entire library
npm run clean:library

# Upload single-PDF books (legacy)
npm run upload:ncert

# Add metadata for existing files
npm run upload:metadata

# Start development server
npm run dev
```

---

## 📁 Required Folder Structure

```
NCERT_Books/
  └── Class_X/
      └── Subject_Name/
          ├── cover.jpg (or cover.pdf)
          ├── Chapter_1.pdf
          ├── Chapter_2.pdf
          └── ...
```

**Example:**
```
NCERT_Books/
  ├── Class_10/
  │   ├── Mathematics/
  │   │   ├── cover.jpg
  │   │   ├── Chapter_1.pdf
  │   │   ├── Chapter_2.pdf
  │   │   └── Chapter_15.pdf
  │   └── Physics/
  │       ├── cover.jpg
  │       └── ...
  └── Class_12/
      └── ...
```

---

## 🔑 Environment Variables (.env.local)

```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

---

## 🔐 Firebase Security Rules

### Firestore Rules
```javascript
match /library_books/{bookId} {
  allow read, write: if request.auth != null;
}
match /book_chapters/{chapterId} {
  allow read, write: if request.auth != null;
}
```

### Storage Rules
```javascript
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
```

---

## 🎯 Quick Start (5 Minutes)

1. **Install dependency**
   ```bash
   npm install dotenv
   ```

2. **Set Firebase rules** (in Firebase Console)
   - Copy Firestore rules above
   - Copy Storage rules above

3. **Organize files locally**
   - Create `NCERT_Books` folder
   - Add Class folders
   - Add Subject folders with cover + chapters

4. **Upload**
   ```bash
   npm run upload:chapters
   ```

5. **Test**
   - Open app
   - Click Library icon
   - Browse Classes → Books → Chapters

---

## 🎨 UI Navigation Flow

```
Library Icon (Sidebar)
  ↓
Classes View (Class 1, Class 2, ...)
  ↓ (Click a class)
Books View (Mathematics, Physics, ...)
  ↓ (Click a book)
Chapters View (Chapter 1, Chapter 2, ...)
  ↓ (Click a chapter)
Live Tutor (PDF loaded, ready to study!)
```

---

## 📊 Database Collections

### library_books
```javascript
{
  title: "Mathematics",
  subject: "Mathematics",
  grade: "10",
  coverImage: "url",
  hasChapters: true,
  totalChapters: 15,
  tags: ["math", "ncert"],
  uploadedAt: Timestamp
}
```

### book_chapters
```javascript
{
  bookId: "parent-book-id",
  chapterNumber: 1,
  title: "Real Numbers",
  pdfUrl: "url",
  pageCount: 25,
  uploadedAt: Timestamp
}
```

---

## 🛠️ Troubleshooting

| Issue | Solution |
|-------|----------|
| Books not showing | Check Firestore for metadata |
| Upload fails | Verify Firebase Security Rules |
| Permission error | Make sure you're logged in |
| Module not found | Run `npm install dotenv` |
| Cover not displaying | Check file format (JPG/PNG/PDF) |

---

## 📚 Documentation Files

| File | What It Covers |
|------|----------------|
| `LIBRARY_SYSTEM_COMPLETE.md` | **START HERE** - Complete overview |
| `UPLOAD_WITH_CHAPTERS_GUIDE.md` | Bulk upload instructions |
| `CLEAN_LIBRARY_GUIDE.md` | How to reset library |
| `NEW_LIBRARY_UI_GUIDE.md` | UI usage guide |
| `FIX_PERMISSIONS_ERROR.md` | Fix Firebase permissions |
| `FIX_BOOKS_NOT_SHOWING.md` | Fix missing books |

---

## ✅ Pre-Flight Checklist

Before uploading:
- [ ] `dotenv` installed
- [ ] `.env.local` configured
- [ ] Firebase Security Rules set
- [ ] Logged in to app
- [ ] Files organized in correct structure
- [ ] Cover images prepared (JPG/PNG/PDF)
- [ ] Chapter PDFs named correctly

---

## 🎓 Supported File Types

### Cover Images
- ✅ JPG/JPEG
- ✅ PNG
- ✅ PDF (auto-extracts first page)

### Chapter PDFs
- ✅ PDF files up to 50MB each
- ✅ Any number of chapters per book

---

## 🔄 Common Workflows

### Upload New Content
```bash
# 1. Organize files
# 2. Run upload
npm run upload:chapters
```

### Start Fresh
```bash
# 1. Clean everything
npm run clean:library

# 2. Re-upload
npm run upload:chapters
```

### Add Single Book
```
Use in-app upload modal:
1. Click "Upload Book" button
2. Fill in details
3. Upload cover + chapters
4. Submit
```

---

## 💡 Pro Tips

- **Naming Convention**: Use `Chapter_1.pdf`, `Chapter_2.pdf` for auto-sorting
- **Cover Quality**: Use high-quality images (at least 300x400px)
- **File Size**: Keep chapter PDFs under 50MB for best performance
- **Organization**: Maintain consistent folder structure
- **Testing**: Test with a few books before bulk uploading all

---

## 📞 Quick Help

**Can't find books?**
→ Check `FIX_BOOKS_NOT_SHOWING.md`

**Permission errors?**
→ Check `FIX_PERMISSIONS_ERROR.md`

**Need to start over?**
→ Run `npm run clean:library`

**Want detailed guide?**
→ Read `LIBRARY_SYSTEM_COMPLETE.md`

---

**Print this card and keep it handy! 📌**
