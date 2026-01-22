import { ref, uploadBytes, getDownloadURL, getBlob } from 'firebase/storage';
import { storage } from '../config/firebase';
import { collection, addDoc, getDocs, deleteDoc, doc, query, orderBy, updateDoc, where } from 'firebase/firestore';
import { db } from '../config/firebase';

// Enhanced book structure with chapters
export interface BookChapter {
    id: string;
    chapterNumber: number;
    title: string;
    pdfUrl: string;
    totalPages: number;
}

export interface LibraryBook {
    id: string;
    title: string;
    subject: string;
    description: string;
    coverImage: string;
    category: 'textbook' | 'reference' | 'notes' | 'practice';
    tags: string[];
    grade: string; // e.g., "Class_1", "Class_2"
    board: string; // e.g., "NCERT", "CBSE"
    publisher: string;
    language: string;
    uploadedAt: Date;
    // Chapter-based structure
    hasChapters: boolean;
    totalChapters?: number;
    chapters?: BookChapter[];
    // Legacy support (for books without chapters)
    pdfUrl?: string;
    totalPages?: number;
}

class LibraryService {
    private readonly BOOKS_COLLECTION = 'library_books';
    private readonly CHAPTERS_COLLECTION = 'book_chapters';
    private readonly STORAGE_PATH = 'library_pdfs';

    /**
     * Upload a book with chapters
     */
    async uploadBookWithChapters(
        bookMetadata: Omit<LibraryBook, 'id' | 'uploadedAt' | 'chapters'>,
        chapterFiles: { file: File; chapterNumber: number; title: string }[],
        coverImageFile?: File
    ): Promise<LibraryBook> {
        try {
            // Upload cover image if provided
            let coverImageUrl = '';
            if (coverImageFile) {
                const coverRef = ref(storage, `${this.STORAGE_PATH}/covers/${bookMetadata.grade}/${bookMetadata.subject}_cover.jpg`);
                await uploadBytes(coverRef, coverImageFile);
                coverImageUrl = await getDownloadURL(coverRef);
            }

            // Create book document first
            const bookData = {
                ...bookMetadata,
                coverImage: coverImageUrl,
                uploadedAt: new Date(),
                hasChapters: true,
                totalChapters: chapterFiles.length,
            };

            const bookDocRef = await addDoc(collection(db, this.BOOKS_COLLECTION), bookData);
            const bookId = bookDocRef.id;

            // Upload chapters
            const uploadedChapters: BookChapter[] = [];

            for (const chapterData of chapterFiles) {
                console.log(`Uploading ${bookMetadata.title} - Chapter ${chapterData.chapterNumber}...`);

                // Upload chapter PDF
                const chapterRef = ref(
                    storage,
                    `${this.STORAGE_PATH}/${bookMetadata.grade}/${bookMetadata.subject}/Chapter_${chapterData.chapterNumber}.pdf`
                );
                await uploadBytes(chapterRef, chapterData.file);
                const pdfUrl = await getDownloadURL(chapterRef);

                // Get page count (you can implement this with pdf-parse)
                const totalPages = 20; // Placeholder

                // Save chapter to Firestore
                const chapterDoc = {
                    bookId: bookId,
                    chapterNumber: chapterData.chapterNumber,
                    title: chapterData.title,
                    pdfUrl: pdfUrl,
                    totalPages: totalPages,
                    uploadedAt: new Date(),
                };

                const chapterDocRef = await addDoc(collection(db, this.CHAPTERS_COLLECTION), chapterDoc);

                uploadedChapters.push({
                    id: chapterDocRef.id,
                    ...chapterDoc,
                });
            }

            return {
                id: bookId,
                ...bookData,
                chapters: uploadedChapters,
            };
        } catch (error) {
            console.error('Error uploading book with chapters:', error);
            throw new Error('Failed to upload book with chapters');
        }
    }

    /**
     * Get all books grouped by grade
     */
    async getBooksByGrade(): Promise<Record<string, LibraryBook[]>> {
        try {
            const q = query(
                collection(db, this.BOOKS_COLLECTION),
                orderBy('uploadedAt', 'desc')
            );
            const querySnapshot = await getDocs(q);

            const booksByGrade: Record<string, LibraryBook[]> = {};

            for (const doc of querySnapshot.docs) {
                const book = {
                    id: doc.id,
                    ...doc.data(),
                    uploadedAt: doc.data().uploadedAt?.toDate() || new Date(),
                } as LibraryBook;

                if (!booksByGrade[book.grade]) {
                    booksByGrade[book.grade] = [];
                }
                booksByGrade[book.grade].push(book);
            }

            return booksByGrade;
        } catch (error) {
            console.error('Error fetching books by grade:', error);
            throw new Error('Failed to fetch books by grade');
        }
    }

