import { GoogleGenAI } from "@google/genai";
import { Match } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API_KEY not found in process.env");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateMatchAnalysis = async (match: Match): Promise<string> => {
  const ai = getClient();
  if (!ai) {
    return "Erro: Chave de API não configurada. Não consigo prever o futuro sem meus cristais de silício.";
  }

  const prompt = `
    Aja como um comentarista de futebol de várzea muito carismático, engraçado e levemente exagerado.
    Analise o seguinte jogo amador:
    Time da Casa: ${match.homeTeam.name}
    Time Visitante: ${match.awayTeam.name}
    Local: ${match.location}

    Invente uma breve narrativa sobre rivalidade fictícia, o estado do gramado, ou a qualidade duvidosa dos jogadores baseada apenas nos nomes dos times.
    Termine com um palpite de placar ousado.
    Mantenha o texto curto (máximo 3 frases).
    Português do Brasil.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "O comentarista foi comprar um churrasquinho e não viu o lance.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "O VAR está analisando... Tente novamente mais tarde.";
  }
};