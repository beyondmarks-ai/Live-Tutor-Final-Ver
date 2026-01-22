import React, { useRef } from 'react';
import html2canvas from 'html2canvas';
import { Download, Sparkles, Zap, Layers, Image as ImageIcon } from 'lucide-react';
import { MarkdownContent } from './MarkdownContent';

interface ProfessionalNotesProps {
    structuredData: any;
    theme?: 'light' | 'dark';
    onDownload?: () => void;
}

export const ProfessionalNotes: React.FC<ProfessionalNotesProps> = ({
    structuredData,
    theme = 'dark',
    onDownload
}) => {
    const notesRef = useRef<HTMLDivElement>(null);

    const handleDownload = async () => {
        if (!notesRef.current) return;

        try {
            // Create a temporary full-size container
            const tempContainer = document.createElement('div');
            tempContainer.style.position = 'fixed';
            tempContainer.style.left = '-9999px';
            tempContainer.style.top = '0';
            tempContainer.style.width = '794px';
            tempContainer.style.minHeight = '1123px';
            tempContainer.style.backgroundColor = '#ffffff';
            tempContainer.innerHTML = notesRef.current.innerHTML;
            document.body.appendChild(tempContainer);

            // Wait for content to render
            await new Promise(resolve => setTimeout(resolve, 200));

            // Get actual content height
            const contentHeight = Math.max(tempContainer.scrollHeight, 1123);
            const pageHeightPx = 1123; // A4 height in pixels at 794px width

            const canvas = await html2canvas(tempContainer, {
                scale: 3,
                useCORS: true,
                backgroundColor: '#ffffff',
                logging: false,
                width: 794,
                height: contentHeight,
            });

            // Remove temporary container
            document.body.removeChild(tempContainer);

            const imgData = canvas.toDataURL('image/png', 1.0);
            const { jsPDF } = await import('jspdf');

            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = 210; // A4 width in mm
            const pdfHeight = 297; // A4 height in mm

            // Calculate how many pages we need
            const totalPages = Math.ceil(contentHeight / pageHeightPx);

            for (let page = 0; page < totalPages; page++) {
                if (page > 0) {
                    pdf.addPage();
                }

                // Calculate the portion of the image to show on this page
                const sourceY = page * pageHeightPx * 3; // *3 because scale is 3
                const sourceHeight = Math.min(pageHeightPx * 3, (contentHeight * 3) - sourceY);

                // Create a temporary canvas for this page
                const pageCanvas = document.createElement('canvas');
                pageCanvas.width = 794 * 3; // Match source width with scale
                pageCanvas.height = sourceHeight;

                const ctx = pageCanvas.getContext('2d');
                if (ctx) {
                    // Draw the slice from the main canvas
                    ctx.drawImage(
                        canvas,
                        0, sourceY,              // Source x, y
                        794 * 3, sourceHeight,   // Source width, height
                        0, 0,                    // Dest x, y
                        794 * 3, sourceHeight    // Dest width, height
                    );

                    const pageImgData = pageCanvas.toDataURL('image/png', 1.0);

                    // Add image maintaining aspect ratio
                    const imgHeightMm = (sourceHeight / (794 * 3)) * pdfWidth * (297 / 210);
                    pdf.addImage(pageImgData, 'PNG', 0, 0, pdfWidth, Math.min(imgHeightMm, pdfHeight));
                }
            }

            pdf.save(`StudyBuddy_Notes_${structuredData.mainTopic?.replace(/\s+/g, '_') || 'Session'}.pdf`);

            if (onDownload) onDownload();
        } catch (error) {
            console.error('Failed to generate notes:', error);
        }
    };

    return (
        <div className="flex flex-col items-center gap-6 w-full">
            {/* Control Bar */}
            <div className="flex items-center gap-4 w-full justify-center">
                <button
                    onClick={handleDownload}
                    className="px-8 py-3 bg-gradient-to-r from-orange-500 via-red-500 to-purple-600 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all flex items-center gap-2 active:scale-95"
                >
                    <Download size={18} />
                    Download Notes PDF
                </button>
            </div>

            {/* A4 Preview Container */}
            <div className="relative w-full overflow-visible bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex justify-center shadow-inner">
                <div className="transform scale-[0.5] origin-top md:scale-[0.6] lg:scale-[0.7]">
                    <div
                        ref={notesRef}
                        id="professional-notes-a4"
                        style={{
                            width: '794px',
                            minHeight: '1123px',
                            backgroundColor: 'white',
                            position: 'relative',
                            display: 'flex',
                            flexDirection: 'column',
                            padding: '0',
                            fontFamily: 'Inter, sans-serif'
                        }}
                        className="text-slate-900"
                    >
                        {/* HEADER */}
                        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-10 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <Sparkles size={120} />
                            </div>
                            <div className="relative z-10 flex justify-between items-start">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 text-indigo-200 font-bold uppercase text-xs tracking-widest mb-3">
                                        <Layers size={14} /> Beyond Marks Intelligence
                                    </div>
                                    <h1 className="text-5xl font-black uppercase tracking-tight leading-tight mb-3">
                                        {structuredData.mainTopic || 'Professional Notes'}
                                    </h1>
                                    {structuredData.subtitle && (
                                        <p className="text-indigo-100 font-medium text-base max-w-2xl">
                                            {structuredData.subtitle}
                                        </p>
                                    )}
                                </div>
                                <div className="bg-white/20 backdrop-blur-sm w-20 h-20 rounded-2xl flex items-center justify-center shadow-2xl border-2 border-white/30">
                                    <img src="/bm-ai-logo.png" alt="BM AI" className="w-full h-full object-contain drop-shadow-md" />
                                </div>
                            </div>
                        </div>

                        {/* CONTENT - FULL WIDTH */}
                        <div className="p-12 flex-1 space-y-8">

                            {/* SECTION 1: CORE CONCEPTS */}
                            <div className="bg-white rounded-2xl p-8 shadow-lg border-l-8 border-indigo-500">
                                <div className="flex items-center gap-3 mb-6 pb-4 border-b-2 border-indigo-100">
                                    <div className="w-10 h-10 rounded-xl bg-indigo-500 text-white flex items-center justify-center font-black text-lg shadow-md">1</div>
                                    <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">
                                        Core Concepts
                                    </h2>
                                </div>
                                <div className="space-y-6">
                                    {structuredData.keyPoints?.map((point: any, idx: number) => (
                                        <div key={idx} className="flex gap-4 p-4 bg-indigo-50/50 rounded-xl">
                                            <div className="text-3xl shrink-0 leading-none">{point.emoji || '💡'}</div>
                                            <div className="flex-1">
                                                <h4 className="font-black text-slate-900 text-lg mb-3">
                                                    {point.title}
                                                </h4>
                                                <div className="text-sm leading-relaxed">
                                                    <MarkdownContent>
                                                        {point.explanation}
                                                    </MarkdownContent>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* SECTION 2: FORMULAS/DETAILS */}
                            {structuredData.detailBoxes && structuredData.detailBoxes.length > 0 && (
                                <div className="bg-white rounded-2xl p-8 shadow-lg border-l-8 border-emerald-500">
                                    <div className="flex items-center gap-3 mb-6 pb-4 border-b-2 border-emerald-100">
                                        <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-black text-lg shadow-md">2</div>
                                        <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">
                                            Key Formulas & Details
                                        </h2>
                                    </div>
                                    <div className="grid grid-cols-2 gap-6">
                                        {structuredData.detailBoxes.map((box: any, idx: number) => (
                                            <div key={idx} className="bg-emerald-50 p-6 rounded-xl border-2 border-emerald-200">
                                                <div className="flex items-center gap-2 mb-3">
                                                    {box.emoji && <span className="text-2xl">{box.emoji}</span>}
                                                    <div className="text-xs font-black text-emerald-600 uppercase">{box.type}</div>
                                                </div>
                                                <h4 className="font-black text-slate-800 text-base mb-3">
                                                    {box.title}
                                                </h4>
                                                <div className="text-sm">
                                                    <MarkdownContent>
                                                        {box.content}
                                                    </MarkdownContent>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* SECTION 3: ILLUSTRATIONS */}
                            {structuredData.illustrations && structuredData.illustrations.length > 0 && (
                                <div className="bg-white rounded-2xl p-8 shadow-lg border-l-8 border-purple-500">
                                    <div className="flex items-center gap-3 mb-6 pb-4 border-b-2 border-purple-100">
                                        <div className="w-10 h-10 rounded-xl bg-purple-500 text-white flex items-center justify-center font-black text-lg shadow-md">
                                            <ImageIcon size={20} />
                                        </div>
                                        <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">
                                            Visual Aids
                                        </h2>
                                    </div>
                                    <div className="grid grid-cols-1 gap-6">
                                        {structuredData.illustrations.map((illust: any, idx: number) => (
                                            <div key={idx} className="bg-purple-50 p-6 rounded-xl border-2 border-purple-200">
                                                <h4 className="font-black text-slate-800 text-base mb-4">
                                                    {illust.title}
                                                </h4>
                                                {illust.imageData && (
                                                    <img
                                                        src={illust.imageData}
                                                        alt={illust.title}
                                                        className="w-full h-auto rounded-lg border-2 border-purple-300 shadow-md"
                                                    />
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* FOOTER */}
                        <div className="mt-auto p-6 border-t-2 border-slate-200 bg-slate-50 flex justify-between items-center text-xs text-slate-500 font-bold uppercase tracking-widest">
                            <div className="flex items-center gap-2">
                                <Zap size={16} className="text-yellow-500" />
                                <span>AI-Powered Study Notes</span>
                            </div>
                            <span>© {new Date().getFullYear()} Beyond Marks AI</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Load Google Fonts */}
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;900&display=swap" rel="stylesheet" />
        </div>
    );
};
