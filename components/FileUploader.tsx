
import React, { useCallback, useState } from 'react';
import { Upload, FileText, Image as ImageIcon, X, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { UploadedFile } from '../types';
import { renderPdfToImage, getPdfInfo } from '../services/geminiService';

interface FileUploaderProps {
  onFileSelect: (file: UploadedFile) => void;
  onPageChange?: (newPage: number) => void;
  selectedFile: UploadedFile | null;
  onClear: () => void;
  theme?: 'light' | 'dark';
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelect, onPageChange, selectedFile, onClear, theme }) => {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      if (file.type === 'application/pdf') {
        const info = await getPdfInfo(file);
        const renderedBase64 = await renderPdfToImage(file, 1);
        onFileSelect({
          name: file.name,
          type: file.type,
          base64: renderedBase64,
          previewUrl: `data:image/jpeg;base64,${renderedBase64}`,
          currentPage: 1,
          totalPages: info.totalPages,
          rawFile: file
        });
      } else {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = (reader.result as string).split(',')[1];
          onFileSelect({
            name: file.name,
            type: file.type,
            base64: base64String,
            previewUrl: URL.createObjectURL(file),
            currentPage: 1,
            totalPages: 1
          });
        };
        reader.readAsDataURL(file);
      }
    } catch (err) {
      console.error("File processing error", err);
    } finally {
      setIsProcessing(false);
    }
  }, [onFileSelect]);

  const changePage = (dir: number) => {
    if (!selectedFile || !onPageChange) return;
    const next = selectedFile.currentPage + dir;
    if (next >= 1 && next <= selectedFile.totalPages) {
      onPageChange(next);
    }
  };

  if (isProcessing) {
    return (
      <div className="w-full h-40 md:h-64 border-2 border-dashed dark:border-slate-800 border-indigo-100 rounded-2xl dark:bg-slate-900/50 bg-indigo-50/20 flex flex-col items-center justify-center animate-pulse">
        <Loader2 className="animate-spin text-indigo-500 mb-3" size={24} />
        <p className="text-indigo-500 font-bold uppercase tracking-widest text-[9px]">Synthesizing</p>
      </div>
    );
  }

  if (selectedFile) {
    return (
      <div className="relative group w-full mx-auto border dark:border-slate-800 border-slate-100 rounded-2xl overflow-hidden dark:bg-slate-900 bg-white shadow-lg transition-all">
        <button onClick={onClear} className="absolute top-3 right-3 z-20 p-2 bg-red-500 text-white rounded-lg shadow-md hover:bg-red-600 transition-all active:scale-90" aria-label="Remove File">
          <X size={16} />
        </button>
        
        <div className="aspect-[3/4] sm:aspect-[4/5] flex items-center justify-center dark:bg-slate-950 bg-slate-100 overflow-hidden relative">
          {/* Higher contrast for book text visibility */}
          <img 
            src={selectedFile.previewUrl} 
            alt="Page Content" 
            className="w-full h-full object-contain dark:brightness-110" 
          />
          
          {selectedFile.totalPages > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 dark:bg-slate-900/90 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-lg border dark:border-slate-800 border-indigo-50">
              <button onClick={() => changePage(-1)} disabled={selectedFile.currentPage <= 1} className="p-1 dark:hover:bg-slate-800 hover:bg-indigo-50 rounded-lg disabled:opacity-20 transition-colors">
                <ChevronLeft size={20} className="text-indigo-500" />
              </button>
              <div className="text-[10px] font-black dark:text-slate-100 text-indigo-900 uppercase tracking-widest tabular-nums">
                {selectedFile.currentPage} <span className="text-slate-500 opacity-50">/</span> {selectedFile.totalPages}
              </div>
              <button onClick={() => changePage(1)} disabled={selectedFile.currentPage >= selectedFile.totalPages} className="p-1 dark:hover:bg-slate-800 hover:bg-indigo-50 rounded-lg disabled:opacity-20 transition-colors">
                <ChevronRight size={20} className="text-indigo-500" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <label className="flex flex-col items-center justify-center w-full h-40 md:h-56 border-2 border-dashed dark:border-slate-800 border-indigo-100 rounded-2xl cursor-pointer dark:bg-slate-900 bg-white dark:hover:bg-slate-800/50 hover:bg-indigo-50 transition-all group shadow-sm">
        <div className="flex flex-col items-center justify-center p-4 text-center">
          <div className="p-3 dark:bg-slate-800 bg-indigo-50 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-all mb-3 text-indigo-500">
            <Upload className="w-6 h-6 md:w-8 md:h-8" />
          </div>
          <p className="mb-0.5 text-sm font-black dark:text-slate-200 text-slate-800 tracking-tight uppercase">Upload Material</p>
          <p className="text-[8px] font-bold dark:text-slate-500 text-slate-400 uppercase tracking-widest">PDF or Images</p>
        </div>
        <input type="file" className="hidden" accept="image/*,application/pdf" onChange={handleFileChange} />
      </label>
    </div>
  );
};
