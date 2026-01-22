/**
 * Quick Add Class 1 Books to Firestore
 * 
 * This script adds metadata for Class 1 books that are already uploaded to Firebase Storage.
 * 
 * BEFORE RUNNING:
 * 1. Go to Firebase Storage
 * 2. Click on each PDF
 * 3. Copy the download URL
 * 4. Paste it in the pdfUrl field below
 * 
 * RUN:
 * npx ts-node scripts/addClass1Books.ts
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc } from 'firebase/firestore';
import * as dotenv from 'dotenv';

// Load environment variables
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
const db = getFirestore(app);

// Class 1 Books
// TODO: Replace the pdfUrl with your actual Firebase Storage URLs
const class1Books = [
    {
        title: "NCERT English - Class 1",
        subject: "English",
        description: "NCERT English textbook for Class 1 with basic language skills and stories",
        category: "textbook" as const,
        tags: ["english", "language", "ncert", "class1", "primary", "reading"],
        pdfUrl: "REPLACE_WITH_YOUR_FIREBASE_STORAGE_URL", // ← Get this from Firebase Storage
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
        pdfUrl: "REPLACE_WITH_YOUR_FIREBASE_STORAGE_URL", // ← Get this from Firebase Storage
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
        description: "NCERT Mathematics textbook for Class 1 with basic arithmetic and numbers",
        category: "textbook" as const,
        tags: ["mathematics", "math", "ncert", "class1", "primary", "numbers", "counting"],
        pdfUrl: "REPLACE_WITH_YOUR_FIREBASE_STORAGE_URL", // ← Get this from Firebase Storage
        totalPages: 100,
        coverImage: "",
        grade: "Class_1",
        board: "NCERT",
        publisher: "NCERT",
        language: "English"
    },
    {
        title: "NCERT EVS - Class 1",
        subject: "EVS",
        description: "NCERT Environmental Studies textbook for Class 1",
        category: "textbook" as const,
        tags: ["evs", "environment", "ncert", "class1", "primary", "nature"],
        pdfUrl: "REPLACE_WITH_YOUR_FIREBASE_STORAGE_URL", // ← Get this from Firebase Storage
        totalPages: 100,
        coverImage: "",
        grade: "Class_1",
        board: "NCERT",
        publisher: "NCERT",
        language: "English"
    }
    // Add more books as needed
];

async function addBooks() {
    console.log('🚀 Adding Class 1 books to Firestore...\n');

    // Check if URLs are updated
    const hasPlaceholder = class1Books.some(book => book.pdfUrl.includes('REPLACE_WITH'));
    if (hasPlaceholder) {
        console.error('❌ Error: Please update the pdfUrl fields with your actual Firebase Storage URLs!');
        console.log('\n📝 How to get URLs:');
        console.log('1. Go to Firebase Console → Storage');
        console.log('2. Click on each PDF file');
        console.log('3. Copy the download URL');
        console.log('4. Paste it in the pdfUrl field in this script\n');
        process.exit(1);
    }

    let successCount = 0;
    let failCount = 0;

    for (const book of class1Books) {
        try {
            console.log(`📤 Adding ${book.title}...`);

            await addDoc(collection(db, 'library_books'), {
                ...book,
                uploadedAt: new Date()
            });

            console.log(`✅ Added ${book.title}\n`);
            successCount++;

            // Small delay
            await new Promise(resolve => setTimeout(resolve, 500));
        } catch (error: any) {
            console.error(`❌ Failed to add ${book.title}:`, error.message);
            failCount++;
        }
    }

    console.log('\n' + '='.repeat(50));
    console.log('🎉 Process complete!');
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
║        📚 Add Class 1 Books to Firestore 📚               ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
`);

addBooks()
    .then(() => {
        console.log('\n✨ All done! Refresh your app to see the books.');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n❌ Fatal error:', error);
        process.exit(1);
    });
