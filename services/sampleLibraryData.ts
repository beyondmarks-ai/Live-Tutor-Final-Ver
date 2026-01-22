/**
 * Sample Library Data Seeder
 * 
 * This file contains sample book data that can be used to populate the library.
 * You can use this as a reference when adding books to your library.
 */

export const sampleBooks = [
    {
        title: "Calculus: Early Transcendentals",
        subject: "Mathematics",
        description: "Comprehensive introduction to differential and integral calculus with real-world applications.",
        category: "textbook" as const,
        tags: ["calculus", "mathematics", "derivatives", "integrals", "grade12"],
        // Note: You'll need to upload actual PDF files through the UI
    },
    {
        title: "Physics: Principles and Problems",
        subject: "Physics",
        description: "Complete physics textbook covering mechanics, thermodynamics, electromagnetism, and modern physics.",
        category: "textbook" as const,
        tags: ["physics", "mechanics", "thermodynamics", "electromagnetism", "grade11", "grade12"],
    },
    {
        title: "Organic Chemistry",
        subject: "Chemistry",
        description: "Detailed study of organic compounds, reactions, and mechanisms with practice problems.",
        category: "textbook" as const,
        tags: ["chemistry", "organic", "reactions", "mechanisms", "grade12"],
    },
    {
        title: "Biology: The Living Science",
        subject: "Biology",
        description: "Comprehensive biology textbook covering cell biology, genetics, evolution, and ecology.",
        category: "textbook" as const,
        tags: ["biology", "cells", "genetics", "evolution", "ecology", "grade11"],
    },
    {
        title: "Mathematical Formulas Quick Reference",
        subject: "Mathematics",
        description: "Handy reference guide with all essential mathematical formulas for quick lookup.",
        category: "reference" as const,
        tags: ["mathematics", "formulas", "reference", "algebra", "geometry", "trigonometry"],
    },
    {
        title: "Physics Formulas and Constants",
        subject: "Physics",
        description: "Complete collection of physics formulas, constants, and conversion factors.",
        category: "reference" as const,
        tags: ["physics", "formulas", "constants", "reference"],
    },
    {
        title: "Calculus Study Notes",
        subject: "Mathematics",
        description: "Concise study notes covering key calculus concepts with worked examples.",
        category: "notes" as const,
        tags: ["calculus", "notes", "study", "examples", "derivatives", "integrals"],
    },
    {
        title: "Chemistry Reaction Mechanisms Notes",
        subject: "Chemistry",
        description: "Detailed notes on organic chemistry reaction mechanisms with step-by-step explanations.",
        category: "notes" as const,
        tags: ["chemistry", "organic", "mechanisms", "notes", "reactions"],
    },
    {
        title: "Calculus Practice Problems",
        subject: "Mathematics",
        description: "500+ practice problems with detailed solutions for calculus mastery.",
        category: "practice" as const,
        tags: ["calculus", "practice", "problems", "solutions", "exercises"],
    },
    {
        title: "Physics Numerical Problems",
        subject: "Physics",
        description: "Collection of numerical problems covering all physics topics with solutions.",
        category: "practice" as const,
        tags: ["physics", "numerical", "problems", "practice", "solutions"],
    },
    {
        title: "Trigonometry Essentials",
        subject: "Mathematics",
        description: "Complete guide to trigonometric functions, identities, and applications.",
        category: "textbook" as const,
        tags: ["trigonometry", "mathematics", "functions", "identities", "grade10", "grade11"],
    },
    {
        title: "Linear Algebra",
        subject: "Mathematics",
        description: "Introduction to vectors, matrices, linear transformations, and eigenvalues.",
        category: "textbook" as const,
        tags: ["linear-algebra", "mathematics", "matrices", "vectors", "grade12"],
    },
    {
        title: "Thermodynamics Study Guide",
        subject: "Physics",
        description: "Comprehensive notes on thermodynamics laws, processes, and applications.",
        category: "notes" as const,
        tags: ["thermodynamics", "physics", "heat", "energy", "notes"],
    },
    {
        title: "Inorganic Chemistry Reference",
        subject: "Chemistry",
        description: "Quick reference for inorganic chemistry concepts, reactions, and properties.",
        category: "reference" as const,
        tags: ["chemistry", "inorganic", "reference", "elements", "compounds"],
    },
    {
        title: "Genetics Practice Worksheets",
        subject: "Biology",
        description: "Practice problems on Mendelian genetics, punnett squares, and inheritance patterns.",
        category: "practice" as const,
        tags: ["biology", "genetics", "practice", "inheritance", "mendel"],
    },
];

/**
 * Instructions for populating the library:
 * 
 * 1. Prepare PDF files for each book
 * 2. Open the Library in the app
 * 3. Click "Add Book" for each entry
 * 4. Upload the PDF file
 * 5. Copy the metadata from above (title, subject, description, category, tags)
 * 6. Submit the form
 * 
 * OR
 * 
 * Create a bulk upload script using the libraryService:
 * 
 * ```typescript
 * import { libraryService } from './services/libraryService';
 * 
 * async function seedLibrary() {
 *   for (const book of sampleBooks) {
 *     const pdfFile = // Load your PDF file
 *     await libraryService.uploadBook(pdfFile, {
 *       ...book,
 *       coverImage: '', // Will be auto-generated in future
 *       totalPages: // Get from PDF
 *     });
 *   }
 * }
 * ```
 */

export default sampleBooks;
