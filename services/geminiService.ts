
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { PredictionResult, DataPoint } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateReportNarrative = async (result: PredictionResult): Promise<string> => {
  const prompt = `
    Generate a professional business insight report for a customer purchase prediction.
    Input Data:
    - Age: ${result.input.age}
    - Annual Income: $${result.input.income}
    - Algorithm Used: ${result.algorithm}
    - Prediction: ${result.prediction}
    - Confidence: ${Math.round(result.confidence * 100)}%
    
    The report should include:
    1. A summary of the customer's profile.
    2. An interpretation of the ${result.algorithm} result.
    3. Suggested marketing actions based on the "Purchase: ${result.prediction}" outcome.
    Keep it concise, professional, and formatted in Markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Failed to generate narrative.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The prediction suggest a " + (result.prediction === 'Yes' ? 'positive' : 'negative') + " outcome based on historical patterns.";
  }
};

export const createChatSession = (prediction: PredictionResult | null, dataset?: DataPoint[]) => {
  let systemInstruction = "You are 'PredictPro AI', an expert Data Scientist. You help users understand customer purchase predictions and dataset trends.";
  
  if (dataset) {
    systemInstruction += `\n\nDATASET CONTEXT:\n- Currently analyzing a dataset with ${dataset.length} records.`;
  }

  if (prediction) {
    systemInstruction += `\n\nCURRENT DASHBOARD CONTEXT:\n- Viewing prediction for customer: Age ${prediction.input.age}, Income $${prediction.input.income.toLocaleString()}.\n- Predicted Purchase: ${prediction.prediction} (${Math.round(prediction.confidence * 100)}% confidence).\n- Algorithm: ${prediction.algorithm}.\nUse this data to answer questions specifically.`;
  }

  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction,
    },
  });
};
