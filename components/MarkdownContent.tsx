import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownContentProps {
    children: string;
    className?: string;
}

export const MarkdownContent: React.FC<MarkdownContentProps> = ({
    children,
    className = ''
}) => {
    return (
        <div className={`prose prose-sm max-w-none ${className}`}>
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                    h1: ({ node, ...props }) => <h1 className="text-lg font-black text-slate-900 mb-2 font-['Caveat']" {...props} />,
                    h2: ({ node, ...props }) => <h2 className="text-base font-bold text-slate-800 mb-2 font-['Caveat']" {...props} />,
                    h3: ({ node, ...props }) => <h3 className="text-sm font-bold text-slate-700 mb-1 font-['Caveat']" {...props} />,
                    p: ({ node, ...props }) => <p className="text-xs text-slate-600 leading-relaxed mb-2" {...props} />,
                    strong: ({ node, ...props }) => <strong className="font-bold text-slate-900" {...props} />,
                    em: ({ node, ...props }) => <em className="italic text-slate-700" {...props} />,
                    code: ({ node, inline, ...props }: any) =>
                        inline ? (
                            <code className="px-1.5 py-0.5 bg-slate-100 text-slate-800 rounded text-[10px] font-mono" {...props} />
                        ) : (
                            <code className="block p-2 bg-slate-100 text-slate-800 rounded text-[10px] font-mono overflow-x-auto" {...props} />
                        ),
                    ul: ({ node, ...props }) => <ul className="list-none space-y-1 ml-0" {...props} />,
                    ol: ({ node, ...props }) => <ol className="list-decimal list-inside space-y-1 text-xs" {...props} />,
                    li: ({ node, ...props }) => (
                        <li className="flex gap-2 text-xs text-slate-600">
                            <span className="text-indigo-500 mt-0.5 shrink-0">•</span>
                            <span {...props} />
                        </li>
                    ),
                    blockquote: ({ node, ...props }) => (
                        <blockquote className="border-l-4 border-indigo-300 pl-3 italic text-slate-600 text-xs" {...props} />
                    ),
                }}
            >
                {children}
            </ReactMarkdown>
        </div>
    );
};
