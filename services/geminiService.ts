import { GoogleGenAI, Type } from "@google/genai";
import { SelectedChemical, ReactionResult, DangerLevel } from '../types';

const apiKey = process.env.API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey || 'DUMMY_KEY_FOR_BUILD' });

export const simulateReaction = async (chem1: SelectedChemical, chem2: SelectedChemical, lang: 'ar' | 'en' = 'en'): Promise<ReactionResult> => {
  if (!apiKey) {
    console.warn("No API Key found");
    return mockSimulation(chem1, chem2);
  }

  try {
    const model = 'gemini-2.5-flash';
    const languageInstruction = lang === 'ar' 
      ? "Provide the 'description', 'visualEffect', and 'safetyWarning' fields in Arabic language. Keep the 'dangerLevel' enum values in English." 
      : "Provide the response in English.";

    const prompt = `
      Simulate a chemical reaction between:
      1. ${chem1.name} (${chem1.formula}), Amount: ${chem1.amount}${chem1.unit}
      2. ${chem2.name} (${chem2.formula}), Amount: ${chem2.amount}${chem2.unit}

      Determine the product, the visual effect, and the danger level.
      Take into account the amounts/weights provided. Mention if one acts as a limiting reagent or if there is an excess in the scientific description.
      
      ${languageInstruction}
      
      If no reaction occurs, state "No Reaction" and explain why (e.g. just a mixture).
      
      The danger levels are:
      - Safe: No harm.
      - Moderate: Heat, minor irritants.
      - Dangerous: Fire, toxic fumes, burns.
      - Extreme: Explosion, fatal gas release.

      Strictly output JSON.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            equation: { type: Type.STRING, description: "The chemical equation of the reaction (e.g. Na + H2O -> NaOH + H2)" },
            description: { type: Type.STRING, description: "A scientific description of what is happening, considering amounts." },
            visualEffect: { type: Type.STRING, description: "What the user sees (e.g. 'Violent bubbling', 'Color change to pink')." },
            dangerLevel: { type: Type.STRING, enum: ["Safe", "Moderate", "Dangerous", "Extreme"] },
            safetyWarning: { type: Type.STRING, description: "Specific safety warning if applicable." },
            success: { type: Type.BOOLEAN, description: "True if a chemical reaction actually occurred, False if it's just a mixture." }
          },
          required: ["equation", "description", "visualEffect", "dangerLevel", "safetyWarning", "success"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as ReactionResult;
    }
    throw new Error("Empty response from AI");

  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      equation: "Error",
      description: "The simulation engine could not process this request.",
      visualEffect: "System Malfunction",
      dangerLevel: DangerLevel.SAFE,
      safetyWarning: "Check API Key or Network Connection.",
      success: false
    };
  }
};

// Fallback for when API key is missing during development/testing
const mockSimulation = (c1: SelectedChemical, c2: SelectedChemical): ReactionResult => {
  const set = new Set([c1.formula, c2.formula]);
  
  if (set.has('Na') && set.has('H₂O')) {
    return {
      equation: '2Na + 2H₂O → 2NaOH + H₂',
      description: 'Highly exothermic reaction producing hydrogen gas and sodium hydroxide.',
      visualEffect: 'Metal skates on water, fizzing violently, yellow-orange flame.',
      dangerLevel: DangerLevel.DANGEROUS,
      safetyWarning: 'Risk of explosion and caustic burns.',
      success: true
    };
  }
  
  return {
    equation: `${c1.formula} + ${c2.formula} (Mix)`,
    description: `A physical mixture of ${c1.amount}${c1.unit} ${c1.name} and ${c2.amount}${c2.unit} ${c2.name}. No significant reaction simulated in fallback mode.`,
    visualEffect: 'Substances mix together.',
    dangerLevel: DangerLevel.SAFE,
    safetyWarning: 'None.',
    success: false
  };
};