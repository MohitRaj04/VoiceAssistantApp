import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || 'YOUR_GEMINI_API_KEY';

const genAI = new GoogleGenerativeAI(API_KEY);

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

let chatHistory: Message[] = [];

export async function getAIResponse(userMessage: string): Promise<string> {
  if (API_KEY === 'YOUR_GEMINI_API_KEY') {
    return "Please set your Gemini API key in lib/gemini.ts. Get a free key at https://ai.google.dev";
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const formattedHistory = chatHistory.map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    const chat = model.startChat({
      history: formattedHistory,
      generationConfig: {
        maxOutputTokens: 1024,
        temperature: 0.7,
      },
    });

    chatHistory.push({ role: 'user', content: userMessage });

    const result = await chat.sendMessage(userMessage);
    const response = result.response.text();

    chatHistory.push({ role: 'assistant', content: response });

    // Keep history manageable
    if (chatHistory.length > 20) {
      chatHistory = chatHistory.slice(-14);
    }

    return response;
  } catch (error: any) {
    console.error('Gemini API error:', error);
    if (error?.message?.includes('API_KEY')) {
      return 'Invalid API key. Please check your Gemini API key.';
    }
    return `Sorry, I encountered an error: ${error?.message || 'Unknown error'}`;
  }
}

export function clearChatHistory() {
  chatHistory = [];
}
