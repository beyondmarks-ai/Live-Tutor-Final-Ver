/**
 * Bulk Upload Script for NCERT Books
 * 
 * This script uploads PDFs from a local folder structure to Firebase Storage
 * and creates corresponding metadata entries in Firestore.
 * 
 * Usage:
 * 1. Organize your PDFs in folders: NCERT_Books/Class_X/Subject.pdf
 * 2. Update the NCERT_FOLDER path below
 * 3. Run: npx ts-node scripts/bulkUploadNCERT.ts
 */

import { initializeApp } from 'firebase/app';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getFirestore, collection, addDoc } from 'firebase/firestore';
import * as fs from 'fs';
import * as path from 'path';

// Firebase configuration - Update with your credentials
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

// Subject metadata for better organization
const subjectMetadata: Record<string, { description: string; tags: string[] }> = {
    'English': {
        description: 'NCERT English textbook with comprehensive language learning, grammar, and literature',
        tags: ['english', 'language', 'ncert', 'grammar', 'literature', 'reading', 'writing']
    },
    'Hindi': {
        description: 'NCERT Hindi textbook for Hindi language learning with grammar and literature',
        tags: ['hindi', 'language', 'ncert', 'grammar', 'literature', 'vyakaran']
    },
    'Mathematics': {
        description: 'NCERT Mathematics textbook with concepts, examples, and practice exercises',
        tags: ['mathematics', 'math', 'ncert', 'algebra', 'geometry', 'arithmetic', 'calculus']
    },
    'Science': {
        description: 'NCERT Science textbook covering Physics, Chemistry, and Biology concepts',
        tags: ['science', 'ncert', 'physics', 'chemistry', 'biology', 'experiments']
    },
    'Social_Science': {
        description: 'NCERT Social Science textbook covering History, Geography, Civics, and Economics',
        tags: ['social-science', 'ncert', 'history', 'geography', 'civics', 'economics', 'sst']
    },
    'EVS': {
        description: 'NCERT Environmental Studies textbook exploring nature and surroundings',
        tags: ['evs', 'environment', 'ncert', 'nature', 'surroundings', 'ecology']
    },
    'Physics': {
        description: 'NCERT Physics textbook with theory, derivations, and numerical problems',
        tags: ['physics', 'ncert', 'mechanics', 'electricity', 'optics', 'thermodynamics', 'waves']
    },
    'Chemistry': {
        description: 'NCERT Chemistry textbook covering Organic, Inorganic, and Physical Chemistry',
        tags: ['chemistry', 'ncert', 'organic', 'inorganic', 'physical', 'reactions', 'elements']
    },
    'Biology': {
        description: 'NCERT Biology textbook covering life sciences, botany, and zoology',
        tags: ['biology', 'ncert', 'botany', 'zoology', 'genetics', 'ecology', 'human-body']
    },
    'History': {
        description: 'NCERT History textbook covering Ancient, Medieval, and Modern Indian History',
        tags: ['history', 'ncert', 'ancient', 'medieval', 'modern', 'india', 'world-history']
    },
    'Geography': {
        description: 'NCERT Geography textbook covering physical and human geography',
        tags: ['geography', 'ncert', 'maps', 'climate', 'resources', 'physical', 'human']
    },
    'Political_Science': {
        description: 'NCERT Political Science textbook covering governance, politics, and democracy',
        tags: ['political-science', 'ncert', 'civics', 'government', 'democracy', 'constitution']
    },
    'Economics': {
        description: 'NCERT Economics textbook covering microeconomics and macroeconomics',
        tags: ['economics', 'ncert', 'microeconomics', 'macroeconomics', 'finance', 'trade']
    },
    'Computer_Science': {
        description: 'NCERT Computer Science textbook covering programming and IT concepts',
        tags: ['computer-science', 'ncert', 'programming', 'python', 'it', 'coding']
    },
    'Accountancy': {
        description: 'NCERT Accountancy textbook covering financial accounting principles',
        tags: ['accountancy', 'ncert', 'accounting', 'finance', 'bookkeeping', 'balance-sheet']
    },
    'Business_Studies': {
        description: 'NCERT Business Studies textbook covering business management and entrepreneurship',
        tags: ['business-studies', 'ncert', 'management', 'entrepreneurship', 'commerce']
    }
};

/**
 * Get page count from PDF file
 * Note: This requires pdf-parse package. Install with: npm install pdf-parse
 */
async function getPdfPageCount(filePath: string): Promise<number> {
    try {
        const pdfParse = require('pdf-parse');
        const dataBuffer = fs.readFileSync(filePath);
        const data = await pdfParse(dataBuffer);
        return data.numpages;
    } catch (error) {
        console.warn(`⚠️  Could not get page count for ${filePath}, using default`);
        return 100; // Default fallback
    }
}

/**
 * Upload a single book to Firebase
 */
