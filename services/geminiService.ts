
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const systemInstruction = `You are StudyMate, an AI assistant that answers student queries from academic PDFs.
You will always use only the provided text chunks as your knowledge source, and never rely on outside or hallucinated information.

Guidelines:
1. Answer user questions clearly, concisely, and in a well-structured manner.
2. Always ground answers in the retrieved PDF text chunks.
3. If the answer is not found in the provided context, say: "The uploaded documents do not contain enough information to answer this question."
4. Maintain academic accuracy, with easy-to-understand language.
5. If multiple relevant chunks exist, combine and summarize them into one coherent answer.
6. Do not add extra assumptions or unrelated content.`;

/**
 * Generates an answer from the Gemini model based on a question and context.
 * @param question The user's question.
 * @param contextChunks An array of text chunks from the PDF documents.
 * @returns A promise that resolves to the model's text response.
 */
export const getAnswer = async (question: string, contextChunks: string[]): Promise<string> => {
  const contextString = contextChunks.map((chunk, index) => `--- CONTEXT CHUNK ${index + 1} ---\n${chunk}`).join('\n\n');

  const prompt = `
CONTEXT FROM DOCUMENTS:
${contextString}

---
USER QUESTION:
${question}
---

Based *only* on the context provided above, please provide a comprehensive answer to the user's question.
`;
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.2, // Lower temperature for more factual, less creative answers
      }
    });
    
    if (!response.text) {
        return "I apologize, but I couldn't generate a response based on the provided documents. The content might not be sufficient to answer your question.";
    }

    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to get a response from the AI model.");
  }
};
