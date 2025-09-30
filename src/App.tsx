import React, { useState, useCallback, useRef, useEffect } from 'react';
import { ProjectType, AnalysisResult, LLMModel } from './types';
import { analyzeCopy, fetchModels } from './services/aiService';
import Header from './components/Header';
import SettingsPanel from './components/SettingsPanel';
import ResultsPanel from './components/ResultsPanel';
import { UploadIcon } from './components/IconComponents';

const App: React.FC = () => {
  // Input and settings state
  const [text, setText] = useState<string>('');
  const [projectType, setProjectType] = useState<ProjectType>(ProjectType.GENERAL);
  const [customDictionary, setCustomDictionary] = useState<string>('');
  const [properNames, setProperNames] = useState<string>('');
  const [tokenCount, setTokenCount] = useState<number>(0);
  const [tokenLimit, setTokenLimit] = useState<number>(2500);
  
  // AI Provider state
  const [endpointUrl, setEndpointUrl] = useState<string>('');
  const [apiKey, setApiKey] = useState<string>('');
  const [availableModels, setAvailableModels] = useState<LLMModel[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [isModelsLoading, setIsModelsLoading] = useState<boolean>(false);
  const [modelsError, setModelsError] = useState<string | null>(null);

  // UI/Result state
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<'system' | 'light' | 'dark'>('system');

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // A common approximation is 4 characters per token for English text.
    const count = text ? Math.ceil(text.length / 4) : 0;
    setTokenCount(count);
  }, [text]);

  useEffect(() => {
    const root = window.document.documentElement;
    const isDark =
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  
    root.classList.toggle('dark', isDark);
  
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (theme === 'system') {
        root.classList.toggle('dark', mediaQuery.matches);
      }
    };
  
    mediaQuery.addEventListener('change', handleChange);
  
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, [theme]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileText = e.target?.result as string;
        setText(fileText);
      };
      reader.onerror = () => {
        setError('Failed to read the file.');
      };
      reader.readAsText(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFetchModels = useCallback(async () => {
    if (!endpointUrl.trim()) {
        setModelsError("Please enter a valid URL.");
        return;
    }
    setIsModelsLoading(true);
    setModelsError(null);
    setAvailableModels([]);
    setSelectedModel('');

    try {
        const models = await fetchModels(endpointUrl, apiKey);
        setAvailableModels(models);
        if (models.length > 0) {
            setSelectedModel(models[0].id); // Auto-select the first model
        } else {
            setModelsError("No models found at this endpoint.");
        }
    } catch (e) {
        setModelsError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
        setIsModelsLoading(false);
    }
  }, [endpointUrl, apiKey]);

  const handleSubmit = useCallback(async () => {
    if (!text.trim()) {
      setError('Please enter some text to check.');
      return;
    }
    if (tokenCount > tokenLimit) {
      setError(`Token count (${tokenCount}) exceeds the limit (${tokenLimit}). Please reduce the text length.`);
      return;
    }
    if (!endpointUrl.trim() || !selectedModel) {
        setError('Please configure the AI provider URL and select a model in the settings.');
        return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const dict = customDictionary.split(',').map(item => item.trim()).filter(Boolean);
      const names = properNames.split(',').map(item => item.trim()).filter(Boolean);

      const analysisResult = await analyzeCopy(endpointUrl, apiKey, selectedModel, text, projectType, dict, names);
      setResult(analysisResult);
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : 'An error occurred while analyzing the text.');
    } finally {
      setIsLoading(false);
    }
  }, [text, projectType, customDictionary, properNames, tokenCount, tokenLimit, endpointUrl, apiKey, selectedModel]);

  const isSubmitDisabled = isLoading || tokenCount > tokenLimit || !text.trim() || !selectedModel;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Input & Settings */}
          <div className="flex flex-col gap-6">
            <SettingsPanel
              projectType={projectType}
              setProjectType={setProjectType}
              customDictionary={customDictionary}
              setCustomDictionary={setCustomDictionary}
              properNames={properNames}
              setProperNames={setProperNames}
              tokenLimit={tokenLimit}
              setTokenLimit={setTokenLimit}
              theme={theme}
              setTheme={setTheme}
              endpointUrl={endpointUrl}
              setEndpointUrl={setEndpointUrl}
              apiKey={apiKey}
              setApiKey={setApiKey}
              availableModels={availableModels}
              selectedModel={selectedModel}
              setSelectedModel={setSelectedModel}
              handleFetchModels={handleFetchModels}
              isModelsLoading={isModelsLoading}
              modelsError={modelsError}
            />
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 flex-grow flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-slate-700 dark:text-slate-300">Your Text</h2>
                <button
                  onClick={handleUploadClick}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-sky-600 dark:text-sky-400 bg-sky-100 dark:bg-sky-900/50 rounded-lg hover:bg-sky-200 dark:hover:bg-sky-800/70 transition-colors"
                >
                  <UploadIcon />
                  Upload .txt or .md
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                  accept=".txt,.md"
                />
              </div>
              <div className="relative w-full flex-grow">
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Paste your copy here or upload a file..."
                  className="w-full h-full p-4 pr-24 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none transition-shadow resize-none"
                  aria-label="Text input for copy checking"
                />
                <div className={`absolute bottom-3 right-3 text-xs font-mono p-1 rounded ${tokenCount > tokenLimit ? 'text-red-500' : 'text-slate-500 dark:text-slate-400'}`}>
                  {tokenCount} / {tokenLimit} tokens
                </div>
              </div>
              <button
                onClick={handleSubmit}
                disabled={isSubmitDisabled}
                className="mt-6 w-full bg-sky-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-sky-700 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 dark:focus:ring-offset-slate-900"
              >
                {isLoading ? 'Analyzing...' : 'Check My Copy'}
              </button>
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="flex flex-col">
             <ResultsPanel isLoading={isLoading} error={error} result={result} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
