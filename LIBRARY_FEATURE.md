# 📚 Study Library Feature

## Overview
The Study Library is a comprehensive book management system that allows users to:
- **Browse** pre-uploaded textbooks, reference materials, notes, and practice books
- **Search** by title, subject, or tags
- **Filter** by category (Textbooks, Reference, Notes, Practice)
- **Upload** new books to the library
- **Instantly start** Live Tutor sessions by clicking on any book

## Features

### 1. **Beautiful Book Cards**
- Gradient cover images
- Category badges
- Page count and upload date
- Tags for easy discovery
- Hover effects with play button overlay

### 2. **Smart Search & Filtering**
- Real-time search across titles, subjects, and tags
- Category filters (All, Textbooks, Reference, Notes, Practice)
- Instant results

### 3. **Easy Upload**
- Drag-and-drop PDF upload
- Auto-detect page count
- Custom metadata (title, subject, description, category, tags)
- Firebase Storage integration

### 4. **Instant Live Tutor**
- Click any book → Automatically loads PDF → Starts Live Tutor session
- Seamless experience from library to learning

## Firebase Setup

### Required Firebase Services:
1. **Firebase Storage** - For storing PDF files
2. **Cloud Firestore** - For storing book metadata

### Firebase Rules:

#### Storage Rules (`storage.rules`):
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /library_pdfs/{allPaths=**} {
      // Allow authenticated users to read
      allow read: if request.auth != null;
      
      // Allow authenticated users to write (upload)
      allow write: if request.auth != null
                   && request.resource.size < 50 * 1024 * 1024 // Max 50MB
                   && request.resource.contentType == 'application/pdf';
    }
  }
}
```

#### Firestore Rules (`firestore.rules`):
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /library_books/{bookId} {
      // Allow authenticated users to read all books
      allow read: if request.auth != null;
      
      // Allow authenticated users to create/update/delete books
      allow write: if request.auth != null;
    }
  }
}
```

## Usage

### For Users:
1. Click the **Library** icon in the sidebar (📚)
2. Browse or search for books
3. Click on any book to start learning
4. The Live Tutor will automatically start!

### For Admins (Adding Books):
1. Open the Library
2. Click **"Add Book"** button
3. Upload PDF file
4. Fill in metadata:
   - Title
   - Subject
   - Description
   - Category
   - Tags (comma-separated)
5. Click **"Add to Library"**

## Book Categories

- **📖 Textbooks** - Standard academic textbooks
- **📕 Reference** - Reference materials and guides
- **📝 Notes** - Study notes and summaries
- **✍️ Practice** - Practice problems and worksheets

## Technical Details

### File Structure:
```
services/
  └── libraryService.ts      # Firebase integration for library
components/
  └── Library.tsx            # Main library component
config/
  └── firebase.ts            # Firebase config (includes Storage)
```

### Data Model:
```typescript
interface LibraryBook {
  id: string;
  title: string;
  subject: string;
  description: string;
  coverImage: string;
  pdfUrl: string;
  totalPages: number;
  uploadedAt: Date;
  category: 'textbook' | 'reference' | 'notes' | 'practice';
  tags: string[];
}
```

### Storage Structure:
```
Firebase Storage:
  └── library_pdfs/
      ├── Mathematics_Calculus_1234567890.pdf
      ├── Physics_Mechanics_1234567891.pdf
      └── ...

Cloud Firestore:
  └── library_books/
      ├── {bookId1}
      │   ├── title: "Calculus Fundamentals"
      │   ├── subject: "Mathematics"
      │   ├── pdfUrl: "https://..."
      │   └── ...
      └── {bookId2}
          └── ...
```

## Future Enhancements

- [ ] Auto-generate cover images from PDF first page
- [ ] Book ratings and reviews
- [ ] Recently accessed books
- [ ] Favorites/bookmarks
- [ ] Shared library across users
- [ ] Admin dashboard for bulk uploads
- [ ] OCR for searchable PDFs
- [ ] Chapter-wise navigation

## Security Considerations

1. **Authentication Required** - Only logged-in users can access the library
2. **File Size Limits** - PDFs limited to 50MB
3. **Content Type Validation** - Only PDF files allowed
4. **Firestore Security Rules** - Proper read/write permissions

## Performance Optimizations

1. **Lazy Loading** - Books loaded on-demand
2. **Caching** - Firebase caches frequently accessed files
3. **Optimized Images** - Cover images compressed
4. **Pagination** - Can be added for large libraries

---

**Built with ❤️ for Beyond Marks AI**
