import { GoogleGenAI } from "@google/genai";
import { Transaction, TransactionType } from "../types";

const API_KEY = process.env.API_KEY || '';

// Initialize Gemini
// Note: In a real production app, you might proxy this through a backend to hide the key,
// but for this client-side demo, we use the env var directly as per instructions.
const ai = new GoogleGenAI({ apiKey: API_KEY });

export const getFinancialInsights = async (transactions: Transaction[]): Promise<string> => {
  if (!API_KEY) {
    return "API Key is missing. Please configure your environment variables to use AI features.";
  }

  // Filter last 50 transactions to save tokens/context
  const recentTransactions = transactions.slice(0, 50);
  
  const prompt = `
    You are a professional financial advisor. Analyze the following list of transactions and provide a brief, actionable summary.
    
    Data:
    ${JSON.stringify(recentTransactions, null, 2)}
    
    Please provide:
    1. A quick summary of spending habits.
    2. One specific compliment on their financial management.
    3. One specific area for improvement or budget cut.
    4. A 1-sentence motivational closing.
    
    Format the response in Markdown. Keep it concise (under 200 words).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text || "Could not generate insights at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I encountered an error while analyzing your finances. Please try again later.";
  }
};

export const chatWithAdvisor = async (history: {role: 'user' | 'model', text: string}[], newMessage: string): Promise<string> => {
    if (!API_KEY) return "API Key missing.";

    try {
        const model = 'gemini-2.5-flash';
        const chat = ai.chats.create({
            model: model,
            config: {
                systemInstruction: "You are a helpful, encouraging financial assistant named Zenith AI. Keep answers short and helpful."
            },
            history: history.map(h => ({
                role: h.role,
                parts: [{ text: h.text }]
            }))
        });

        const result = await chat.sendMessage({ message: newMessage });
        return result.text || "No response.";
    } catch (e) {
        console.error(e);
        return "Error connecting to advisor.";
    }
}
