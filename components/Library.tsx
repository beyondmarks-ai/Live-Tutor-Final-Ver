import React, { useState, useEffect } from 'react';
import { Library as LibraryIcon, Search, BookOpen, Plus, X, Upload, Loader2, Play, Trash2, Filter, FileText, FolderOpen, ChevronRight, ArrowLeft, Image, RefreshCw } from 'lucide-react';
import { libraryService, LibraryBook, BookChapter } from '../services/libraryService';
import { renderPdfToImage } from '../services/geminiService';

interface LibraryProps {
    onBookSelect: (pdfFile: File, bookTitle: string, totalPages: number) => void;
    onClose: () => void;
    theme: 'light' | 'dark';
}

type ViewMode = 'classes' | 'books' | 'chapters';

export const Library: React.FC<LibraryProps> = ({ onBookSelect, onClose, theme }) => {
    const [viewMode, setViewMode] = useState<ViewMode>('classes');
    const [booksByGrade, setBooksByGrade] = useState<Record<string, LibraryBook[]>>({});
    const [selectedGrade, setSelectedGrade] = useState<string>('');
    const [selectedBook, setSelectedBook] = useState<LibraryBook | null>(null);
    const [chapters, setChapters] = useState<BookChapter[]>([]);
    const [loading, setLoading] = useState(true);
    const [clearing, setClearing] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [showUploadModal, setShowUploadModal] = useState(false);

    useEffect(() => {
        loadBooks();
    }, []);

    const loadBooks = async () => {
        try {
            setLoading(true);
            // Clear all cached state first
            setBooksByGrade({});
            setSelectedGrade('');
            setSelectedBook(null);
            setChapters([]);
            setViewMode('classes');
            setSearchTerm('');

            // Now fetch fresh data
            const booksGrouped = await libraryService.getBooksByGrade();
            setBooksByGrade(booksGrouped);
        } catch (error) {
            console.error('Failed to load books:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleGradeClick = (grade: string) => {
        setSelectedGrade(grade);
        setViewMode('books');
    };

    const handleBookClick = async (book: LibraryBook) => {
        setSelectedBook(book);

        if (book.hasChapters) {
            // Load chapters
            try {
                console.log('Loading chapters for book:', book.id, book.title);
                const bookChapters = await libraryService.getBookChapters(book.id);
                console.log('Loaded chapters:', bookChapters);

                if (bookChapters.length === 0) {
                    alert(`No chapters found for "${book.title}". The book might not have been uploaded correctly.`);
                    return;
                }

                setChapters(bookChapters);
                setViewMode('chapters');
            } catch (error) {
                console.error('Failed to load chapters:', error);
                alert(`Failed to load chapters: ${error instanceof Error ? error.message : 'Unknown error'}\n\nCheck browser console for details.`);
            }
        } else {
            // Legacy single PDF book
            try {
                const pdfFile = await libraryService.downloadPdfAsFile(book.pdfUrl!, `${book.title}.pdf`);
                onBookSelect(pdfFile, book.title, book.totalPages!);
                onClose();
            } catch (error) {
                console.error('Failed to load book:', error);
                alert('Failed to load book');
            }
        }
    };

    const handleChapterClick = async (chapter: BookChapter) => {
        try {
            console.log('📖 Chapter clicked:', {
                id: chapter.id,
                chapterNumber: chapter.chapterNumber,
                title: chapter.title,
                pdfUrl: chapter.pdfUrl
            });

            const pdfFile = await libraryService.downloadPdfAsFile(chapter.pdfUrl, `${selectedBook?.title} - ${chapter.title}.pdf`);
            onBookSelect(pdfFile, `${selectedBook?.title} - ${chapter.title}`, chapter.totalPages);
            onClose();
        } catch (error) {
            console.error('Failed to load chapter:', error);
            alert(`Failed to load chapter: ${error instanceof Error ? error.message : 'Unknown error'}\n\nCheck browser console for details.`);
        }
    };

    const handleBack = () => {
        if (viewMode === 'chapters') {
            setViewMode('books');
            setSelectedBook(null);
            setChapters([]);
        } else if (viewMode === 'books') {
            setViewMode('classes');
            setSelectedGrade('');
        }
    };

    const handleClearAll = async () => {
        const confirmed = window.confirm(
            '⚠️ This will DELETE ALL books and chapters from your library permanently!\n\n' +
            'This action cannot be undone.\n\n' +
            'Are you sure you want to continue?'
        );

        if (!confirmed) return;

        try {
            setClearing(true);
            console.log('Starting library cleanup...');

            // Delete from Firestore
            await libraryService.deleteAllBooks();

            // Clear app state
            setBooksByGrade({});
            setSelectedGrade('');
            setSelectedBook(null);
            setChapters([]);
            setViewMode('classes');
            setSearchTerm('');

            alert('✅ Library cleared successfully!');
        } catch (error) {
            console.error('Failed to clear library:', error);
            alert('❌ Failed to clear library. Check console for details.');
        } finally {
            setClearing(false);
        }
    };

    const isDark = theme === 'dark';

    // Get filtered items based on search
    const getFilteredGrades = () => {
        if (!searchTerm) return Object.keys(booksByGrade).sort();
        return Object.keys(booksByGrade).filter(grade =>
            grade.toLowerCase().includes(searchTerm.toLowerCase())
        ).sort();
    };

    const getFilteredBooks = () => {
        const books = booksByGrade[selectedGrade] || [];
        if (!searchTerm) return books;
        return books.filter(book =>
            book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            book.subject.toLowerCase().includes(searchTerm.toLowerCase())
        );
    };

    const getFilteredChapters = () => {
        if (!searchTerm) return chapters;
        return chapters.filter(chapter =>
            chapter.title.toLowerCase().includes(searchTerm.toLowerCase())
        );
    };

    return (
        <div className={`fixed inset-0 z-[100] ${isDark ? 'bg-[#0B0F19]' : 'bg-white'} flex flex-col`}>
            {/* Header */}
            <div className={`h-20 border-b ${isDark ? 'border-white/10 bg-black/20' : 'border-slate-200 bg-slate-50'} backdrop-blur-xl flex items-center justify-between px-8`}>
                <div className="flex items-center gap-4">
                    {viewMode !== 'classes' && (
                        <button
                            onClick={handleBack}
                            className={`p-2.5 rounded-xl ${isDark ? 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white' : 'bg-slate-200 hover:bg-slate-300 text-slate-600 hover:text-slate-900'} transition-all`}
                        >
                            <ArrowLeft size={20} />
                        </button>
                    )}
                    <div className={`p-3 rounded-2xl ${isDark ? 'bg-indigo-600' : 'bg-indigo-500'} shadow-lg shadow-indigo-500/30`}>
                        <LibraryIcon size={24} className="text-white" />
                    </div>
                    <div>
                        <h1 className={`text-2xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            {viewMode === 'classes' && 'Study Library'}
                            {viewMode === 'books' && selectedGrade.replace('_', ' ')}
                            {viewMode === 'chapters' && selectedBook?.title}
                        </h1>
                        <p className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-600'} uppercase tracking-wider`}>
                            {viewMode === 'classes' && `${Object.keys(booksByGrade).length} Classes`}
                            {viewMode === 'books' && `${getFilteredBooks().length} Books`}
                            {viewMode === 'chapters' && `${chapters.length} Chapters`}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setShowUploadModal(true)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl ${isDark ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-emerald-500 hover:bg-emerald-600'} text-white font-bold text-sm transition-all shadow-lg hover:scale-105`}
                    >
                        <Plus size={18} />
                        <span>Add Book</span>
                    </button>
                    <button
                        onClick={handleClearAll}
                        disabled={clearing || loading}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl ${isDark ? 'bg-red-600 hover:bg-red-500' : 'bg-red-500 hover:bg-red-600'} text-white font-bold text-sm transition-all shadow-lg hover:scale-105 ${clearing || loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        title="Delete ALL books and chapters permanently"
                    >
                        <Trash2 size={16} className={clearing ? 'animate-pulse' : ''} />
                        <span>{clearing ? 'Clearing...' : 'Clear All'}</span>
                    </button>
                    <button
                        onClick={loadBooks}
                        disabled={loading}
                        className={`p-2.5 rounded-xl ${isDark ? 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white' : 'bg-slate-200 hover:bg-slate-300 text-slate-600 hover:text-slate-900'} transition-all ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        title="Refresh library"
                    >
                        <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <button
                        onClick={onClose}
                        className={`p-2.5 rounded-xl ${isDark ? 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white' : 'bg-slate-200 hover:bg-slate-300 text-slate-600 hover:text-slate-900'} transition-all`}
                    >
                        <X size={20} />
                    </button>
                </div>
            </div>

            {/* Search Bar */}
            <div className={`px-8 py-4 border-b ${isDark ? 'border-white/10 bg-black/10' : 'border-slate-200 bg-slate-50'}`}>
                <div className={`flex items-center gap-3 px-4 py-3 rounded-xl ${isDark ? 'bg-white/5 border border-white/10' : 'bg-white border border-slate-200'} shadow-sm`}>
                    <Search size={20} className={isDark ? 'text-slate-400' : 'text-slate-500'} />
                    <input
                        type="text"
                        placeholder={
                            viewMode === 'classes' ? 'Search classes...' :
                                viewMode === 'books' ? 'Search books...' :
                                    'Search chapters...'
                        }
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={`flex-1 bg-transparent outline-none text-sm ${isDark ? 'text-white placeholder:text-slate-600' : 'text-slate-900 placeholder:text-slate-400'}`}
                    />
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                {loading ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                            <Loader2 size={48} className={`animate-spin mx-auto mb-4 ${isDark ? 'text-indigo-500' : 'text-indigo-600'}`} />
                            <p className={`text-sm font-semibold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Loading library...</p>
                        </div>
                    </div>
                ) : viewMode === 'classes' ? (
                    <ClassesView
                        grades={getFilteredGrades()}
                        booksByGrade={booksByGrade}
                        onGradeClick={handleGradeClick}
                        theme={theme}
                    />
                ) : viewMode === 'books' ? (
                    <BooksView
                        books={getFilteredBooks()}
                        onBookClick={handleBookClick}
                        theme={theme}
                    />
                ) : (
                    <ChaptersView
                        chapters={getFilteredChapters()}
                        onChapterClick={handleChapterClick}
                        theme={theme}
                    />
                )}
            </div>

            {/* Upload Modal */}
            {showUploadModal && (
                <UploadBookModal
                    onClose={() => setShowUploadModal(false)}
                    onSuccess={() => {
                        setShowUploadModal(false);
                        loadBooks();
                    }}
                    theme={theme}
                />
            )}
        </div>
    );
};

// Classes View Component
const ClassesView: React.FC<{
    grades: string[];
    booksByGrade: Record<string, LibraryBook[]>;
    onGradeClick: (grade: string) => void;
    theme: 'light' | 'dark';
}> = ({ grades, booksByGrade, onGradeClick, theme }) => {
    const isDark = theme === 'dark';

    if (grades.length === 0) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-center max-w-md">
                    <FolderOpen size={64} className={`mx-auto mb-4 ${isDark ? 'text-slate-700' : 'text-slate-300'}`} />
                    <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        No classes found
                    </h3>
                    <p className={`text-sm ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>
                        Start by adding books to your library
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {grades.map(grade => (
                <button
                    key={grade}
                    onClick={() => onGradeClick(grade)}
                    className={`group p-6 rounded-2xl border-2 transition-all ${isDark
                        ? 'bg-white/5 hover:bg-white/10 border-white/10 hover:border-indigo-500/50'
                        : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-indigo-300'
                        } shadow-lg hover:shadow-xl hover:scale-105`}
                >
                    <div className={`w-16 h-16 mx-auto mb-3 rounded-2xl ${isDark ? 'bg-indigo-500/20' : 'bg-indigo-100'} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                        <FolderOpen size={32} className={isDark ? 'text-indigo-400' : 'text-indigo-600'} />
                    </div>
                    <h3 className={`font-bold text-base mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {grade.replace('_', ' ')}
                    </h3>
                    <p className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        {booksByGrade[grade]?.length || 0} books
                    </p>
                </button>
            ))}
        </div>
    );
};

// Books View Component
const BooksView: React.FC<{
    books: LibraryBook[];
    onBookClick: (book: LibraryBook) => void;
    theme: 'light' | 'dark';
}> = ({ books, onBookClick, theme }) => {
    const isDark = theme === 'dark';

    if (books.length === 0) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-center max-w-md">
                    <BookOpen size={64} className={`mx-auto mb-4 ${isDark ? 'text-slate-700' : 'text-slate-300'}`} />
                    <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        No books found
                    </h3>
                </div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {books.map(book => (
                <button
                    key={book.id}
                    onClick={() => onBookClick(book)}
                    className={`group relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 ${isDark
                        ? 'bg-white/5 hover:bg-white/10 border border-white/10 hover:border-indigo-500/50'
                        : 'bg-white hover:bg-slate-50 border border-slate-200 hover:border-indigo-300'
                        } shadow-lg hover:shadow-2xl hover:scale-[1.02]`}
                >
                    {/* Cover Image */}
                    <div className={`h-64 ${isDark ? 'bg-gradient-to-br from-indigo-900 to-purple-900' : 'bg-gradient-to-br from-indigo-400 to-purple-400'} flex items-center justify-center relative overflow-hidden`}>
                        {book.coverImage ? (
                            <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
                        ) : (
                            <BookOpen size={64} className="text-white/30" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

                        {/* Play Overlay */}
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="p-4 rounded-full bg-white/20 backdrop-blur-md border border-white/30">
                                <Play size={32} className="text-white" fill="white" />
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-4">
                        <h3 className={`font-bold text-sm mb-1 line-clamp-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            {book.subject}
                        </h3>
                        {book.hasChapters && (
                            <p className={`text-xs font-semibold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                                {book.totalChapters} Chapters
                            </p>
                        )}
                    </div>
                </button>
            ))}
        </div>
    );
};

// Chapters View Component
const ChaptersView: React.FC<{
    chapters: BookChapter[];
    onChapterClick: (chapter: BookChapter) => void;
    theme: 'light' | 'dark';
}> = ({ chapters, onChapterClick, theme }) => {
    const isDark = theme === 'dark';

    if (chapters.length === 0) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-center max-w-md">
                    <FileText size={64} className={`mx-auto mb-4 ${isDark ? 'text-slate-700' : 'text-slate-300'}`} />
                    <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        No chapters found
                    </h3>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-3">
            {chapters.map(chapter => (
                <button
                    key={chapter.id}
                    onClick={() => onChapterClick(chapter)}
                    className={`w-full group flex items-center gap-4 p-5 rounded-xl transition-all ${isDark
                        ? 'bg-white/5 hover:bg-white/10 border border-white/10 hover:border-indigo-500/50'
                        : 'bg-white hover:bg-slate-50 border border-slate-200 hover:border-indigo-300'
                        } shadow-md hover:shadow-lg hover:scale-[1.01]`}
                >
                    <div className={`p-3 rounded-xl ${isDark ? 'bg-indigo-500/20' : 'bg-indigo-100'} group-hover:scale-110 transition-transform`}>
                        <FileText size={24} className={isDark ? 'text-indigo-400' : 'text-indigo-600'} />
                    </div>
                    <div className="flex-1 text-left">
                        <h3 className={`font-bold text-base ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            {chapter.title}
                        </h3>
                        <p className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                            {chapter.totalPages} pages
                        </p>
                    </div>
                    <ChevronRight size={20} className={`${isDark ? 'text-slate-500' : 'text-slate-400'} group-hover:translate-x-1 transition-transform`} />
                </button>
            ))}
        </div>
    );
};

// Upload Book Modal - Now supports chapters and cover images
const UploadBookModal: React.FC<{
    onClose: () => void;
    onSuccess: () => void;
    theme: 'light' | 'dark';
}> = ({ onClose, onSuccess, theme }) => {
    const [uploading, setUploading] = useState(false);
    const [coverImage, setCoverImage] = useState<File | null>(null);
    const [chapterFiles, setChapterFiles] = useState<{ file: File; chapterNumber: number; title: string }[]>([]);
    const [formData, setFormData] = useState({
        title: '',
        subject: '',
        description: '',
        category: 'textbook' as const,
        grade: 'Class_1',
        tags: '',
    });

    const handleCoverSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.type.startsWith('image/')) {
            // Direct image file
            setCoverImage(file);
        } else if (file.type === 'application/pdf') {
            // PDF file - convert first page to image
            try {
                const base64Image = await renderPdfToImage(file, 1);
                // Convert base64 to File object
                const response = await fetch(`data:image/jpeg;base64,${base64Image}`);
                const blob = await response.blob();
                const imageFile = new File([blob], file.name.replace('.pdf', '_cover.jpg'), { type: 'image/jpeg' });
                setCoverImage(imageFile);
            } catch (error) {
                console.error('Failed to convert PDF to image:', error);
                alert('Failed to convert PDF to image. Please try an image file instead.');
            }
        } else {
            alert('Please select an image file (JPG, PNG) or PDF file');
        }
    };

    const handleChaptersSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        const pdfFiles = files.filter(f => f.type === 'application/pdf');

        const chapters = pdfFiles.map((file, idx) => {
            // Extract number from filename (e.g., 100.pdf, 101.pdf, 110.pdf)
            const match = file.name.match(/(\d+)/);
            let chapterNum = idx + 1; // Default fallback

            if (match) {
                const fullNumber = match[1];

                // For 3-digit numbers (like 100, 101, 110)
                if (fullNumber.length === 3) {
                    // Use last 2 digits directly: 101 → 01 → 1, 110 → 10
                    chapterNum = parseInt(fullNumber.slice(-2));
                }
                // For 1-2 digit numbers (like 1, 2, 10)
                else {
                    chapterNum = parseInt(fullNumber);
                }
            }

            console.log(`File: ${file.name} → Chapter ${chapterNum}`);

            return {
                file,
                chapterNumber: chapterNum,
                title: `Chapter ${chapterNum}`
            };
        }).sort((a, b) => a.chapterNumber - b.chapterNumber);

        setChapterFiles(chapters);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (chapterFiles.length === 0) {
            alert('Please select at least one chapter PDF');
            return;
        }

        setUploading(true);
        try {
            await libraryService.uploadBookWithChapters(
                {
                    title: `${formData.subject} - ${formData.grade.replace('_', ' ')}`,
                    subject: formData.subject,
                    description: formData.description,
                    category: formData.category,
                    grade: formData.grade,
                    board: 'NCERT',
                    publisher: 'NCERT',
                    language: 'English',
                    tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
                    coverImage: '',
                    hasChapters: true,
                    totalChapters: chapterFiles.length,
                },
                chapterFiles,
                coverImage || undefined
            );

            onSuccess();
        } catch (error) {
            console.error('Upload failed:', error);
            alert('Failed to upload book. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    const isDark = theme === 'dark';

    return (
        <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className={`w-full max-w-3xl rounded-3xl overflow-hidden ${isDark ? 'bg-gradient-to-br from-[#1a1a1a] to-[#0f0f0f]' : 'bg-gradient-to-br from-white to-slate-50'} shadow-2xl border ${isDark ? 'border-white/10' : 'border-slate-200'}`}>

                {/* Header */}
                <div className="relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 opacity-90" />
                    <div className="relative px-8 py-6 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 shadow-lg">
                                <BookOpen size={28} className="text-white" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-black text-white tracking-tight">
                                    Add New Book with Chapters
                                </h2>
                                <p className="text-sm text-white/80 font-medium">
                                    Upload cover (image/PDF) and chapter PDFs
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all backdrop-blur-md border border-white/20"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">

                    {/* Cover Image Upload */}
                    <div>
                        <label className={`block text-sm font-bold mb-3 ${isDark ? 'text-slate-200' : 'text-slate-800'} flex items-center gap-2`}>
                            <Image size={16} className="text-purple-500" />
                            Book Cover (Image or PDF - Optional)
                        </label>
                        <div className={`relative border-2 border-dashed rounded-2xl p-6 text-center transition-all ${coverImage
                            ? isDark ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-emerald-400 bg-emerald-50'
                            : isDark ? 'border-white/10 hover:border-purple-500/50 bg-white/5' : 'border-slate-300 hover:border-purple-400 bg-slate-50'
                            } cursor-pointer`}>
                            <input
                                type="file"
                                accept="image/*,.pdf"
                                onChange={handleCoverSelect}
                                className="absolute inset-0 opacity-0 cursor-pointer"
                            />
                            {coverImage ? (
                                <div className="space-y-2">
                                    <Image size={32} className="text-emerald-500 mx-auto" />
                                    <p className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                        {coverImage.name}
                                    </p>
                                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                                        {coverImage.name.endsWith('.jpg') ? 'Image ready' : 'PDF converted to image'}
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <Image size={32} className={`mx-auto ${isDark ? 'text-purple-400' : 'text-purple-500'}`} />
                                    <p className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                        Click to upload cover
                                    </p>
                                    <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                                        Image (JPG, PNG) or PDF (first page will be used)
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Chapter PDFs Upload */}
                    <div>
                        <label className={`block text-sm font-bold mb-3 ${isDark ? 'text-slate-200' : 'text-slate-800'} flex items-center gap-2`}>
                            <Upload size={16} className="text-indigo-500" />
                            Chapter PDFs * (Select multiple files)
                        </label>
                        <div className={`relative border-2 border-dashed rounded-2xl p-6 text-center transition-all ${chapterFiles.length > 0
                            ? isDark ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-emerald-400 bg-emerald-50'
                            : isDark ? 'border-white/10 hover:border-indigo-500/50 bg-white/5' : 'border-slate-300 hover:border-indigo-400 bg-slate-50'
                            } cursor-pointer`}>
                            <input
                                type="file"
                                accept=".pdf"
                                multiple
                                onChange={handleChaptersSelect}
                                className="absolute inset-0 opacity-0 cursor-pointer"
                                required
                            />
                            {chapterFiles.length > 0 ? (
                                <div className="space-y-2">
                                    <FileText size={32} className="text-emerald-500 mx-auto" />
                                    <p className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                        {chapterFiles.length} chapters selected
                                    </p>
                                    <div className="flex flex-wrap gap-2 justify-center mt-3">
                                        {chapterFiles.slice(0, 5).map((ch, idx) => (
                                            <span key={idx} className={`px-2 py-1 rounded text-xs font-semibold ${isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-700'}`}>
                                                Ch {ch.chapterNumber}
                                            </span>
                                        ))}
                                        {chapterFiles.length > 5 && (
                                            <span className={`px-2 py-1 rounded text-xs font-semibold ${isDark ? 'bg-slate-500/20 text-slate-400' : 'bg-slate-100 text-slate-600'}`}>
                                                +{chapterFiles.length - 5} more
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <Upload size={32} className={`mx-auto ${isDark ? 'text-indigo-400' : 'text-indigo-500'}`} />
                                    <p className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                        Click to select chapter PDFs
                                    </p>
                                    <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                                        Select multiple PDF files (Chapter_1.pdf, Chapter_2.pdf, etc.)
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Grade and Subject */}
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <label className={`block text-sm font-bold mb-3 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                                Class *
                            </label>
                            <select
                                value={formData.grade}
                                onChange={(e) => setFormData(prev => ({ ...prev, grade: e.target.value }))}
                                className={`w-full px-4 py-3.5 rounded-xl ${isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'} border outline-none focus:border-indigo-500 transition-all font-medium`}
                                required
                            >
                                {Array.from({ length: 12 }, (_, i) => i + 1).map(num => (
                                    <option key={num} value={`Class_${num}`}>Class {num}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className={`block text-sm font-bold mb-3 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                                Subject *
                            </label>
                            <input
                                type="text"
                                value={formData.subject}
                                onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                                className={`w-full px-4 py-3.5 rounded-xl ${isDark ? 'bg-white/5 border-white/10 text-white placeholder:text-slate-600' : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400'} border outline-none focus:border-purple-500 transition-all font-medium`}
                                placeholder="e.g., English, Mathematics"
                                required
                            />
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className={`block text-sm font-bold mb-3 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                            Description
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                            className={`w-full px-4 py-3.5 rounded-xl ${isDark ? 'bg-white/5 border-white/10 text-white placeholder:text-slate-600' : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400'} border outline-none focus:border-emerald-500 transition-all resize-none font-medium`}
                            placeholder="Brief description..."
                            rows={3}
                        />
                    </div>

                    {/* Tags */}
                    <div>
                        <label className={`block text-sm font-bold mb-3 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                            Tags (comma-separated)
                        </label>
                        <input
                            type="text"
                            value={formData.tags}
                            onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                            className={`w-full px-4 py-3.5 rounded-xl ${isDark ? 'bg-white/5 border-white/10 text-white placeholder:text-slate-600' : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400'} border outline-none focus:border-orange-500 transition-all font-medium`}
                            placeholder="e.g., ncert, textbook, grade1"
                        />
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={uploading}
                        className={`w-full py-4 rounded-xl font-bold text-white text-base ${uploading
                            ? 'bg-slate-600 cursor-not-allowed'
                            : 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:via-purple-500 hover:to-pink-500 shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 hover:scale-[1.02]'
                            } transition-all flex items-center justify-center gap-3`}
                    >
                        {uploading ? (
                            <>
                                <Loader2 size={22} className="animate-spin" />
                                <span>Uploading {chapterFiles.length} chapters...</span>
                            </>
                        ) : (
                            <>
                                <Upload size={22} />
                                <span>Add Book to Library</span>
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};