    /**
     * Get chapters for a specific book
     */
    async getBookChapters(bookId: string): Promise<BookChapter[]> {
        console.log('Fetching chapters for bookId:', bookId);

        // Try with orderBy first
        try {
            const q = query(
                collection(db, this.CHAPTERS_COLLECTION),
                where('bookId', '==', bookId),
                orderBy('chapterNumber', 'asc')
            );
            const querySnapshot = await getDocs(q);
            console.log('Found chapters with index:', querySnapshot.size);

            return querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
            })) as BookChapter[];
        } catch (indexError: any) {
            // Check if it's an index error
            const isIndexError =
                indexError.code === 'failed-precondition' ||
                indexError.code === 9 || // FAILED_PRECONDITION code
                indexError.message?.includes('index') ||
                indexError.message?.includes('requires an index');

            if (isIndexError) {
                console.warn('⚠️ Firestore index not found, using fallback query (sorting in memory)');
                console.warn('📝 Create index for better performance:', indexError.message?.match(/https:\/\/[^\s]+/)?.[0]);

                // Fallback: query without orderBy and sort in memory
                try {
                    const q = query(
                        collection(db, this.CHAPTERS_COLLECTION),
                        where('bookId', '==', bookId)
                    );
                    const querySnapshot = await getDocs(q);
                    console.log('Found chapters with fallback:', querySnapshot.size);

                    const chapters = querySnapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data(),
                    })) as BookChapter[];

                    // Sort in memory
                    return chapters.sort((a, b) => a.chapterNumber - b.chapterNumber);
                } catch (fallbackError) {
                    console.error('Fallback query also failed:', fallbackError);
                    throw fallbackError;
                }
            }

            // Not an index error, rethrow
            console.error('Error fetching chapters (not index related):', indexError);
            throw indexError;
        }
    }

    /**
     * Get all books (legacy method - still supported)
     */
    async getAllBooks(): Promise<LibraryBook[]> {
        try {
            const q = query(
                collection(db, this.BOOKS_COLLECTION),
                orderBy('uploadedAt', 'desc')
            );
            const querySnapshot = await getDocs(q);

            return querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                uploadedAt: doc.data().uploadedAt?.toDate() || new Date(),
            })) as LibraryBook[];
        } catch (error) {
            console.error('Error fetching books:', error);
            throw new Error('Failed to fetch library books');
        }
    }

    /**
     * Search books by title, subject, or tags
     */
    async searchBooks(searchTerm: string): Promise<LibraryBook[]> {
        const allBooks = await this.getAllBooks();
        const lowerSearch = searchTerm.toLowerCase();

        return allBooks.filter(book =>
            book.title.toLowerCase().includes(lowerSearch) ||
            book.subject.toLowerCase().includes(lowerSearch) ||
            book.grade.toLowerCase().includes(lowerSearch) ||
            book.tags.some(tag => tag.toLowerCase().includes(lowerSearch))
        );
    }

    /**
     * Delete a book and all its chapters
     */
    async deleteBook(bookId: string): Promise<void> {
        try {
            // Delete all chapters
            const chapters = await this.getBookChapters(bookId);
            for (const chapter of chapters) {
                await deleteDoc(doc(db, this.CHAPTERS_COLLECTION, chapter.id));
            }

            // Delete book
            await deleteDoc(doc(db, this.BOOKS_COLLECTION, bookId));
        } catch (error) {
            console.error('Error deleting book:', error);
            throw new Error('Failed to delete book');
        }
    }

    /**
     * Delete ALL books and chapters from Firestore
     */
    async deleteAllBooks(): Promise<void> {
        try {
            console.log('🗑️ Deleting all books and chapters from Firestore...');

            // Get all books
            const booksSnapshot = await getDocs(collection(db, this.BOOKS_COLLECTION));
            console.log(`Found ${booksSnapshot.size} books to delete`);

            // Delete all books
            for (const bookDoc of booksSnapshot.docs) {
                await deleteDoc(doc(db, this.BOOKS_COLLECTION, bookDoc.id));
            }

            // Get all chapters
            const chaptersSnapshot = await getDocs(collection(db, this.CHAPTERS_COLLECTION));
            console.log(`Found ${chaptersSnapshot.size} chapters to delete`);

            // Delete all chapters
            for (const chapterDoc of chaptersSnapshot.docs) {
                await deleteDoc(doc(db, this.CHAPTERS_COLLECTION, chapterDoc.id));
            }

            console.log('✅ All books and chapters deleted from Firestore!');
        } catch (error) {
            console.error('Error deleting all books:', error);
            throw new Error('Failed to delete all books');
        }
    }

    /**
     * Download PDF from URL and convert to File object
     * Uses Firebase Storage SDK to avoid CORS issues
     */
    async downloadPdfAsFile(pdfUrl: string, fileName: string): Promise<File> {
        try {
            console.log('Downloading PDF:', fileName);

            // Extract the storage path from the URL
            // URL format: https://firebasestorage.googleapis.com/v0/b/bucket/o/path?alt=media&token=...
            const urlMatch = pdfUrl.match(/\/o\/(.+?)\?/);
            if (!urlMatch) {
                throw new Error('Invalid Firebase Storage URL');
            }

            const storagePath = decodeURIComponent(urlMatch[1]);
            console.log('Storage path:', storagePath);

            // Get reference to the file in Firebase Storage
            const fileRef = ref(storage, storagePath);

            // Download using Firebase SDK (avoids CORS issues)
            const blob = await getBlob(fileRef);
            console.log('Downloaded blob:', blob.size, 'bytes');

            // Convert to File object
            return new File([blob], fileName, { type: 'application/pdf' });
        } catch (error) {
            console.error('Error downloading PDF:', error);
            throw new Error('Failed to download PDF');
        }
    }
}

export const libraryService = new LibraryService();
