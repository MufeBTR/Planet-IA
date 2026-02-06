
import { GoogleGenAI, GenerateContentResponse, Chat } from "@google/genai";
import { Message, Role } from "../types";

export class GeminiService {
  // Utilizamos o modelo solicitado pelo usuário para tarefas complexas.
  private modelName = 'gemini-3-pro-preview'; 

  private getClient() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async *sendMessageStream(history: Message[], currentMessage: string) {
    const ai = this.getClient();
    // Preparamos o histórico limpando placeholders ou mensagens de erro
    const geminiHistory = history
      .filter(m => m.content && m.content.length > 0)
      .map(m => ({
        role: m.role === Role.USER ? 'user' : 'model' as const,
        parts: [{ text: m.content }]
      }));

    const chat: Chat = ai.chats.create({
      model: this.modelName,
      history: geminiHistory,
      config: {
        systemInstruction: "Você é um assistente de IA avançado. Sua personalidade é profissional, prestativa e técnica. Responda sempre em Português do Brasil, a menos que solicitado de outra forma.",
      },
    });

    try {
      const result = await chat.sendMessageStream({ message: currentMessage });
      for await (const chunk of result) {
        const responseChunk = chunk as GenerateContentResponse;
        yield responseChunk.text || "";
      }
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      // Conforme diretrizes, verificamos a mensagem específica para resetar a seleção de chave
      if (error.message?.includes("Requested entity was not found.")) {
        throw new Error("MODEL_NOT_FOUND");
      }
      throw error;
    }
  }

  async generateTitle(message: string): Promise<string> {
    try {
      const ai = this.getClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Crie um título curto (máx 4 palavras) para este chat: "${message}". Retorne apenas o texto do título.`,
      });
      return response.text?.trim() || "Nova Conversa";
    } catch {
      return "Nova Conversa";
    }
  }
}

export const geminiService = new GeminiService();
