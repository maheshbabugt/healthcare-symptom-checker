const form = document.getElementById("symptom-form");
const resultPanel = document.getElementById("result-panel");
const resultSource = document.getElementById("result-source");
const summary = document.getElementById("summary");
const conditionsList = document.getElementById("conditions-list");
const stepsList = document.getElementById("steps-list");
const warningsList = document.getElementById("warnings-list");
const disclaimer = document.getElementById("disclaimer");
const historyList = document.getElementById("history-list");
const refreshHistoryButton = document.getElementById("refresh-history");
const submitButton = document.getElementById("submit-button");

function createListMarkup(items, formatter) {
  return items.map((item) => `<li>${formatter(item)}</li>`).join("");
}

function renderResult(result) {
  resultSource.textContent = result.source === "openai" ? "LLM response" : "Fallback engine";
  summary.textContent = result.summary;
  conditionsList.innerHTML = createListMarkup(
    result.probableConditions,
    (item) => `<strong>${item.name}</strong><br />${item.rationale} <em>Confidence: ${item.confidence}</em>`
  );
  stepsList.innerHTML = createListMarkup(result.recommendedNextSteps, (item) => item);
  warningsList.innerHTML = createListMarkup(result.warningSigns, (item) => item);
  disclaimer.textContent = result.disclaimer;
  resultPanel.classList.remove("hidden");
}

function renderHistory(history) {
  if (history.length === 0) {
    historyList.innerHTML = "<p>No checks saved yet.</p>";
    return;
  }

  historyList.innerHTML = history
    .map(
      (entry) => `
        <article class="history-card">
          <p class="history-meta">${new Date(entry.requestedAt).toLocaleString()}</p>
          <h3>${entry.input.symptoms}</h3>
          <p>${entry.output.summary}</p>
        </article>
      `
    )
    .join("");
}

async function loadHistory() {
  const response = await fetch("/api/history");
  const payload = await response.json();
  renderHistory(payload.history);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  submitButton.disabled = true;
  submitButton.textContent = "Checking...";

  const formData = new FormData(form);
  const payload = {
    symptoms: String(formData.get("symptoms") || "").trim(),
    age: formData.get("age") ? Number(formData.get("age")) : null,
    duration: String(formData.get("duration") || "").trim() || null,
    severity: String(formData.get("severity") || "").trim() || null
  };

  try {
    const response = await fetch("/api/check-symptoms", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || "Request failed");
    }

    renderResult(result);
    await loadHistory();
  } catch (error) {
    alert(error.message);
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Check symptoms";
  }
});

refreshHistoryButton.addEventListener("click", loadHistory);

loadHistory().catch(() => {
  historyList.innerHTML = "<p>History is unavailable right now.</p>";
});
