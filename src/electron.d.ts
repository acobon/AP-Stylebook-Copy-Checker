import { AnalysisResult, LLMModel, ProjectType } from './types';

export interface IElectronAPI {
  analyzeCopy: (
    endpointUrl: string,
    apiKey: string,
    model: string,
    text: string,
    projectType: ProjectType,
    customDictionary: string[],
    properNames: string[]
  ) => Promise<AnalysisResult>;
  fetchModels: (
    endpointUrl: string,
    apiKey: string
  ) => Promise<LLMModel[]>;
}

declare global {
  interface Window {
    electronAPI: IElectronAPI;
  }
}
