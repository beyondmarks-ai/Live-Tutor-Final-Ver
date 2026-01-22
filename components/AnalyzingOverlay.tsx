import React from 'react';
import { Sparkles } from 'lucide-react';

interface AnalyzingOverlayProps {
    scanProgress: number;
}

export const AnalyzingOverlay: React.FC<AnalyzingOverlayProps> = ({ scanProgress }) => {
    return (
        <div className="absolute inset-0 flex items-center justify-center z-50 overflow-hidden rounded-xl">
            {/* Deep Atmospheric Backdrop */}
            <div className="absolute inset-0 bg-[#020617]/95 backdrop-blur-[20px]" />

            {/* Ambient Moving Light Orbs */}
            <div className="absolute inset-0 overflow-hidden opacity-40">
                <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-blue-600/30 rounded-full blur-[120px] animate-pulse" style={{ animationDuration: '8s' }} />
                <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple-600/30 rounded-full blur-[120px] animate-pulse" style={{ animationDuration: '10s', animationDelay: '1s' }} />
            </div>

            {/* Main Content Container */}
            <div className="relative z-10 flex flex-col items-center justify-center p-12 w-full max-w-2xl">

                {/* CENTERPIECE: The "Gemini Star" */}
                <div className="relative w-48 h-48 mb-12 flex items-center justify-center">
                    {/* Rotating Star Gradients - The "Halo" */}
                    <div className="absolute inset-0 animate-spin-slow" style={{ animationDuration: '12s' }}>
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-full bg-gradient-to-b from-transparent via-blue-400 to-transparent opacity-50 blur-sm" />
                        <div className="absolute top-1/2 left-0 -translate-y-1/2 h-1 w-full bg-gradient-to-r from-transparent via-purple-400 to-transparent opacity-50 blur-sm" />
                    </div>

                    {/* Inner Glowing Core */}
                    <div className="relative z-10">
                        <div className="absolute inset-0 bg-white/20 blur-2xl rounded-full scale-150 animate-pulse-slow" />
                        <Sparkles strokeWidth={1} className="w-24 h-24 text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.8)] animate-float-slow" />
                    </div>

                    {/* Orbiting Particle Ring */}
                    <svg className="absolute inset-0 w-full h-full animate-spin-slower opacity-60" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="48" fill="none" stroke="url(#gradient)" strokeWidth="0.5" strokeDasharray="4 6" />
                        <defs>
                            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#60A5FA" stopOpacity="0" />
                                <stop offset="50%" stopColor="#A855F7" />
                                <stop offset="100%" stopColor="#EC4899" stopOpacity="0" />
                            </linearGradient>
                        </defs>
                    </svg>
                </div>

                {/* Text Content */}
                <div className="text-center space-y-2 mb-8 animate-fade-in-up">
                    <h3 className="text-4xl font-light text-transparent bg-clip-text bg-gradient-to-r from-blue-200 via-white to-purple-200 tracking-[0.2em] uppercase drop-shadow-sm">
                        Analyzing
                    </h3>
                    <p className="text-slate-400 font-light text-sm tracking-widest uppercase">
                        {scanProgress < 30 ? 'Reading Structure' :
                            scanProgress < 60 ? 'Synthesizing Concepts' :
                                scanProgress < 90 ? 'Formatting Professional PDF' :
                                    'Final Polish'}
                    </p>
                </div>

                {/* Ultra-Slim Progress Line */}
                <div className="w-full max-w-sm relative">
                    {/* Background Line */}
                    <div className="w-full h-[1px] bg-slate-800" />

                    {/* Active Progress Line with "Head" Glow */}
                    <div
                        className="absolute top-0 left-0 h-[1px] bg-gradient-to-r from-transparent via-blue-400 to-white transition-all duration-300 ease-out relative"
                        style={{ width: `${Math.min(scanProgress, 100)}%` }}
                    >
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white/20 rounded-full blur-md" />
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-1 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,1)]" />
                    </div>

                    {/* Percentage Text floating right */}
                    <div className="absolute top-4 right-0 text-xs font-mono text-slate-500">
                        {Math.round(scanProgress)}%
                    </div>
                </div>

            </div>

            {/* Custom Animations Logic */}
            <style>{`
        @keyframes spin-slow { 100% { transform: rotate(360deg); } }
        @keyframes spin-slower { 100% { transform: rotate(360deg); } }
        @keyframes float-slow { 
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        .animate-spin-slow { animation: spin-slow 8s linear infinite; }
        .animate-spin-slower { animation: spin-slower 20s linear infinite; }
        .animate-float-slow { animation: float-slow 4s ease-in-out infinite; }
        .animate-pulse-slow { animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
        .animate-fade-in-up { animation: fadeInUp 0.5s ease-out forwards; }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
        </div>
    );
};
