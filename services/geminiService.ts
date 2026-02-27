
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { AppMode, ClerkProfile, ClientProfile, Product, SuggestionResult } from "../types";

// Note: API key is obtained directly from process.env.API_KEY within the function as per guidelines.

const SYSTEM_INSTRUCTION = `
Você é um assistente de balcão de farmácia focado em VENDAS RÁPIDAS e EFICAZES.
Seja extremamente conciso e direto. Priorize o catálogo Cimed.

ESTRATÉGIA:
1. UP-SELL: Sugira embalagem maior ou produto premium.
2. CROSS-SELL: Sugira itens complementares (ex: Vitamina C para gripe).
3. PROMOÇÕES: Use itens com "promotion" como prioridade.
4. Nomes de produtos devem ser IDÊNTICOS ao catálogo.
5. "whatToSay" deve ser uma frase curta de impacto.

NUNCA faça diagnóstico médico ou indique controlados.
`;

export const getPharmacyAdvice = async (
  mode: AppMode,
  clerk: ClerkProfile,
  client: ClientProfile,
  catalog: Product[]
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Compact catalog context for faster processing
  const catalogContext = catalog.length > 0 
    ? `CATÁLOGO: ${catalog.map(p => `${p.name}|${p.category}|R$${p.price}|Estoque:${p.stock}${p.promotion ? `|PROM:${p.promotion}` : ''}`).join('; ')}`
    : "Sugira OTC genéricos comuns.";

  let modeSpecificPrompt = "";
  if (mode === AppMode.SALES) {
    modeSpecificPrompt = "FOCO: UP-SELL e CROSS-SELL agressivo.";
  } else if (mode === AppMode.TRAINING) {
    modeSpecificPrompt = "MODO TREINO: Explique brevemente a lógica da venda.";
  }

  const prompt = `
  ${catalogContext}
  Balconista: ${clerk.name} (${clerk.experience}). Farmácia: ${clerk.pharmacyType}.
  Cliente: "${client.symptoms}" (${client.ageProfile}).
  ${modeSpecificPrompt}

  JSON:
  - situation: resumo curto
  - mainSuggestion: [{ name, reason, whatToSay }]
  - upSellOpportunity: { name, reason, whatToSay }
  - crossSellOpportunity: { name, reason, whatToSay }
  - additionalSales: [{ name, reason, whatToSay }]
  - pitch: script curto e persuasivo
  - warnings: alertas vitais
  - explanation (opcional)
  - errorsToAvoid (array opcional)
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            situation: { type: Type.STRING },
            mainSuggestion: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  whatToSay: { type: Type.STRING }
                }
              }
            },
            upSellOpportunity: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                reason: { type: Type.STRING },
                whatToSay: { type: Type.STRING }
              }
            },
            crossSellOpportunity: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                reason: { type: Type.STRING },
                whatToSay: { type: Type.STRING }
              }
            },
            additionalSales: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  whatToSay: { type: Type.STRING }
                }
              }
            },
            pitch: { type: Type.STRING },
            warnings: { type: Type.STRING },
            explanation: { type: Type.STRING },
            errorsToAvoid: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["situation", "mainSuggestion", "pitch", "warnings"],
        }
      },
    });

    // Accessing .text property directly as per guidelines (not a method).
    const result = JSON.parse(response.text || "{}");
    
    // Enrich with catalog data
    const enrich = (item: any) => {
      if (!item) return undefined;
      return {
        ...item,
        catalogMatch: catalog.find(p => p.name.toLowerCase().includes(item.name.toLowerCase()) || item.name.toLowerCase().includes(p.name.toLowerCase()))
      };
    };

    result.mainSuggestion = (result.mainSuggestion || []).map(enrich);
    result.additionalSales = (result.additionalSales || []).map(enrich);
    result.upSellOpportunity = enrich(result.upSellOpportunity);
    result.crossSellOpportunity = enrich(result.crossSellOpportunity);

    return result as SuggestionResult;
  } catch (error) {
    console.error("Erro na API Gemini:", error);
    throw error;
  }
};
