import { getOpenAIClient } from "./openaiClient.js";

const redFlagKeywords = [
  "chest pain",
  "shortness of breath",
  "difficulty breathing",
  "passed out",
  "fainted",
  "seizure",
  "confusion",
  "stroke",
  "slurred speech",
  "severe bleeding",
  "suicidal",
  "pregnant and bleeding"
];

const symptomKnowledgeBase = [
  {
    condition: "Common cold or viral upper respiratory infection",
    symptoms: ["cough", "sore throat", "runny nose", "congestion", "sneezing", "mild fever"],
    nextSteps: [
      "Rest, hydrate, and monitor symptoms for worsening over the next 24 to 48 hours.",
      "Use over-the-counter symptom relief if appropriate for the patient."
    ]
  },
  {
    condition: "Seasonal allergies",
    symptoms: ["sneezing", "itchy eyes", "runny nose", "watery eyes", "congestion"],
    nextSteps: [
      "Reduce allergen exposure and consider an over-the-counter antihistamine if appropriate.",
      "Schedule a routine clinician visit if symptoms are persistent or affecting daily life."
    ]
  },
  {
    condition: "Influenza or another viral illness",
    symptoms: ["fever", "body aches", "fatigue", "chills", "cough", "headache"],
    nextSteps: [
      "Rest, fluids, and temperature monitoring are usually appropriate first steps.",
      "Seek prompt clinical advice if the patient is high-risk, elderly, or symptoms are worsening quickly."
    ]
  },
  {
    condition: "Gastroenteritis or food-related stomach upset",
    symptoms: ["nausea", "vomiting", "diarrhea", "stomach pain", "abdominal pain"],
    nextSteps: [
      "Focus on hydration and small amounts of bland food if tolerated.",
      "Seek medical advice if dehydration, persistent vomiting, or blood in stool is present."
    ]
  },
  {
    condition: "Migraine or tension headache",
    symptoms: ["headache", "nausea", "light sensitivity", "sound sensitivity", "neck tension"],
    nextSteps: [
      "Rest in a quiet environment and consider usual headache treatments if appropriate.",
      "Seek urgent care for sudden severe headache, neurologic symptoms, or new symptoms after injury."
    ]
  }
];

const educationalDisclaimer =
  "This tool is for educational purposes only and is not a diagnosis. If symptoms are severe, rapidly worsening, or feel like an emergency, contact local emergency services or seek urgent medical care immediately.";

function normalizeSymptomText(input) {
  return input.toLowerCase().replace(/[^\w\s]/g, " ");
}

function findMatches(symptomsText) {
  const normalized = normalizeSymptomText(symptomsText);

  return symptomKnowledgeBase
    .map((entry) => {
      const matchCount = entry.symptoms.filter((symptom) => normalized.includes(symptom)).length;
      return {
        ...entry,
        matchCount
      };
    })
    .filter((entry) => entry.matchCount > 0)
    .sort((a, b) => b.matchCount - a.matchCount)
    .slice(0, 3);
}

function hasRedFlags(symptomsText, severity) {
  const normalized = normalizeSymptomText(symptomsText);
  return severity === "severe" || redFlagKeywords.some((term) => normalized.includes(term));
}

function buildFallbackAssessment({ symptoms, age, duration, severity }) {
  const matches = findMatches(symptoms);
  const urgent = hasRedFlags(symptoms, severity);
  const probableConditions =
    matches.length > 0
      ? matches.map((entry) => ({
          name: entry.condition,
          rationale: `Matched ${entry.matchCount} symptom keyword(s) from the symptom description.`,
          confidence: entry.matchCount >= 3 ? "medium" : "low"
        }))
      : [
          {
            name: "Non-specific symptoms that need clinical review",
            rationale: "The symptoms did not strongly match the local educational rule set.",
            confidence: "low"
          }
        ];

  const recommendedNextSteps = urgent
    ? [
        "Seek urgent in-person medical evaluation as soon as possible.",
        "If there is severe chest pain, trouble breathing, confusion, stroke-like symptoms, or severe bleeding, call emergency services immediately."
      ]
    : [
        "Monitor symptoms closely and arrange a routine medical consultation if symptoms persist or worsen.",
        ...(matches[0]?.nextSteps ?? ["Keep a note of symptom duration, triggers, and worsening patterns for a clinician."])
      ];

  return {
    probableConditions,
    recommendedNextSteps,
    warningSigns: urgent
      ? ["Possible emergency warning signs detected from symptom text or severity."]
      : ["No emergency keywords were detected, but this does not rule out urgent illness."],
    summary: `Educational assessment generated for${age !== null ? ` age ${age}` : ""}${duration ? ` with symptom duration of ${duration}` : ""}.`,
    disclaimer: educationalDisclaimer,
    source: "fallback-rule-engine"
  };
}

function buildPrompt(payload) {
  const details = [
    `Symptoms: ${payload.symptoms}`,
    `Age: ${payload.age ?? "unknown"}`,
    `Duration: ${payload.duration ?? "unknown"}`,
    `Severity: ${payload.severity ?? "unknown"}`
  ].join("\n");

  return `You are an educational healthcare symptom checker. Provide cautious, non-diagnostic guidance.\n\n${details}\n\nReturn valid JSON with keys: probableConditions, recommendedNextSteps, warningSigns, summary, disclaimer.\nRules:\n- probableConditions must be an array of 1 to 3 objects with keys name, rationale, confidence.\n- recommendedNextSteps must be an array of short strings.\n- warningSigns must be an array of short strings.\n- summary must be one short paragraph.\n- disclaimer must clearly state this is educational only and not medical diagnosis.\n- If symptoms suggest an emergency, tell the user to seek urgent care immediately.\n- Be conservative and avoid overclaiming certainty.`;
}

async function generateWithOpenAI(payload) {
  const client = getOpenAIClient();
  if (!client) {
    return null;
  }

  const response = await client.responses.create({
    model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
    input: buildPrompt(payload),
    text: {
      format: {
        type: "json_schema",
        name: "symptom_assessment",
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            probableConditions: {
              type: "array",
              minItems: 1,
              maxItems: 3,
              items: {
                type: "object",
                additionalProperties: false,
                properties: {
                  name: { type: "string" },
                  rationale: { type: "string" },
                  confidence: { type: "string" }
                },
                required: ["name", "rationale", "confidence"]
              }
            },
            recommendedNextSteps: {
              type: "array",
              items: { type: "string" }
            },
            warningSigns: {
              type: "array",
              items: { type: "string" }
            },
            summary: { type: "string" },
            disclaimer: { type: "string" }
          },
          required: [
            "probableConditions",
            "recommendedNextSteps",
            "warningSigns",
            "summary",
            "disclaimer"
          ]
        }
      }
    }
  });

  const output = JSON.parse(response.output_text);
  output.source = "openai";
  return output;
}

export async function generateSymptomAssessment(payload) {
  try {
    const llmResult = await generateWithOpenAI(payload);
    if (llmResult) {
      return llmResult;
    }
  } catch (error) {
    console.warn("OpenAI generation failed, falling back to local rule engine.", error.message);
  }

  return buildFallbackAssessment(payload);
}

export const __internal = {
  buildFallbackAssessment,
  hasRedFlags,
  findMatches,
  educationalDisclaimer
};
