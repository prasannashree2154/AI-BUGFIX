import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    "HTTP-Referer": "http://127.0.0.1:5500",
    "X-OpenRouter-Title": "AI Bug Fix Tool"
  }
});

app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

app.post("/analyze", async (req, res) => {
  try {
    const { code, language, beginner } = req.body || {};

    if (!code || !language) {
      return res.status(400).json({
        error: "Missing input",
        fixedCode: "",
        explanation: "Code and language are required."
      });
    }

    const explanationStyle = beginner
      ? "simple beginner-friendly explanation"
      : "clear technical explanation";

    const prompt = `
You are an expert ${language} debugger.

Analyze the given code carefully.

Tasks:
1. Identify the main blocking error.
2. If there are other important issues, include them briefly in the explanation.
3. Return corrected code.
4. Explain exactly what was wrong and how to fix it.

Return STRICT JSON only in this format:
{
  "error": "exact error name and cause",
  "fixedCode": "fully corrected code only",
  "explanation": "${explanationStyle}"
}

Rules:
- No markdown
- No triple backticks
- No extra text outside JSON
- fixedCode must be valid ${language}
- If the code is incomplete, provide the nearest correct version
- Be accurate and concise

Code:
${code}
`;

    const completion = await client.chat.completions.create({
      model: "openrouter/auto",
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.2
    });

    const text = completion?.choices?.[0]?.message?.content?.trim();

    if (!text) {
      return res.status(502).json({
        error: "Empty AI response",
        fixedCode: "",
        explanation: "The API returned no text."
      });
    }

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      const match = text.match(/\{[\s\S]*\}/);
      if (match) {
        parsed = JSON.parse(match[0]);
      } else {
        return res.status(502).json({
          error: "AI response parse error",
          fixedCode: "",
          explanation: text
        });
      }
    }

    return res.json({
      error: parsed.error || "No error field returned",
      fixedCode: parsed.fixedCode || "",
      explanation: parsed.explanation || "No explanation returned"
    });
  } catch (err) {
    console.error("SERVER ERROR:", err);

    const apiMessage =
      err?.error?.message ||
      err?.response?.data?.error?.message ||
      err?.message ||
      "Unknown server error";

    return res.status(500).json({
      error: "Server error",
      fixedCode: "",
      explanation: apiMessage
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});