import React, { useRef } from 'react';
import html2canvas from 'html2canvas';
import { Download } from 'lucide-react';

interface ProfessionalInfographicProps {
    backgroundImageUrl: string;
    structuredData: any;
    theme?: 'light' | 'dark';
    onDownload?: () => void;
}

export const ProfessionalInfographic: React.FC<ProfessionalInfographicProps> = ({
    backgroundImageUrl,
    structuredData,
    theme = 'dark',
    onDownload
}) => {
    const infographicRef = useRef<HTMLDivElement>(null);

    const handleDownload = async () => {
        if (!infographicRef.current) return;

        try {
            // Generate high-quality canvas from HTML
            const canvas = await html2canvas(infographicRef.current, {
                scale: 2, // Higher resolution
                useCORS: true,
                backgroundColor: null,
                logging: false,
                width: 1920,
                height: 1080
            });

            // Convert to image and download
            const image = canvas.toDataURL('image/png', 1.0);
            const link = document.createElement('a');
            link.download = `StudyBuddy_Infographic_${structuredData.mainTopic?.replace(/\s+/g, '_') || 'Notes'}_${Date.now()}.png`;
            link.href = image;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            if (onDownload) onDownload();
        } catch (error) {
            console.error('Failed to generate infographic:', error);
        }
    };

    return (
        <div className="space-y-4">
            {/* Infographic Container - 16:9 Landscape */}
            <div className="relative rounded-2xl overflow-hidden border-4 dark:border-slate-700 border-slate-200 shadow-2xl">
                <div
                    ref={infographicRef}
                    className="infographic-container"
                    style={{
                        width: '1920px',
                        height: '1080px',
                        backgroundImage: `url(${backgroundImageUrl})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        position: 'relative',
                        fontFamily: "'Arial', 'Helvetica', sans-serif"
                    }}
                >
                    {/* Title Section */}
                    <div
                        style={{
                            position: 'absolute',
                            top: '40px',
                            left: '60px',
                            right: '60px',
                            textAlign: 'center',
                            zIndex: 10
                        }}
                    >
                        <h1
                            style={{
                                fontSize: '56px',
                                fontWeight: '900',
                                color: '#1a1a1a',
                                textShadow: '3px 3px 6px rgba(255, 255, 255, 0.95), -2px -2px 4px rgba(255, 255, 255, 0.8)',
                                letterSpacing: '1px',
                                margin: 0,
                                padding: '12px 24px',
                                lineHeight: '1.2',
                                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.7), rgba(255, 255, 255, 0.5))',
                                borderRadius: '16px',
                                backdropFilter: 'blur(8px)'
                            }}
                        >
                            {structuredData.mainTopic || 'Study Session'}
                        </h1>
                        {structuredData.subtitle && (
                            <p
                                style={{
                                    fontSize: '24px',
                                    fontWeight: '600',
                                    color: '#4a5568',
                                    textShadow: '2px 2px 4px rgba(255, 255, 255, 0.9)',
                                    marginTop: '12px',
                                    background: 'rgba(255, 255, 255, 0.6)',
                                    padding: '8px 16px',
                                    borderRadius: '12px',
                                    display: 'inline-block'
                                }}
                            >
                                {structuredData.subtitle}
                            </p>
                        )}
                    </div>

                    {/* Hero Illustration Area - Left Side - Let AI visual show through */}
                    <div
                        style={{
                            position: 'absolute',
                            top: '160px',
                            left: '60px',
                            width: '800px',
                            height: '860px'
                        }}
                    />

                    {/* Key Points Section - Right Side */}
                    <div
                        style={{
                            position: 'absolute',
                            top: '160px',
                            right: '60px',
                            width: '940px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '16px',
                            zIndex: 10
                        }}
                    >
                        {structuredData.keyPoints?.slice(0, 3).map((point: any, idx: number) => (
                            <div
                                key={idx}
                                style={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.75)',
                                    borderRadius: '16px',
                                    padding: '16px 20px',
                                    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
                                    border: '2px solid rgba(79, 70, 229, 0.25)',
                                    backdropFilter: 'blur(10px)'
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                    <div
                                        style={{
                                            width: '36px',
                                            height: '36px',
                                            borderRadius: '50%',
                                            backgroundColor: 'rgba(79, 70, 229, 0.9)',
                                            color: 'white',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontWeight: '900',
                                            fontSize: '18px',
                                            flexShrink: 0,
                                            boxShadow: '0 2px 8px rgba(79, 70, 229, 0.4)'
                                        }}
                                    >
                                        {idx + 1}
                                    </div>

                                    <div style={{ flex: 1 }}>
                                        <h3
                                            style={{
                                                fontSize: '22px',
                                                fontWeight: '800',
                                                color: '#1a1a1a',
                                                margin: '0 0 6px 0',
                                                lineHeight: '1.3',
                                                textShadow: '1px 1px 2px rgba(255, 255, 255, 0.8)'
                                            }}
                                        >
                                            {point.title}
                                        </h3>

                                        <p
                                            style={{
                                                fontSize: '15px',
                                                fontWeight: '500',
                                                color: '#2d3748',
                                                margin: 0,
                                                lineHeight: '1.5',
                                                textShadow: '1px 1px 2px rgba(255, 255, 255, 0.6)'
                                            }}
                                        >
                                            {point.explanation}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Detail Boxes Section - Bottom, 4 in a row */}
                    <div
                        style={{
                            position: 'absolute',
                            bottom: '40px',
                            left: '60px',
                            right: '60px',
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr 1fr 1fr',
                            gap: '16px',
                            zIndex: 10
                        }}
                    >
                        {structuredData.detailBoxes?.slice(0, 4).map((box: any, idx: number) => (
                            <div
                                key={idx}
                                style={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.7)',
                                    borderRadius: '14px',
                                    padding: '14px',
                                    boxShadow: '0 3px 12px rgba(0, 0, 0, 0.1)',
                                    border: '2px solid rgba(99, 102, 241, 0.2)',
                                    minHeight: '160px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    backdropFilter: 'blur(8px)'
                                }}
                            >
                                <div
                                    style={{
                                        display: 'inline-block',
                                        padding: '4px 10px',
                                        backgroundColor: 'rgba(79, 70, 229, 0.9)',
                                        color: 'white',
                                        borderRadius: '6px',
                                        fontSize: '10px',
                                        fontWeight: '800',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.5px',
                                        marginBottom: '10px',
                                        alignSelf: 'flex-start',
                                        boxShadow: '0 2px 6px rgba(79, 70, 229, 0.3)'
                                    }}
                                >
                                    {box.type}
                                </div>

                                <h4
                                    style={{
                                        fontSize: '16px',
                                        fontWeight: '800',
                                        color: '#1a1a1a',
                                        margin: '0 0 8px 0',
                                        lineHeight: '1.3',
                                        textShadow: '1px 1px 2px rgba(255, 255, 255, 0.8)'
                                    }}
                                >
                                    {box.title}
                                </h4>

                                <p
                                    style={{
                                        fontSize: '13px',
                                        fontWeight: '500',
                                        color: '#2d3748',
                                        margin: 0,
                                        lineHeight: '1.4',
                                        flex: 1,
                                        textShadow: '1px 1px 2px rgba(255, 255, 255, 0.6)'
                                    }}
                                >
                                    {box.content}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* Watermark */}
                    <div
                        style={{
                            position: 'absolute',
                            bottom: '15px',
                            right: '30px',
                            fontSize: '13px',
                            fontWeight: '700',
                            color: 'rgba(79, 70, 229, 0.7)',
                            textShadow: '1px 1px 3px rgba(255, 255, 255, 0.9)',
                            background: 'rgba(255, 255, 255, 0.6)',
                            padding: '6px 12px',
                            borderRadius: '8px',
                            backdropFilter: 'blur(4px)'
                        }}
                    >
                        StudyBuddy AI
                    </div>
                </div>
            </div>

            {/* Download Button */}
            <button
                onClick={handleDownload}
                className="w-full py-4 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all active:scale-95"
            >
                <Download size={18} />
                Download Professional Infographic (16:9)
            </button>
        </div>
    );
};
