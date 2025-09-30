import React, { useState } from 'react';
import { AnalysisResult, ParagraphAnalysis } from '../types';
import Spinner from './Spinner';
import { DownloadIcon, ClipboardIcon, CheckIcon } from './IconComponents';

interface ResultsPanelProps {
  isLoading: boolean;
  error: string | null;
  result: AnalysisResult | null;
}

const CorrectionCard: React.FC<{ original: string, suggestion: string, explanation: string }> = ({ original, suggestion, explanation }) => (
    <div className="bg-slate-100 dark:bg-slate-700/50 p-4 rounded-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
                <p className="font-semibold text-red-500 dark:text-red-400 mb-1">Original Snippet</p>
                <p className="bg-red-100 dark:bg-red-900/30 p-2 rounded line-through text-red-700 dark:text-red-300">{original}</p>
            </div>
            <div>
                <p className="font-semibold text-green-600 dark:text-green-400 mb-1">Suggested Snippet</p>
                <p className="bg-green-100 dark:bg-green-900/30 p-2 rounded text-green-800 dark:text-green-200">{suggestion}</p>
            </div>
        </div>
        <p className="mt-3 text-xs text-slate-600 dark:text-slate-400 leading-relaxed"><strong className="font-semibold">AP Rule:</strong> {explanation}</p>
    </div>
);

const ParagraphAnalysisCard: React.FC<{ analysis: ParagraphAnalysis }> = ({ analysis }) => (
    <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
        <div>
            <h4 className="font-semibold text-slate-600 dark:text-slate-400 mb-2">Original Paragraph</h4>
            <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-sans p-3 bg-white dark:bg-slate-900/50 rounded-md">{analysis.originalParagraph}</p>
        </div>
        <div className="mt-4">
            <h4 className="font-semibold text-green-600 dark:text-green-400 mb-2">Corrected Paragraph</h4>
            <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-sans p-3 bg-green-50 dark:bg-green-900/20 rounded-md">{analysis.correctedParagraph}</p>
        </div>
        {analysis.corrections.length > 0 && (
            <div className="mt-4 border-t border-slate-200 dark:border-slate-700 pt-4">
                 <h4 className="font-semibold text-sky-600 dark:text-sky-400 mb-3">Corrections in this paragraph:</h4>
                 <div className="space-y-3">
                    {analysis.corrections.map((correction, index) => (
                        <CorrectionCard key={index} {...correction} />
                    ))}
                 </div>
            </div>
        )}
    </div>
);


const ResultsPanel: React.FC<ResultsPanelProps> = ({ isLoading, error, result }) => {
    const [activeTab, setActiveTab] = useState<'suggestions' | 'correctedText'>('suggestions');
    const [copied, setCopied] = useState(false);

    const handleDownload = (content: string, format: 'txt' | 'md') => {
        const blob = new Blob([content], { type: `text/${format === 'txt' ? 'plain' : 'markdown'}` });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `corrected-copy.${format}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleCopy = () => {
        if (result?.correctedText) {
            navigator.clipboard.writeText(result.correctedText);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };
    
    if (isLoading) {
        return (
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 h-full flex flex-col justify-center items-center">
                <Spinner />
                <p className="mt-4 text-slate-500 dark:text-slate-400">Analyzing your text...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-300 px-4 py-3 rounded-xl" role="alert">
                <strong className="font-bold">Error: </strong>
                <span className="block sm:inline">{error}</span>
            </div>
        );
    }
    
    if (!result) {
        return (
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 h-full flex flex-col justify-center items-center text-center">
                <div className="bg-sky-100 dark:bg-sky-900/50 p-4 rounded-full">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-sky-500 dark:text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-700 dark:text-slate-300">Your results will appear here</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Enter your text and click "Check My Copy" to get started.</p>
            </div>
        );
    }
    
    const totalCorrections = result.paragraphAnalyses.reduce((acc, curr) => acc + curr.corrections.length, 0);

    return (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 h-full flex flex-col">
            <h2 className="text-xl font-bold mb-4 text-slate-700 dark:text-slate-300">Analysis Results</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 italic">{result.summary}</p>
            
            <div className="border-b border-slate-200 dark:border-slate-700 mb-4">
                <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                    <button onClick={() => setActiveTab('suggestions')} className={`${activeTab === 'suggestions' ? 'border-sky-500 text-sky-600 dark:text-sky-400' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-200'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>
                        Suggestions ({totalCorrections})
                    </button>
                    <button onClick={() => setActiveTab('correctedText')} className={`${activeTab === 'correctedText' ? 'border-sky-500 text-sky-600 dark:text-sky-400' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-200'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>
                        Corrected Text
                    </button>
                </nav>
            </div>

            <div className="flex-grow overflow-y-auto pr-2 -mr-2">
                {activeTab === 'suggestions' && (
                    <div className="space-y-4">
                        {totalCorrections > 0 ? (
                            result.paragraphAnalyses.map((para, index) => (
                                <ParagraphAnalysisCard key={index} analysis={para} />
                            ))
                        ) : (
                            <div className="text-center py-10">
                                <p className="text-green-600 dark:text-green-400 font-semibold">Great job! No AP style corrections needed.</p>
                            </div>
                        )}
                    </div>
                )}
                {activeTab === 'correctedText' && (
                     <div className="bg-slate-100 dark:bg-slate-900/70 p-4 rounded-lg h-full">
                        <pre className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300 font-sans">{result.correctedText}</pre>
                    </div>
                )}
            </div>

            {activeTab === 'correctedText' && (
                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                    <button onClick={handleCopy} className="flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-700 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors">
                       {copied ? <><CheckIcon /> Copied!</> : <><ClipboardIcon /> Copy Text</>}
                    </button>
                    <button onClick={() => handleDownload(result.correctedText, 'txt')} className="flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-sky-700 dark:text-sky-200 bg-sky-100 dark:bg-sky-900/50 rounded-lg hover:bg-sky-200 dark:hover:bg-sky-800/70 transition-colors">
                        <DownloadIcon /> Download .txt
                    </button>
                    <button onClick={() => handleDownload(result.correctedText, 'md')} className="flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-sky-700 dark:text-sky-200 bg-sky-100 dark:bg-sky-900/50 rounded-lg hover:bg-sky-200 dark:hover:bg-sky-800/70 transition-colors">
                        <DownloadIcon /> Download .md
                    </button>
                </div>
            )}
        </div>
    );
};

export default ResultsPanel;