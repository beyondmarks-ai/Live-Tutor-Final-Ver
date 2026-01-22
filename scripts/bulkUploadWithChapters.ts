/**
 * Bulk Upload Script for NCERT Books with Chapters
 * 
 * This script uploads books with chapter-wise PDFs and cover images.
 * 
 * Folder Structure:
 * NCERT_Books/
 * ├── Class_1/
 * │   ├── English/
 * │   │   ├── cover.jpg (optional)
 * │   │   ├── Chapter_1.pdf
 * │   │   ├── Chapter_2.pdf
 * │   │   └── ...
 * │   ├── Hindi/
 * │   │   ├── cover.jpg
 * │   │   ├── Chapter_1.pdf
 * │   │   └── ...
 * │   └── Mathematics/
 * │       └── ...
 * └── Class_2/
 *     └── ...
 * 
 * Usage:
 * npx ts-node scripts/bulkUploadWithChapters.ts
 */

import { initializeApp } from 'firebase/app';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getFirestore, collection, addDoc } from 'firebase/firestore';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const firebaseConfig = {
    apiKey: process.env.VITE_FIREBASE_API_KEY || '',
    authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN || '',
    projectId: process.env.VITE_FIREBASE_PROJECT_ID || '',
    storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: process.env.VITE_FIREBASE_APP_ID || ''
};

const app = initializeApp(firebaseConfig);
const storage = getStorage(app);
const db = getFirestore(app);

// Subject metadata
const subjectMetadata: Record<string, { description: string; tags: string[] }> = {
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
        description: 'NCERT Social Science textbook',
        tags: ['social-science', 'ncert', 'history', 'geography', 'civics']
    },
    'EVS': {
        description: 'NCERT Environmental Studies textbook',
        tags: ['evs', 'environment', 'ncert', 'nature']
    }
};

// Chapter titles (you can customize these)
const getChapterTitle = (subject: string, chapterNum: number): string => {
    return `Chapter ${chapterNum}`;
};

async function uploadBookWithChapters(
    className: string,
    subject: string,
    bookPath: string
): Promise<void> {
    try {
        console.log(`\n📚 Processing ${className} - ${subject}...`);
        console.log('='.repeat(60));

        const files = fs.readdirSync(bookPath);

        // Find cover image
        const coverFile = files.find(f => f.toLowerCase().startsWith('cover.'));
        let coverImageUrl = '';

        if (coverFile) {
            console.log(`📸 Uploading cover image...`);
            const coverPath = path.join(bookPath, coverFile);
            const coverBuffer = fs.readFileSync(coverPath);
            const coverBlob = new Blob([coverBuffer], { type: 'image/jpeg' });

            const coverRef = ref(storage, `library_pdfs/covers/${className}/${subject}_cover.jpg`);
            await uploadBytes(coverRef, coverBlob);
            coverImageUrl = await getDownloadURL(coverRef);
            console.log(`   ✓ Cover uploaded`);
        }

        // Find all chapter PDFs
        const chapterFiles = files
            .filter(f => f.endsWith('.pdf') && f.toLowerCase().includes('chapter'))
            .sort((a, b) => {
                const numA = parseInt(a.match(/\d+/)?.[0] || '0');
                const numB = parseInt(b.match(/\d+/)?.[0] || '0');
                return numA - numB;
            });

        if (chapterFiles.length === 0) {
            console.log(`   ⚠️  No chapter PDFs found, skipping...`);
            return;
        }

        console.log(`   Found ${chapterFiles.length} chapters`);

        // Get subject metadata
        const metadata = subjectMetadata[subject] || {
            description: `NCERT ${subject} textbook for ${className}`,
            tags: [subject.toLowerCase(), 'ncert', className.toLowerCase()]
        };

        // Create book document
        const bookData = {
            title: `NCERT ${subject} - ${className.replace('_', ' ')}`,
            subject: subject,
            description: metadata.description,
            category: 'textbook',
            tags: [...metadata.tags, className.toLowerCase()],
            coverImage: coverImageUrl,
            uploadedAt: new Date(),
            hasChapters: true,
            totalChapters: chapterFiles.length,
            grade: className,
            board: 'NCERT',
            publisher: 'NCERT',
            language: 'English'
        };

        console.log(`📝 Creating book entry...`);
        const bookDocRef = await addDoc(collection(db, 'library_books'), bookData);
        const bookId = bookDocRef.id;
        console.log(`   ✓ Book created (ID: ${bookId})`);

        // Upload chapters
        console.log(`📄 Uploading chapters...`);
        for (let i = 0; i < chapterFiles.length; i++) {
            const chapterFile = chapterFiles[i];
            const chapterNum = parseInt(chapterFile.match(/\d+/)?.[0] || String(i + 1));

            console.log(`   [${i + 1}/${chapterFiles.length}] Chapter ${chapterNum}...`);

            // Upload chapter PDF
            const chapterPath = path.join(bookPath, chapterFile);
            const chapterBuffer = fs.readFileSync(chapterPath);
            const chapterBlob = new Blob([chapterBuffer], { type: 'application/pdf' });

            const chapterRef = ref(
                storage,
                `library_pdfs/${className}/${subject}/Chapter_${chapterNum}.pdf`
            );
            await uploadBytes(chapterRef, chapterBlob);
            const pdfUrl = await getDownloadURL(chapterRef);

            // Get page count (placeholder - implement with pdf-parse if needed)
            const totalPages = 20;

            // Save chapter to Firestore
            const chapterData = {
                bookId: bookId,
                chapterNumber: chapterNum,
                title: getChapterTitle(subject, chapterNum),
                pdfUrl: pdfUrl,
                totalPages: totalPages,
                uploadedAt: new Date(),
            };

            await addDoc(collection(db, 'book_chapters'), chapterData);
            console.log(`      ✓ Uploaded`);

            // Small delay to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 500));
        }

        console.log(`\n✅ Successfully uploaded ${className} - ${subject}`);
        console.log(`   📚 ${chapterFiles.length} chapters`);
        console.log(`   ${coverImageUrl ? '📸 With cover image' : '📸 No cover image'}`);

    } catch (error: any) {
        console.error(`\n❌ Failed to upload ${className} - ${subject}:`, error.message);
    }
}

