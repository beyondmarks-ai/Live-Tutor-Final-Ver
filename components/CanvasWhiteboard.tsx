import React, { useRef, useEffect, useState } from 'react';
import { Eraser, Download, Sparkles } from 'lucide-react';

interface WhiteboardItem {
    type: 'text' | 'heading' | 'formula' | 'diagram';
    content: string;
    x: number;
    y: number;
    color?: string;
    fontSize?: number;
}

interface CanvasWhiteboardProps {
    items: WhiteboardItem[];
    isDrawing: boolean;
}

export const CanvasWhiteboard: React.FC<CanvasWhiteboardProps> = ({ items, isDrawing }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });

    // Render items on canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Clear canvas
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw grid
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1;
        for (let x = 0; x < canvas.width; x += 40) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += 40) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }

        // Draw items
        items.forEach((item) => {
            ctx.fillStyle = item.color || '#e2e8f0';
            ctx.font = `${item.fontSize || 16}px 'Inter', sans-serif`;

            if (item.type === 'heading') {
                ctx.font = `bold ${item.fontSize || 24}px 'Inter', sans-serif`;
                ctx.fillStyle = '#818cf8';
            } else if (item.type === 'formula') {
                ctx.font = `italic ${item.fontSize || 18}px 'Georgia', serif`;
                ctx.fillStyle = '#fbbf24';
            }

            // Word wrap for long text
            const words = item.content.split(' ');
            let line = '';
            let y = item.y;
            const maxWidth = canvas.width - item.x - 20;
            const lineHeight = (item.fontSize || 16) * 1.5;

            words.forEach((word) => {
                const testLine = line + word + ' ';
                const metrics = ctx.measureText(testLine);
                if (metrics.width > maxWidth && line.length > 0) {
                    ctx.fillText(line, item.x, y);
                    line = word + ' ';
                    y += lineHeight;
                } else {
                    line = testLine;
                }
            });
            ctx.fillText(line, item.x, y);
        });
    }, [items]);

    const handleDownload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const link = document.createElement('a');
        link.download = `whiteboard_${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    };

    const handleClear = () => {
        // This would need to be handled by parent component
        console.log('Clear requested');
    };

    return (
        <div className="flex flex-col gap-4 h-full">
            {/* Controls */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    {isDrawing && (
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white rounded-full animate-pulse">
                            <Sparkles size={14} />
                            <span className="text-xs font-bold">AI Writing...</span>
                        </div>
                    )}
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handleClear}
                        className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg flex items-center gap-2 transition-colors"
                    >
                        <Eraser size={16} />
                        <span className="text-sm font-bold">Clear</span>
                    </button>
                    <button
                        onClick={handleDownload}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg flex items-center gap-2 transition-colors"
                    >
                        <Download size={16} />
                        <span className="text-sm font-bold">Download</span>
                    </button>
                </div>
            </div>

            {/* Canvas */}
            <div className="flex-1 bg-slate-900 rounded-xl border-2 border-slate-800 overflow-hidden shadow-2xl">
                <canvas
                    ref={canvasRef}
                    width={canvasSize.width}
                    height={canvasSize.height}
                    className="w-full h-full"
                    style={{ imageRendering: 'crisp-edges' }}
                />
            </div>

            {/* Stats */}
            <div className="text-xs text-slate-500 font-mono">
                Items on board: {items.length}
            </div>
        </div>
    );
};
