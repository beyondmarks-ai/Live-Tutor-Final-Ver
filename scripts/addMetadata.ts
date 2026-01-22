/**
 * Add Metadata Script for Pre-Uploaded Books
 * 
 * Use this script when you've already uploaded PDFs to Firebase Storage manually
 * and just need to add the metadata to Firestore.
 * 
 * Usage:
 * 1. Update the books array below with your book information
 * 2. Run: npx ts-node scripts/addMetadata.ts
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc } from 'firebase/firestore';

// Firebase configuration
const firebaseConfig = {
    apiKey: process.env.VITE_FIREBASE_API_KEY || '',
    authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN || '',
    projectId: process.env.VITE_FIREBASE_PROJECT_ID || '',
    storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: process.env.VITE_FIREBASE_APP_ID || ''
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Define your books here
// Update the pdfUrl with the actual Firebase Storage URLs
const books = [
    // Class 1
    {
        title: "NCERT English - Class 1",
        subject: "English",
        description: "NCERT English textbook for Class 1 with basic language skills",
        category: "textbook" as const,
        tags: ["english", "language", "ncert", "class1", "primary"],
        pdfUrl: "https://firebasestorage.googleapis.com/v0/b/YOUR_BUCKET/o/library_pdfs%2FNCERT%2FClass_1%2FEnglish.pdf?alt=media",
        totalPages: 100,
        coverImage: "",
        grade: "Class_1",
        board: "NCERT",
        publisher: "NCERT",
        language: "English"
    },
    {
        title: "NCERT Hindi - Class 1",
        subject: "Hindi",
        description: "NCERT Hindi textbook for Class 1",
        category: "textbook" as const,
        tags: ["hindi", "language", "ncert", "class1", "primary"],
        pdfUrl: "https://firebasestorage.googleapis.com/v0/b/YOUR_BUCKET/o/library_pdfs%2FNCERT%2FClass_1%2FHindi.pdf?alt=media",
        totalPages: 100,
        coverImage: "",
        grade: "Class_1",
        board: "NCERT",
        publisher: "NCERT",
        language: "Hindi"
    },
    {
        title: "NCERT Mathematics - Class 1",
        subject: "Mathematics",
        description: "NCERT Mathematics textbook for Class 1 with basic arithmetic",
        category: "textbook" as const,
        tags: ["mathematics", "math", "ncert", "class1", "primary", "numbers"],
        pdfUrl: "https://firebasestorage.googleapis.com/v0/b/YOUR_BUCKET/o/library_pdfs%2FNCERT%2FClass_1%2FMathematics.pdf?alt=media",
        totalPages: 100,
        coverImage: "",
        grade: "Class_1",
        board: "NCERT",
        publisher: "NCERT",
        language: "English"
    },

    // Class 12 - Physics
    {
        title: "NCERT Physics - Class 12",
        subject: "Physics",
        description: "NCERT Physics textbook for Class 12 covering advanced topics in mechanics, electricity, magnetism, optics, and modern physics",
        category: "textbook" as const,
        tags: ["physics", "ncert", "class12", "mechanics", "electricity", "magnetism", "optics", "modern-physics"],
        pdfUrl: "https://firebasestorage.googleapis.com/v0/b/YOUR_BUCKET/o/library_pdfs%2FNCERT%2FClass_12%2FPhysics.pdf?alt=media",
        totalPages: 400,
        coverImage: "",
        grade: "Class_12",
        board: "NCERT",
        publisher: "NCERT",
        language: "English"
    },

    // Add more books here...
    // Copy the pattern above for each book
];

/**
 * Add all books to Firestore
 */
async function addAllBooks(): Promise<void> {
    console.log('🚀 Starting metadata upload...\n');

    let successCount = 0;
    let failCount = 0;

    for (const book of books) {
        try {
            console.log(`📤 Adding ${book.title}...`);

            await addDoc(collection(db, 'library_books'), {
                ...book,
                uploadedAt: new Date()
            });

            console.log(`✅ Added ${book.title}\n`);
            successCount++;

            // Small delay to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 500));
        } catch (error: any) {
            console.error(`❌ Failed to add ${book.title}:`, error.message);
            failCount++;
        }
    }

    console.log('\n' + '='.repeat(50));
    console.log('🎉 Metadata upload complete!');
    console.log(`✅ Successfully added: ${successCount} books`);
    if (failCount > 0) {
        console.log(`❌ Failed: ${failCount} books`);
    }
    console.log('='.repeat(50));
}

// Main execution
console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║        📝 Add Metadata Script 📝                          ║
║                                                            ║
║  This script adds metadata for pre-uploaded books         ║
║  to Firestore.                                            ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
`);

addAllBooks()
    .then(() => {
        console.log('\n✨ All done! Check your Firestore database to verify.');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n❌ Fatal error:', error);
        process.exit(1);
    });
