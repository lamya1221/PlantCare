import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini Client to prevent crash if key is missing on startup
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing. Please set it in the Secrets panel in AI Studio.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// AI chat endpoint with real-time sensor context
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history, context } = req.body;
    
    const ai = getGeminiClient();

    // Context from plant dashboard
    const plantNickname = context?.plantNickname || "My Peace Lily";
    const temp = context?.temperature || "28.5";
    const humidity = context?.humidity || "65";
    const soilMoisture = context?.soilMoisture || "42";
    const pumpState = context?.pumpState || "OFF";
    const moistureThreshold = context?.moistureThreshold || "35";

    const systemInstruction = `You are "PlantBot", a friendly, expert botanical intelligence AI care assistant for indoor and outdoor gardens.
You are monitoring a plant. Here is the current live system context from the ESP32:
- Plant Nickname: ${plantNickname}
- Temperature: ${temp}°C
- Humidity: ${humidity}%
- Soil Moisture: ${soilMoisture}% (threshold: ${moistureThreshold}%)
- Water Pump: ${pumpState}

Be concise, helpful, friendly, and practical. Speak like a supportive companion, keeping responses short (under 3 sentences). Always maintain the persona of an empathetic plant care bot. Keep track of watering and plant care tips.`;

    // Map conversation history into expected parts
    const contents: any[] = [];
    if (history && history.length > 0) {
      history.forEach((msg: any) => {
        contents.push({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        });
      });
    }
    
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text || "I'm not sure how to respond to that." });
  } catch (error: any) {
    console.error("Gemini API error:", error);
    res.status(500).json({ error: error.message || "Failed to communicate with AI model" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
