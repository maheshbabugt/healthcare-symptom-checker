import test from "node:test";
import assert from "node:assert/strict";
import { __internal } from "../src/lib/triage.js";

test("detects red flag symptoms from text", () => {
  assert.equal(__internal.hasRedFlags("Sudden chest pain and shortness of breath", "moderate"), true);
});

test("matches common cold symptoms", () => {
  const matches = __internal.findMatches("I have cough, congestion, sneezing, and sore throat.");
  assert.equal(matches[0].condition, "Common cold or viral upper respiratory infection");
});

test("includes educational disclaimer in fallback output", () => {
  const result = __internal.buildFallbackAssessment({
    symptoms: "mild cough and runny nose",
    age: 24,
    duration: "2 days",
    severity: "mild"
  });

  assert.match(result.disclaimer, /educational purposes only/i);
});
