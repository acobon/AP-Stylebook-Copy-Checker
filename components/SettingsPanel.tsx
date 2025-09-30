import React from 'react';
import { ProjectType, LLMModel } from '../types';
import { SunIcon, MoonIcon, SystemIcon, ConnectIcon } from './IconComponents';

interface SettingsPanelProps {
  projectType: ProjectType;
  setProjectType: (type: ProjectType) => void;
  customDictionary: string;
  setCustomDictionary: (value: string) => void;
  properNames: string;
  setProperNames: (value: string) => void;
  tokenLimit: number;
  setTokenLimit: (value: number) => void;
  theme: 'system' | 'light' | 'dark';
  setTheme: (theme: 'system' | 'light' | 'dark') => void;
  // New props for LLM provider settings
  endpointUrl: string;
  setEndpointUrl: (value: string) => void;
  apiKey: string;
  setApiKey: (value: string) => void;
  availableModels: LLMModel[];
  selectedModel: string;
  setSelectedModel: (value: string) => void;
  handleFetchModels: () => void;
  isModelsLoading: boolean;
  modelsError: string | null;
}

const ThemeButton: React.FC<{
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center justify-center gap-2 py-1.5 px-2 rounded-md text-sm font-semibold transition-colors ${
        isActive 
            ? 'bg-white text-sky-600 shadow-sm dark:bg-slate-700 dark:text-sky-400' 
            : 'text-slate-600 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-800/50'
        }`}
        aria-pressed={isActive}
    >
        {icon}
        {label}
    </button>
);


const SettingsPanel: React.FC<SettingsPanelProps> = ({
  projectType,
  setProjectType,
  customDictionary,
  setCustomDictionary,
  properNames,
  setProperNames,
  tokenLimit,
  setTokenLimit,
  theme,
  setTheme,
  endpointUrl,
  setEndpointUrl,
  apiKey,
  setApiKey,
  availableModels,
  selectedModel,
  setSelectedModel,
  handleFetchModels,
  isModelsLoading,
  modelsError,
}) => {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-bold mb-4 text-slate-700 dark:text-slate-300">Settings</h2>
      <div className="space-y-6">
        {/* Theme Settings */}
        <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">
                Theme
            </label>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 dark:bg-slate-900 p-1">
                <ThemeButton label="Light" icon={<SunIcon />} isActive={theme === 'light'} onClick={() => setTheme('light')} />
                <ThemeButton label="Dark" icon={<MoonIcon />} isActive={theme === 'dark'} onClick={() => setTheme('dark')} />
                <ThemeButton label="System" icon={<SystemIcon />} isActive={theme === 'system'} onClick={() => setTheme('system')} />
            </div>
        </div>

        {/* LLM Provider Settings */}
        <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-4">AI Provider</h3>
            <div>
              <label htmlFor="endpointUrl" className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">
                OpenAI-Compatible URL
              </label>
              <input
                id="endpointUrl"
                type="url"
                value={endpointUrl}
                onChange={(e) => setEndpointUrl(e.target.value)}
                placeholder="e.g., https://api.openai.com"
                className="w-full p-2 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>
             <div className="mt-4">
              <label htmlFor="apiKey" className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">
                API Key (Optional)
              </label>
              <input
                id="apiKey"
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Paste your API key here"
                className="w-full p-2 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>
            <div className="mt-4">
              <button
                onClick={handleFetchModels}
                disabled={!endpointUrl.trim() || isModelsLoading}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-sky-600 dark:text-sky-400 bg-sky-100 dark:bg-sky-900/50 rounded-lg hover:bg-sky-200 dark:hover:bg-sky-800/70 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isModelsLoading ? (
                    <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        Fetching...
                    </>
                ) : (
                    <> <ConnectIcon /> Fetch Models </>
                )}
              </button>
              {modelsError && <p className="text-xs text-red-500 mt-2">{modelsError}</p>}
            </div>
            <div className="mt-4">
              <label htmlFor="selectedModel" className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">
                Model
              </label>
              <select
                id="selectedModel"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                disabled={availableModels.length === 0}
                className="w-full p-2 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {availableModels.length > 0 ? (
                    <>
                        <option value="" disabled>Select a model</option>
                        {availableModels.map((model) => (
                          <option key={model.id} value={model.id}>
                            {model.id}
                          </option>
                        ))}
                    </>
                ) : (
                    <option value="" disabled>Fetch models to see list</option>
                )}
              </select>
            </div>
        </div>
        
        {/* Project Specific Settings */}
        <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-4">Project Context</h3>
            <div>
              <label htmlFor="projectType" className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">
                Project Type
              </label>
              <select
                id="projectType"
                value={projectType}
                onChange={(e) => setProjectType(e.target.value as ProjectType)}
                className="w-full p-2 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
              >
                {Object.values(ProjectType).map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-4">
              <label htmlFor="tokenLimit" className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">
                Token Limit
              </label>
              <input
                id="tokenLimit"
                type="number"
                value={tokenLimit}
                onChange={(e) => setTokenLimit(Number(e.target.value))}
                className="w-full p-2 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                step="100"
                min="1"
              />
               <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Set a token limit to avoid rate limit issues.</p>
            </div>
            <div className="mt-4">
              <label htmlFor="customDictionary" className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">
                Custom Dictionary
              </label>
              <textarea
                id="customDictionary"
                rows={2}
                value={customDictionary}
                onChange={(e) => setCustomDictionary(e.target.value)}
                placeholder="e.g., AcmeCorp, synergize, industry jargon"
                className="w-full p-2 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
               <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Comma-separated words or phrases to ignore.</p>
            </div>
            <div className="mt-4">
              <label htmlFor="properNames" className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">
                Proper Names
              </label>
              <textarea
                id="properNames"
                rows={2}
                value={properNames}
                onChange={(e) => setProperNames(e.target.value)}
                placeholder="e.g., Jane Doe, John Smith"
                className="w-full p-2 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
               <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Comma-separated names to treat as correct.</p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;