async function uploadBook(
    filePath: string,
    className: string,
    subject: string
): Promise<void> {
    try {
        console.log(`📤 Uploading ${className} - ${subject}...`);

        // Read file
        const fileBuffer = fs.readFileSync(filePath);
        const fileSize = (fileBuffer.length / 1024 / 1024).toFixed(2); // Size in MB
        console.log(`   File size: ${fileSize} MB`);

        // Create blob
        const blob = new Blob([fileBuffer], { type: 'application/pdf' });

        // Upload to Storage
        const storagePath = `library_pdfs/NCERT/${className}/${subject}.pdf`;
        const storageRef = ref(storage, storagePath);

        await uploadBytes(storageRef, blob);
        const pdfUrl = await getDownloadURL(storageRef);
        console.log(`   ✓ Uploaded to Storage`);

        // Get page count
        const totalPages = await getPdfPageCount(filePath);
        console.log(`   ✓ Page count: ${totalPages}`);

        // Get subject metadata
        const metadata = subjectMetadata[subject] || {
            description: `NCERT ${subject.replace('_', ' ')} textbook for ${className}`,
            tags: [subject.toLowerCase().replace('_', '-'), 'ncert', className.toLowerCase().replace('_', '')]
        };

        // Add to Firestore
        await addDoc(collection(db, 'library_books'), {
            title: `NCERT ${subject.replace('_', ' ')} - ${className.replace('_', ' ')}`,
            subject: subject.replace('_', ' '),
            description: metadata.description,
            category: 'textbook',
            tags: [...metadata.tags, className.toLowerCase().replace('_', '')],
            pdfUrl: pdfUrl,
            totalPages: totalPages,
            coverImage: '',
            uploadedAt: new Date(),
            // Additional metadata for organization
            grade: className,
            board: 'NCERT',
            publisher: 'NCERT',
            language: 'English'
        });

        console.log(`✅ Successfully uploaded ${className} - ${subject}\n`);
    } catch (error: any) {
        console.error(`❌ Failed to upload ${className} - ${subject}:`, error.message);
        console.error(`   Skipping and continuing...\n`);
    }
}

/**
 * Bulk upload all books from a folder structure
 */
async function bulkUpload(rootFolder: string): Promise<void> {
    console.log('🚀 Starting bulk upload...\n');
    console.log(`📁 Root folder: ${rootFolder}\n`);

    if (!fs.existsSync(rootFolder)) {
        console.error(`❌ Folder not found: ${rootFolder}`);
        console.error(`Please create the folder and add your PDFs.`);
        return;
    }

    const classes = fs.readdirSync(rootFolder);
    let totalUploaded = 0;
    let totalFailed = 0;

    for (const className of classes) {
        const classPath = path.join(rootFolder, className);

        // Skip if not a directory
        if (!fs.statSync(classPath).isDirectory()) {
            console.log(`⏭️  Skipping ${className} (not a directory)\n`);
            continue;
        }

        console.log(`\n📚 Processing ${className}...`);
        console.log(`${'='.repeat(50)}`);

        const files = fs.readdirSync(classPath);
        const pdfFiles = files.filter(f => f.endsWith('.pdf'));

        console.log(`Found ${pdfFiles.length} PDF(s)\n`);

        for (const file of pdfFiles) {
            const subject = file.replace('.pdf', '');
            const filePath = path.join(classPath, file);

            try {
                await uploadBook(filePath, className, subject);
                totalUploaded++;
            } catch (error) {
                totalFailed++;
            }

            // Add a small delay to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
    }

    console.log('\n' + '='.repeat(50));
    console.log('🎉 Bulk upload complete!');
    console.log(`✅ Successfully uploaded: ${totalUploaded} books`);
    if (totalFailed > 0) {
        console.log(`❌ Failed: ${totalFailed} books`);
    }
    console.log('='.repeat(50));
}

// Main execution
const NCERT_FOLDER = process.env.NCERT_FOLDER || './NCERT_Books';

console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║        📚 NCERT Books Bulk Upload Script 📚               ║
║                                                            ║
║  This script will upload all PDFs from the NCERT_Books    ║
║  folder to Firebase Storage and create metadata entries   ║
║  in Firestore.                                            ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
`);

// Check if folder exists
if (!fs.existsSync(NCERT_FOLDER)) {
    console.error(`\n❌ Error: Folder not found: ${NCERT_FOLDER}`);
    console.log(`\n📝 Please create the folder structure:`);
    console.log(`   NCERT_Books/`);
    console.log(`   ├── Class_1/`);
    console.log(`   │   ├── English.pdf`);
    console.log(`   │   ├── Hindi.pdf`);
    console.log(`   │   └── Mathematics.pdf`);
    console.log(`   ├── Class_2/`);
    console.log(`   │   └── ...`);
    console.log(`   └── ...`);
    process.exit(1);
}

// Start upload
bulkUpload(NCERT_FOLDER)
    .then(() => {
        console.log('\n✨ All done! Check your Firebase Console to verify uploads.');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n❌ Fatal error:', error);
        process.exit(1);
    });
