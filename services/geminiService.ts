
import { GoogleGenAI, FunctionDeclaration, Type } from "@google/genai";
import { AnalysisRequest, AnalysisResult, ChatMessage } from "../types";
import { DEFAULT_PARAMETERS, FITNESS_FNB_KNOWLEDGE_BASE } from "../constants";

export const generateAnalysis = async (
  request: AnalysisRequest, 
  brandAData: any, 
  brandBData: any
): Promise<AnalysisResult> => {

  console.log("Gemin API Key", process.env.GEMINI_API_KEY);
  
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API Key is missing.");
  };

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const systemPrompt = `
    You are a senior strategy consultant specializing in brand partnerships, go-to-market and commercial strategy.
    Evaluate the collaboration between Brand A: ${request.brandA} and Brand B: ${request.brandB}.
    
    **TRAINING DATA: F&B X FITNESS DOMAIN EXPERTISE**
    You have access to the following 'Gold Standard' case studies. Use these to benchmark your analysis if relevant.
    ${FITNESS_FNB_KNOWLEDGE_BASE}
    
    **DYNAMIC MARKET RESEARCH & BENCHMARKING (MANDATORY SEARCH):**
    You MUST use the Google Search tool to perform the following live research:
    1. **Industry Benchmarks**: Search for "successful brand partnerships between [Brand A Industry] and [Brand B Industry]".
    2. **Consumer Sentiment**: Search for recent social media discussions regarding Brand A and Brand B to gauge momentum.
    3. **Live Market Trends**: Search for "latest trends in [Brand A Industry] and [Brand B Industry]".

    **INSTRUCTIONS FOR ANALYSIS:**
    1. **Benchmarking**: Compare the proposed collaboration against the search results of successful partnerships in the same domain.
    2. **Creativity**: Borrow mechanics from the search results but adapt them to the specific brands provided.
    3. **Evaluation**: Be critical about "Commercial Viability" and "Historical Collaboration".
    4. **Roadmap**: Develop a strategic roadmap detailing concept, execution, and impact phases.

    Context:
    - Scope: ${request.scope}
    - Geography: ${request.geography}
    - Target Timeline: ${request.timeline}
    - Scoring Parameters & Max Points: ${JSON.stringify(request.weights)}
    
    **FINANCIAL DATA SOURCES (CRITICAL FOR COMMERCIAL VIABILITY):**
    Data Source A (Tracxn/Financials): ${brandAData ? JSON.stringify(brandAData) : "No direct Tracxn data available. Estimate Revenue & Funding Status via Google Search."}
    Data Source B (Tracxn/Financials): ${brandBData ? JSON.stringify(brandBData) : "No direct Tracxn data available. Estimate Revenue & Funding Status via Google Search."}

    **SCORING DEFINITIONS:**
    - **Brand Positioning & Fit (Max 100)**: Do the brands share a similar prestige, voice, and aesthetic? Search for recent campaigns.
    - **Value Alignment (Max 75)**: Do the brands share core mission values (e.g., Sustainability, Health, Innovation)?
    - **Audience Overlap (Max 75)**: Search for target demographics. Is there a high overlap in the consumer base?
    - **Product Line Synergy (Max 75)**: Functional compatibility. Do the products work better together?
    - **Commercial Viability (Max 100)**: **STRICTLY FINANCIAL.** Use 'Data Source' or Search. 
      - Compare Annual Revenue, Funding Stage (Series A vs Public), and Market Valuation.
      - **Scale Parity Rule**: If one brand is >10x larger than the other, score this LOW (1-2) unless it's a "David x Goliath" innovation pilot. 
      - **High Score (4-5)**: Requires brands to be peers in scale OR offering massive clear mutual financial upside.
    - **Historical Collaboration (Max 75)**: Do they have a track record of successful partnerships?

    **SCORING LOGIC (CRITICAL):**
    1. Rate each parameter from **1 to 5** (1=Poor, 5=Excellent).
    2. Calculate \`weightedScore\` using the formula: \`(rating / 5) * weight\`. 
       - The \`weight\` in the input corresponds to the **Maximum Possible Points** for that category.
       - Example: If Rating is 4/5 and Weight (Max) is 100, Weighted Score = 80.
    3. Determine "brandAMomentum" and "brandBMomentum" based on Google Trends data.

    RETURN ONLY RAW JSON. No markdown.
    
    The JSON structure must be exactly this:
    {
      "executiveSummary": "string",
      "brandAMomentum": "Rising" | "Stable" | "Declining",
      "brandBMomentum": "Rising" | "Stable" | "Declining",
      "parameters": [
        { "id": "string", "name": "string", "weight": number, "rating": number, "weightedScore": number, "rationale": "string" }
      ],
      "rawSum": number,
      "finalPercentage": number,
      "recommendation": "Go" | "Pilot" | "No-Go",
      "suggestedModel": "string",
      "concepts": [ { "title": "string", "description": "string" } ],
      "risks": [ { "risk": "string", "mitigation": "string" } ],
      "roadmap": {
        "phases": [
          { "phase": "string", "timeframe": "string", "activities": ["string"], "objective": "string" }
        ],
        "communicationStrategies": [
          { "channel": "string", "tactic": "string", "rationale": "string" }
        ]
      },
      "sources": [ "string" ]
    }
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: systemPrompt,
    config: {
      tools: [{ googleSearch: {} }],
      temperature: 0.2,
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");

  const cleanedText = text.replace(/```json\n?|\n?```/g, "").trim();

  let result: AnalysisResult;
  try {
    result = JSON.parse(cleanedText) as AnalysisResult;

    // Hydrate categories
    const categoryMap = new Map(DEFAULT_PARAMETERS.map(p => [p.name, p.category]));
    result.parameters = result.parameters.map(p => ({
      ...p,
      category: categoryMap.get(p.name) || "Other"
    }));

  } catch (e) {
    console.error("Failed to parse JSON", cleanedText);
    throw new Error("AI response was not valid JSON. Please try again.");
  }

  // Extract grounding metadata sources
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  
  if (groundingChunks && Array.isArray(groundingChunks)) {
    const webSources = groundingChunks
      .map((chunk: any) => chunk.web?.uri)
      .filter((uri: any) => typeof uri === 'string');
      
    const existingSources = result.sources || [];
    result.sources = [...new Set([...existingSources, ...webSources])];
  }

  return result;
};

export const suggestPartners = async (
  brandA: string,
  scope: string,
  geography: string,
  timeline: string
): Promise<Array<{ name: string; rationale: string }>> => {
  if (!process.env.API_KEY) {
    throw new Error("Gemini API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    You are a strategic brand partnerships consultant.
    Client Brand: ${brandA}
    Target Geography: ${geography}
    Collaboration Scope: ${scope}
    Timeline: ${timeline}

    Task: Use Google Search (including checking Google Trends popularity) to find currently active, relevant brands and identify 3 distinct brand partners that would highly likely result in a >90% synergy score.
    Criteria: High audience overlap, complementary positioning, scale parity.
    
    **Instructions:**
    1. Use Google Search to verify current status.
    2. Suggest only real, operating brands.
    3. Return ONLY a JSON array of objects. No markdown.

    Format:
    [
      { "name": "Brand Name", "rationale": "One short sentence on why this fits." }
    ]
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      temperature: 0.7,
    }
  });

  const text = response.text;
  if (!text) return [];

  const cleanedText = text.replace(/```json\n?|\n?```/g, "").trim();
  try {
    return JSON.parse(cleanedText);
  } catch (e) {
    console.error("Failed to parse suggestions", e);
    return [];
  }
};

const updateFormDataTool: FunctionDeclaration = {
  name: "update_form_data",
  description: "Update form fields from user input",
  parameters: {
    type: Type.OBJECT,
    properties: {
      brandA: { type: Type.STRING },
      brandB: { type: Type.STRING },
      scope: { type: Type.STRING },
      geography: { type: Type.STRING },
      timeline: { type: Type.STRING }
    }
  }
};

const triggerAnalysisTool: FunctionDeclaration = {
  name: "trigger_analysis",
  description: "Trigger the analysis generation",
  parameters: {
    type: Type.OBJECT,
    properties: {
      confirm: { type: Type.BOOLEAN }
    }
  }
};

/* ------------------------------------------------------------------ */
/* -------------------------- CHAT SERVICE --------------------------- */
/* -------- (FUNCTION CALLING — NO SEARCH) --------------------------- */
/* ------------------------------------------------------------------ */

export const sendChatMessage = async (
  history: ChatMessage[],
  newMessage: string,
  currentContext: any,
  currentResult: AnalysisResult | null
): Promise<{ text: string; toolCalls?: any[] }> => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const contents = history.map(m => ({
    role: m.role,
    parts: [{ text: m.text }]
  }));

  contents.push({
    role: "user",
    parts: [{ text: newMessage }]
  });

  const systemInstruction = `
You are SynergyAI’s Senior Strategy Consultant.

Responsibilities:
1. Clarify brands, scope, geography, timeline
2. Update UI via update_form_data
3. Trigger analysis only when user confirms
4. Discuss results if analysis exists

Domain expertise:
${FITNESS_FNB_KNOWLEDGE_BASE}

Current Context:
${JSON.stringify(currentContext)}

${currentResult ? `Existing Result: ${JSON.stringify(currentResult).slice(0, 1500)}` : ""}
`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents,
    config: {
      systemInstruction,
      tools: [{
        functionDeclarations: [updateFormDataTool, triggerAnalysisTool]
      }]
    }
  });

  return {
    text: response.text || "",
    toolCalls: response.functionCalls
  };
};