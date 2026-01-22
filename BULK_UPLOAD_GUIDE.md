# Bulk Upload Guide for NCERT Books

## 📚 Folder Structure

Organize your PDFs in this structure on your computer:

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

## 🚀 Method 1: Using Firebase Console (Easiest)

### Step 1: Upload to Firebase Storage
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Click **Storage** in the left sidebar
4. Click **Upload Files** or **Upload Folder**
5. Select your entire `NCERT_Books` folder
6. Wait for upload to complete

### Step 2: Run the Metadata Script
After uploading, run the bulk metadata script (see below) to add book information to Firestore.

---

## 🛠️ Method 2: Using Bulk Upload Script (Automated)

### Step 1: Create Upload Script

Save this as `uploadNCERTBooks.ts` in your project root:

```typescript
import { initializeApp } from 'firebase/app';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getFirestore, collection, addDoc } from 'firebase/firestore';
import * as fs from 'fs';
import * as path from 'path';

// Your Firebase config
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const storage = getStorage(app);
const db = getFirestore(app);

// Subject metadata
const subjectInfo: Record<string, { description: string; tags: string[] }> = {
    'English': {
        description: 'NCERT English textbook with comprehensive language learning',
        tags: ['english', 'language', 'ncert', 'grammar', 'literature']
    },
    'Hindi': {
        description: 'NCERT Hindi textbook for Hindi language learning',
        tags: ['hindi', 'language', 'ncert', 'grammar', 'literature']
    },
    'Mathematics': {
        description: 'NCERT Mathematics textbook with concepts and exercises',
        tags: ['mathematics', 'math', 'ncert', 'algebra', 'geometry']
    },
    'Science': {
        description: 'NCERT Science textbook covering Physics, Chemistry, and Biology',
        tags: ['science', 'ncert', 'physics', 'chemistry', 'biology']
    },
    'Social_Science': {
        description: 'NCERT Social Science textbook covering History, Geography, and Civics',
        tags: ['social-science', 'ncert', 'history', 'geography', 'civics']
    },
    'EVS': {
        description: 'NCERT Environmental Studies textbook',
        tags: ['evs', 'environment', 'ncert', 'nature']
    },
    'Physics': {
        description: 'NCERT Physics textbook with theory and numerical problems',
        tags: ['physics', 'ncert', 'mechanics', 'electricity', 'optics']
    },
    'Chemistry': {
        description: 'NCERT Chemistry textbook covering Organic and Inorganic Chemistry',
        tags: ['chemistry', 'ncert', 'organic', 'inorganic', 'physical']
    },
    'Biology': {
        description: 'NCERT Biology textbook covering life sciences',
        tags: ['biology', 'ncert', 'botany', 'zoology', 'genetics']
    },
    'History': {
        description: 'NCERT History textbook covering Indian and World History',
        tags: ['history', 'ncert', 'ancient', 'medieval', 'modern']
    },
    'Geography': {
        description: 'NCERT Geography textbook covering physical and human geography',
        tags: ['geography', 'ncert', 'maps', 'climate', 'resources']
    },
    'Political_Science': {
        description: 'NCERT Political Science textbook covering governance and politics',
        tags: ['political-science', 'ncert', 'civics', 'government', 'democracy']
    },
    'Economics': {
        description: 'NCERT Economics textbook covering micro and macro economics',
        tags: ['economics', 'ncert', 'microeconomics', 'macroeconomics', 'finance']
    }
};

async function uploadBook(
    filePath: string,
    className: string,
    subject: string
): Promise<void> {
    try {
        console.log(`📤 Uploading ${className} - ${subject}...`);

        // Read file
        const fileBuffer = fs.readFileSync(filePath);
        const blob = new Blob([fileBuffer], { type: 'application/pdf' });

        // Upload to Storage
        const storagePath = `library_pdfs/NCERT/${className}/${subject}.pdf`;
        const storageRef = ref(storage, storagePath);
        await uploadBytes(storageRef, blob);
        const pdfUrl = await getDownloadURL(storageRef);

        // Get page count (you'll need to implement this or set manually)
        const totalPages = 100; // Placeholder - update with actual page count

        // Get subject metadata
        const metadata = subjectInfo[subject] || {
            description: `NCERT ${subject} textbook for ${className}`,
            tags: [subject.toLowerCase(), 'ncert', className.toLowerCase()]
        };

        // Add to Firestore
        await addDoc(collection(db, 'library_books'), {
            title: `NCERT ${subject} - ${className}`,
            subject: subject.replace('_', ' '),
            description: metadata.description,
            category: 'textbook',
            tags: [...metadata.tags, className.toLowerCase()],
            pdfUrl: pdfUrl,
            totalPages: totalPages,
            coverImage: '',
            uploadedAt: new Date(),
            // Additional metadata for organization
            grade: className,
            board: 'NCERT',
            publisher: 'NCERT'
        });

        console.log(`✅ Uploaded ${className} - ${subject}`);
    } catch (error) {
        console.error(`❌ Failed to upload ${className} - ${subject}:`, error);
    }
}

async function bulkUpload(rootFolder: string): Promise<void> {
    const classes = fs.readdirSync(rootFolder);

    for (const className of classes) {
        const classPath = path.join(rootFolder, className);
        if (!fs.statSync(classPath).isDirectory()) continue;

        const files = fs.readdirSync(classPath);

        for (const file of files) {
            if (!file.endsWith('.pdf')) continue;

            const subject = file.replace('.pdf', '');
            const filePath = path.join(classPath, file);

            await uploadBook(filePath, className, subject);
        }
    }

    console.log('🎉 All books uploaded successfully!');
}

// Run the upload
const NCERT_FOLDER = './NCERT_Books'; // Update this path
bulkUpload(NCERT_FOLDER);
```

