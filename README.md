# Healthcare Symptom Checker

A simple healthcare symptom checker built as an educational demo. The app accepts symptom text, sends it to a backend API, and returns probable conditions, next steps, warning signs, and a medical disclaimer.

This project is designed to be safe by default. It does not diagnose disease, and it always reminds the user to seek professional care when symptoms are severe or urgent.

## Why This Project

The goal of this project is to show how an LLM-powered healthcare assistant can be wrapped in a safer product experience:

- the backend validates input
- the response is structured
- the UI is easy to test during a demo
- the app still works even without an API key by using a fallback rules engine

## What It Does

- Accepts free-text symptom input from the user
- Optionally accepts age, severity, and duration
- Returns likely educational possibilities instead of a diagnosis
- Recommends next steps in plain language
- Highlights urgent warning signs
- Saves recent checks locally in a JSON history file

## Tech Stack

- Node.js
- Express
- OpenAI API
- Zod
- Vanilla HTML, CSS, and JavaScript

## Project Structure

```text
.
|-- data/
|-- public/
|   |-- app.js
|   |-- index.html
|   `-- styles.css
|-- run/
|   |-- README.md
|   |-- start.bat
|   `-- start.ps1
|-- src/
|   |-- lib/
|   |   |-- historyStore.js
|   |   |-- openaiClient.js
|   |   `-- triage.js
|   `-- server.js
|-- test/
|   `-- triage.test.js
|-- .env.example
|-- .gitignore
|-- package-lock.json
`-- package.json
```

## Requirements

Before running or pushing this project, make sure you have:

- Node.js installed
- npm installed
- Git installed
- A GitHub account
- An OpenAI API key if you want live LLM responses

The app also works without an OpenAI key by falling back to a local educational ruleset.

## Local Setup

1. Open the project folder:

```bash
cd "C:\Users\mahes\OneDrive\ドキュメント\New project"
```

2. Install dependencies:

```bash
npm install
```

3. Copy the environment file:

```bash
copy .env.example .env
```

4. Add your key in `.env` if needed:

```env
PORT=3000
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-4.1-mini
```

5. Start the project:

```bash
npm start
```

Or use the launcher scripts:

- `run\start.ps1`
- `run\start.bat`

6. Open the app in the browser:

- `http://localhost:3000`
- If port `3000` is already busy, try another port such as `3001`

## API Example

### `POST /api/check-symptoms`

Example request:

```json
{
  "symptoms": "fever, dry cough, body aches",
  "age": 29,
  "duration": "2 days",
  "severity": "moderate"
}
```

Example response:

```json
{
  "probableConditions": [
    {
      "name": "Influenza or another viral illness",
      "rationale": "Symptoms such as fever, cough, and body aches may be seen in viral illnesses.",
      "confidence": "medium"
    }
  ],
  "recommendedNextSteps": [
    "Rest, drink fluids, and monitor symptoms closely.",
    "Arrange a medical consultation if symptoms continue or worsen."
  ],
  "warningSigns": [
    "Shortness of breath",
    "Chest pain",
    "Confusion",
    "Rapid worsening of symptoms"
  ],
  "summary": "This symptom pattern may fit a viral illness, but it is not specific enough to confirm a diagnosis.",
  "disclaimer": "This tool is for educational purposes only and is not a diagnosis. Please consult a qualified medical professional for medical advice.",
  "source": "openai"
}
```

## Safety Notes

- This project is for educational use only.
- It is not a substitute for a doctor, nurse, or emergency care.
- The app includes a disclaimer in every result.
- Red-flag symptom patterns trigger urgent-care guidance.

## Tests

Current test coverage includes:

- detecting urgent red-flag symptoms
- matching common cold symptom patterns
- confirming the educational disclaimer is always present

Run tests with:

```bash
npm test
```

## How To Push This To GitHub

If your repo is already initialized locally, use these steps from the project root:

```bash
git add .
git commit -m "Add healthcare symptom checker project"
```

If you have not connected GitHub yet, create an empty GitHub repository first, then run:

```bash
git remote add origin <your-github-repo-url>
git branch -M main
git push -u origin main
```

Example:

```bash
git remote add origin https://github.com/your-username/healthcare-symptom-checker.git
git branch -M main
git push -u origin main
```

## Important Before Pushing

- Do not commit `.env`
- Do commit `.env.example`
- Do commit `package-lock.json`
- Make sure `node_modules` is not pushed
- Add a clear project description on GitHub
- Add screenshots or a short demo video link if this is for submission

## Suggested GitHub Repo Details

Repository name:
`healthcare-symptom-checker`

Short description:
`An educational symptom checker built with Express, OpenAI, and a safety-first fallback rules engine.`

Suggested topics:

- `nodejs`
- `express`
- `openai`
- `healthcare`
- `symptom-checker`
- `llm`

## Deliverables Covered

- Backend API
- Frontend form
- LLM integration
- Local fallback engine
- Recent query history
- Tests
- Run scripts
- GitHub-ready README

## Future Improvements

- Add a database such as SQLite or PostgreSQL
- Add authentication for private symptom history
- Add richer triage logic reviewed by healthcare professionals
- Add better prompt guardrails and auditing
- Deploy the app online for a public demo
