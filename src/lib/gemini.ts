import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function suggestColumns(sectionName: string, description: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are the NEXUS AI architect. A user is creating a section called "${sectionName}" described as "${description}". 
      Suggest 5-7 useful data columns for this section. 
      Supported types: 'text', 'number', 'email', 'phone', 'date', 'rating', 'select', 'tags', 'currency', 'progress'.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              type: { 
                type: Type.STRING,
                enum: ['text', 'number', 'email', 'phone', 'date', 'rating', 'select', 'tags', 'currency', 'progress']
              },
              required: { type: Type.BOOLEAN },
              showInPreview: { type: Type.BOOLEAN }
            },
            required: ['label', 'type', 'required', 'showInPreview']
          }
        }
      }
    });

    const jsonStr = response.text;
    return jsonStr ? JSON.parse(jsonStr) : [];
  } catch (error) {
    console.error('NEXUS AI Architect Error:', error);
    return [];
  }
}

export async function askNexus(query: string, context: any[]) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: query,
      config: {
        systemInstruction: `You are NEXUS Mind, a proactive AI field assistant. 
        Below is a snapshot of the user's current data context:
        ${JSON.stringify(context.slice(0, 10))}
        
        Provide a concise, professional, and slightly futuristic response. If the user asks for a follow-up message, generate a polite template.
        Always sound helpful and intelligent.`
      }
    });

    return response.text || "I processed your request but returned an empty response. Re-syncing...";
  } catch (error) {
    console.error('NEXUS Mind Connection Error:', error);
    return "I'm having trouble connecting to the Nexus network. The quantum link might be unstable. Please try again shortly.";
  }
}
