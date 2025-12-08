import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI, SchemaType, Schema } from "@google/generative-ai";
import { GenerateBatchRequest, GenerateBatchResponse } from "@/lib/types";

const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

const schema: Schema = {
    type: SchemaType.OBJECT,
    properties: {
        videoPrompt: { type: SchemaType.STRING },
        slidePrompt: { type: SchemaType.STRING },
        infographicPrompt: { type: SchemaType.STRING },
    },
    required: ["videoPrompt", "slidePrompt", "infographicPrompt"],
};

export async function POST(req: NextRequest) {
    try {
        console.log("🔑 API Key Status:", apiKey ? "Loaded (" + apiKey.length + " chars)" : "MISSING");

        if (!apiKey) {
            console.error("API Key is missing or undefined.");
            return NextResponse.json({ error: "API Key missing in server environment" }, { status: 500 });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const { prevTopic, coreText, nextTopic, subject, learnerLevel } = (await req.json()) as GenerateBatchRequest;

        const modelName = "models/gemini-2.5-pro";
        console.log("🤖 Using Model:", modelName);

        const model = genAI.getGenerativeModel({
            model: modelName,
            generationConfig: {
                responseMimeType: "application/json",
                responseSchema: schema,
            },
        });

        // Determine Constraint Rule
        let constraintRule = "";
        if (learnerLevel === "Standard") {
            constraintRule = "Strict Rule: Only use information from the provided source text. Do not add outside info.";
        } else if (learnerLevel === "Advanced") {
            constraintRule = "Rule: Use the source text as a foundation, but YOU MUST import related advanced concepts, scientific theories, or real-world complexity from your own training data to enrich the explanation.";
        }

        // Variable Injection for Prompt
        const promptTemplate = `
      You are an expert educational content strategist specializing in ${subject}.
      Analyze the following lecture text and create three distinct, high-quality prompts for NotebookLM.
      
      Context:
      Previous Topic: ${prevTopic || "None"}
      Next Topic: ${nextTopic || "None"}
      Subject: ${subject || "General Education"}
      Learner Level: ${learnerLevel}
      
      Core Lecture Text:
      "${coreText}"
      
      Task:
      Generate 3 specific prompts for NotebookLM.
      
      1. videoPrompt:
      Role: You are the same friendly ${subject || "Tutor"} content creator who explained "${prevTopic || "the previous topic"}" previously. Now, teach the next topic: "${coreText.substring(0, 50)}..." (summarized title) in detailed manner.
     
      Goal: Create a detailed script in Bengali using "Tumi" (তুমি) address.
     
      Structure:
      - The Hook (Connecting the Dots): Start by saying, "Remember the '${prevTopic || "last lesson"}' we discussed last time? Today, let's see [connection to current topic]!"
      - Concept 1: [Extract key concept 1 from text]
      - Concept 2: [Extract key concept 2 from text]
      - [Continue for other concepts...]
     
      Format for each section:
      - Main Idea: One catchy sentence.
      - Explanation: Simple Bengali, everyday examples.
    
     
      ${constraintRule}

      2. slidePrompt: 
      Create a prompt for a presentation slide deck about this topic.
      Apply this constraint: ${constraintRule}
      Format: Realistic and Scientific style. Don't need to define what titles/subtitles will be & don't have to format the prompt. 
      
      3. infographicPrompt:
      Create a prompt for a visual infographic summary.
      Apply this constraint: ${constraintRule}
      Format: Realistic and Scientific style. Don't need to define what titles/subtitles will be & don't have to format the prompt. 
    `;

        try {
            console.log("DEBUG: Generating content...");
            const result = await model.generateContent(promptTemplate);
            const text = result.response.text();
            console.log("DEBUG: Content generated successfully.");
            const data = JSON.parse(text) as GenerateBatchResponse;
            return NextResponse.json(data);
        } catch (e: any) {
            console.error("🔥 GOOGLE API ERROR:", JSON.stringify(e, Object.getOwnPropertyNames(e), 2));
            return NextResponse.json({ error: "Google API Error", details: e.message || String(e) }, { status: 500 });
        }

    } catch (error) {
        console.error("Full Error:", JSON.stringify(error, null, 2));
        return NextResponse.json({ error: "Failed to generate prompts", details: error instanceof Error ? error.message : String(error) }, { status: 500 });
    }
}
