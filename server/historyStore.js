import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, 'history_db.json');

// Initialize DB file if not exists
if (!fs.existsSync(DB_FILE)) {
  const defaultHistory = [
    {
      id: "rev-101",
      repository: "Student Management API",
      score: 92,
      date: "2026-08-14T10:15:00Z",
      issuesCount: 2,
      categoryCounts: { Bugs: 0, Security: 0, CodeSmells: 1, Performance: 1, Style: 0 },
      language: "java"
    },
    {
      id: "rev-102",
      repository: "E-Commerce Payment Service",
      score: 76,
      date: "2026-08-13T16:30:00Z",
      issuesCount: 6,
      categoryCounts: { Bugs: 2, Security: 1, CodeSmells: 2, Performance: 1, Style: 0 },
      language: "javascript"
    },
    {
      id: "rev-103",
      repository: "Portfolio Backend Auth",
      score: 88,
      date: "2026-08-11T09:00:00Z",
      issuesCount: 3,
      categoryCounts: { Bugs: 1, Security: 0, CodeSmells: 1, Performance: 1, Style: 0 },
      language: "python"
    },
    {
      id: "rev-104",
      repository: "Attendance System Core",
      score: 81,
      date: "2026-08-08T14:20:00Z",
      issuesCount: 4,
      categoryCounts: { Bugs: 1, Security: 1, CodeSmells: 1, Performance: 1, Style: 0 },
      language: "java"
    }
  ];
  fs.writeFileSync(DB_FILE, JSON.stringify(defaultHistory, null, 2));
}

export function getHistory() {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}

export function saveReview(reviewItem) {
  const history = getHistory();
  const newItem = {
    id: `rev-${Date.now()}`,
    repository: reviewItem.fileName || "Custom Snippet",
    score: reviewItem.score,
    date: new Date().toISOString(),
    issuesCount: reviewItem.metrics.issuesCount,
    categoryCounts: reviewItem.metrics.categoryCounts,
    language: reviewItem.language || "java"
  };
  history.unshift(newItem);
  fs.writeFileSync(DB_FILE, JSON.stringify(history, null, 2));
  return newItem;
}
