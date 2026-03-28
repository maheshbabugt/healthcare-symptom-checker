import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { generateSymptomAssessment } from "./lib/triage.js";
import { appendHistoryEntry, getHistory } from "./lib/historyStore.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

const app = express();
const port = Number(process.env.PORT || 3000);

const symptomRequestSchema = z.object({
  symptoms: z
    .string()
    .min(5, "Please describe at least a few symptoms.")
    .max(1200, "Please keep symptoms under 1200 characters."),
  age: z
    .union([z.number().int().min(0).max(120), z.null()])
    .optional()
    .transform((value) => value ?? null),
  duration: z
    .string()
    .max(120, "Duration must be 120 characters or fewer.")
    .optional()
    .transform((value) => value?.trim() || null),
  severity: z
    .enum(["mild", "moderate", "severe"])
    .optional()
    .transform((value) => value ?? null)
});

app.use(express.json());
app.use(express.static(path.join(projectRoot, "public")));

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    llmConfigured: Boolean(process.env.OPENAI_API_KEY),
    model: process.env.OPENAI_MODEL || "gpt-4.1-mini"
  });
});

app.get("/api/history", async (_req, res, next) => {
  try {
    const history = await getHistory();
    res.json({ history });
  } catch (error) {
    next(error);
  }
});

app.post("/api/check-symptoms", async (req, res, next) => {
  try {
    const payload = symptomRequestSchema.parse(req.body);
    const result = await generateSymptomAssessment(payload);

    await appendHistoryEntry({
      requestedAt: new Date().toISOString(),
      input: payload,
      output: result
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  if (error instanceof z.ZodError) {
    return res.status(400).json({
      error: "Invalid request",
      details: error.flatten()
    });
  }

  console.error(error);
  return res.status(500).json({
    error: "Something went wrong while generating the symptom assessment."
  });
});

app.listen(port, () => {
  console.log(`Healthcare Symptom Checker running at http://localhost:${port}`);
});
