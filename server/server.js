import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { SAMPLE_CODES } from './sampleCodes.js';
import { analyzeCode, generateAIFix } from './analyzerEngine.js';
import { getHistory, saveReview } from './historyStore.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Root Endpoint - API Status & Web App Link
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>CodeGuard AI API Server</title>
        <style>
          body { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; background: #0b0f19; color: #f3f4f6; padding: 3rem; text-align: center; }
          .card { background: rgba(18,24,38,0.85); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: 2.5rem; max-width: 600px; margin: 0 auto; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
          h1 { color: #6366f1; margin-top: 0.5rem; }
          a.btn { background: linear-gradient(135deg, #6366f1 0%, #06b6d4 100%); color: white; padding: 0.85rem 1.8rem; border-radius: 10px; font-weight: 700; text-decoration: none; font-size: 1.05rem; display: inline-block; margin-top: 1rem; box-shadow: 0 4px 16px rgba(99,102,241,0.4); }
          .badge { background: rgba(16,185,129,0.15); color: #34d399; border: 1px solid rgba(16,185,129,0.3); padding: 0.35rem 0.9rem; border-radius: 20px; font-size: 0.85rem; font-weight: 600; display: inline-block; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="badge">🚀 API Backend Active (Port 5000)</div>
          <h1>CodeGuard AI Server</h1>
          <p style="color: #9ca3af; margin: 1rem 0;">You have reached the Express API server. To view the interactive web platform (Monaco Code Editor, Quality Dashboard, and GitHub PR Reviewer):</p>
          <a href="http://localhost:5173" class="btn">👉 Launch CodeGuard AI Web App (Port 5173)</a>
        </div>
      </body>
    </html>
  `);
});

// API 1: Presets
app.get('/api/presets', (req, res) => {
  res.json(SAMPLE_CODES);
});

// API 2: Code Analysis (Method 1)
app.post('/api/analyze', async (req, res) => {
  try {
    const { code, language, fileName, apiKey } = req.body;
    if (!code) {
      return res.status(400).json({ error: "Code snippet is required" });
    }

    const result = await analyzeCode({ code, language, fileName, customApiKey: apiKey });
    saveReview({ ...result, fileName, language });
    res.json(result);
  } catch (error) {
    console.error("Analysis Error:", error);
    res.status(500).json({ error: "Failed to analyze code", details: error.message });
  }
});

// API 3: "Fix with AI" Diff Generator
app.post('/api/fix', async (req, res) => {
  try {
    const { code, issue, language, apiKey } = req.body;
    if (!code || !issue) {
      return res.status(400).json({ error: "Code and issue context required" });
    }

    const refactoredCode = await generateAIFix({ code, issue, language, customApiKey: apiKey });
    res.json({
      originalCode: code,
      refactoredCode,
      issue
    });
  } catch (error) {
    console.error("Fix Error:", error);
    res.status(500).json({ error: "Failed to generate fix", details: error.message });
  }
});

// API 4: GitHub PR Review & Webhook Simulation (Method 2)
app.post('/api/github/pr-analyze', async (req, res) => {
  try {
    const { repo = "acme/auth-service", prNumber = 27, files = [] } = req.body;

    const samplePrCode = SAMPLE_CODES.java.code;
    const analysis = await analyzeCode({ code: samplePrCode, language: 'java', fileName: 'UserService.java' });

    // Generate markdown PR review comment
    const prMarkdownComment = `### 🤖 CodeGuard AI — Automated Pull Request Review

**PR #${prNumber}**: Feature Update in \`${repo}\`  
**Overall Code Quality Score**: **${analysis.score} / 100** ${analysis.score >= 80 ? '🟢' : '⚠️'}

#### 📊 Issue Summary Breakdown
- 🐛 **Bugs**: ${analysis.metrics.categoryCounts.Bugs}
- 🔐 **Security Vulnerabilities**: ${analysis.metrics.categoryCounts.Security}
- 🧹 **Code Smells**: ${analysis.metrics.categoryCounts.CodeSmells}
- ⚡ **Performance**: ${analysis.metrics.categoryCounts.Performance}
- 📐 **Cyclomatic Complexity**: \`${analysis.metrics.complexityRating}\`

---

#### 🔴 Critical Issues & Recommendations:
${analysis.issues.map(issue => `
> **${issue.severity === 'CRITICAL' ? '🔴 CRITICAL' : '🟠 WARNING'}**: ${issue.title} (Line ${issue.line})  
> **Explanation**: ${issue.explanation}  
> 💡 **Suggested Fix**:
> \`\`\`${issue.category === 'Security' ? 'java' : 'java'}
> ${issue.suggestedCode || issue.recommendation}
> \`\`\`
`).join('\n')}

*Automated review posted by CodeGuard AI Platform*`;

    res.json({
      prNumber,
      repo,
      filesChanged: 7,
      score: analysis.score,
      metrics: analysis.metrics,
      issues: analysis.issues,
      githubMarkdownComment: prMarkdownComment
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to analyze PR", details: error.message });
  }
});

// API 5: History & Trends
app.get('/api/history', (req, res) => {
  const history = getHistory();
  res.json(history);
});

app.listen(PORT, () => {
  console.log(`🚀 CodeGuard AI Backend running on http://localhost:${PORT}`);
});