### Step 2: Install Dependencies
```bash
npm install --save-dev @types/node
```

### Step 3: Run the Script
```bash
npx ts-node uploadNCERTBooks.ts
```

---

## 📊 Method 3: Using CSV Import (Recommended for Large Scale)

### Step 1: Create CSV File

Create `ncert_books.csv`:

```csv
class,subject,title,description,tags,file_path
Class_1,English,NCERT English - Class 1,NCERT English textbook for Class 1,"english,language,ncert,class1",./NCERT_Books/Class_1/English.pdf
Class_1,Hindi,NCERT Hindi - Class 1,NCERT Hindi textbook for Class 1,"hindi,language,ncert,class1",./NCERT_Books/Class_1/Hindi.pdf
Class_1,Mathematics,NCERT Mathematics - Class 1,NCERT Mathematics textbook for Class 1,"mathematics,ncert,class1",./NCERT_Books/Class_1/Mathematics.pdf
Class_2,English,NCERT English - Class 2,NCERT English textbook for Class 2,"english,language,ncert,class2",./NCERT_Books/Class_2/English.pdf
...
```

### Step 2: Use CSV Import Script

I'll create a separate script for this (see `bulkUploadFromCSV.ts` below).

---

## 🎯 Recommended Approach

**For 100+ books, I recommend:**

1. **Manual Firebase Storage Upload** (fastest for files)
   - Upload all PDFs to Firebase Storage using the console
   - Organize in folders: `library_pdfs/NCERT/Class_X/Subject.pdf`

2. **Run Metadata Script** (automated for data)
   - Use the script below to add all metadata to Firestore
   - Much faster than uploading through UI

---

## ⚡ Quick Metadata Script (After Manual Upload)

If you've already uploaded PDFs to Firebase Storage manually, use this script to add metadata:

```typescript
// addMetadata.ts
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc } from 'firebase/firestore';

const firebaseConfig = { /* your config */ };
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const books = [
    {
        title: "NCERT English - Class 1",
        subject: "English",
        description: "NCERT English textbook for Class 1",
        category: "textbook",
        tags: ["english", "language", "ncert", "class1"],
        pdfUrl: "https://firebasestorage.googleapis.com/.../Class_1/English.pdf",
        totalPages: 100,
        coverImage: "",
        grade: "Class_1",
        board: "NCERT"
    },
    // Add all books here...
];

async function addAllBooks() {
    for (const book of books) {
        await addDoc(collection(db, 'library_books'), {
            ...book,
            uploadedAt: new Date()
        });
        console.log(`✅ Added ${book.title}`);
    }
}

addAllBooks();
```

---

## 📝 Tips

1. **File Naming**: Use consistent naming (e.g., `Subject.pdf`)
2. **Folder Structure**: Keep class-wise folders
3. **Batch Upload**: Upload 10-20 books at a time to avoid timeouts
4. **Verify URLs**: After upload, verify PDF URLs in Firebase Console
5. **Page Count**: Use a PDF library to auto-detect page count

---

## 🔥 Firebase Storage Limits

- **Free Tier**: 5GB storage, 1GB/day downloads
- **Paid Tier**: $0.026/GB/month

**Estimate for 500 NCERT books (avg 5MB each):**
- Storage: 2.5GB = ~$0.065/month
- Very affordable! 💰

---

Need help with any specific step? Let me know!
