
import { GoogleGenAI, Type } from "@google/genai";
import { CalculatorType, CalculationResult, AIAdvice, Store } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to get current position
const getCurrentPosition = (): Promise<GeolocationPosition> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation not supported"));
    }
    navigator.geolocation.getCurrentPosition(resolve, reject);
  });
};

// Separate function to find stores using Google Maps Tool
// We cannot use responseSchema (JSON) with googleMaps tool, so this is a separate call.
const findNearbyStores = async (): Promise<Store[]> => {
  try {
    const position = await getCurrentPosition();
    const { latitude, longitude } = position.coords;

    const model = 'gemini-2.5-flash';
    const prompt = "Find the top 3 hardware stores (ferreterías) specifically near my current location. Return their names and links.";

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          googleSearchRetrieval: {
            dynamicRetrievalConfig: {
              mode: "MODE_DYNAMIC",
              dynamicThreshold: 0.7,
            }
          }
        }
      }
    });

    const stores: Store[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;

    if (chunks) {
      chunks.forEach((chunk: any) => {
        // Try to extract map data
        if (chunk.web?.uri && chunk.web?.title) {
           stores.push({ name: chunk.web.title, uri: chunk.web.uri });
        }
        // Although the SDK types might vary, we look for structured grounding data
        // Sometimes maps data comes inside specialized fields in the chunk depending on API version
      });
    }
    
    // Deduplicate stores based on URI or Name
    const uniqueStores = stores.filter((store, index, self) =>
      index === self.findIndex((t) => (
        t.uri === store.uri
      ))
    );

    return uniqueStores.slice(0, 4); // Limit to 4
  } catch (error) {
    console.warn("Could not fetch stores:", error);
    return [];
  }
};

export const getConstructionAdvice = async (
  type: CalculatorType,
  inputs: Record<string, any>,
  result: CalculationResult
): Promise<AIAdvice> => {
  
  const model = 'gemini-2.5-flash';

  let context = "";
  let resultStr = JSON.stringify(result);
  let inputStr = JSON.stringify(inputs);

  switch (type) {
    case CalculatorType.CONCRETE:
      context = "Calculadora de Concreto (Hormigón). El usuario calculó materiales para una losa, columna o viga.";
      break;
    case CalculatorType.BRICK_WALL:
      context = "Calculadora de Muros de Ladrillo. El usuario calculó cantidad de ladrillos y mortero.";
      break;
    case CalculatorType.FLOOR_TILES:
      context = "Calculadora de Pisos y Azulejos. El usuario calculó cerámica/porcelanato y adhesivos.";
      break;
    case CalculatorType.PLASTER:
      context = "Calculadora de Pañete/Revoque/Enlucido. El usuario calculó mortero para recubrir muros.";
      break;
    case CalculatorType.ROOF:
      context = "Calculadora de Techos y Cubiertas. El usuario calculó vigas/listones, área real (pendiente) y material de cobertura.";
      break;
    case CalculatorType.PAINT:
      context = "Calculadora de Pintura. El usuario calculó galones de pintura e imprimante para muros o fachadas. Considera rendimiento y manos.";
      break;
  }

  // Call 1: Structured Advice (JSON)
  const advicePromise = ai.models.generateContent({
    model: model,
    contents: `
      Actúa como un ingeniero civil experto.
      Contexto: ${context}
      Entradas: ${inputStr}
      Resultados: ${resultStr}
      
      Proporciona un consejo técnico breve, 3 tips prácticos y 2 advertencias de seguridad.
      Devuelve estrictamente JSON.
    `,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING },
          tips: { type: Type.ARRAY, items: { type: Type.STRING } },
          warnings: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      }
    }
  });

  // Call 2: Grounding (Stores) - executed in parallel
  const storesPromise = findNearbyStores();

  try {
    const [adviceResponse, stores] = await Promise.all([advicePromise, storesPromise]);

    let adviceData: AIAdvice = {
      text: "Consejo generado.",
      tips: [],
      warnings: [],
      stores: []
    };

    if (adviceResponse.text) {
      adviceData = JSON.parse(adviceResponse.text);
    }
    
    // Merge results
    adviceData.stores = stores;

    return adviceData;

  } catch (error) {
    console.error("Error generating advice:", error);
    return {
      text: "No pudimos conectar con el asistente inteligente.",
      tips: ["Verifica los cálculos manualmente.", "Usa EPP."],
      warnings: ["Error de conexión."],
      stores: []
    };
  }
};