async function bulkUpload(rootFolder: string): Promise<void> {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║     📚 NCERT Books Bulk Upload (With Chapters) 📚         ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
`);

    console.log(`📁 Root folder: ${rootFolder}\n`);

    if (!fs.existsSync(rootFolder)) {
        console.error(`❌ Folder not found: ${rootFolder}`);
        console.error(`\nPlease create the folder structure:`);
        console.error(`NCERT_Books/`);
        console.error(`├── Class_1/`);
        console.error(`│   ├── English/`);
        console.error(`│   │   ├── cover.jpg`);
        console.error(`│   │   ├── Chapter_1.pdf`);
        console.error(`│   │   └── Chapter_2.pdf`);
        console.error(`│   └── Hindi/`);
        console.error(`│       └── ...`);
        console.error(`└── Class_2/`);
        console.error(`    └── ...`);
        return;
    }

    const classes = fs.readdirSync(rootFolder);
    let totalBooks = 0;
    let totalChapters = 0;

    for (const className of classes) {
        const classPath = path.join(rootFolder, className);

        if (!fs.statSync(classPath).isDirectory()) continue;

        console.log(`\n${'='.repeat(60)}`);
        console.log(`📖 Processing ${className}`);
        console.log(`${'='.repeat(60)}`);

        const subjects = fs.readdirSync(classPath);

        for (const subject of subjects) {
            const subjectPath = path.join(classPath, subject);

            if (!fs.statSync(subjectPath).isDirectory()) continue;

            await uploadBookWithChapters(className, subject, subjectPath);
            totalBooks++;

            const files = fs.readdirSync(subjectPath);
            const chapterCount = files.filter(f => f.endsWith('.pdf')).length;
            totalChapters += chapterCount;

            // Delay between books
            await new Promise(resolve => setTimeout(resolve, 2000));
        }
    }

    console.log(`\n${'='.repeat(60)}`);
    console.log(`🎉 Bulk upload complete!`);
    console.log(`✅ Uploaded ${totalBooks} books with ${totalChapters} chapters`);
    console.log(`${'='.repeat(60)}\n`);
}

// Main execution
const NCERT_FOLDER = process.env.NCERT_FOLDER || './NCERT_Books';

bulkUpload(NCERT_FOLDER)
    .then(() => {
        console.log('✨ All done! Check your Firebase Console.');
        process.exit(0);
    })
    .catch((error) => {
        console.error('❌ Fatal error:', error);
        process.exit(1);
    });
