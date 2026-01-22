import React, { useRef } from 'react';
import html2canvas from 'html2canvas';
import { Download, BookOpen, CheckCircle2, Share2, Printer } from 'lucide-react';
import { BoardState } from '../types';
import katex from 'katex';

interface WhiteboardNotesProps {
    board: BoardState;
    sessionTopic: string;
    theme?: 'light' | 'dark';
    onDownload?: () => void;
}

export const WhiteboardNotes: React.FC<WhiteboardNotesProps> = ({
    board,
    sessionTopic,
    theme = 'dark',
    onDownload
}) => {
    const notesRef = useRef<HTMLDivElement>(null);

    const renderMath = (tex: string) => {
        try {
            return <span dangerouslySetInnerHTML={{ __html: katex.renderToString(tex, { throwOnError: false }) }} />;
        } catch (e) {
            return <span>{tex}</span>;
        }
    };

    const renderContent = (item: any) => {
        if (item.type === 'math') {
            return <div className="text-xl font-serif text-indigo-700 my-2 px-4 py-2 bg-indigo-50 rounded-lg border-l-4 border-indigo-500">{renderMath(item.content as string)}</div>;
        }
        if (item.type === 'list' && Array.isArray(item.content)) {
            return (
                <ul className="space-y-2 mt-2">
                    {item.content.map((li: string, i: number) => (
                        <li key={i} className="flex items-start gap-3 text-slate-700">
                            <span className="text-indigo-500 font-bold mt-1 text-sm">●</span>
                            <span className="leading-relaxed">{li}</span>
                        </li>
                    ))}
                </ul>
            );
        }
        return <p className="text-slate-700 leading-relaxed">{item.content}</p>;
    };

    const handleDownload = async () => {
        if (!notesRef.current) return;

        try {
            // Clone the node to avoid modifying the visible preview
            const element = notesRef.current;

            const canvas = await html2canvas(element, {
                scale: 2, // High resolution
                useCORS: true,
                backgroundColor: '#ffffff',
                logging: false,
                width: 794,
                height: 1123,
                windowWidth: 794,
                windowHeight: 1123
            });

            const image = canvas.toDataURL('image/png', 1.0);
            const link = document.createElement('a');
            link.download = `Whiteboard_Notes_${sessionTopic.replace(/\s+/g, '_')}.png`;
            link.href = image;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            if (onDownload) onDownload();
        } catch (error) {
            console.error('Failed to download whiteboard notes:', error);
        }
    };

    return (
        <div className="flex flex-col items-center gap-6 w-full">
            {/* Control Bar */}
            <div className="flex items-center gap-4 w-full justify-center">
                <button
                    onClick={handleDownload}
                    className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg hover:bg-indigo-700 transition-all flex items-center gap-2 active:scale-95"
                >
                    <Download size={18} />
                    Download A4 Notes
                </button>
            </div>

            {/* A4 Preview Container - Scaled Down for Display */}
            <div className="relative w-full overflow-hidden bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex justify-center shadow-inner">
                <div className="transform scale-[0.5] origin-top md:scale-[0.6] lg:scale-[0.7]" style={{ height: '800px' }}> {/* Fixed height window onto the scaled note */}
                    <div
                        ref={notesRef}
                        id="whiteboard-notes-a4"
                        style={{
                            width: '794px',
                            minHeight: '1123px',
                            backgroundColor: 'white',
                            position: 'relative',
                            boxShadow: '0 0 40px rgba(0,0,0,0.1)',
                            display: 'flex',
                            flexDirection: 'column',
                            padding: '0' // We handle padding inside
                        }}
                        className="font-sans text-slate-900"
                    >
                        {/* DECORATIVE TOP BAR */}
                        <div className="w-full h-4 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

                        <div className="p-12 flex flex-col flex-1 h-full">
                            {/* HEADER SECTION */}
                            <div className="border-b-4 border-indigo-100 pb-6 mb-8 flex justify-between items-start">
                                <div>
                                    <div className="flex justify-between items-center mb-2">
                                        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight uppercase">
                                            {board.HEADER?.content || sessionTopic || 'Session Notes'}
                                        </h1>
                                        <div className="w-16 h-16 ml-4 bg-white/50 rounded-lg p-2 flex items-center justify-center border border-slate-200">
                                            <img src="/bm-ai-logo.png" alt="BM AI" className="w-full h-full object-contain" />
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 text-slate-500 font-semibold text-sm uppercase tracking-wider">
                                        <BookOpen size={14} className="text-indigo-500" />
                                        <span>Beyond Marks Live Session</span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Date</div>
                                    <div className="text-sm font-bold text-slate-700">{new Date().toLocaleDateString()}</div>
                                </div>
                            </div>

                            {/* MAIN LAYOUT - 2 COLUMNS IF SIDEBAR EXISTS */}
                            <div className="flex gap-8 flex-1">
                                {/* LEFT COLUMN (CORE CONTENT) */}
                                <div className={`flex flex-col gap-6 ${board.SIDEBAR.length > 0 ? 'w-2/3' : 'w-full'}`}>

                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-md">1</div>
                                        <h2 className="text-lg font-black text-slate-800 uppercase tracking-wide">Key Concepts</h2>
                                    </div>

                                    <div className="space-y-4">
                                        {board.CORE.length > 0 ? (
                                            board.CORE.map((item, idx) => (
                                                <div key={idx} className="bg-slate-50 p-5 rounded-xl border border-slate-100 shadow-sm relative group">
                                                    <div className="absolute left-0 top-4 bottom-4 w-1 bg-indigo-500 rounded-r-full"></div>
                                                    {item.title && (
                                                        <h3 className="text-sm font-bold text-indigo-900 uppercase tracking-wider mb-2 ml-2">
                                                            {item.title}
                                                        </h3>
                                                    )}
                                                    <div className="ml-2 text-sm text-slate-700 leading-relaxed font-medium">
                                                        {renderContent(item)}
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-xl text-slate-400 italic">
                                                No core notes recorded.
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* RIGHT COLUMN (SIDEBAR) */}
                                {board.SIDEBAR.length > 0 && (
                                    <div className="w-1/3 flex flex-col gap-6 border-l border-slate-100 pl-8">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-sm shadow-md">2</div>
                                            <h2 className="text-lg font-black text-slate-800 uppercase tracking-wide">Nuggets</h2>
                                        </div>

                                        <div className="space-y-4">
                                            {board.SIDEBAR.map((item, idx) => (
                                                <div key={idx} className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100/50">
                                                    {item.title && (
                                                        <div className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-2 border-b border-emerald-200 pb-1">
                                                            {item.title}
                                                        </div>
                                                    )}
                                                    <div className="text-xs font-semibold text-slate-700 leading-relaxed">
                                                        {renderContent(item)}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* FOOTER SUMMARY */}
                            {board.FOOTER && (
                                <div className="mt-auto pt-8">
                                    <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-6 rounded-2xl text-white shadow-xl relative overflow-hidden">
                                        <div className="absolute top-0 right-0 p-3 opacity-10">
                                            <CheckCircle2 size={60} />
                                        </div>
                                        <div className="text-xs font-black text-indigo-300 uppercase tracking-widest mb-2 flex items-center gap-2">
                                            <CheckCircle2 size={12} /> Session Summary
                                        </div>
                                        <div className="text-sm font-medium leading-relaxed opacity-90">
                                            {renderContent(board.FOOTER)}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* BRANDING FOOTER */}
                            <div className="mt-8 pt-4 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-400 font-semibold uppercase tracking-widest">
                                <span>Beyond Marks AI • Intelligent Tutoring</span>
                                <span>Page {new Date().toLocaleTimeString()}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
