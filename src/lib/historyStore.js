import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, "../../data");
const historyPath = path.join(dataDir, "history.json");

async function ensureHistoryFile() {
  await fs.mkdir(dataDir, { recursive: true });

  try {
    await fs.access(historyPath);
  } catch {
    await fs.writeFile(historyPath, "[]", "utf8");
  }
}

export async function getHistory() {
  await ensureHistoryFile();
  const raw = await fs.readFile(historyPath, "utf8");
  return JSON.parse(raw);
}

export async function appendHistoryEntry(entry) {
  const history = await getHistory();
  history.unshift(entry);
  await fs.writeFile(historyPath, JSON.stringify(history.slice(0, 20), null, 2), "utf8");
}
