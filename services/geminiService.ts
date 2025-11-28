import { GoogleGenAI, Type } from "@google/genai";
import { RecognitionResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const recognizeDigit = async (base64Image: string): Promise<RecognitionResult> => {
  try {
    // Strip the data URL prefix if present to get just the base64 string
    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, "");

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: "image/png",
            },
          },
          {
            text: "Analyze this image. It contains a handwritten digit. Identify the digit (0-9). Provide your confidence level (0.0 to 1.0) and a brief explanation of why you identified it as such (e.g., 'closed loop at the bottom', 'vertical stroke').",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            digit: {
              type: Type.INTEGER,
              description: "The identified digit (0-9).",
            },
            confidence: {
              type: Type.NUMBER,
              description: "Confidence score between 0.0 and 1.0.",
            },
            explanation: {
              type: Type.STRING,
              description: "A brief explanation of visual features observed.",
            },
          },
          required: ["digit", "confidence", "explanation"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from Gemini.");
    }

    return JSON.parse(text) as RecognitionResult;
  } catch (error) {
    console.error("Error recognizing digit:", error);
    throw error;
  }
};