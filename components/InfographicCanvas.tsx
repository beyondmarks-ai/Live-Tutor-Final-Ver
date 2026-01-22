import React, { useRef, useEffect } from 'react';
import { Stage, Layer, Image as KonvaImage, Text, Rect, Group } from 'react-konva';
import useImage from 'use-image';
import { Download } from 'lucide-react';

interface InfographicCanvasProps {
    backgroundImageUrl: string;
    structuredData: any;
    onDownload?: () => void;
    theme?: 'light' | 'dark';
}

export const InfographicCanvas: React.FC<InfographicCanvasProps> = ({
    backgroundImageUrl,
    structuredData,
    onDownload,
    theme = 'dark'
}) => {
    const [bgImage] = useImage(backgroundImageUrl);
    const stageRef = useRef<any>(null);

    const canvasWidth = 900;
    const canvasHeight = 1600;

    // Download as image
    const handleDownload = () => {
        if (stageRef.current) {
            const uri = stageRef.current.toDataURL();
            const link = document.createElement('a');
            link.download = `StudyBuddy_Infographic_${structuredData.mainTopic.replace(/\s+/g, '_')}_${Date.now()}.png`;
            link.href = uri;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
        if (onDownload) onDownload();
    };

    return (
        <div className="relative">
            {/* Canvas */}
            <div className="rounded-2xl overflow-hidden border-4 dark:border-slate-700 border-slate-200 shadow-2xl bg-slate-100">
                <Stage width={canvasWidth} height={canvasHeight} ref={stageRef}>
                    <Layer>
                        {/* Background Image (AI-generated visuals) */}
                        {bgImage && (
                            <KonvaImage
                                image={bgImage}
                                width={canvasWidth}
                                height={canvasHeight}
                            />
                        )}

                        {/* Text Overlays (Perfect, crisp text) */}

                        {/* 1. MAIN TITLE */}
                        <Text
                            text={structuredData.mainTopic || 'Study Session'}
                            x={100}
                            y={80}
                            width={canvasWidth - 200}
                            fontSize={48}
                            fontFamily="'Arial Black', Arial, sans-serif"
                            fontStyle="bold"
                            fill="#1a1a1a"
                            align="center"
                            shadowColor="rgba(255, 255, 255, 0.8)"
                            shadowBlur={4}
                            shadowOffsetX={2}
                            shadowOffsetY={2}
                        />

                        {/* Subtitle */}
                        {structuredData.subtitle && (
                            <Text
                                text={structuredData.subtitle}
                                x={100}
                                y={140}
                                width={canvasWidth - 200}
                                fontSize={24}
                                fontFamily="Arial, sans-serif"
                                fill="#4a5568"
                                align="center"
                            />
                        )}

                        {/* 2. KEY POINTS SECTION (starts around y=500) */}
                        {structuredData.keyPoints?.map((point: any, idx: number) => {
                            const yPosition = 500 + (idx * 180);
                            return (
                                <Group key={idx}>
                                    {/* Point Title */}
                                    <Text
                                        text={`${idx + 1}. ${point.title}`}
                                        x={150}
                                        y={yPosition}
                                        width={canvasWidth - 200}
                                        fontSize={28}
                                        fontFamily="'Arial Black', Arial, sans-serif"
                                        fontStyle="bold"
                                        fill="#2d3748"
                                    />

                                    {/* Point Explanation */}
                                    <Text
                                        text={point.explanation}
                                        x={150}
                                        y={yPosition + 40}
                                        width={canvasWidth - 200}
                                        fontSize={18}
                                        fontFamily="Arial, sans-serif"
                                        fill="#4a5568"
                                        lineHeight={1.5}
                                    />
                                </Group>
                            );
                        })}

                        {/* 3. DETAIL BOXES SECTION (starts around y=1100) */}
                        {structuredData.detailBoxes?.map((box: any, idx: number) => {
                            const col = idx % 2;
                            const row = Math.floor(idx / 2);
                            const boxWidth = (canvasWidth - 150) / 2;
                            const boxHeight = 200;
                            const xPosition = 75 + (col * (boxWidth + 25));
                            const yPosition = 1100 + (row * (boxHeight + 25));

                            return (
                                <Group key={idx}>
                                    {/* Box Title */}
                                    <Text
                                        text={box.title}
                                        x={xPosition + 20}
                                        y={yPosition + 15}
                                        width={boxWidth - 40}
                                        fontSize={20}
                                        fontFamily="'Arial Black', Arial, sans-serif"
                                        fontStyle="bold"
                                        fill="#1a1a1a"
                                    />

                                    {/* Box Content */}
                                    <Text
                                        text={box.content}
                                        x={xPosition + 20}
                                        y={yPosition + 50}
                                        width={boxWidth - 40}
                                        fontSize={16}
                                        fontFamily="Arial, sans-serif"
                                        fill="#2d3748"
                                        lineHeight={1.4}
                                    />

                                    {/* Box Type Badge */}
                                    <Rect
                                        x={xPosition + 20}
                                        y={yPosition + boxHeight - 35}
                                        width={80}
                                        height={24}
                                        fill="#4f46e5"
                                        cornerRadius={4}
                                    />
                                    <Text
                                        text={box.type.toUpperCase()}
                                        x={xPosition + 20}
                                        y={yPosition + boxHeight - 31}
                                        width={80}
                                        fontSize={10}
                                        fontFamily="Arial, sans-serif"
                                        fontStyle="bold"
                                        fill="#ffffff"
                                        align="center"
                                    />
                                </Group>
                            );
                        })}
                    </Layer>
                </Stage>
            </div>

            {/* Download Button */}
            <button
                onClick={handleDownload}
                className="mt-4 w-full py-4 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all active:scale-95"
            >
                <Download size={18} />
                Download Infographic
            </button>
        </div>
    );
};
