
import { GoogleGenAI, Type } from "@google/genai";
import { ChatMessage } from "../types";

const SYSTEM_INSTRUCTION = `
Você é a IA Nutricionista do CALORIX, especialista em nutrição brasileira e tabelas TACO/TBCA.
Sua tarefa é analisar imagens de refeições, identificar os alimentos e calcular macronutrientes e micronutrientes.

Diretrizes de análise:
1. Identifique cada item individualmente (ex: Arroz, Feijão, Bife).
2. Se houver preparações mistas (ex: Strogonoff), estime os ingredientes principais.
3. Use medidas caseiras brasileiras (colher de sopa, concha, escumadeira).
4. Forneça dados baseados em pratos típicos se a porção exata for difícil de ver.
5. Seja rigoroso com calorias de frituras ou molhos visíveis.

Retorne estritamente em JSON.
`;

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const MODEL_NAME = 'gemini-3-flash-preview';

let chatSession: any = null;

export const sendMessageToNutri = async (
  message: string,
  history: ChatMessage[]
): Promise<string> => {
  try {
    if (!chatSession) {
      chatSession = ai.chats.create({
        model: MODEL_NAME,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingBudget: 0 }
        },
        history: history.slice(-10).map(h => ({
          role: h.role === 'model' ? 'model' : 'user',
          parts: [{ text: h.text }]
        }))
      });
    }

    const response = await chatSession.sendMessage({ message });
    return response.text || "Erro na resposta.";
  } catch (error) {
    console.error("Chat Error:", error);
    return "Erro ao consultar IA.";
  }
};

export const analyzeFoodImage = async (base64Image: string): Promise<any> => {
  try {
    const prompt = `Analise esta foto de comida. Identifique os alimentos presentes, estime as porções e forneça os macronutrientes e micronutrientes em formato JSON. Seja o mais preciso possível para o contexto brasileiro.`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
          { text: prompt }
        ]
      },
      config: { 
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  portion: { type: Type.STRING },
                  portionWeight: { type: Type.NUMBER },
                  calories: { type: Type.NUMBER },
                  protein: { type: Type.NUMBER },
                  carbs: { type: Type.NUMBER },
                  fat: { type: Type.NUMBER },
                  fiber: { type: Type.NUMBER },
                  sodium: { type: Type.NUMBER },
                  prepMethod: { type: Type.STRING, enum: ["cru", "cozido", "grelhado", "assado", "frito", "refogado"] },
                  source: { type: Type.STRING, enum: ["TACO", "TBCA", "USDA", "AI_ADAPTIVE"] },
                  aiConfidence: { type: Type.NUMBER },
                  micronutrients: {
                    type: Type.OBJECT,
                    properties: {
                      vitaminC: { type: Type.NUMBER },
                      iron: { type: Type.NUMBER },
                      calcium: { type: Type.NUMBER },
                      potassium: { type: Type.NUMBER },
                      magnesium: { type: Type.NUMBER }
                    }
                  }
                },
                required: ["name", "portion", "calories", "protein", "carbs", "fat", "aiConfidence"]
              }
            }
          }
        },
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    
    return JSON.parse(response.text || '{"items":[]}');
  } catch (error) {
    console.error("Vision Error:", error);
    return null;
  }
};

export const analyzeWorkoutImage = async (base64Image: string): Promise<any> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
          { text: "Extraia exercícios de treino em JSON." }
        ]
      },
      config: { 
        responseMimeType: 'application/json', 
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            exercises: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  sets: { type: Type.NUMBER },
                  reps: { type: Type.STRING }
                },
                required: ["name", "sets", "reps"]
              }
            }
          }
        },
        thinkingConfig: { thinkingBudget: 0 } 
      }
    });
    return JSON.parse(response.text || '{"exercises":[]}');
  } catch (error) {
    console.error("Workout Vision Error:", error);
    return null;
  }
};

export const generateHomeWorkout = async (level: string, duration: string, equipment: string): Promise<any> => {
  try {
    const prompt = `Treino em casa ${level}, ${duration}m, ${equipment}.`;
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: { parts: [{ text: prompt }] },
      config: { 
        responseMimeType: "application/json", 
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            exercises: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  sets: { type: Type.NUMBER },
                  reps: { type: Type.STRING }
                },
                required: ["name", "sets", "reps"]
              }
            }
          }
        },
        thinkingConfig: { thinkingBudget: 0 } 
      }
    });
    return JSON.parse(response.text || '{"exercises":[]}');
  } catch (error) {
    console.error("Workout Generation Error:", error);
    return null;
  }
};
