
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Mic, MicOff, X, AlertCircle, Settings, PhoneOff, Check, ChevronDown, FileText } from 'lucide-react';
import { GoogleGenAI, LiveServerMessage, Modality, ThinkingLevel } from '@google/genai';
import { UploadedFile } from '../types';
import { encode, decode, decodeAudioData } from '../services/geminiService';
import { conversationMemory } from '../services/conversationMemory';
import { liveConnectionManager } from '../services/liveConnectionManager';

interface LiveSessionProps {
  file: UploadedFile;
  initialLanguage: string;
  theme?: 'light' | 'dark';
  onTranscriptionUpdate?: (text: string) => void;
  onPageChangeRequested?: (newPage: number) => void;
  onClose: () => void;
  onGenerateNotes?: (sessionId: string) => void;
}

const VOICES = [
  { id: 'Fenrir', label: 'Fenrir (Deep Male)' },
  { id: 'Charon', label: 'Charon (Male)' },
  { id: 'Puck', label: 'Puck (Neutral)' },
  { id: 'Kore', label: 'Kore (Female)' },
  { id: 'Aoede', label: 'Aoede (Female)' }
];

const LANGUAGES = [
  'English',
  'Hinglish',
  'Hindi',
  'Spanish',
  'French'
];

export const LiveSession: React.FC<LiveSessionProps> = ({ file, initialLanguage, onClose, onGenerateNotes }) => {
  const [status, setStatus] = useState<'connecting' | 'listening' | 'speaking'>('connecting');
  const [error, setError] = useState<string | null>(null);

  const [showSettings, setShowSettings] = useState(false);
  const [voice, setVoice] = useState('Puck');
  const [language, setLanguage] = useState(initialLanguage || 'Hinglish');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [conversationCount, setConversationCount] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number>(0);
  const streamRef = useRef<MediaStream | null>(null);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const startTimeRef = useRef(0);
  const tickRef = useRef(0);
  const isMutedRef = useRef(false); // Ref to track mute state for audio processor
  const recorderCtxRef = useRef<AudioContext | null>(null); // Ref for recorder audio context
  const processorRef = useRef<ScriptProcessorNode | null>(null); // Ref for audio processor

  // --- VISUALIZER ---
  const visualize = () => {
    if (!canvasRef.current || !analyserRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const analyser = analyserRef.current;
    analyser.fftSize = 2048;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationFrameRef.current = requestAnimationFrame(draw);
      analyser.getByteTimeDomainData(dataArray);
      tickRef.current += 0.05;

      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        const x = dataArray[i] - 128;
        sum += x * x;
      }
      const rms = Math.sqrt(sum / bufferLength);
      const activeAmp = Math.min(rms * 5, height / 2.2);

      const lines = [
        { color: '#818cf8', speed: 0.8, phase: 0 },
        { color: '#c084fc', speed: 1.2, phase: 2 },
        { color: '#f472b6', speed: 1.6, phase: 4 }
      ];

      lines.forEach((line) => {
        ctx.beginPath();
        ctx.lineWidth = 3;
        ctx.strokeStyle = line.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = line.color;

        let x = 0;
        const sliceWidth = width * 1.0 / bufferLength;

        for (let i = 0; i < bufferLength; i += 8) {
          const v = dataArray[i] / 128.0;
          const yOffset = v - 1;
          const sine = Math.sin((i / 50) + tickRef.current * line.speed + line.phase);
          const y = (height / 2) + (yOffset * activeAmp * 3.5) + (sine * (activeAmp > 5 ? 3 : 10));

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          x += sliceWidth * 8;
        }
        ctx.stroke();
      });
    };
    draw();
  };

  const cleanup = useCallback(() => {
    console.log('🧹 Cleaning up Live Session...');

    // Disconnect and clear processor
    if (processorRef.current) {
      processorRef.current.onaudioprocess = null;
      processorRef.current.disconnect();
      processorRef.current = null;
    }

    // Close recorder context
    if (recorderCtxRef.current) {
      recorderCtxRef.current.close();
      recorderCtxRef.current = null;
    }

    if (sessionPromiseRef.current) sessionPromiseRef.current.then(s => s.close());
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    if (audioContextRef.current) audioContextRef.current.close();
    cancelAnimationFrame(animationFrameRef.current);
    startTimeRef.current = 0;

    // End conversation session
    if (sessionId) {
      conversationMemory.endSession();
    }
  }, [sessionId]);

  const handleClose = () => {
    cleanup();
    onClose();
  };

  const handleGenerateNotesFromSession = () => {
    if (sessionId && onGenerateNotes) {
      onGenerateNotes(sessionId);
    }
  };

  useEffect(() => {
    let mounted = true;
    cleanup();

    const init = async () => {
      try {
        setStatus('connecting');
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioContextClass({ sampleRate: 24000 });
        audioContextRef.current = ctx;
        const analyser = ctx.createAnalyser();
        analyser.smoothingTimeConstant = 0.6;
        analyserRef.current = analyser;

        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;

        // MIC VISUAL STREAM
        const micSource = ctx.createMediaStreamSource(stream);
        micSource.connect(analyser); // Connect Mic to Analyser ONLY. NOT Destination.

        // MIC INPUT STREAM (For AI)
        const recorderCtx = new AudioContext({ sampleRate: 16000 });
        recorderCtxRef.current = recorderCtx;
        const recorderSource = recorderCtx.createMediaStreamSource(stream);
        const processor = recorderCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;
        recorderSource.connect(processor);
        processor.connect(recorderCtx.destination);

        visualize();

        // Start conversation memory session
        const newSessionId = conversationMemory.startSession(
          file.name,
          file.currentPage,
          language
        );
        setSessionId(newSessionId);

        const systemInstruction = `You are a professional tutor. CONTEXT: Student viewing Page ${file.currentPage}. LANGUAGE: ${language}. STYLE: Concise, encouraging.`;

        // Use PRE-ESTABLISHED WebSocket for INSTANT activation
        console.log('🎯 Activating pre-connected WebSocket...');
        const sessionPromise = liveConnectionManager.getReadyConnection(
          voice,
          language,
          systemInstruction,
          {
            onopen: () => {
              if (!mounted) return;
              console.log('✅ Live Tutor session activated!');
              setStatus('listening');
              let audioPacketCount = 0;
              processor.onaudioprocess = (e) => {
                // Don't send audio if muted - use ref to get current value
                if (isMutedRef.current) {
                  // Log every 100th blocked packet to avoid console spam
                  if (audioPacketCount % 100 === 0) {
                    console.log('🔇 Audio blocked (muted)');
                  }
                  audioPacketCount++;
                  return;
                }

                // Log every 100th sent packet to avoid console spam
                if (audioPacketCount % 100 === 0) {
                  console.log('🎤 Sending audio to AI...');
                }
                audioPacketCount++;

                const input = e.inputBuffer.getChannelData(0);
                const int16 = new Int16Array(input.length);
                for (let i = 0; i < input.length; i++) int16[i] = input[i] * 32768;
                sessionPromise.then(s => s.sendRealtimeInput({ media: { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' } }));
              };
              if (file.base64) sessionPromise.then(s => s.sendRealtimeInput({ media: { data: file.base64, mimeType: 'image/jpeg' } }));
            },
            onmessage: async (msg: LiveServerMessage) => {
              if (!mounted) return;

              // Track AI text responses in conversation memory
              const textContent = msg.serverContent?.modelTurn?.parts?.find(p => p.text)?.text;
              if (textContent) {
                conversationMemory.addTurn('ai', textContent);
                setConversationCount(prev => prev + 1);
              }

              const audioData = msg.serverContent?.modelTurn?.parts?.find(p => p.inlineData)?.inlineData?.data;
              if (audioData) {
                setStatus('speaking');
                const audioBuffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
                const source = ctx.createBufferSource();
                source.buffer = audioBuffer;

                // ECHO FIX: 
                // 1. Connect AI to Visualizer
                source.connect(analyser);
                // 2. Connect AI to Speakers directly (Parallel Path)
                source.connect(ctx.destination);

                // DO NOT connect analyser to destination, because Mic is also connected to analyser!

                const start = Math.max(ctx.currentTime, startTimeRef.current);
                source.start(start);
                startTimeRef.current = start + audioBuffer.duration;
                source.onended = () => { if (startTimeRef.current <= ctx.currentTime + 0.1) setStatus('listening'); };
              }
            },
            onclose: () => { if (mounted) cleanup(); },
            onerror: (e) => { if (mounted) setError(e.message || "Connection Error"); }
          }
        );
        sessionPromiseRef.current = sessionPromise;
      } catch (e: any) {
        if (mounted) setError(e.message || "Microphone Error");
      }
    };
    init();
    return () => { mounted = false; cleanup(); };
  }, [voice, language]);

  return (
    <>
      <div className="fixed right-6 top-1/2 -translate-y-1/2 z-[100] h-[70vh] animate-in slide-in-from-right-20 duration-500">
        <div className={`
                bg-[#0B0F19]/90 backdrop-blur-2xl 
                border ${error ? 'border-red-500/50' : 'border-white/10'} 
                shadow-2xl rounded-[3rem] p-3
                flex flex-col items-center justify-between
                h-full w-24 
                relative
                transition-all hover:border-indigo-500/30
            `}>
          <div className="flex flex-col gap-4 mt-2 z-20 shrink-0">
            {/* Mute/Unmute Microphone Button */}
            <button
              onClick={() => {
                const newMutedState = !isMuted;
                setIsMuted(newMutedState);
                isMutedRef.current = newMutedState; // Update ref for audio processor

                // Also enable/disable the actual microphone track
                if (streamRef.current) {
                  streamRef.current.getAudioTracks().forEach(track => {
                    track.enabled = !newMutedState;
                    console.log(`🎚️ Microphone track.enabled set to:`, track.enabled);
                  });
                }

                console.log(`🎤 Microphone ${newMutedState ? 'MUTED' : 'UNMUTED'} - isMutedRef.current:`, isMutedRef.current);
              }}
              className={`p-4 rounded-full transition-all ${isMuted ? 'bg-red-500/20 border-2 border-red-500 text-red-400' : 'bg-white/5 text-white/70 hover:text-white hover:bg-white/20'}`}
              title={isMuted ? "Unmute microphone" : "Mute microphone"}
            >
              {isMuted ? <MicOff size={22} /> : <Mic size={22} />}
            </button>

            <button onClick={() => setShowSettings(!showSettings)} className={`p-4 rounded-full transition-all ${showSettings ? 'bg-indigo-600 text-white' : 'bg-white/5 text-white/50 hover:text-white hover:bg-white/20'}`}>
              <Settings size={22} className={showSettings ? "animate-spin-slow" : ""} />
            </button>
            {conversationCount > 0 && onGenerateNotes && (
              <button
                onClick={handleGenerateNotesFromSession}
                className="p-4 rounded-full bg-emerald-500/20 hover:bg-emerald-500 border border-emerald-500/30 text-emerald-400 hover:text-white transition-all relative group"
                title="Generate notes from this session"
              >
                <FileText size={22} />
                <span className="absolute -top-1 -right-1 bg-emerald-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {conversationCount}
                </span>
              </button>
            )}
          </div>
          <div className="flex-1 w-full my-4 relative flex items-center justify-center bg-transparent overflow-hidden rounded-full border border-white/5 shadow-inner">
            {error ? (
              <div className="rotate-90 text-[10px] text-red-400 font-bold whitespace-nowrap uppercase tracking-widest">{error}</div>
            ) : (
              <canvas ref={canvasRef} width={600} height={100} className="absolute opacity-90 -rotate-90 object-cover" style={{ height: '100px', width: '80vh' }} />
            )}
          </div>
          <div className="flex flex-col gap-3 mb-2 z-20 shrink-0">
            <button onClick={handleClose} className="w-14 h-14 rounded-full bg-red-500/20 hover:bg-red-600 border border-red-500/30 text-red-500 hover:text-white flex items-center justify-center transition-all shadow-lg hover:shadow-red-600/40">
              <PhoneOff size={24} />
            </button>
          </div>
          <div className="absolute bottom-24 right-28 bg-black/80 text-white text-[10px] font-black uppercase tracking-widest py-1 px-3 rounded-md backdrop-blur-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap">
            {isMuted ? 'MUTED' : status}
          </div>
        </div>
      </div>
      {showSettings && (
        <div className="fixed right-36 top-1/2 -translate-y-1/2 w-72 bg-[#111]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-6 z-[101] animate-in slide-in-from-right-10 fade-in duration-300">
          <div className="flex items-center justify-between mb-6">
            <span className="text-sm font-bold text-white uppercase tracking-widest">Session Settings</span>
            <button onClick={() => setShowSettings(false)} className="text-slate-500 hover:text-white"><X size={16} /></button>
          </div>
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400">AI Voice Model</label>
              <div className="grid gap-2">
                {VOICES.map(v => (
                  <button key={v.id} onClick={() => setVoice(v.id)} className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${voice === v.id ? 'bg-indigo-600 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'}`}>
                    {v.label}
                    {v.id === voice && <Check size={14} />}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400">Language</label>
              <div className="relative">
                <select value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white appearance-none focus:border-indigo-500 outline-none">
                  {LANGUAGES.map(l => <option key={l} value={l} className="bg-slate-900">{l}</option>)}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-3 text-slate-500 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
