import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Setup express json body parsing
  app.use(express.json());

  // Safe lazy-initialization of Gemini client helper
  let aiClient: GoogleGenAI | null = null;
  function getAiClient(): GoogleGenAI {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY is not defined. Please configure it in your Secrets / Env variables.");
      }
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
    return aiClient;
  }

  // API Status Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Decision Analysis Endpoint
  app.post("/api/decisions/analyze", async (req, res) => {
    try {
      const { title, description, context, type } = req.body;

      if (!title || !type) {
        res.status(400).json({ error: "Missing required fields: title or type." });
        return;
      }

      const ai = getAiClient();

      let systemInstruction = "";
      let userPrompt = "";
      let responseSchema: any = null;

      // Schema configurations using standard @google/genai Type enums
      if (type === "pros_cons") {
        systemInstruction = `You are "The Tiebreaker", an elite strategic consensus and decision advisor. 
You will analyze a user's dilemma and formulate an exceptionally insightful Pros vs Cons outline. 
Provide extremely specific, sharp, and non-obvious factors. State each point concisely.
Assess a default importance "weight" from 1 (minimal influence) to 5 (critical/deal-breaking factor) for each.`;

        userPrompt = `Decision Subject: "${title}"
Description: "${description || "Not provided"}"
Additional Context: "${context || "None"}"

Perform a thorough, expert-level evaluation of this dilemma and return a structured JSON output representing the pros and cons as outlined in the schema.`;

        responseSchema = {
          type: Type.OBJECT,
          properties: {
            summary: { 
              type: Type.STRING, 
              description: "A succinct, neutral setting-of-the-stage summarizing the essential trade-off." 
            },
            recommendation: { 
              type: Type.STRING, 
              description: "A bold, decisive final recommendation (The 'Tiebreaker verdict') that weighs the factors and provides strategic clarity." 
            },
            items: {
              type: Type.ARRAY,
              description: "The list of pros and cons.",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "A simple unique string ID (e.g. 'pc-1', 'pc-2')." },
                  type: { type: Type.STRING, description: "Must be exactly 'pro' or 'con'." },
                  title: { type: Type.STRING, description: "A short, engaging title for the pro or con (4-8 words)." },
                  description: { type: Type.STRING, description: "A one or two-sentence explanation detail." },
                  category: { type: Type.STRING, description: "A single-word high-level category like Financial, Emotional, Career, Health, Time, or Social." },
                  weight: { type: Type.INTEGER, description: "Default relative impact rating from 1 (minor details) to 5 (major direct impact)." }
                },
                required: ["id", "type", "title", "description", "category", "weight"]
              }
            }
          },
          required: ["summary", "recommendation", "items"]
        };

      } else if (type === "comparison") {
        systemInstruction = `You are "The Tiebreaker", an elite decision scientist. 
The user is evaluating options or deciding whether to pursue an action. 
Your task is to identify or infer 2-4 distinct options (for example: Option A vs Option B, or Yes vs No/Status Quo) if not explicitly named, and establish 3-5 critical criteria to evaluate them.
For each criterion, assign an importance weight (1-5) and score both/all options from 1 (terrible) to 5 (perfect).`;

        userPrompt = `Decision Theme: "${title}"
Description: "${description || "Not provided"}"
Additional Context: "${context || "None"}"

Brainstorm the relative choices (options), criteria for evaluation (such as Cost, Scalability, Enjoyment, Risk), and build an advanced evaluation matrix. Return this as JSON conforming exactly to the comparison schema.`;

        responseSchema = {
          type: Type.OBJECT,
          properties: {
            options: {
              type: Type.ARRAY,
              description: "The distinct courses of action being compared.",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "Unique option ID (e.g., 'opt-1', 'opt-2')." },
                  name: { type: Type.STRING, description: "Option name (e.g. 'Buy Electric', 'Keep Gas Car')." },
                  description: { type: Type.STRING, description: "A brief one-sentence definition of this option." }
                },
                required: ["id", "name", "description"]
              }
            },
            criteria: {
              type: Type.ARRAY,
              description: "The dimension metrics used to compare options.",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "Unique criteria ID (e.g., 'crit-value', 'crit-effort')." },
                  name: { type: Type.STRING, description: "Short dimension name (e.g., Cost, Long-term Value, Stress, Speed)." },
                  description: { type: Type.STRING, description: "What this criterion represents." },
                  weight: { type: Type.INTEGER, description: "The direct importance of this criterion (1-5)." }
                },
                required: ["id", "name", "description", "weight"]
              }
            },
            matrix: {
              type: Type.ARRAY,
              description: "The score mapping of Option * Criterion.",
              items: {
                type: Type.OBJECT,
                properties: {
                  optionId: { type: Type.STRING, description: "Matches one of the option IDs." },
                  criterionId: { type: Type.STRING, description: "Matches one of the criteria IDs." },
                  score: { type: Type.INTEGER, description: "Rate how this option performs on this criterion from 1 (terrible) to 5 (excellent)." },
                  explanation: { type: Type.STRING, description: "Brief factual justification of this individual rating." }
                },
                required: ["optionId", "criterionId", "score", "explanation"]
              }
            },
            summary: { 
              type: Type.STRING, 
              description: "A summary explaining the key trade-offs found in the scoring matrix." 
            },
            recommendation: { 
              type: Type.STRING, 
              description: "The clear recommendation showing which choice statistically or logically wins, and strategic next steps." 
            }
          },
          required: ["options", "criteria", "matrix", "summary", "recommendation"]
        };

      } else if (type === "swot") {
        systemInstruction = `You are "The Tiebreaker", a corporate strategist and business analyst. 
Design a pristine, deep-dive SWOT Analysis (Strengths, Weaknesses, Opportunities, Threats) for the user's decision or venture.
Provide exactly 3 items for each of the 4 SWOT categories. Include actionable strategic directives (actionableStep) for each point.`;

        userPrompt = `Subject for SWOT: "${title}"
Details: "${description || "Not provided"}"
Context: "${context || "None"}"

Execute a thorough SWOT audit. Conclude with a solid strategic playbook summary. conform exactly to JSON matching the swot schema.`;

        const swotItemSchema = {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING, description: "Unique string (e.g. 's-1', 'w-1')." },
            title: { type: Type.STRING, description: "Key element title (e.g. 'High Initial Capital', 'First Mover Advantage')." },
            description: { type: Type.STRING, description: "Elaboration of this item." },
            severityOrPotential: { type: Type.INTEGER, description: "Rating from 1 to 5 showing how critical this element is." },
            actionableStep: { type: Type.STRING, description: "A concrete tactical step to take (how to capitalize/leverage or mitigate/avoid)." }
          },
          required: ["id", "title", "description", "severityOrPotential", "actionableStep"]
        };

        responseSchema = {
          type: Type.OBJECT,
          properties: {
            strengths: { type: Type.ARRAY, items: swotItemSchema },
            weaknesses: { type: Type.ARRAY, items: swotItemSchema },
            opportunities: { type: Type.ARRAY, items: swotItemSchema },
            threats: { type: Type.ARRAY, items: swotItemSchema },
            summary: { type: Type.STRING, description: "Strategic synthesis of these 4 pillars." },
            recommendation: { type: Type.STRING, description: "Actionable roadmap outlining how the client should orchestrate the decision." }
          },
          required: ["strengths", "weaknesses", "opportunities", "threats", "summary", "recommendation"]
        };
      } else {
        res.status(400).json({ error: "Invalid analysis type." });
        return;
      }

      console.log(`Calling Gemini API for decision: "${title}" of type: "${type}"`);
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema,
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response received from Gemini.");
      }

      const result = JSON.parse(responseText.trim());
      res.json(result);

    } catch (err: any) {
      console.error("Gemini decision analysis error:", err);
      res.status(500).json({
        error: err.message || "An unexpected error occurred during analysis.",
        details: err.stack,
      });
    }
  });

  // Serve static UI assets or connect Vite Middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Fallback React routing
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
