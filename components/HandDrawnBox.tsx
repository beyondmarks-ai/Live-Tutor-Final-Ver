import React, { useEffect, useRef } from 'react';
import rough from 'roughjs';

interface HandDrawnBoxProps {
    children: React.ReactNode;
    variant?: 'header' | 'concept' | 'formula' | 'illustration';
    className?: string;
}

export const HandDrawnBox: React.FC<HandDrawnBoxProps> = ({
    children,
    variant = 'concept',
    className = ''
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!canvasRef.current || !containerRef.current) return;

        const canvas = canvasRef.current;
        const container = containerRef.current;
        const rc = rough.canvas(canvas);

        // Set canvas size to match container
        const width = container.offsetWidth;
        const height = container.offsetHeight;
        canvas.width = width;
        canvas.height = height;

        // Style configurations for different variants
        const styles = {
            header: {
                fill: '#1e293b',
                fillStyle: 'solid',
                stroke: '#334155',
                strokeWidth: 3,
                roughness: 1.5,
                bowing: 2
            },
            concept: {
                fill: '#ffffff',
                fillStyle: 'solid',
                stroke: '#6366f1',
                strokeWidth: 2,
                roughness: 1.2,
                bowing: 1.5
            },
            formula: {
                fill: '#f8fafc',
                fillStyle: 'hachure',
                stroke: '#10b981',
                strokeWidth: 2,
                roughness: 1,
                bowing: 1
            },
            illustration: {
                fill: '#faf5ff',
                fillStyle: 'zigzag',
                stroke: '#a855f7',
                strokeWidth: 2,
                roughness: 1.3,
                bowing: 2
            }
        };

        const style = styles[variant];

        // Draw hand-drawn rectangle
        rc.rectangle(5, 5, width - 10, height - 10, {
            fill: style.fill,
            fillStyle: style.fillStyle as any,
            stroke: style.stroke,
            strokeWidth: style.strokeWidth,
            roughness: style.roughness,
            bowing: style.bowing,
        });

    }, [variant]);

    return (
        <div ref={containerRef} className={`relative ${className}`}>
            <canvas
                ref={canvasRef}
                className="absolute inset-0 pointer-events-none"
                style={{ width: '100%', height: '100%' }}
            />
            <div className="relative z-10 p-6">
                {children}
            </div>
        </div>
    );
};
