
import { GoogleGenAI } from "@google/genai";

export const analyzeModelImage = async (base64Image: string): Promise<string> => {
  // Always use this specific initialization pattern as per Google GenAI SDK guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const imagePart = {
    inlineData: {
      mimeType: 'image/png',
      data: base64Image.split(',')[1], // Strip the prefix
    },
  };

  const textPart = {
    text: "Analyze this 3D model render. Describe its features, materials, purpose, and visual style in a detailed but concise paragraph."
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [imagePart, textPart] },
      config: {
        systemInstruction: "You are a professional 3D artist and industrial designer. Analyze the provided model screenshot accurately.",
      }
    });

    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Failed to analyze the model. Please check your API configuration.";
  }
};
