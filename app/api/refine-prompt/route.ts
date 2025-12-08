import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { RefinePromptRequest, RefinePromptResponse } from "@/lib/types";

const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

export async function POST(req: NextRequest) {
    try {
        const { originalText, contentType, focusArea } = (await req.json()) as RefinePromptRequest;

        // Use 'models/gemini-2.5-pro' as requested.
        const model = genAI.getGenerativeModel({ model: "models/gemini-2.5-pro" });

        const prompt = `
      System Instruction:
      You are a NotebookLM expert. The user wants to create a specific ${contentType} about ${focusArea}.
      The user has provided some source text, but you should also use your own internal knowledge to supplement the prompt if the source text is thin.
      
      Original Source Text:
      "${originalText}"
      
      User's Focus Area:
      "${focusArea}"
      
      Task:
      Write a single, comprehensive prompt in english that the user can paste into NotebookLM.
      
      The prompt should:
      1. Tell NotebookLM to focus ONLY on the concept: "${focusArea}".
      2. If the user's focus area requires outside context (like real-world examples not in text), include those explicitly in the prompt instructions.
      3. Maintain the 'Tumi' (Bengali) educational persona (as requested by the user requirements, though usually Tumi is generic, I will ensure it fits the persona description).
      4. Be highly detailed and specific.
      
      Output ONLY the refined prompt text.
    `;

        const result = await model.generateContent(prompt);
        const refinedPrompt = result.response.text();

        const response: RefinePromptResponse = { refinedPrompt };
        return NextResponse.json(response);
    } catch (error) {
        console.error("Error refining prompt:", error);
        return NextResponse.json({ error: "Failed to refine prompt" }, { status: 500 });
    }
}
