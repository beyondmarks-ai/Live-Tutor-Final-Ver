

import React, { useState, useRef, useEffect } from 'react';
import { Mic, Sparkles, Send, Loader2, Globe, Moon, Sun, BrainCircuit, X, ChevronLeft, ChevronRight, Upload, LogOut, ArrowLeft, MoreVertical, Settings, User as UserIcon, FileText, LayoutGrid, BookOpen, Library as LibraryIcon } from 'lucide-react';
import { FileUploader } from './components/FileUploader';
import { LiveSession } from './components/LiveSession';
import { AuthPage } from './components/AuthPage';
import { ProfessionalNotes } from './components/ProfessionalNotes';
import { AnalyzingOverlay } from './components/AnalyzingOverlay';
import { Library } from './components/Library';
import { UploadedFile, AnalysisMode, NoteSegment, SocraticMessage } from './types';
import { startSocraticSession, continueSocraticSession, generateEducationalNotes, generateImage, renderPdfToImage } from './services/geminiService';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth } from './config/firebase';
import { imageNotesGenerator } from './services/imageNotesGenerator';
import { conversationMemory } from './services/conversationMemory';
import { liveConnectionManager } from './services/liveConnectionManager';

const THEMES = {
  dark: { bg: 'bg-[#0b0b0b]', text: 'text-slate-200', sidebar: 'bg-black/20 backdrop-blur-xl', border: 'border-white/5', active: 'bg-indigo-600 text-white' },
  light: { bg: 'bg-[#f8fafc]', text: 'text-slate-800', sidebar: 'bg-white/60 backdrop-blur-xl', border: 'border-slate-200', active: 'bg-indigo-600 text-white' }
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [file, setFile] = useState<UploadedFile | null>(null);
  const [mode, setMode] = useState<AnalysisMode>(AnalysisMode.IDLE);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string>('');

  // Socratic & Notes State
  const [socraticTopic, setSocraticTopic] = useState('');
  const [socraticHistory, setSocraticHistory] = useState<SocraticMessage[]>([]);
  const [socraticInput, setSocraticInput] = useState('');
  const [noteTopic, setNoteTopic] = useState('');
  const [generatedNotes, setGeneratedNotes] = useState('');
  const [professionalData, setProfessionalData] = useState<any>(null);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);

  // UI State
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [language, setLanguage] = useState('Hinglish');
  const [showLibrary, setShowLibrary] = useState(false);

  const socraticEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, u => { setUser(u); setAuthLoading(false); });
    return () => unsubscribe();
  }, []);

  // Initialize Live Connection Manager for instant Live Tutor
  useEffect(() => {
    liveConnectionManager.initialize();
    return () => liveConnectionManager.cleanup();
  }, []);

  useEffect(() => {
    socraticEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [socraticHistory]);

  const handleLogout = () => signOut(auth).catch(console.error);
  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const handlePageChange = async (newPage: number) => {
    if (!file || !file.rawFile) return;
    setLoading(true);
    try {
      const renderedBase64 = await renderPdfToImage(file.rawFile, newPage);
      setFile(prev => prev ? ({ ...prev, currentPage: newPage, base64: renderedBase64, previewUrl: `data:image/jpeg;base64,${renderedBase64}` }) : null);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const clearApp = () => {
    setFile(null); setMode(AnalysisMode.IDLE); setResult(''); setSocraticHistory([]); setProfessionalData(null); setGeneratedNotes(''); setShowLibrary(false);
  };

  const handleLibraryBookSelect = async (pdfFile: File, bookTitle: string, totalPages: number) => {
    try {
      setLoading(true);
      const renderedBase64 = await renderPdfToImage(pdfFile, 1);
      const uploadedFile: UploadedFile = {
        name: bookTitle,
        type: 'application/pdf',
        base64: renderedBase64,
        previewUrl: `data:image/jpeg;base64,${renderedBase64}`,
        rawFile: pdfFile,
        totalPages: totalPages,
        currentPage: 1
      };
      setFile(uploadedFile);
      setShowLibrary(false);
      // Auto-start Live Tutor
      setTimeout(() => setMode(AnalysisMode.LIVE), 500);
    } catch (error) {
      console.error('Failed to load book:', error);
      alert('Failed to load book. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSocraticStart = async () => {
    if (!file || !socraticTopic) return;
    setLoading(true); setMode(AnalysisMode.SOCRATIC); setResult("");
    try {
      const q = await startSocraticSession(file.base64, socraticTopic, language);
      setSocraticHistory([{ role: 'model', text: q }]);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleSocraticReply = async () => {
    if (!file || !socraticInput) return;
    const input = socraticInput; setSocraticInput("");
    setSocraticHistory(p => [...p, { role: 'user', text: input }]);
    setLoading(true);
    try {
      const r = await continueSocraticSession(file.base64, socraticTopic, socraticHistory, input, language);
      setSocraticHistory(p => [...p, { role: 'model', text: r }]);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleGenerateNotes = async () => {
    if (!file) return;

    setIsScanning(true);
    setScanProgress(0);
    setLoading(true);

    try {
      // Smooth continuous progress animation
      const progressInterval = setInterval(() => {
        setScanProgress(prev => {
          if (prev < 30) return prev + 2;
          if (prev < 70) return prev + 1;
          if (prev < 90) return prev + 0.5;
          if (prev < 99) return prev + 0.1;
          return prev;
        });
      }, 100);

      // Start actual processing
      const { generateProfessionalNotes } = await import('./services/notesService');
      const result = await generateProfessionalNotes(
        file.base64,
        process.env.OPENAI_API_KEY || import.meta.env.VITE_OPENAI_API_KEY || ''
      );

      if (!result.success) {
        clearInterval(progressInterval);
        throw new Error(result.error);
      }

      const notesContent = result.notes;
      const illustrations: { title: string; imageUrl: string }[] = [];

      // Generate illustrations
      if (notesContent.illustrations && notesContent.illustrations.length > 0) {
        for (const illust of notesContent.illustrations.slice(0, 2)) {
          try {
            const imageUrl = await generateImage(illust.prompt);
            if (imageUrl) {
              illustrations.push({ title: illust.title, imageUrl: imageUrl });
            }
          } catch (e) {
            console.error('Illustration failed:', e);
          }
        }
      }

      // Prepare notes content for image generation
      const imageNotesContent = {
        title: notesContent.title,
        subtitle: notesContent.subtitle,
        keyPoints: notesContent.keyPoints.map((point: any) => ({
          emoji: point.emoji,
          title: point.heading,
          explanation: point.content
        })),
        formulas: (notesContent.formulas || []).map((f: any) => ({
          emoji: f.emoji,
          name: f.name,
          formula: f.formula,
          explanation: f.explanation
        })),
        illustrations: illustrations
      };

      // Generate image instead of PDF
      const imageUrls = await imageNotesGenerator.generateNotesImage(imageNotesContent, {
        width: 1200,
        height: 1600,
        format: 'png',
        quality: 1.0
      });

      clearInterval(progressInterval);
      setScanProgress(100);
      await new Promise(resolve => setTimeout(resolve, 500));

      // Download the generated image(s)
      const filename = `BeyondMarks_Notes_${notesContent.title.replace(/\s+/g, '_')}`;
      await imageNotesGenerator.downloadImagesAsZip(imageUrls, filename);

      setIsScanning(false);
      setLoading(false);

    } catch (e: any) {
      console.error('Notes error:', e);
      setGeneratedNotes(`Error: ${e.message}`);
      setMode(AnalysisMode.NOTE);
      setIsScanning(false);
      setLoading(false);
    }
  };

  // Handler for generating notes from live tutor conversation
  const handleGenerateConversationNotes = async (sessionId: string) => {
    setIsScanning(true);
    setScanProgress(0);
    setLoading(true);

    try {
      const progressInterval = setInterval(() => {
        setScanProgress(prev => {
          if (prev < 30) return prev + 2;
          if (prev < 70) return prev + 1;
          if (prev < 90) return prev + 0.5;
          if (prev < 99) return prev + 0.1;
          return prev;
        });
      }, 100);

      const sessionData = conversationMemory.exportSessionForNotes(sessionId);
      if (!sessionData) {
        throw new Error('Session not found');
      }

      // Extract Q&A pairs from conversation
      const keyAnswers: Array<{ question: string; answer: string }> = [];
      for (let i = 0; i < sessionData.conversation.length - 1; i++) {
        const turn = sessionData.conversation[i];
        const nextTurn = sessionData.conversation[i + 1];

        if (turn.speaker === 'user' && nextTurn.speaker === 'ai') {
          keyAnswers.push({
            question: turn.text,
            answer: nextTurn.text
          });
        }
      }

      const conversationNotesContent = {
        sessionInfo: {
          fileName: sessionData.metadata.fileName,
          pageNumber: sessionData.metadata.pageNumber,
          duration: sessionData.metadata.duration,
          language: sessionData.metadata.language
        },
        keyQuestions: sessionData.summary.keyQuestions,
        keyAnswers: keyAnswers,
        topics: sessionData.summary.topics
      };

      const imageUrls = await imageNotesGenerator.generateConversationNotesImage(
        conversationNotesContent,
        {
          width: 1200,
          height: 1600,
          format: 'png',
          quality: 1.0
        }
      );

      clearInterval(progressInterval);
      setScanProgress(100);
      await new Promise(resolve => setTimeout(resolve, 500));

      const filename = `BeyondMarks_LiveSession_${sessionData.metadata.fileName.replace(/\s+/g, '_')}`;
      await imageNotesGenerator.downloadImagesAsZip(imageUrls, filename);

      setIsScanning(false);
      setLoading(false);

    } catch (e: any) {
      console.error('Conversation notes error:', e);
      alert(`Error generating notes: ${e.message}`);
      setIsScanning(false);
      setLoading(false);
    }
  };

  // Legacy PDF function - no longer used, replaced by image generation
  const generateAndDownloadPDF_DEPRECATED = async (data: any) => {
    const { jsPDF } = await import('jspdf');
    const html2canvas = (await import('html2canvas')).default;

    // Create temporary container
    const tempContainer = document.createElement('div');
    tempContainer.style.position = 'fixed';
    tempContainer.style.left = '-9999px';
    tempContainer.style.top = '0';
    tempContainer.style.width = '794px';
    tempContainer.style.minHeight = '1123px';
    tempContainer.style.backgroundColor = '#ffffff';
    tempContainer.style.fontFamily = 'Inter, sans-serif';

    // Build HTML content
    tempContainer.innerHTML = `
      <div style="width: 794px; min-height: 1123px; background: white; display: flex; flex-direction: column;">
        <!-- Header -->
        <div style="background: linear-gradient(to right, #4f46e5, #9333ea); color: white; padding: 40px; position: relative;">
          <div style="position: relative; z-index: 10;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
              <div>
                <div style="font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 12px; color: #c7d2fe;">
                  BEYOND MARKS INTELLIGENCE
                </div>
                <h1 style="font-size: 48px; font-weight: 900; text-transform: uppercase; margin-bottom: 12px; line-height: 1.2;">
                  ${data.content.mainTopic || 'Professional Notes'}
                </h1>
                ${data.content.subtitle ? `<p style="font-size: 16px; color: #e0e7ff;">${data.content.subtitle}</p>` : ''}
              </div>
              <div style="background: rgba(255,255,255,0.2); border-radius: 12px; padding: 12px; border: 1px solid rgba(255,255,255,0.3);">
                <img src="/bm-ai-logo.png" style="width: 60px; height: 60px; object-fit: contain;" />
              </div>
            </div>
          </div>
        </div>

        <!-- Content -->
        <div style="padding: 48px; flex: 1;">
          <!-- Core Concepts -->
          <div style="background: white; border-radius: 16px; padding: 32px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); border-left: 8px solid #4f46e5; margin-bottom: 32px;">
            <h2 style="font-size: 24px; font-weight: 900; margin-bottom: 24px; text-transform: uppercase;">CORE CONCEPTS</h2>
            ${data.content.keyPoints.map((point: any) => `
              <div style="margin-bottom: 24px; padding: 16px; background: rgba(79, 70, 229, 0.05); border-radius: 12px;">
                <div style="display: flex; gap: 16px;">
                  <div style="font-size: 32px;">${point.emoji || '💡'}</div>
                  <div style="flex: 1;">
                    <h4 style="font-size: 18px; font-weight: 900; margin-bottom: 12px;">${point.title}</h4>
                    <div style="font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${point.explanation.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>').replace(/`(.*?)`/g, '<code style="background: #f1f5f9; padding: 2px 6px; border-radius: 4px;">$1</code>')}</div>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>

          ${data.content.detailBoxes && data.content.detailBoxes.length > 0 ? `
          <div style="background: white; border-radius: 16px; padding: 32px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); border-left: 8px solid #10b981; margin-bottom: 32px;">
            <h2 style="font-size: 24px; font-weight: 900; margin-bottom: 24px; text-transform: uppercase;">KEY FORMULAS</h2>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
              ${data.content.detailBoxes.map((box: any) => `
                <div style="background: rgba(16, 185, 129, 0.05); padding: 24px; border-radius: 12px; border: 2px solid rgba(16, 185, 129, 0.2);">
                  <div style="font-size: 24px; margin-bottom: 12px;">${box.emoji || '📐'}</div>
                  <h4 style="font-size: 16px; font-weight: 900; margin-bottom: 12px;">${box.title}</h4>
                  <div style="font-size: 14px; white-space: pre-wrap;">${box.content}</div>
                </div>
              `).join('')}
            </div>
          </div>
          ` : ''}
        </div>

        <!-- Footer -->
        <div style="padding: 24px 48px; border-top: 2px solid #e2e8f0; background: #f8fafc; display: flex; justify-content: space-between; font-size: 12px; font-weight: bold; text-transform: uppercase;">
          <span>AI-Powered Study Notes</span>
          <span>© ${new Date().getFullYear()} Beyond Marks AI</span>
        </div>
      </div>
    `;

    document.body.appendChild(tempContainer);
    await new Promise(resolve => setTimeout(resolve, 200));

    const contentHeight = Math.max(tempContainer.scrollHeight, 1123);
    const pageHeightPx = 1123;

    const canvas = await html2canvas(tempContainer, {
      scale: 3,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
      width: 794,
      height: contentHeight,
    });

    document.body.removeChild(tempContainer);

    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = 210;
    const pdfHeight = 297;
    const totalPages = Math.ceil(contentHeight / pageHeightPx);

    for (let page = 0; page < totalPages; page++) {
      if (page > 0) pdf.addPage();

      const sourceY = page * pageHeightPx * 3;
      const sourceHeight = Math.min(pageHeightPx * 3, (contentHeight * 3) - sourceY);

      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = 794 * 3;
      pageCanvas.height = sourceHeight;

      const ctx = pageCanvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(canvas, 0, sourceY, 794 * 3, sourceHeight, 0, 0, 794 * 3, sourceHeight);
        const pageImgData = pageCanvas.toDataURL('image/png', 1.0);
        const imgHeightMm = (sourceHeight / (794 * 3)) * pdfWidth * (297 / 210);
        pdf.addImage(pageImgData, 'PNG', 0, 0, pdfWidth, Math.min(imgHeightMm, pdfHeight));
      }
    }

    pdf.save(`StudyBuddy_Notes_${data.content.mainTopic?.replace(/\s+/g, '_') || 'Session'}.pdf`);
  };

  const t = THEMES[theme];

  if (authLoading) return <div className="min-h-screen bg-[#0b0b0b] flex items-center justify-center"><Loader2 className="animate-spin text-indigo-500" /></div>;
  if (!user) return <AuthPage onAuthSuccess={setUser} />;

  return (
    <div className={`min-h-screen font-['Inter'] ${t.bg} ${t.text} flex overflow-hidden transition-colors duration-300 selection:bg-indigo-500/30`}>

      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[900px] h-[900px] rounded-full bg-indigo-500/5 blur-[150px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[700px] h-[700px] rounded-full bg-blue-500/5 blur-[120px]" />
      </div>

      {/* SIDEBAR */}
      <aside className={`w-20 lg:w-24 flex-shrink-0 ${t.sidebar} border-r ${t.border} flex flex-col items-center py-8 z-50 transition-all duration-300 relative`}>
        <div className="mb-10 cursor-pointer hover:scale-105 transition-transform" onClick={clearApp}>
          <img src="/bm-ai-logo.png" alt="BM AI" className="w-14 h-14 object-contain drop-shadow-lg" />
        </div>

        <nav className="flex-1 flex flex-col gap-6 w-full px-4">
          {/* Library - Always Available */}
          <SidebarItem
            icon={LibraryIcon}
            label="Library"
            active={showLibrary}
            onClick={() => setShowLibrary(!showLibrary)}
            theme={theme}
          />

          {file ? (
            <>
              <SidebarItem
                icon={LayoutGrid}
                label="View"
                active={mode === AnalysisMode.IDLE}
                onClick={() => setMode(AnalysisMode.IDLE)}
                theme={theme}
              />
              <SidebarItem
                icon={Mic}
                label="Tutor"
                active={mode === AnalysisMode.LIVE}
                onClick={() => setMode(mode === AnalysisMode.LIVE ? AnalysisMode.IDLE : AnalysisMode.LIVE)}
                theme={theme}
                notification={mode === AnalysisMode.LIVE}
              />
              <SidebarItem
                icon={BrainCircuit}
                label="Socratic"
                active={mode === AnalysisMode.SOCRATIC}
                onClick={() => setMode(mode === AnalysisMode.SOCRATIC ? AnalysisMode.IDLE : AnalysisMode.SOCRATIC)}
                theme={theme}
              />
              <SidebarItem
                icon={BookOpen}
                label="Notes"
                active={false}
                onClick={handleGenerateNotes}
                theme={theme}
              />
            </>
          ) : (
            <div className="w-full aspect-square rounded-2xl border border-dashed border-slate-700 flex items-center justify-center text-slate-600 animate-pulse">
              <Upload size={20} />
            </div>
          )}
        </nav>

        <div className="mt-auto items-center">
          <button onClick={toggleTheme} className="p-3 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition-colors">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col relative overflow-hidden">

        {/* HEADER */}
        <header className="absolute top-0 left-0 right-0 h-20 px-8 flex items-center justify-between z-40 pointer-events-none">
          <div className="pointer-events-auto"></div>
          <div className="pointer-events-auto flex items-center gap-5">
            {file && (
              <button onClick={clearApp} className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all text-xs font-bold uppercase tracking-widest backdrop-blur-md">
                <ArrowLeft size={12} /> Close File
              </button>
            )}
            <div className="flex items-center gap-3 pl-6 border-l border-white/5">
              <div className="text-right hidden md:block">
                <p className="text-sm font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400 uppercase tracking-tight">
                  {user.displayName || 'Student'}
                </p>
                <p className="text-[9px] font-bold text-indigo-400 uppercase tracking-[0.2em] opacity-80">
                  Pro Scholar
                </p>
              </div>
              <div className="relative group cursor-pointer" onClick={handleLogout}>
                <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 p-[2px] shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-all">
                  <div className="w-full h-full rounded-full bg-black flex items-center justify-center text-white font-bold text-sm">
                    {user.displayName?.charAt(0) || 'U'}
                  </div>
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#0b0b0b]" />
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 flex relative">
          {!file ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 z-10">
              <div className="max-w-2xl w-full text-center animate-in fade-in zoom-in duration-500 flex flex-col items-center">
                <div className="mb-6 relative group">
                  <img src="/bm-ai-logo.png" alt="Beyond Marks Logo" className="relative w-36 h-36 object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-500" />
                </div>

                <h1 className="text-7xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-700 pb-2 drop-shadow-2xl mb-4">
                  Beyond Marks.
                </h1>
                <p className="text-xl text-slate-500 font-medium tracking-wide mb-12">Professional AI Study Companion</p>
                <div className="w-full p-1 rounded-[2rem] bg-gradient-to-b from-slate-800 to-slate-950 border border-slate-800 shadow-2xl backdrop-blur-sm">
                  <FileUploader onFileSelect={setFile} onPageChange={handlePageChange} selectedFile={file} onClear={clearApp} theme={theme} />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex relative w-full h-full pt-16">

              {/* DOCUMENT PREVIEW */}
              <div className={`flex-1 flex flex-col h-full relative transition-all duration-500 ${mode === AnalysisMode.SOCRATIC ? 'mr-[400px] hidden lg:flex' : ''}`}>
                <div className="flex-1 overflow-auto custom-scrollbar flex items-center justify-center py-10 px-32 pb-32 relative">
                  <img
                    src={file.previewUrl || `data:${file.type};base64,${file.base64}`}
                    className="max-h-[85vh] h-full w-auto object-contain rounded-lg shadow-2xl border border-white/5"
                    alt="Document"
                  />

                  {/* ANALYZING OVERLAY */}
                  {isScanning && <AnalyzingOverlay scanProgress={scanProgress} />}
                </div>
                {file.totalPages > 1 && (
                  <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-6 px-6 py-3 bg-[#1a1a1a]/90 backdrop-blur-xl rounded-full border border-white/10 shadow-2xl z-30">
                    <button onClick={() => handlePageChange(file.currentPage - 1)} disabled={file.currentPage <= 1} className="p-2 hover:bg-white/10 rounded-full disabled:opacity-30 transition-all text-white"><ChevronLeft size={20} /></button>
                    <span className="text-xs font-black text-slate-300 tabular-nums tracking-widest">{file.currentPage} / {file.totalPages}</span>
                    <button onClick={() => handlePageChange(file.currentPage + 1)} disabled={file.currentPage >= file.totalPages} className="p-2 hover:bg-white/10 rounded-full disabled:opacity-30 transition-all text-white"><ChevronRight size={20} /></button>
                  </div>
                )}
              </div>

              {/* SIDE PANEL */}
              {(mode === AnalysisMode.SOCRATIC || mode === AnalysisMode.NOTE) && (
                <div className={`absolute inset-y-0 right-0 w-full md:w-[400px] ${t.sidebar} border-l ${t.border} flex flex-col shadow-2xl z-40 animate-in slide-in-from-right overflow-hidden`}>

                  {/* HEADER WITH LANGUAGE SELECTOR */}
                  <div className="h-16 flex items-center justify-between px-6 border-b border-white/5 shrink-0 bg-black/10 backdrop-blur-md z-10">
                    <div className="flex items-center gap-3">
                      <span className="font-black uppercase tracking-widest text-xs text-indigo-400">
                        {mode === AnalysisMode.SOCRATIC ? 'Socratic Mentor' : 'Doubt Solver'}
                      </span>
                      {/* Language Dropdown */}
                      <div className="relative group">
                        <select
                          value={language}
                          onChange={(e) => setLanguage(e.target.value)}
                          className="appearance-none bg-white/5 hover:bg-white/10 text-[10px] font-bold text-slate-300 uppercase tracking-wider py-1 pl-2 pr-6 rounded-md outline-none cursor-pointer transition-colors border border-white/5 focus:border-indigo-500/50"
                        >
                          <option value="English" className="bg-slate-900 text-white">English</option>
                          <option value="Hinglish" className="bg-slate-900 text-white">Hinglish</option>
                          <option value="Hindi" className="bg-slate-900 text-white">Hindi</option>
                          <option value="Spanish" className="bg-slate-900 text-white">Spanish</option>
                          <option value="French" className="bg-slate-900 text-white">French</option>
                        </select>
                        <Globe size={10} className="absolute right-2 top-1.5 text-slate-500 pointer-events-none" />
                      </div>
                    </div>
                    <button onClick={() => setMode(AnalysisMode.IDLE)} className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors"><X size={16} /></button>
                  </div>

                  {/* SCROLLABLE CONTENT */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar scroll-smooth">
                    {mode === AnalysisMode.SOCRATIC ? (
                      <>
                        {socraticHistory.map((m, i) => (
                          <div key={i} className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm animate-in fade-in slide-in-from-bottom-2 ${m.role === 'user' ? 'bg-indigo-600 text-white ml-8 rounded-br-none' : 'bg-white/5 border border-white/5 mr-8 rounded-bl-none text-slate-200'}`}>
                            {m.text}
                          </div>
                        ))}
                        {!socraticHistory.length && (
                          <div className="flex flex-col items-center justify-center h-full text-center opacity-40 space-y-4">
                            <BrainCircuit size={48} className="text-indigo-400" />
                            <div className="space-y-1">
                              <p className="font-bold text-sm text-slate-300">Start Socratic Session</p>
                              <p className="text-xs text-slate-500 max-w-[200px] mx-auto">Choose a topic and I will help you master it through questions.</p>
                            </div>
                          </div>
                        )}
                        <div ref={socraticEndRef} />
                      </>
                    ) : (
                      <div className="prose dark:prose-invert text-sm leading-relaxed text-slate-200 max-w-none">
                        {generatedNotes ? (
                          <div className="bg-white/5 p-6 rounded-xl border border-white/10 shadow-inner space-y-4">
                            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/10">
                              <BookOpen size={20} className="text-emerald-400" />
                              <h3 className="font-bold text-base text-white">Notes Generated! ✨</h3>
                            </div>
                            <div className="space-y-3 text-slate-300 text-xs">
                              <p className="flex items-start gap-2">
                                <span className="text-emerald-400 mt-0.5">✓</span>
                                <span>Your professional notes canvas is ready!</span>
                              </p>
                              <p className="flex items-start gap-2">
                                <span className="text-emerald-400 mt-0.5">✓</span>
                                <span>Click below to view and download as PDF.</span>
                              </p>
                              <button
                                onClick={() => setShowNotesModal(true)}
                                className="w-full mt-4 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-lg transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-emerald-500/30 flex items-center justify-center gap-2 text-sm"
                              >
                                <FileText size={16} />
                                <span>View Notes Canvas</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center h-full text-center opacity-40 space-y-4">
                            <img src="/bm-ai-logo.png" alt="BM AI" className="w-16 h-16 object-contain opacity-50 drop-shadow-lg mb-2" />
                            <div className="space-y-1">
                              <p className="font-bold text-sm text-slate-300">Generate Study Notes</p>
                              <p className="text-xs text-slate-500 max-w-[200px] mx-auto">Click the button below to automatically generate professional notes from this page.</p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* FIXED INPUT AREA */}
                  <div className="p-4 border-t border-white/5 bg-[#0B0F19]/50 backdrop-blur-md shrink-0">
                    {mode === AnalysisMode.NOTE ? (
                      <button
                        onClick={handleGenerateNotes}
                        disabled={loading}
                        className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/30 flex items-center justify-center gap-2"
                      >
                        {loading ? (
                          <>
                            <Loader2 size={20} className="animate-spin" />
                            <span>Generating Notes...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles size={20} />
                            <span>Generate Professional Notes</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <div className="flex gap-2 items-center bg-white/5 border border-white/10 rounded-xl px-2 py-1 focus-within:ring-1 focus-within:ring-indigo-500/50 transition-all">
                        <input
                          value={socraticHistory.length ? socraticInput : socraticTopic}
                          onChange={e => (socraticHistory.length ? setSocraticInput : setSocraticTopic)(e.target.value)}
                          placeholder={!socraticHistory.length ? "Enter detailed topic..." : "Type your answer..."}
                          className="flex-1 bg-transparent px-2 py-3 outline-none text-sm text-white placeholder:text-slate-600"
                          onKeyDown={e => e.key === 'Enter' && (socraticHistory.length ? handleSocraticReply() : handleSocraticStart())}
                        />
                        <button
                          onClick={socraticHistory.length ? handleSocraticReply : handleSocraticStart}
                          disabled={loading}
                          className="p-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/20"
                        >
                          {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* LIVE SESSION OVERLAY - AUTO START & CLOSE HANDLER */}
      {(mode === AnalysisMode.LIVE) && file && (
        <LiveSession
          file={file}
          initialLanguage={language}
          onPageChangeRequested={handlePageChange}
          onTranscriptionUpdate={() => { }}
          theme={theme}
          onClose={() => setMode(AnalysisMode.IDLE)}
          onGenerateNotes={handleGenerateConversationNotes}
        />
      )}

      {/* PROFESSIONAL NOTES MODAL */}
      {showNotesModal && professionalData && (
        <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="relative w-full max-w-6xl h-[95vh] bg-slate-900 rounded-2xl shadow-2xl flex flex-col">
            <div className="absolute top-4 right-4 z-50">
              <button
                onClick={() => setShowNotesModal(false)}
                className="p-3 bg-red-500/20 hover:bg-red-500 border border-red-500/30 text-red-500 hover:text-white rounded-full transition-all shadow-lg"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overflow-x-hidden p-8 custom-scrollbar">
              <ProfessionalNotes structuredData={professionalData.content} theme={theme} onDownload={() => { }} />
            </div>
          </div>
        </div>
      )}

      {/* LIBRARY OVERLAY */}
      {showLibrary && (
        <Library
          onBookSelect={handleLibraryBookSelect}
          onClose={() => setShowLibrary(false)}
          theme={theme}
        />
      )}
    </div>
  );
};

const SidebarItem = ({ icon: Icon, label, active, onClick, theme, notification }: any) => (
  <button
    onClick={onClick}
    className={`group relative w-12 h-12 flex items-center justify-center rounded-xl transition-all duration-300 ${active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25' : 'text-slate-500 hover:bg-white/10 hover:text-white'}`}
  >
    <Icon size={20} className={`transition-transform duration-300 ${active ? 'scale-110' : 'group-hover:scale-110'}`} />
    {notification && <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse border border-[#111]" />}
    <div className="absolute left-14 px-3 py-1.5 bg-[#1a1a1a] text-white text-[10px] font-bold uppercase tracking-widest rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-white/10 shadow-xl z-50 translate-x-2 group-hover:translate-x-0">
      {label}
    </div>
  </button>
);

export default App;
