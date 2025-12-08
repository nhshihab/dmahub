import { GoogleGenAI } from "@google/genai";
import { MetricDefinition } from "../types";

let aiClient: GoogleGenAI | null = null;

const getApiKey = (): string => {
  // Check process.env first, then localStorage
  return process.env.API_KEY || localStorage.getItem('dma_api_key') || '';
};

export const setStoredApiKey = (key: string) => {
  localStorage.setItem('dma_api_key', key);
  aiClient = null; // Reset client to force reconnection with new key
};

const getClient = (): GoogleGenAI => {
  if (!aiClient) {
    const apiKey = getApiKey();
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
};

export const getMarketingInsight = async (metricName: string, query: string): Promise<string> => {
  try {
    const apiKey = getApiKey();
    if (!apiKey) {
       return "API Key missing. Please click 'Settings' in the sidebar to add your Google Gemini API Key.";
    }

    const ai = getClient();
    const model = 'gemini-2.5-flash';
    const prompt = `
      You are an expert Digital Marketing Analyst.
      The user is asking about the metric: "${metricName}".
      User Query: "${query}"
      
      Provide a concise, professional, and actionable answer. 
      Focus on benchmarks, improvement strategies, or industry standards if applicable.
      Limit response to roughly 100 words.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    return response.text || "No insight available at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to fetch AI insights. Check your API Key and try again.";
  }
};

export const analyzeDashboardScreenshot = async (
  base64Image: string, 
  metrics: MetricDefinition[]
): Promise<Record<string, Record<string, number>>> => {
  try {
    const apiKey = getApiKey();
    if (!apiKey) return {};

    const ai = getClient();

    // Create a schema description based on available metrics and their inputs
    const metricSchema = metrics.map(m => ({
      metricId: m.id,
      inputs: m.inputs.map(i => i.id)
    }));

    const prompt = `
      Analyze this marketing dashboard screenshot.
      Extract numeric values that correspond to the following metrics and their specific inputs.
      
      Metrics to look for: ${JSON.stringify(metricSchema)}
      
      Return ONLY a raw JSON object (no markdown formatting) where the keys are the metricId and the values are objects containing the inputId and the extracted number.
      Example format:
      {
        "cpm": { "cost": 150.00, "impressions": 5000 },
        "ctr": { "clicks": 200, "impressions": 5000 }
      }
      
      If a value is represented as '1.2k', convert it to 1200. Remove currency symbols and % signs.
      Only include metrics where you find valid data.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/png', data: base64Image } },
          { text: prompt }
        ]
      }
    });

    const text = response.text || "{}";
    // Clean up markdown code blocks if present
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr);

  } catch (error) {
    console.error("Gemini Vision Error:", error);
    return {};
  }
};
