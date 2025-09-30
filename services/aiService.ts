import { AnalysisResult, ProjectType, LLMModel, ParagraphAnalysis } from '../types';

// New function to fetch models
export const fetchModels = async (
  endpointUrl: string,
  apiKey?: string
): Promise<LLMModel[]> => {
  const url = new URL(endpointUrl);
  // Ensure the path is correctly set for the models endpoint
  if (!url.pathname.endsWith('/')) {
    url.pathname += '/';
  }
  url.pathname += 'v1/models';

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (apiKey) {
    headers['Authorization'] = `Bearer ${apiKey}`;
  }

  try {
    const response = await fetch(url.toString(), {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: response.statusText }));
      throw new Error(`Failed to fetch models: ${errorData.error?.message || response.statusText}`);
    }

    const data = await response.json();
    // The OpenAI-compatible format has models in a 'data' array
    if (data.data && Array.isArray(data.data)) {
        return data.data.sort((a: LLMModel, b: LLMModel) => a.id.localeCompare(b.id));
    }
    // Some endpoints might return the array directly
    if (Array.isArray(data)) {
        return data.sort((a: LLMModel, b: LLMModel) => a.id.localeCompare(b.id));
    }

    throw new Error('Unexpected response format when fetching models.');

  } catch (error) {
    console.error("Error fetching models:", error);
    if (error instanceof Error) {
        throw error;
    }
    throw new Error("An unknown error occurred while fetching models.");
  }
};


const buildSystemPrompt = (): string => {
    return `You are an expert copy editor specializing in the Associated Press (AP) Stylebook, 57th Edition. Your task is to analyze provided text and suggest corrections to ensure full compliance with AP style.

Rules:
1.  Analyze the text on a paragraph-by-paragraph basis.
2.  Only suggest changes explicitly required by the AP Stylebook 57th Edition.
3.  Do not alter the original meaning, tone, or intent.
4.  The provided "Custom Dictionary" and "Proper Names" lists contain words and names that must be considered correct. Do not flag them as errors.
5.  You MUST provide your complete analysis in a single, valid JSON object that adheres to the following structure:
    {
      "summary": "A brief, one-sentence summary of the main style issues found.",
      "correctedText": "The full original text with all suggested corrections applied, preserving original paragraph breaks.",
      "paragraphAnalyses": [
        {
          "originalParagraph": "The original text of a single paragraph.",
          "correctedParagraph": "The corrected text of that paragraph. If no corrections, this is identical to the original.",
          "corrections": [
            {
              "original": "The exact text snippet from the paragraph that violates an AP style rule.",
              "suggestion": "The corrected version of the text snippet.",
              "explanation": "A concise explanation of the AP style rule that was violated, referencing the 57th Edition."
            }
          ]
        }
      ]
    }
6.  If a paragraph has no corrections, the "corrections" array for it should be empty.
7.  If the entire text has no corrections, return an empty "corrections" array for every paragraph and a summary stating that no issues were found.
`;
};

const buildUserPrompt = (
    text: string, 
    projectType: ProjectType, 
    customDictionary: string[], 
    properNames: string[]
): string => {
  let prompt = `Analyze the following text for adherence to the Associated Press (AP) Stylebook, 57th Edition.

Context: This text is for a "${projectType}".

Text to Analyze:
---
${text}
---
`;

  if (customDictionary.length > 0) {
    prompt += `
Custom Dictionary (treat these as correct): ${customDictionary.join(', ')}
`;
  }
  if (properNames.length > 0) {
    prompt += `
Proper Names (treat these as correct): ${properNames.join(', ')}
`;
  }

  prompt += "\nPlease provide your paragraph-by-paragraph analysis in the specified JSON format."

  return prompt;
};

export const analyzeCopy = async (
  endpointUrl: string,
  apiKey: string,
  model: string,
  text: string,
  projectType: ProjectType,
  customDictionary: string[],
  properNames: string[]
): Promise<AnalysisResult> => {
  const url = new URL(endpointUrl);
  if (!url.pathname.endsWith('/')) {
    url.pathname += '/';
  }
  url.pathname += 'v1/chat/completions';
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (apiKey) {
    headers['Authorization'] = `Bearer ${apiKey}`;
  }

  const systemPrompt = buildSystemPrompt();
  const userPrompt = buildUserPrompt(text, projectType, customDictionary, properNames);
  
  const body = JSON.stringify({
    model: model,
    messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
    ],
    temperature: 0.2,
    response_format: { type: 'json_object' }
  });

  try {
    const response = await fetch(url.toString(), {
        method: 'POST',
        headers,
        body
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        throw new Error(`API request failed: ${errorData.error?.message || response.statusText}`);
    }
    
    const result = await response.json();
    const content = result.choices?.[0]?.message?.content;

    if (!content) {
        throw new Error("The model returned an empty response.");
    }
    
    // The content itself should be a JSON string
    return JSON.parse(content) as AnalysisResult;

  } catch (error) {
    console.error("Error analyzing copy:", error);
    if (error instanceof SyntaxError) {
        throw new Error("The model returned an invalid JSON response. Please try again.");
    }
    if (error instanceof Error) {
        throw error;
    }
    throw new Error("An unknown error occurred while analyzing the text.");
  }
};