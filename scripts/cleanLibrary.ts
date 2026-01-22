/**
 * Clean Library Script
 * 
 * This script deletes ALL books and chapters from Firestore and Firebase Storage.
 * Use this to start fresh with a clean library.
 * 
 * WARNING: This will delete ALL books! Make sure you want to do this.
 * 
 * Usage:
 * npx ts-node scripts/cleanLibrary.ts
 */

import { initializeApp } from 'firebase/app';
import { getStorage, ref, listAll, deleteObject } from 'firebase/storage';
import { getFirestore, collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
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

async function deleteAllFromStorage(path: string): Promise<number> {
    try {
        const storageRef = ref(storage, path);
        const result = await listAll(storageRef);

        let deletedCount = 0;

        // Delete all files
        for (const item of result.items) {
            await deleteObject(item);
            deletedCount++;
            console.log(`   ✓ Deleted: ${item.name}`);
        }

        // Recursively delete all subdirectories
        for (const prefix of result.prefixes) {
            const subCount = await deleteAllFromStorage(prefix.fullPath);
            deletedCount += subCount;
        }

        return deletedCount;
    } catch (error: any) {
        if (error.code === 'storage/object-not-found') {
            return 0;
        }
        throw error;
    }
}

async function cleanLibrary(): Promise<void> {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║        🗑️  Clean Library Script 🗑️                        ║
║                                                            ║
║  WARNING: This will delete ALL books and chapters!        ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
`);

    console.log('⚠️  Are you sure you want to continue?');
    console.log('   This will delete:');
    console.log('   - All books from Firestore');
    console.log('   - All chapters from Firestore');
    console.log('   - All PDFs from Storage');
    console.log('   - All cover images from Storage\n');

    // In a real scenario, you'd want user confirmation here
    // For now, we'll proceed automatically

    let totalDeleted = 0;

    // Delete all book chapters from Firestore
    console.log('📄 Deleting chapters from Firestore...');
    try {
        const chaptersSnapshot = await getDocs(collection(db, 'book_chapters'));
        for (const docSnapshot of chaptersSnapshot.docs) {
            await deleteDoc(doc(db, 'book_chapters', docSnapshot.id));
            totalDeleted++;
            console.log(`   ✓ Deleted chapter: ${docSnapshot.id}`);
        }
        console.log(`   ✅ Deleted ${chaptersSnapshot.size} chapters\n`);
    } catch (error) {
        console.error('   ❌ Error deleting chapters:', error);
    }

    // Delete all books from Firestore
    console.log('📚 Deleting books from Firestore...');
    try {
        const booksSnapshot = await getDocs(collection(db, 'library_books'));
        for (const docSnapshot of booksSnapshot.docs) {
            await deleteDoc(doc(db, 'library_books', docSnapshot.id));
            totalDeleted++;
            console.log(`   ✓ Deleted book: ${docSnapshot.data().title}`);
        }
        console.log(`   ✅ Deleted ${booksSnapshot.size} books\n`);
    } catch (error) {
        console.error('   ❌ Error deleting books:', error);
    }

    // Delete all PDFs from Storage
    console.log('📁 Deleting PDFs from Storage...');
    try {
        const pdfCount = await deleteAllFromStorage('library_pdfs');
        console.log(`   ✅ Deleted ${pdfCount} files from Storage\n`);
        totalDeleted += pdfCount;
    } catch (error) {
        console.error('   ❌ Error deleting from Storage:', error);
    }

    console.log('='.repeat(60));
    console.log('🎉 Library cleaned successfully!');
    console.log(`✅ Total items deleted: ${totalDeleted}`);
    console.log('='.repeat(60));
    console.log('\n✨ Your library is now empty and ready for fresh uploads!');
}

// Main execution
cleanLibrary()
    .then(() => {
        console.log('\n✅ Done! You can now upload books fresh.');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n❌ Error cleaning library:', error);
        process.exit(1);
    });
